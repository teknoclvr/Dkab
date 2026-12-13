package tr.dkab.platform;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Random;
import java.util.TimeZone;

/** V62.7 Merak Köşesi günlük soru kuralı — masaüstü Java (Android cihaz/emülatör DEĞİL). tests/v62_7/kural.js çalıştırır. */
public class MerakTest {
    static int ok = 0, hata = 0;
    static final StringBuilder J = new StringBuilder("[");

    static void k(String ad, boolean d, String a) {
        if (d) ok++; else hata++;
        System.out.println((d ? "✔ " : "✘ ") + ad + (a.isEmpty() ? "" : "  — " + a));
        if (J.length() > 1) J.append(',');
        J.append("{\"ad\":\"").append(ad.replace("\"", "'")).append("\",\"ok\":").append(d).append('}');
    }

    static Calendar t(int y, int m, int d, int h, int mi) {
        Calendar c = Calendar.getInstance(TimeZone.getTimeZone("Europe/Istanbul"));
        c.clear(); c.set(y, m - 1, d, h, mi, 0); return c;
    }

    /** Uygulamanın kaydı (SharedPreferences yerine). */
    static String gun = ""; static String id = null; static int n = 0;
    static String[] IDS;

    /** MerakBildirim.bugunku ile aynı adımlar (Android sınıfları olmadan). */
    static String bugunku(Calendar simdi, int saat, int dakika) {
        int kN = MerakKurali.konum(IDS, id, n);
        MerakKurali.Karar r = MerakKurali.karar(MerakKurali.gun(simdi), simdi.get(Calendar.HOUR_OF_DAY) * 60 + simdi.get(Calendar.MINUTE),
                saat * 60 + dakika, gun, kN, IDS.length);
        if (r == null) return null;
        String q = IDS[r.n];
        if (r.yeni || !q.equals(id)) { gun = r.gun; id = q; n = r.n; }
        return q;
    }

