package tr.dkab.platform;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.net.Uri;
import android.os.Build;
import android.util.Base64;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;

/**
 * V62.12: sunucusuz sorun bildirme. Sayfa ({@code V62.Sorun}) köprü iletileriyle çağırır:
 * <ul>
 *   <li>{@code {tur:'cihaz'}} → Android sürümü, API düzeyi, cihaz modeli, uygulama paket sürümü (başka bilgi yok).</li>
 *   <li>{@code {tur:'eposta', alici, konu, metin, ekran}} → cihazın e-posta uygulaması (ACTION_SENDTO mailto:) alıcı, konu ve
 *       metin hazır açılır; ekran görüntüsü varsa ACTION_SEND + mailto seçicisi (yalnız e-posta uygulamaları) ile ek olarak.
 *       E-posta uygulaması yoksa {@code hata:'uygulama-yok'}. E-postayı kullanıcı gönderir; uygulama gönderildiğini bilmez.</li>
 *   <li>{@code {tur:'ekran-al'}} → yalnız kullanıcı formda “Ekran görüntüsü ekle”yi işaretleyince: WebView'in o anki görüntüsü
 *       uygulamanın özel önbelleğine (cache/sorun/ekran.jpg) yazılır, küçük önizleme sayfaya döner.</li>
 *   <li>{@code {tur:'ekran-sil'}} → dosya silinir. Uygulama her açılışta da siler.</li>
 * </ul>
 * İnternet, sunucu, izin ya da e-posta API'si kullanılmaz.
 */
final class SorunBildir {
    private SorunBildir() {}

    static File ekranDosyasi(Activity a) {
        return new File(new File(a.getCacheDir(), "sorun"), "ekran.jpg");
    }

    static void temizle(Activity a) {
        //noinspection ResultOfMethodCallIgnored
        ekranDosyasi(a).delete();
    }

    static JSONObject cihaz(Activity a) throws Exception {
        JSONObject o = new JSONObject();
        o.put("tur", "cihaz");
        o.put("ok", true);
        o.put("android", Build.VERSION.RELEASE);
        o.put("sdk", Build.VERSION.SDK_INT);
        String uretici = Build.MANUFACTURER == null ? "" : Build.MANUFACTURER.trim();
        String model = Build.MODEL == null ? "" : Build.MODEL.trim();
        o.put("model", (!uretici.isEmpty() && !model.toLowerCase().startsWith(uretici.toLowerCase())) ? uretici + " " + model : model);
        try {
            PackageInfo pi = a.getPackageManager().getPackageInfo(a.getPackageName(), 0);
            long kod = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
            o.put("paket", pi.versionName + " (" + kod + ")");
        } catch (Exception ignored) { }
        return o;
    }

    /** Geçerli tek bir alıcı adresi mi? (sayfanın gönderdiği adres; biçim denetimi) */
    static boolean adresGecerli(String s) {
        return s != null && s.length() <= 120 && s.matches("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}");
    }

    static JSONObject eposta(Activity a, JSONObject istek) throws Exception {
        JSONObject y = new JSONObject();
        y.put("tur", "eposta");
        String alici = istek.optString("alici", "");
        String konu = istek.optString("konu", "");
        String metin = istek.optString("metin", "");
        if (konu.length() > 300) konu = konu.substring(0, 300);
        if (metin.length() > 6000) metin = metin.substring(0, 6000);
        if (!adresGecerli(alici)) { y.put("ok", false); y.put("hata", "adres"); return y; }

        Intent secici = new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:"));
        if (secici.resolveActivity(a.getPackageManager()) == null) {   // manifest <queries> mailto
            y.put("ok", false); y.put("hata", "uygulama-yok"); return y;
        }
        File f = ekranDosyasi(a);
        Intent i;
        if (istek.optBoolean("ekran", false) && f.isFile()) {
            Uri u = EkranSaglayici.uri(a);
            i = new Intent(Intent.ACTION_SEND);
            i.setType("image/jpeg");
            i.putExtra(Intent.EXTRA_STREAM, u);
            i.setClipData(ClipData.newRawUri("ekran", u));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setSelector(secici);   // yalnız e-posta uygulamaları
        } else {
            i = new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:" + Uri.encode(alici)
                    + "?subject=" + Uri.encode(konu) + "&body=" + Uri.encode(metin)));
        }
        i.putExtra(Intent.EXTRA_EMAIL, new String[]{alici});
        i.putExtra(Intent.EXTRA_SUBJECT, konu);
        i.putExtra(Intent.EXTRA_TEXT, metin);
        try {
            a.startActivity(i);   // birden çok e-posta uygulaması varsa Android seçim penceresini gösterir
            y.put("ok", true);
        } catch (ActivityNotFoundException e) {
            y.put("ok", false); y.put("hata", "uygulama-yok");
        } catch (Exception e) {
            y.put("ok", false); y.put("hata", "acilamadi");
        }
        return y;
    }

    /** Ana iş parçacığında çağrılmalı. */
    static JSONObject ekranAl(Activity a, WebView web) throws Exception {
        JSONObject y = new JSONObject();
        y.put("tur", "ekran-al");
        int w = web.getWidth(), h = web.getHeight();
        if (w <= 0 || h <= 0) { y.put("ok", false); return y; }
        Bitmap tam = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        web.draw(new Canvas(tam));
        float olcek = Math.min(1f, 1080f / w);
        Bitmap b = olcek < 1f ? Bitmap.createScaledBitmap(tam, Math.round(w * olcek), Math.round(h * olcek), true) : tam;
        File f = ekranDosyasi(a);
        //noinspection ResultOfMethodCallIgnored
        f.getParentFile().mkdirs();
        try (FileOutputStream os = new FileOutputStream(f)) {
            b.compress(Bitmap.CompressFormat.JPEG, 82, os);
        }
        int kw = 240, kh = Math.max(1, Math.round(240f * h / w));
        Bitmap k = Bitmap.createScaledBitmap(b, kw, kh, true);
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        k.compress(Bitmap.CompressFormat.JPEG, 70, bo);
        y.put("ok", true);
        y.put("onizleme", "data:image/jpeg;base64," + Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP));
        if (k != b) k.recycle();
        if (b != tam) b.recycle();
        tam.recycle();
        return y;
    }
}
