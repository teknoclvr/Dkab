package tr.dkab.platform;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * V62.7: Merak Köşesi alarmı (ayarlanan saatte günün sorusunu yeniler) ve kullanıcının bildirimi kaldırması.
 * Dışa kapalı alıcı; yalnız uygulamanın kendi PendingIntent'leri tetikler.
 */
public class MerakAlici extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i == null ? null : i.getAction();
        Context u = c.getApplicationContext();
        if (MerakBildirim.EYLEM.equals(a)) MerakBildirim.yenile(u);
        else if (MerakBildirim.EYLEM_KALDIR.equals(a)) MerakBildirim.kaldirildi(u);
    }
}
