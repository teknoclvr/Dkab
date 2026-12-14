package tr.dkab.platform;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;

import org.json.JSONObject;

import java.io.File;

/**
 * V62.12 / V62.13: sunucusuz sorun bildirme. Sayfa ({@code V62.Sorun}) köprü iletileriyle çağırır:
 * <ul>
 *   <li>{@code {tur:'cihaz'}} → Android sürümü, API düzeyi, cihaz modeli, uygulama paket sürümü (başka bilgi yok).</li>
 *   <li>{@code {tur:'eposta', alici, konu, metin}} → cihazın e-posta uygulaması (ACTION_SENDTO mailto:) alıcı, konu ve
 *       metin hazır açılır. E-posta uygulaması yoksa {@code hata:'uygulama-yok'}. E-postayı kullanıcı gönderir; uygulama
 *       gönderildiğini bilmez.</li>
 * </ul>
 * V62.13: ekran görüntüsü alma ve e-postaya ekleme KALDIRILDI (köprü iletileri ekran-al/ekran-sil, ACTION_SEND eki,
 * EkranSaglayici). Kullanıcı isterse görseli e-posta uygulamasında kendisi ekler.
 * İnternet, sunucu, izin ya da e-posta API'si kullanılmaz.
 */
final class SorunBildir {
    private SorunBildir() {}

    /** V62.12'nin uygulamanın kendi önbelleğine yazdığı geçici ekran görüntüsü kaldıysa siler (yalnız bu tek dosya). */
    static void eskiEkraniSil(Activity a) {
        try {
            File d = new File(a.getCacheDir(), "sorun");
            //noinspection ResultOfMethodCallIgnored
            new File(d, "ekran.jpg").delete();
            //noinspection ResultOfMethodCallIgnored
            d.delete();   // klasör boşsa kaldırılır; değilse dokunulmaz
        } catch (Exception ignored) { }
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

        Intent i = new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:" + Uri.encode(alici)
                + "?subject=" + Uri.encode(konu) + "&body=" + Uri.encode(metin)));
        if (i.resolveActivity(a.getPackageManager()) == null) {   // manifest <queries> mailto
            y.put("ok", false); y.put("hata", "uygulama-yok"); return y;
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
}
