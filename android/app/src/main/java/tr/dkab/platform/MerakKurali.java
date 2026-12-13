package tr.dkab.platform;

import java.util.Calendar;

/**
 * V62.7: DKAB Merak Köşesi — günün sorusunu seçme kuralı. Yalnız java.util kullanır (Android'e bağlı değil); bu yüzden
 * tests/v62_7/kural.js ile masaüstü Java'da sınanır ve sayfadaki V62.Merak.kural (web sürümü) ile aynı sonucu verdiği denetlenir.
 *
 * Kural:
 *  - Kayıt yoksa (ilk kurulum / veriler silindi): bugünün sorusu hemen seçilir = sıradaki ilk soru.
 *  - Aynı takvim günü: soru DEĞİŞMEZ (uygulama kapanıp açılsa, telefon yeniden başlasa, alarm yeniden gelse de).
 *  - Yeni takvim günü ve ayarlanan saat geldi/geçti: sıradaki soru seçilir (kayıtlı sorunun bir sonrası; sona gelince başa döner).
 *  - Yeni gün ama saat henüz gelmedi: önceki günün sorusu ayarlanan saate kadar durur (bildirim günde bir kez, o saatte yenilenir).
 *  - Saat geri alındı (bugün < kayıtlı gün): kayıtlı soru korunur; yeni soru ancak takvim kayıtlı günü geçince seçilir.
 * Sıra derlemede belirlenir (aynı konu/grup 40 gün içinde tekrar etmez), cihaz yalnız sıradaki konumunu saklar.
 */
final class MerakKurali {
    private MerakKurali() { }

    /** Seçim sonucu: soru hangi güne ait, sıradaki konumu ve bu çağrıda yeni mi seçildi. */
    static final class Karar {
        final String gun;
        final int n;
        final boolean yeni;

        Karar(String gun, int n, boolean yeni) { this.gun = gun; this.n = n; this.yeni = yeni; }
    }

    static String gun(Calendar k) { return HatirlatmaKurali.gun(k); }

    /** Bildirimin küçük etiket satırı (alt metin): “9. Sınıf · İslam Tarihi” ya da müfredat dışı sorularda “Genel Bilgi · …”. */
    static String etiket(String sinif, String alan) {
        String s = sinif == null || sinif.trim().isEmpty() ? "Genel Bilgi" : sinif.trim();
        return alan == null || alan.trim().isEmpty() ? s : s + " · " + alan.trim();
    }

    /** Genişletilmiş görünüm metni: önce soru, altında tek satır davet (başka düğme/eylem yok). */
    static String genis(String soru) { return soru + "\nCevabı keşfetmek için dokun."; }

    /**
     * @param bugun     "yyyy-MM-dd" (telefonun yerel takvim günü)
     * @param simdiDk   günün kaçıncı dakikası (0–1439)
     * @param saatDk    ayarlanan saat (dakika olarak)
     * @param kayitGun  kayıtlı sorunun günü ("" = kayıt yok)
     * @param kayitN    kayıtlı sorunun sıradaki konumu (güncel listede yeniden bulunmuş)
     * @param boy       yayındaki soru sayısı
     * @return karar, ya da boy ≤ 0 ise null (gösterilecek soru yok)
     */
    static Karar karar(String bugun, int simdiDk, int saatDk, String kayitGun, int kayitN, int boy) {
        if (boy <= 0) return null;
        if (kayitGun == null || kayitGun.isEmpty()) return new Karar(bugun, 0, true);
        int n = ((kayitN % boy) + boy) % boy;
        if (bugun.compareTo(kayitGun) > 0 && simdiDk >= saatDk) return new Karar(bugun, (n + 1) % boy, true);
        return new Karar(kayitGun, n, false);
    }

    /** Kayıtlı sorunun güncel listedeki yeri: kimlikle bulunur (uygulama güncellenince sıra değişebilir); yoksa eski konum. */
    static int konum(String[] kimlikler, String id, int eskiN) {
        if (id != null) for (int i = 0; i < kimlikler.length; i++) if (id.equals(kimlikler[i])) return i;
        return Math.max(0, eskiN);
    }

    /**
     * Bir sonraki yenileme zamanı (ms): bugünün sorusu zaten seçildiyse (ya da saat geri alındıysa) ya da bugünün saati
     * geçtiyse yarın aynı saat; değilse bugün o saat.
     */
    static long sonraki(Calendar simdi, int saat, int dakika, String kayitGun) {
        Calendar k = (Calendar) simdi.clone();
        String bu = gun(k);
        k.set(Calendar.HOUR_OF_DAY, Math.max(0, Math.min(23, saat)));
        k.set(Calendar.MINUTE, Math.max(0, Math.min(59, dakika)));
        k.set(Calendar.SECOND, 0);
        k.set(Calendar.MILLISECOND, 0);
        if (kayitGun == null) kayitGun = "";
        if (bu.compareTo(kayitGun) <= 0 || k.getTimeInMillis() <= simdi.getTimeInMillis()) k.add(Calendar.DAY_OF_MONTH, 1);
        return k.getTimeInMillis();
    }
}
