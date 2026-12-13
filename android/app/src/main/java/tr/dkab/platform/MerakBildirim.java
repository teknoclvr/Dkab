package tr.dkab.platform;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.regex.Pattern;

/**
 * V62.7: DKAB Merak Köşesi — günde bir soru, bildirim çubuğunda devam eden (ongoing) bildirim olarak.
 *
 *  - Soru havuzu: assets/merak627.json (derlemede index.html'deki seed-merak627 bloğundan çıkarılır; sayfa ile aynı kaynak,
 *    internet gerekmez). Yalnız yayındaki (y=1, kaynağı doğrulanmış) sorular gösterilir.
 *  - Günün sorusu SharedPreferences dk_merak627'de {gun, id, n}; seçim kuralı MerakKurali (aynı gün asla değişmez).
 *  - Arka plan işi yok: tek alarm (setAndAllowWhileIdle, ayarlanan saatte; tam zamanlı alarm izni gerekmez). Uygulama açılınca,
 *    telefon açılınca, güncellemede ve saat değişince yenile() bildirimi aynı soruyla yeniden kurar.
 *  - Ayrı kanal (merak_kosesi, düşük önem: ses/titreşim yok), ayrı bildirim kimliği ve istek kodları (V62.4 günlük hatırlatmayla
 *    çakışmaz). Kullanıcı kanalı ya da uygulama bildirimlerini sistem ayarlarından kapatabilir; uygulama içinden de kapatılır.
 *  - Kullanıcı bildirimi kaydırıp kaldırırsa (Android 14+ devam eden bildirimlere de izin verir) o soru o gün yeniden
 *    gösterilmez; ertesi günün sorusu yine gelir.
 */
final class MerakBildirim {
    static final String PREF = "dk_merak627";
    static final String KANAL = "merak_kosesi";
    static final String EYLEM = "tr.dkab.platform.MERAK";
    static final String EYLEM_KALDIR = "tr.dkab.platform.MERAK_KALDIRILDI";
    static final String EK = "merak";
    static final int BILDIRIM_ID = 6270;
    private static final int ISTEK_ALARM = 6270, ISTEK_AC = 6271, ISTEK_KALDIR = 6272;
    static final int VARSAYILAN_SAAT = 8, VARSAYILAN_DAKIKA = 0;
    /** Sayfaya ve JavaScript'e yalnız bu biçimdeki kimlik iletilir. */
    static final Pattern KIMLIK = Pattern.compile("MK-[A-Z0-9]{1,8}");

    /** Bildirim için gereken alanlar (havuzun geri kalanı sayfada kullanılır). */
    static final class Soru {
        final String id, soru, etiket, alan;
        Soru(String id, String soru, String etiket, String alan) { this.id = id; this.soru = soru; this.etiket = etiket; this.alan = alan; }
    }

    private static List<Soru> havuz;

    private MerakBildirim() { }

    static SharedPreferences p(Context c) { return c.getSharedPreferences(PREF, Context.MODE_PRIVATE); }

