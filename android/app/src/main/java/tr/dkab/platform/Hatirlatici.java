package tr.dkab.platform;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import java.util.Calendar;

/**
 * V62.4: günlük hatırlatma (yerel bildirim; sunucu yok).
 *
 * Kurallar:
 *  - Günde en çok bir bildirim; sabit bildirim kimliği (üst üste birikmez) ve tek alarm (sabit istek kodu, kendini değiştirir).
 *  - O gün uygulama açıldıysa o günün bildirimi gönderilmez (MainActivity.onResume → girisYapildi); gösterilmiş olan kaldırılır.
 *  - Kapalıyken, izin yokken ya da Altın Yolculuk tamamlandığında (tamam) hiçbir şey planlanmaz; kapatınca planlanan iptal edilir.
 *  - Açılışta (BOOT_COMPLETED), uygulama güncellenince (MY_PACKAGE_REPLACED), saat/tarih/saat dilimi değişince yeniden planlanır.
 *  - Ayarlar SharedPreferences'ta (dk_bildirim624); uygulama güncellenince korunur. Android yedeğine girmez (yedek kuralları yalnız
 *    dkab-yedek.json'u içerir), yani yeniden kurulumda hatırlatma kapalı başlar.
 *  - Tam zamanlı alarm izni gerekmez: setAndAllowWhileIdle (pil tasarrufunda birkaç dakika gecikebilir).
 */
final class Hatirlatici {
    static final String PREF = "dk_bildirim624";
    static final String KANAL = "gunluk_hatirlatma";
    static final String EYLEM = "tr.dkab.platform.HATIRLAT";
    static final String HEDEF = "hedef";
    static final int BILDIRIM_ID = 6240;
    private static final int ISTEK = 6240;

    private Hatirlatici() { }

    static SharedPreferences p(Context c) { return c.getSharedPreferences(PREF, Context.MODE_PRIVATE); }

    static String bugun() { return gun(Calendar.getInstance()); }

    static String gun(Calendar k) { return HatirlatmaKurali.gun(k); }

    /** Android 13+ POST_NOTIFICATIONS izni ve kullanıcının uygulama bildirimlerini kapatmamış olması. */
    static boolean izinVar(Context c) {
        if (Build.VERSION.SDK_INT >= 33
                && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm == null || nm.areNotificationsEnabled();
    }

    private static PendingIntent alarmIstegi(Context c) {
        Intent i = new Intent(c, HatirlaticiAlici.class).setAction(EYLEM);
        return PendingIntent.getBroadcast(c, ISTEK, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** Bir sonraki hatırlatmayı kurar (ya da gerekmiyorsa iptal eder). Her çağrı öncekinin yerine geçer. */
    static void planla(Context c) {
        SharedPreferences s = p(c);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = alarmIstegi(c);
        am.cancel(pi);
        long t = HatirlatmaKurali.sonraki(Calendar.getInstance(), s.getBoolean("acik", false), s.getBoolean("tamam", false),
                izinVar(c), s.getInt("saat", 19), s.getInt("dakika", 0), s.getString("sonGiris", ""), s.getString("sonBildirim", ""));
        if (t < 0) { s.edit().remove("plan").apply(); return; }
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
        s.edit().putLong("plan", t).apply();
    }

    static void iptal(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(alarmIstegi(c));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(BILDIRIM_ID);
    }

    /** Uygulama açıldı: bugünün hatırlatması gereksiz; gösterilmiş olan kalkar, bir sonraki gün planlanır. */
    static void girisYapildi(Context c) {
        p(c).edit().putString("sonGiris", bugun()).apply();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(BILDIRIM_ID);
        planla(c);
    }

    /** Alarm geldi: bütün koşullar hâlâ uygunsa tek bildirim gösterir, sonra yarını planlar. */
    static void alarmGeldi(Context c) {
        SharedPreferences s = p(c);
        String bu = bugun();
        boolean goster = HatirlatmaKurali.gosterilsin(bu, s.getBoolean("acik", false), s.getBoolean("tamam", false), izinVar(c),
                s.getString("sonGiris", ""), s.getString("sonBildirim", ""));
        if (goster) {
            try {
                bildirimGoster(c, s.getBoolean("yakin", false));
                s.edit().putString("sonBildirim", bu).apply();
            } catch (SecurityException ignored) { /* izin tam bu anda geri alındıysa sessizce geç */ }
        }
        planla(c);
    }

    private static final String[] METIN = {
            "Bugünkü kısa tekrarın seni bekliyor.",
            "Altın Yolculuğuna bugün de devam et.",
            "Birkaç dakikalık bir tekrar bugün için yeter.",
            "Bugün bir konuya göz atmaya ne dersin?"
    };
    private static final String[] YAKIN = {
            "Sıradaki ödülüne çok az kaldı. Bugün de uğra!",
            "Altın Yolculuğunda yeni bir ödül yakında. Bugün de devam et."
    };

    static void kanal(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || nm.getNotificationChannel(KANAL) != null) return;
        NotificationChannel ch = new NotificationChannel(KANAL, "Günlük hatırlatma", NotificationManager.IMPORTANCE_DEFAULT);
        ch.setDescription("Günde en çok bir kez, uygulamayı o gün açmadıysan gelen kısa hatırlatma.");
        nm.createNotificationChannel(ch);
    }

    @SuppressWarnings("deprecation")
    private static void bildirimGoster(Context c, boolean yakin) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        kanal(c);
        int g = Calendar.getInstance().get(Calendar.DAY_OF_YEAR);
        String metin = yakin ? YAKIN[g % YAKIN.length] : METIN[g % METIN.length];
        Intent ac = new Intent(c, MainActivity.class)
                .setAction(Intent.ACTION_MAIN)
                .putExtra(HEDEF, "yolculuk")
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, ISTEK, ac, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, KANAL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_bildirim)
                .setContentTitle("Din Kültürü Öğrenme Platformu")
                .setContentText(metin)
                .setStyle(new Notification.BigTextStyle().bigText(metin))
                .setContentIntent(pi)
                .setAutoCancel(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setColor(0xFFB9893B);
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_DEFAULT);
        nm.notify(BILDIRIM_ID, b.build());
    }
}
