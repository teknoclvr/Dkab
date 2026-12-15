package tr.dkab.platform;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.Toast;


import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewAssetLoader;

import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONObject;

import java.io.File;
import java.io.OutputStream;
import java.util.Collections;

/**
 * Din Kültürü Öğrenme Platformu (assets/index.html) tam ekran bir WebView içinde açar.
 *
 * Sayfa sabit bir https kökenden sunulur (https://appassets.androidplatform.net/assets/index.html).
 * Böylece localStorage / sessionStorage verileri (dk2, öğretmen kayıtları, dk-ogretmen-pin ...)
 * uygulama güncellense de aynı kökende kalır.
 */
public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String ORIGIN = "https://" + HOST;
    private static final String START_URL = ORIGIN + "/assets/index.html";

    private static final int REQ_FILE_CHOOSER = 1;
    private static final int REQ_SAVE_FILE = 2;
    private static final int REQ_BILDIRIM = 4;

    /** V62.4: bildirime dokunularak açıldıysa sayfaya iletilecek hedef ('yolculuk'); sayfa 'bildirim-durum' ile alır. */
    private String bekleyenHedef;
    /** V62.7: Merak Köşesi bildirimine dokunularak açıldıysa sorunun kimliği; sayfa 'merak-durum' ile alır. */
    private String bekleyenMerak;
    private JavaScriptReplyProxy izinYanit;
    private boolean izinMerak;

    /** Sayfadaki "JSON olarak yedekle" gibi blob indirmelerini Android'e iletir. */
    private static final String DOWNLOAD_HOOK =
            "(function(){if(window.__dkAndroidDl||!window.DKAndroid)return;window.__dkAndroidDl=1;"
            + "var oc=HTMLAnchorElement.prototype.click;"
            + "HTMLAnchorElement.prototype.click=function(){var h=this.href||'';"
            + "if(this.hasAttribute('download')&&(h.indexOf('blob:')===0||h.indexOf('data:')===0)){"
            + "var n=this.getAttribute('download')||'dosya';"
            + "fetch(h).then(function(r){return r.blob()}).then(function(b){return new Promise(function(ok,no){"
            + "var fr=new FileReader();fr.onload=function(){ok(fr.result)};fr.onerror=no;fr.readAsDataURL(b)})})"
            + ".then(function(d){DKAndroid.postMessage(JSON.stringify({tur:'kaydet',ad:n,veri:d}))})"
            + ".catch(function(e){console.error('İndirme başarısız',e)});return;}"
            + "return oc.apply(this,arguments)};})();";

    private FrameLayout root;
    private WebView web;
    /** V62.16: WebView + altında ana ekran banner alanı (Reklam.java). Reklam yalnız sayfa istediğinde ve yüklendiyse görünür. */
    private LinearLayout govde;
    private Reklam reklam;
    private WebViewAssetLoader assetLoader;

    private ValueCallback<Uri[]> fileCallback;
    private byte[] pendingSaveBytes;

    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#0B1020"));
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0B1020"));
        govde = new LinearLayout(this);
        govde.setOrientation(LinearLayout.VERTICAL);
        govde.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        if (Reklam.etkin()) reklam = new Reklam(this, govde);
        root.addView(govde, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        applySystemBarInsets();
        geriKaydet();
        bekleyenHedef = hedefOku(getIntent());
        bekleyenMerak = merakOku(getIntent());
        Hatirlatici.kanal(this);
        SorunBildir.eskiEkraniSil(this);   // V62.13: ekran görüntüsü özelliği kaldırıldı; V62.12'den kalmış geçici dosya varsa silinir
        MerakBildirim.kanal(this);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false); // target="_blank" bağlantıları aşağıda dış tarayıcıya yönlenir
        s.setSupportZoom(false);

        assetLoader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (HOST.equals(u.getHost())) return false;
                if (!request.isForMainFrame()) return false; // YouTube gibi gömülü içerikler sayfada kalır
                openExternal(u);
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                view.evaluateJavascript(DOWNLOAD_HOOK, null);
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*"); // bazı dosya yöneticileri .json'u application/json olarak tanımıyor
                try {
                    startActivityForResult(Intent.createChooser(i, "Dosya seç"), REQ_FILE_CHOOSER);   // V62.13: yedek dosyası ya da öğretmenin yıllık plan dosyası
                } catch (ActivityNotFoundException e) {
                    fileCallback = null;
                    toast("Dosya seçici bulunamadı.");
                    return false;
                }
                return true;
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) { callback.onCustomViewHidden(); return; }
                customView = view;
                customViewCallback = callback;
                root.addView(view, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                web.setVisibility(View.GONE);
                if (reklam != null) reklam.tamEkran(true);
            }

            @Override
            public void onHideCustomView() {
                hideCustomView();
            }
        });

        web.setDownloadListener((url, ua, cd, mime, len) -> {
            if (url != null && (url.startsWith("http://") || url.startsWith("https://"))) {
                openExternal(Uri.parse(url));
            }
        });

        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            // Köprü yalnızca uygulamanın kendi kökenine açılır; gömülü YouTube çerçeveleri erişemez.
            WebViewCompat.addWebMessageListener(web, "DKAndroid", Collections.singleton(ORIGIN),
                    (view, message, sourceOrigin, isMainFrame, replyProxy) -> {
                        if (isMainFrame) handleBridgeMessage(message.getData(), replyProxy);
                    });
        }

        if (savedInstanceState == null || web.restoreState(savedInstanceState) == null) {
            web.loadUrl(START_URL);
        }
    }

    /** Android 15+ kenardan kenara çizimde içerik durum çubuğu / gezinme çubuğu altında kalmasın. */
    private void applySystemBarInsets() {
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int l, t, r, b;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
                l = bars.left; t = bars.top; r = bars.right; b = Math.max(bars.bottom, ime.bottom);
            } else {
                l = insets.getSystemWindowInsetLeft(); t = insets.getSystemWindowInsetTop();
                r = insets.getSystemWindowInsetRight(); b = insets.getSystemWindowInsetBottom();
            }
            if (customView != null) { l = t = r = b = 0; }
            v.setPadding(l, t, r, b);
            // V58: boşluk burada bir kez uygulanır; kenar bilgisi tüketilir ki WebView sayfaya env(safe-area-inset-*) olarak
            // aynı durum çubuğu yüksekliğini yeniden vermesin (önceden üstte iki kat boşluk oluşuyordu).
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) return WindowInsets.CONSUMED;
            return insets.consumeSystemWindowInsets();
        });
    }

    private void handleBridgeMessage(String data, JavaScriptReplyProxy yanit) {
        if (data == null) return;
        try {
            JSONObject o = new JSONObject(data);
            String tur = o.optString("tur");
            // V62.9: Google girişi (google, google-cikis, hesap-sec) ve Android bulut yedeği (yedek-yaz, yedek-oku) kaldırıldı.
            if ("yedek-sil".equals(tur)) { yedekSil(); return; }
            if ("zaman".equals(tur)) { zaman(yanit); return; }
            if (tur.startsWith("bildirim-")) { bildirimKopru(tur, o, yanit); return; }
            if (tur.startsWith("merak-")) { merakKopru(tur, o, yanit); return; }
            // V62.12/V62.13: sorun bildirme (yalnız e-posta uygulamasını açma + cihaz bilgisi; ekran görüntüsü V62.13'te kaldırıldı)
            if ("cihaz".equals(tur)) { yanit.postMessage(SorunBildir.cihaz(this).toString()); return; }
            if ("eposta".equals(tur)) { yanit.postMessage(SorunBildir.eposta(this, o).toString()); return; }
            // V62.16: ana ekran reklamı — sayfa yalnız izin verilen ekranlarda goster:true der (V62.Reklam)
            if ("reklam".equals(tur)) { if (reklam != null) reklam.goster(o.optBoolean("goster", false)); return; }
            if (!"kaydet".equals(tur)) return;
            String ad = o.optString("ad", "dosya");
            String veri = o.optString("veri", "");
            int virgul = veri.indexOf(',');
            if (!veri.startsWith("data:") || virgul < 0) return;
            String baslik = veri.substring(5, virgul);
            String mime = baslik.split(";")[0];
            if (mime.isEmpty()) mime = "application/octet-stream";
            String govde = veri.substring(virgul + 1);
            pendingSaveBytes = baslik.contains(";base64")
                    ? Base64.decode(govde, Base64.DEFAULT)
                    : Uri.decode(govde).getBytes("UTF-8");

            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(mime);
            i.putExtra(Intent.EXTRA_TITLE, ad);
            startActivityForResult(i, REQ_SAVE_FILE);
        } catch (Exception e) {
            pendingSaveBytes = null;
            toast("Dosya kaydedilemedi.");
        }
    }

    /** “Bütün verilerimi sil”: önceki sürümlerden kalmış olabilecek yedek dosyası ve Google anahtar önbelleği de silinir.
     *  V62.9'da Android bulut yedeği kapalıdır (allowBackup=false); uygulama bu dosyayı artık yazmaz. */
    private void yedekSil() {
        new File(getFilesDir(), "dkab-yedek.json").delete();
        new File(getFilesDir(), "dkab-yedek.json.yeni").delete();
        getSharedPreferences("dk_google625", MODE_PRIVATE).edit().clear().apply();
    }

    /* V62: güvenilir zaman. Önce cihazın ağ saati (Android 13+, NITZ/NTP; kullanıcı değiştiremez), yoksa
       HTTPS yanıtının Date başlığı. İstekte kullanıcı verisi yoktur. Ağ işi arka planda, yanıt ana iş parçacığında. */
    private void zaman(JavaScriptReplyProxy yanit) {
        new Thread(() -> {
            long ag = 0, http = 0;
            if (Build.VERSION.SDK_INT >= 33) {
                try { ag = android.os.SystemClock.currentNetworkTimeClock().millis(); } catch (Exception ignored) { ag = 0; }
            }
            if (ag == 0) {
                java.net.HttpURLConnection c = null;
                try {
                    c = (java.net.HttpURLConnection) new java.net.URL("https://www.google.com/generate_204").openConnection();
                    c.setRequestMethod("HEAD"); c.setConnectTimeout(5000); c.setReadTimeout(5000); c.setUseCaches(false);
                    c.connect(); http = c.getDate();
                } catch (Exception ignored) { http = 0; } finally { if (c != null) c.disconnect(); }
            }
            final long a = ag, h = http;
            runOnUiThread(() -> {
                try {
                    JSONObject o = new JSONObject();
                    o.put("tur", "zaman");
                    o.put("ok", a > 0 || h > 0);
                    if (a > 0) o.put("ag", a);
                    if (h > 0) o.put("http", h);
                    yanit.postMessage(o.toString());
                } catch (Exception ignored) { }
            });
        }).start();
    }

    /* ---------- V62.4: günlük hatırlatma köprüsü ---------- */
    private void bildirimKopru(String tur, JSONObject o, JavaScriptReplyProxy yanit) {
        SharedPreferences s = Hatirlatici.p(this);
        switch (tur) {
            case "bildirim-durum":
                break;
            case "bildirim-ayar": {
                int saat = Math.max(0, Math.min(23, o.optInt("saat", 19)));
                int dakika = Math.max(0, Math.min(59, o.optInt("dakika", 0)));
                s.edit().putBoolean("acik", o.optBoolean("acik", false)).putInt("saat", saat).putInt("dakika", dakika)
                        .putBoolean("tamam", o.optBoolean("tamam", false)).putBoolean("yakin", o.optBoolean("yakin", false)).apply();
                Hatirlatici.planla(this);
                break;
            }
            case "bildirim-izin":
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    izinYanit = yanit;
                    s.edit().putBoolean("izinSoruldu", true).apply();
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_BILDIRIM);
                    return; // yanıt onRequestPermissionsResult'ta
                }
                break;
            case "bildirim-sistem":
                bildirimAyarlariniAc();
                return;
            case "bildirim-sil":
                Hatirlatici.iptal(this);
                s.edit().clear().apply();
                MerakBildirim.sil(this); // V62.7: “Bütün verilerimi sil” Merak Köşesi kaydını da siler
                break;
            default:
                return;
        }
        bildirimDurum(yanit);
    }

    private void bildirimDurum(JavaScriptReplyProxy yanit) {
        if (yanit == null) return;
        SharedPreferences s = Hatirlatici.p(this);
        boolean izin = Hatirlatici.izinVar(this);
        try {
            JSONObject o = new JSONObject();
            o.put("tur", "bildirim-durum");
            o.put("izin", izin);
            o.put("sorulamaz", Build.VERSION.SDK_INT >= 33 && !izin && s.getBoolean("izinSoruldu", false)
                    && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS));
            o.put("acik", s.getBoolean("acik", false));
            o.put("saat", s.getInt("saat", 19));
            o.put("dakika", s.getInt("dakika", 0));
            o.put("sdk", Build.VERSION.SDK_INT);
            if (bekleyenHedef != null) { o.put("hedef", bekleyenHedef); bekleyenHedef = null; }
            yanit.postMessage(o.toString());
        } catch (Exception ignored) { }
    }

    /* ---------- V62.7: DKAB Merak Köşesi köprüsü ---------- */
    private void merakKopru(String tur, JSONObject o, JavaScriptReplyProxy yanit) {
        SharedPreferences s = MerakBildirim.p(this);
        switch (tur) {
            case "merak-durum":
                break;
            case "merak-ayar": {
                SharedPreferences.Editor e = s.edit();
                if (o.has("acik")) e.putBoolean("acik", o.optBoolean("acik", true));
                if (o.has("saat")) e.putInt("saat", Math.max(0, Math.min(23, o.optInt("saat", MerakBildirim.VARSAYILAN_SAAT))));
                if (o.has("gizli")) e.putString("gizli", o.optString("gizli", "").replaceAll("[^A-Z0-9,-]", ""));
                if (o.has("dakika")) e.putInt("dakika", Math.max(0, Math.min(59, o.optInt("dakika", MerakBildirim.VARSAYILAN_DAKIKA))));
                // kullanıcı yeniden açtıysa bugün kaldırdığı bildirim de geri gelsin
                if (o.optBoolean("acik", false) && !MerakBildirim.acik(this)) e.remove("kaldirilan").remove("kaldirilanGun");
                e.commit();
                break;
            }
            case "merak-izin":
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    izinYanit = yanit;
                    izinMerak = true;
                    Hatirlatici.p(this).edit().putBoolean("izinSoruldu", true).apply();
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_BILDIRIM);
                    return; // yanıt onRequestPermissionsResult'ta
                }
                break;
            case "merak-kanal":
                merakKanalAyari();
                return;
            default:
                return;
        }
        try { MerakBildirim.yenile(this); } catch (Exception ignored) { }
        merakDurum(yanit);
    }

    private void merakDurum(JavaScriptReplyProxy yanit) {
        if (yanit == null) return;
        SharedPreferences s = MerakBildirim.p(this);
        boolean izin = Hatirlatici.izinVar(this);
        try {
            JSONObject o = new JSONObject();
            o.put("tur", "merak-durum");
            o.put("acik", MerakBildirim.acik(this));
            o.put("saat", s.getInt("saat", MerakBildirim.VARSAYILAN_SAAT));
            o.put("dakika", s.getInt("dakika", MerakBildirim.VARSAYILAN_DAKIKA));
            o.put("id", s.getString("id", ""));
            o.put("gun", s.getString("gun", ""));
            o.put("izin", izin);
            o.put("sorulamaz", Build.VERSION.SDK_INT >= 33 && !izin && Hatirlatici.p(this).getBoolean("izinSoruldu", false)
                    && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS));
            o.put("kanalKapali", MerakBildirim.kanalKapali(this));
            o.put("kaldirildi", s.getString("id", "").equals(s.getString("kaldirilan", null))
                    && s.getString("gun", "").equals(s.getString("kaldirilanGun", null)));
            o.put("sdk", Build.VERSION.SDK_INT);
            if (bekleyenMerak != null) { o.put("hedef", bekleyenMerak); bekleyenMerak = null; }
            yanit.postMessage(o.toString());
        } catch (Exception ignored) { }
    }

    /** Merak Köşesi kanalının sistem ayarı (Android 8+); eski sürümlerde uygulamanın bildirim ayarları. */
    private void merakKanalAyari() {
        if (Build.VERSION.SDK_INT >= 26) {
            MerakBildirim.kanal(this);
            Intent i = new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())
                    .putExtra(Settings.EXTRA_CHANNEL_ID, MerakBildirim.KANAL);
            try { startActivity(i); return; } catch (ActivityNotFoundException ignored) { }
        }
        bildirimAyarlariniAc();
    }

    private void bildirimAyarlariniAc() {
        Intent i;
        if (Build.VERSION.SDK_INT >= 26) {
            i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
        } else {
            i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
        }
        try { startActivity(i); } catch (ActivityNotFoundException e) { toast("Bildirim ayarları açılamadı."); }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != REQ_BILDIRIM) return;
        JavaScriptReplyProxy y = izinYanit;
        boolean merak = izinMerak;
        izinYanit = null;
        izinMerak = false;
        Hatirlatici.planla(this);
        try { MerakBildirim.yenile(this); } catch (Exception ignored) { }
        if (merak) merakDurum(y); else bildirimDurum(y);
    }

    /** Bildirimden gelindiyse hedef; son uygulamalar listesinden yeniden açılışta eski ek yok sayılır. */
    private static String hedefOku(Intent i) {
        if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return null;
        String h = i.getStringExtra(Hatirlatici.HEDEF);
        return "yolculuk".equals(h) ? h : null;
    }

    /** V62.7: Merak Köşesi bildiriminden gelindiyse sorunun kimliği (yalnız MK-… biçimi; JavaScript'e güvenle verilir). */
    private static String merakOku(Intent i) {
        if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return null;
        String m = i.getStringExtra(MerakBildirim.EK);
        return m != null && MerakBildirim.KIMLIK.matcher(m).matches() ? m : null;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String m = merakOku(intent);
        if (m != null) {
            intent.removeExtra(MerakBildirim.EK);
            setIntent(intent);
            bekleyenMerak = m;
            if (web != null) web.evaluateJavascript("(function(){if(window.V62&&V62.Merak&&V62.Merak.ac){V62.Merak.ac('" + m + "','bildirim');return true}return false})()",
                    (sonuc) -> { if ("true".equals(sonuc)) bekleyenMerak = null; });
            return;
        }
        String h = hedefOku(intent);
        if (h == null) return;
        if (intent != null) intent.removeExtra(Hatirlatici.HEDEF);
        setIntent(intent);
        bekleyenHedef = h;
        if (web == null) return;
        web.evaluateJavascript("(function(){if(window.V62&&V62.Bildirim&&V62.Bildirim.ac){V62.Bildirim.ac('yolculuk');return true}return false})()",
                (sonuc) -> { if ("true".equals(sonuc)) bekleyenHedef = null; });
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE_CHOOSER) {
            if (fileCallback != null) {
                Uri u = (resultCode == RESULT_OK && data != null) ? data.getData() : null;
                fileCallback.onReceiveValue(u != null ? new Uri[]{u} : null);
                fileCallback = null;
            }
        } else if (requestCode == REQ_SAVE_FILE) {
            byte[] bytes = pendingSaveBytes;
            pendingSaveBytes = null;
            if (resultCode != RESULT_OK || data == null || data.getData() == null || bytes == null) return;
            try (OutputStream os = getContentResolver().openOutputStream(data.getData())) {
                if (os == null) throw new java.io.IOException("akış yok");
                os.write(bytes);
                toast("Dosya kaydedildi.");
            } catch (Exception e) {
                toast("Dosya kaydedilemedi.");
            }
        }
    }

    private void openExternal(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) {
            toast("Bu bağlantıyı açacak uygulama bulunamadı.");
        }
    }

    private void hideCustomView() {
        if (customView == null) return;
        root.removeView(customView);
        customView = null;
        web.setVisibility(View.VISIBLE);
        if (reklam != null) reklam.tamEkran(false);
        if (customViewCallback != null) customViewCallback.onCustomViewHidden();
        customViewCallback = null;
        root.requestApplyInsets();
    }

    private void toast(String m) {
        Toast.makeText(this, m, Toast.LENGTH_SHORT).show();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (geriIsle()) return;
        super.onBackPressed();
    }

    /** Uygulama sayfa geçişlerini ve açılır pencereleri history.pushState ile kaydediyor; geri önce bunları kapatır. */
    private boolean geriIsle() {
        if (customView != null) { hideCustomView(); return true; }
        if (web != null && web.canGoBack()) { web.goBack(); return true; }
        return false;
    }

    /** V62.1: hedef API 36'da (Android 16) onBackPressed çağrılmaz (öngörülü geri). Android 13+ geri olayı buradan gelir;
     *  gidilecek sayfa yoksa uygulama eskisi gibi arka plana alınır. */
    private void geriKaydet() {
        if (Build.VERSION.SDK_INT < 33) return;
        getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                () -> { if (!geriIsle()) moveTaskToBack(true); });
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onPause() {
        if (reklam != null) reklam.durakla();
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        if (reklam != null) reklam.surdur();
        // V62.4: uygulama bugün açıldı → bugünün hatırlatması gönderilmez, gösterilmiş olan kalkar, yarın planlanır
        try { Hatirlatici.girisYapildi(this); } catch (Exception ignored) { }
        // V62.7: Merak Köşesi — aynı gün aynı soru; yeni gün ve saat geldiyse yenisi (bildirim kimliği sabit, çoğalmaz)
        try { MerakBildirim.yenile(this); } catch (Exception ignored) { }
    }

    @Override
    protected void onDestroy() {
        if (reklam != null) { reklam.bitir(); reklam = null; }
        if (web != null) {
            govde.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
