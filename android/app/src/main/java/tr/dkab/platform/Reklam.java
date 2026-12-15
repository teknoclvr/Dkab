package tr.dkab.platform;

import android.app.Activity;
import android.graphics.Color;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;

import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;

/**
 * V62.16: ana ekran banner reklamı (Google Mobile Ads SDK / AdMob). Çocuklara yönelik uygulama kuralları:
 *
 *  • Her istekten ÖNCE genel istek yapılandırması: çocuğa yönelik işlem (TFCD) = TRUE, rıza yaşı altı (TFUA) = TRUE,
 *    en yüksek reklam içerik derecesi = G. Kişiselleştirilmiş / ilgi alanına dayalı reklam ve yeniden pazarlama bu
 *    etiketlerle kapanır; reklam kimliği izni manifestte kaldırılmıştır (AndroidManifest.xml).
 *  • Yalnız sabit boyutlu küçük banner (320×50). Geçiş (interstitial), ödüllü, açılış, yerel (native) reklam YOK; aracılık YOK.
 *  • Reklam yalnız sayfa {tur:'reklam', goster:true} dediğinde (Elmas ana sayfa, Altın ana ekran, mod seçim ekranı) ve
 *    bir reklam GERÇEKTEN yüklendiyse görünür. Yüklenmezse (internet yok, dolgu yok, hata) alan GONE kalır: boşluk, hata
 *    iletisi, çökme yok; uygulamanın geri kalanı aynen çalışır. Yeniden deneme 1 dk'dan başlayıp 10 dk'ya kadar uzar.
 *  • SDK ilk “goster:true” isteğinde başlatılır (açılışta değil). Gerçek kimlik yalnız tools/v62_16/reklam.json onayıyla.
 */
final class Reklam {

    private static final long BEKLEME_ILK = 60_000L, BEKLEME_EN_COK = 600_000L;

    private final Activity a;
    private final LinearLayout kap;      // etiket + banner; varsayılan GONE
    private final FrameLayout kutu;
    private final Handler h = new Handler(Looper.getMainLooper());
    private AdView av;
    private boolean istenen, hazir, basladi, yukleniyor, dolu, tamEkran, onPlanda = true, bitti;
    private long sonHata, bekleme = BEKLEME_ILK;
    private final Runnable yeniden = this::yukle;

    Reklam(Activity a, LinearLayout govde) {
        this.a = a;
        kap = new LinearLayout(a);
        kap.setOrientation(LinearLayout.VERTICAL);
        kap.setBackgroundColor(Color.parseColor("#0B1020"));
        kap.setVisibility(View.GONE);
        kap.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_YES);
        View cizgi = new View(a);
        cizgi.setBackgroundColor(Color.parseColor("#2A3450"));
        kap.addView(cizgi, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(1)));
        // Uygulamanın alt menüsüyle reklam arasında dokunulmayan bir ayraç + açık “Reklam” etiketi (içerikten ayırt edilsin)
        TextView etiket = new TextView(a);
        etiket.setText("Reklam");
        etiket.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        etiket.setTextColor(Color.parseColor("#A9B2C6"));
        etiket.setGravity(Gravity.CENTER);
        etiket.setPadding(0, dp(4), 0, dp(3));
        kap.addView(etiket, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        kutu = new FrameLayout(a);
        kap.addView(kutu, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        kap.setPadding(0, 0, 0, dp(2));
        govde.addView(kap, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    }

    static boolean etkin() { return BuildConfig.REKLAM_ETKIN; }

    /** Sayfanın isteği (ana iş parçacığı). */
    void goster(boolean g) {
        istenen = g && etkin() && !bitti;
        if (istenen) { baslat(); yukle(); }
        guncelle();
    }

    /** Tam ekran video gibi durumlarda reklam alanı gizlenir. */
    void tamEkran(boolean t) { tamEkran = t; guncelle(); }

    void durakla() { onPlanda = false; if (av != null) av.pause(); }

    void surdur() { onPlanda = true; guncelle(); if (istenen) yukle(); }

    void bitir() {
        bitti = true; istenen = false;
        h.removeCallbacksAndMessages(null);
        if (av != null) { try { kutu.removeView(av); av.destroy(); } catch (Throwable ignored) { } av = null; }
        kap.setVisibility(View.GONE);
    }

    private void baslat() {
        if (basladi) return;
        basladi = true;
        try {
            RequestConfiguration rc = MobileAds.getRequestConfiguration().toBuilder()
                    .setTagForChildDirectedTreatment(RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE)
                    .setTagForUnderAgeOfConsent(RequestConfiguration.TAG_FOR_UNDER_AGE_OF_CONSENT_TRUE)
                    .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G)
                    .build();
            MobileAds.setRequestConfiguration(rc);
        } catch (Throwable t) { bitti = true; return; }   // yapılandırılamazsa hiç istek yapılmaz
        new Thread(() -> {
            try {
                MobileAds.initialize(a, durum -> a.runOnUiThread(() -> { hazir = true; yukle(); }));
            } catch (Throwable t) {
                a.runOnUiThread(() -> bitti = true);
            }
        }, "reklam-baslat").start();
    }

    private void yukle() {
        h.removeCallbacks(yeniden);
        if (!istenen || !hazir || bitti || yukleniyor || dolu || !onPlanda) return;
        long simdi = System.currentTimeMillis();
        if (sonHata > 0 && simdi - sonHata < bekleme) { h.postDelayed(yeniden, bekleme - (simdi - sonHata)); return; }
        try {
            if (av == null) {
                av = new AdView(a);
                av.setAdUnitId(BuildConfig.REKLAM_BANNER);
                av.setAdSize(AdSize.BANNER);
                av.setAdListener(new AdListener() {
                    @Override public void onAdLoaded() {
                        yukleniyor = false; dolu = true; sonHata = 0; bekleme = BEKLEME_ILK; guncelle();
                    }
                    @Override public void onAdFailedToLoad(@NonNull LoadAdError e) {
                        // Hata kullanıcıya gösterilmez. Daha önce yüklenmiş reklam varsa SDK onu göstermeye devam eder;
                        // hiç yüklenmediyse alan kapalı kalır (boşluk yok).
                        yukleniyor = false; sonHata = System.currentTimeMillis();
                        bekleme = Math.min(bekleme * 2, BEKLEME_EN_COK);
                        guncelle();
                        if (!dolu && istenen) h.postDelayed(yeniden, bekleme);
                    }
                });
                kutu.addView(av, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER_HORIZONTAL));
            }
            yukleniyor = true;
            av.loadAd(new AdRequest.Builder().build());
        } catch (Throwable t) {
            yukleniyor = false; bitti = true; guncelle();
        }
    }

    private void guncelle() {
        boolean gor = istenen && dolu && !tamEkran && onPlanda && !bitti && av != null;
        kap.setVisibility(gor ? View.VISIBLE : View.GONE);
        if (av == null) return;
        try { if (gor) av.resume(); else av.pause(); } catch (Throwable ignored) { }
    }

    private int dp(int v) { return Math.round(v * a.getResources().getDisplayMetrics().density); }
}