    static synchronized List<Soru> havuz(Context c) {
        if (havuz != null) return havuz;
        List<Soru> l = new ArrayList<>();
        try (InputStream in = c.getAssets().open("merak627.json")) {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] tampon = new byte[8192];
            int n;
            while ((n = in.read(tampon)) > 0) b.write(tampon, 0, n);
            JSONArray a = new JSONObject(new String(b.toByteArray(), StandardCharsets.UTF_8)).getJSONArray("liste");
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                String id = o.optString("id");
                if (o.optInt("y", 0) != 1 || !KIMLIK.matcher(id).matches() || o.optString("s").isEmpty()) continue;
                l.add(new Soru(id, o.optString("s"), o.optString("sl"), o.optString("a")));
            }
        } catch (Exception e) {
            l.clear(); // havuz okunamazsa bildirim gösterilmez (yanlış ya da yarım içerik gösterme)
        }
        havuz = l;
        return l;
    }

    /** Editörün bu telefonda reddettiği (ya da “yalnız onaylılar” seçiliyken onaylamadığı) sorular bildirime çıkmaz. */
    static List<Soru> gorunen(List<Soru> l, String gizli) {
        if (gizli == null || gizli.isEmpty()) return l;
        String g = "," + gizli + ",";
        List<Soru> r = new ArrayList<>();
        for (Soru q : l) if (!g.contains("," + q.id + ",")) r.add(q);
        return r;
    }

    static boolean acik(Context c) { return p(c).getBoolean("acik", true); }

    /** Kanal: düşük önem (sessiz, bildirim çubuğunda görünür), rozet yok. Kullanıcı sistem ayarlarından kapatabilir. */
    static void kanal(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || nm.getNotificationChannel(KANAL) != null) return;
        NotificationChannel ch = new NotificationChannel(KANAL, "DKAB Merak Köşesi", NotificationManager.IMPORTANCE_LOW);
        ch.setDescription("Her gün bir merak sorusu. Gün boyunca bildirim çubuğunda durur, ertesi gün yenisi gelir. Ses ve titreşim yok.");
        ch.setShowBadge(false);
        nm.createNotificationChannel(ch);
    }

    /** Kanal sistem ayarlarından kapatıldı mı (Android 8+). */
    static boolean kanalKapali(Context c) {
        if (Build.VERSION.SDK_INT < 26) return false;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        NotificationChannel ch = nm == null ? null : nm.getNotificationChannel(KANAL);
        return ch != null && ch.getImportance() == NotificationManager.IMPORTANCE_NONE;
    }

    /**
     * Günün sorusunu belirler (gerekirse yenisini seçer) ve kaydeder. Soru yoksa null.
     * Aynı gün içinde kaç kez çağrılırsa çağrılsın aynı soruyu döndürür.
     */
    static synchronized Soru bugunku(Context c) {
        SharedPreferences s = p(c);
        List<Soru> l = gorunen(havuz(c), s.getString("gizli", ""));
        if (l.isEmpty()) return null;
        Calendar simdi = Calendar.getInstance();
        String[] ids = new String[l.size()];
        for (int i = 0; i < ids.length; i++) ids[i] = l.get(i).id;
        String kGun = s.getString("gun", "");
        int kN = MerakKurali.konum(ids, s.getString("id", null), s.getInt("n", 0));
        int saatDk = s.getInt("saat", VARSAYILAN_SAAT) * 60 + s.getInt("dakika", VARSAYILAN_DAKIKA);
        int simdiDk = simdi.get(Calendar.HOUR_OF_DAY) * 60 + simdi.get(Calendar.MINUTE);
        MerakKurali.Karar k = MerakKurali.karar(MerakKurali.gun(simdi), simdiDk, saatDk, kGun, kN, l.size());
        if (k == null) return null;
        Soru q = l.get(k.n);
        if (k.yeni || !q.id.equals(s.getString("id", null))) {
            s.edit().putString("gun", k.gun).putString("id", q.id).putInt("n", k.n).commit();
        }
        return q;
    }

    /**
     * Bildirimi kurar ya da kaldırır ve bir sonraki yenilemeyi planlar. Uygulama açılışında, alarmda, telefon açılışında ve
     * ayar değişince çağrılır; bildirim kimliği sabit olduğundan çoğalmaz, onlyAlertOnce ile yeniden ses/titreşim çıkmaz.
     */
    static void yenile(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        PendingIntent alarm = alarmIstegi(c);
        if (am != null) am.cancel(alarm);
        // bildirim kapalıyken de günün sorusu seçilir (uygulama içindeki Merak Köşesi kartı aynı soruyu gösterir); alarm kurulmaz
        Soru q = bugunku(c);
        if (!acik(c) || q == null) { if (nm != null) nm.cancel(BILDIRIM_ID); return; }
        SharedPreferences s = p(c);
        boolean kaldirildi = q.id.equals(s.getString("kaldirilan", null)) && s.getString("gun", "").equals(s.getString("kaldirilanGun", null));
        if (!kaldirildi && Hatirlatici.izinVar(c) && nm != null) {
            try { goster(c, nm, q); } catch (SecurityException ignored) { /* izin tam bu anda geri alındı */ }
        }
        if (am != null) {
            long t = MerakKurali.sonraki(Calendar.getInstance(), s.getInt("saat", VARSAYILAN_SAAT), s.getInt("dakika", VARSAYILAN_DAKIKA),
                    s.getString("gun", ""));
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, alarm);
            s.edit().putLong("plan", t).apply();
        }
    }

    /** Kullanıcı bildirimi kaydırarak kaldırdı: bu soru bugün yeniden gösterilmez. */
    static void kaldirildi(Context c) {
        SharedPreferences s = p(c);
        s.edit().putString("kaldirilan", s.getString("id", "")).putString("kaldirilanGun", s.getString("gun", "")).apply();
    }

    /** “Bütün verilerimi sil”: kayıt, bildirim ve alarm tamamen kalkar. */
    static void sil(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(alarmIstegi(c));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(BILDIRIM_ID);
        p(c).edit().clear().commit();
    }

    private static PendingIntent alarmIstegi(Context c) {
        Intent i = new Intent(c, MerakAlici.class).setAction(EYLEM);
        return PendingIntent.getBroadcast(c, ISTEK_ALARM, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    @SuppressWarnings("deprecation")
    private static void goster(Context c, NotificationManager nm, Soru q) {
        kanal(c);
        Intent ac = new Intent(c, MainActivity.class)
                .setAction(Intent.ACTION_MAIN)
                .putExtra(EK, q.id)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, ISTEK_AC, ac, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Intent kaldir = new Intent(c, MerakAlici.class).setAction(EYLEM_KALDIR);
        PendingIntent ki = PendingIntent.getBroadcast(c, ISTEK_KALDIR, kaldir, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        String etiket = MerakKurali.etiket(q.etiket, q.alan);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, KANAL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_bildirim)
                .setContentTitle("DKAB Merak Köşesi")
                .setSubText(etiket)
                .setContentText(q.soru)
                .setStyle(new Notification.BigTextStyle().bigText(MerakKurali.genis(q.soru)))
                .setContentIntent(pi)
                .setDeleteIntent(ki)
                .setOngoing(true)
                .setAutoCancel(false)
                .setOnlyAlertOnce(true)
                .setShowWhen(false)
                .setLocalOnly(true)
                .setCategory(Notification.CATEGORY_RECOMMENDATION)
                .setColor(0xFFB9893B);
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_LOW);
        nm.notify(BILDIRIM_ID, b.build());
    }
}