    public static void main(String[] a) {
        IDS = new String[124];
        for (int i = 0; i < IDS.length; i++) IDS[i] = "MK-" + String.format("%03d", i + 1);

        // 1. ilk kurulum (saat 08:00 ayarlıyken sabah 07:10): kayıt yok → bugünün sorusu hemen seçilir
        String q1 = bugunku(t(2026, 12, 13, 7, 10), 8, 0);
        k("T1 ilk kurulum: kayıt yokken bugünün sorusu hemen seçilir (saat beklenmez)", "MK-001".equals(q1) && "2026-12-13".equals(gun), q1 + " " + gun);

        // 2. aynı gün tekrar tekrar (uygulama kapanıp açılma, alarm, bildirim yenileme): soru değişmez
        boolean ayni = true;
        for (int h = 7; h <= 23; h++) for (int m = 0; m < 60; m += 7) ayni &= "MK-001".equals(bugunku(t(2026, 12, 13, h, m), 8, 0));
        k("T2 aynı gün 07:10–23:59 arasında 153 kez yeniden hesaplandı: soru hep aynı", ayni, "");

        // 3. telefon yeniden başlatıldı: kalıcı kayıt (gun,id,n) aynı → aynı soru (statik durum sıfırlanır gibi yeniden okunur)
        String g0 = gun, i0 = id; int n0 = n;
        gun = g0; id = i0; n = n0;
        k("T3 yeniden başlatma (kayıt kalıcı): aynı günün sorusu korunur", "MK-001".equals(bugunku(t(2026, 12, 13, 23, 59), 8, 0)), "");

        // 4. yeni gün: saat gelmeden önceki soru durur, saat gelince bir sonraki seçilir, sonra gün boyu değişmez
        String gece = bugunku(t(2026, 12, 14, 0, 5), 8, 0), once = bugunku(t(2026, 12, 14, 7, 59), 8, 0);
        String sonra = bugunku(t(2026, 12, 14, 8, 0), 8, 0), aksam = bugunku(t(2026, 12, 14, 22, 0), 8, 0);
        k("T4 yeni gün: 08:00'dan önce önceki soru, 08:00'da yeni soru, akşam yine aynı", "MK-001".equals(gece) && "MK-001".equals(once) && "MK-002".equals(sonra) && "MK-002".equals(aksam) && "2026-12-14".equals(gun),
                gece + "," + once + "," + sonra + "," + aksam);

        // 5. saat geri alındı (dünün tarihine): kayıtlı soru korunur, eskisine dönülmez
        String geri = bugunku(t(2026, 12, 13, 12, 0), 8, 0);
        k("T5 saat bir gün geri alındı: soru değişmez (MK-002)", "MK-002".equals(geri) && "2026-12-14".equals(gun), geri);

        // 6. üç gün açılmadı: bir sonraki soruya geçilir (sıra atlanmaz)
        String atla = bugunku(t(2026, 12, 17, 9, 0), 8, 0);
        k("T6 üç gün sonra: sıradaki soru (MK-003), atlanmaz", "MK-003".equals(atla), atla);

        // 7. bir sonraki yenileme zamanı
        long s1 = MerakKurali.sonraki(t(2026, 12, 17, 9, 0), 8, 0, "2026-12-17");
        long s2 = MerakKurali.sonraki(t(2026, 12, 18, 6, 0), 8, 0, "2026-12-17");
        long s3 = MerakKurali.sonraki(t(2026, 12, 17, 6, 0), 8, 0, "2026-12-17");
        k("T7 alarm: bugünün sorusu seçildiyse yarın 08:00; seçilmediyse bugün 08:00; saat geri alınmışsa ertesi gün", s1 == t(2026, 12, 18, 8, 0).getTimeInMillis()
                && s2 == t(2026, 12, 18, 8, 0).getTimeInMillis() && s3 == t(2026, 12, 18, 8, 0).getTimeInMillis(), "");

        // 8. 130 günlük benzetim: her gün tam bir kez değişir; 124 gün boyunca tekrar yok, sonra başa döner
        gun = ""; id = null; n = 0;
        List<String> gunluk = new ArrayList<>();
        Random r = new Random(627);
        boolean gundeBir = true;
        Calendar c = t(2027, 1, 1, 0, 0);
        for (int d = 0; d < 130; d++) {
            String ilk = null;
            for (int z = 0; z < 6; z++) {
                Calendar x = (Calendar) c.clone(); x.add(Calendar.DAY_OF_MONTH, d);
                x.set(Calendar.HOUR_OF_DAY, 8 + r.nextInt(16)); x.set(Calendar.MINUTE, r.nextInt(60));
                String q = bugunku(x, 8, 0);
                if (ilk == null) ilk = q; else gundeBir &= ilk.equals(q);
            }
            gunluk.add(ilk);
        }
        boolean tekrarYok = new java.util.HashSet<>(gunluk.subList(0, 124)).size() == 124;
        k("T8 130 gün benzetimi: gün içinde değişmez, 124 gün tekrar yok, 125. gün başa döner", gundeBir && tekrarYok && "MK-001".equals(gunluk.get(124)), gunluk.get(0) + "…" + gunluk.get(123) + " → " + gunluk.get(124));

        // 9. uygulama güncellendi, sıra değişti: kayıtlı soru kimliğiyle yeniden bulunur (aynı gün değişmez)
        String[] yeni = new String[IDS.length + 1];
        yeni[0] = "MK-YENI"; System.arraycopy(IDS, 0, yeni, 1, IDS.length);
        int kk = MerakKurali.konum(yeni, "MK-010", 9);
        int yok = MerakKurali.konum(yeni, "MK-SILINDI", 9);
        k("T9 güncellemede sıra değişse de kayıtlı soru kimliğiyle bulunur; silinen soruda eski konumdan devam", kk == 10 && yok == 9, kk + "," + yok);

        // 10. saat ayarı 23:30: yeni gün o saatte başlar
        gun = "2027-03-01"; id = "MK-005"; n = 4;
        String a1 = bugunku(t(2027, 3, 2, 23, 29), 23, 30), a2 = bugunku(t(2027, 3, 2, 23, 30), 23, 30);
        k("T10 saat 23:30 ayarlıyken: 23:29'da dünkü, 23:30'da yeni soru", "MK-005".equals(a1) && "MK-006".equals(a2), a1 + "," + a2);

        // 11. havuz boş: soru yok (bildirim gösterilmez)
        k("T11 yayında soru yoksa karar null (bildirim yok)", MerakKurali.karar("2027-01-01", 600, 480, "", 0, 0) == null, "");

        // 12. bildirim metni: index.html'deki yayındaki sorularla (kural.js sekmeyle ayrılmış dosya verir) — MerakBildirim aynı işlevleri kullanır
        if (a.length > 0) {
            try {
                List<String> L = java.nio.file.Files.readAllLines(java.nio.file.Paths.get(a[0]), java.nio.charset.StandardCharsets.UTF_8);
                int kotu = 0, genel = 0; String ornek = "";
                for (String s : L) {
                    String[] f = s.split("\t", -1); // id, sınıf etiketi, alan, soru, sınıf no
                    String e = MerakKurali.etiket(f[1], f[2]), g = MerakKurali.genis(f[3]);
                    String bek = ("0".equals(f[4]) ? "Genel Bilgi" : f[4] + ". Sınıf") + " · " + f[2];
                    if (!e.equals(bek) || !g.startsWith(f[3] + "\n") || !g.endsWith("Cevabı keşfetmek için dokun.") || f[3].length() > 140) kotu++;
                    if ("0".equals(f[4])) { genel++; if (ornek.isEmpty()) ornek = e; }
                }
                k("T12 bildirim etiketi ve genişletilmiş metin (" + L.size() + " yayındaki soru): “N. Sınıf · Alan”, müfredat dışında “Genel Bilgi · Alan”; soru ≤ 140 karakter", kotu == 0 && genel > 0 && L.size() > 100, "örnek: " + ornek + " · " + MerakKurali.etiket("9. Sınıf", "İslam Tarihi"));
            } catch (java.io.IOException e) { k("T12 bildirim metni dosyası okunamadı", false, e.toString()); }
        }

        // eşlik testi için örnekler (JS ile karşılaştırılır)
        StringBuilder E = new StringBuilder("[");
        Random q = new Random(62);
        String[] gunler = {"", "2026-12-31", "2027-01-01", "2027-01-02", "2027-02-28", "2028-02-29"};
        for (int i = 0; i < 400; i++) {
            String b = gunler[1 + q.nextInt(gunler.length - 1)], kg = gunler[q.nextInt(gunler.length)];
            int sd = q.nextInt(1440), st = q.nextInt(1440), kn = q.nextInt(300) - 50, boy = q.nextInt(6) == 0 ? 0 : 1 + q.nextInt(150);
            MerakKurali.Karar x = MerakKurali.karar(b, sd, st, kg, kn, boy);
            if (i > 0) E.append(',');
            E.append("[\"").append(b).append("\",").append(sd).append(',').append(st).append(",\"").append(kg).append("\",").append(kn).append(',').append(boy).append(',')
                    .append(x == null ? "null" : "{\"gun\":\"" + x.gun + "\",\"n\":" + x.n + ",\"yeni\":" + x.yeni + "}").append(']');
        }
        E.append(']');
        System.out.println("ESLIK " + E);
        System.out.println("JSON " + J.append(']'));
        System.out.println(ok + " geçti, " + hata + " kaldı");
        System.exit(hata == 0 ? 0 : 1);
    }
}
