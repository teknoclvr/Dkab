# Düzeltme listesi (kapalı test sonrası)

Kayıt: 27 Aralık 2026 · Sürüm V62.22 · **Hiçbiri henüz düzeltilmedi.** Kullanıcı yaklaşık 14 gün sonra düzeltme isteyecek.
Ekran görüntüleri (test telefonları): `docs/duzeltme/`.

## Ortak neden (doğrulandı)
Android WebView, telefonun **yazı boyutu** ayarını kendiliğinden uygular (`AwSettings`: `fontScale × 100` → `SetTextZoomFactor`); `MainActivity` `setTextZoom` çağırmıyor. Bütün yazılar (px dahil) büyür, kutuların sabit px ölçüleri büyümez. Görüntüler ~411 px genişlikte yazı ~1,5–1,6 kat iken birebir yeniden oluştu; 1 katta 2. madde dışında sorun yok. Eski testler yazı ölçeğini hiç denemiyordu.

## Maddeler
1. **Merak Köşesi bildirimi.** İzin yalnız ayarlardan açılıyordu; V62.22 ilk açılışta soruyor (`V62.Izin22`). Yapılacak: Play'deki sürüm V62.21 mi V62.22 mi öğren; gerçek telefonda izin → bildirim akışını doğrulat. Kullanıcı yeni bir belirti yazmadı.
2. **Kelime avı / Zihin Sandığı: harflere dokunulamıyor** (`1-harf-tablosu.jpg`, `GI.wordsearch.bind`). **NEDEN KESİN DEĞİL — yeniden oluşturulamadı.** Benzetimde gerçek dokunma olayıyla 1–2 kat yazıda, 360 ve 411 px'te, ekran yana kaymışken de çalıştı. Olasılıklar:
   - Parmak ~17 px'ten çok kayıp komşu harfe geçerse dokunma “sürükleme” sayılıyor, iki harflik yanlış deneme oluyor, harf seçilmiyor (benzetimde 20 px'te doğrulandı).
   - İlk harfe dokununca yalnız çerçeve çıkıyor; sözcük ancak son harfe de dokununca bulunuyor. Büyük yazıda bunu anlatan yönerge ve uyarı satırı ekranın dışında kalıyor.
   - O telefona özgü WebView sürümü.
   Sorulacak: telefon modeli, Android sürümü, dokununca yeşil çerçeve çıkıyor mu, ekran videosu.
3. **Ayarlar sekmeleri üst üste** (`2-ayarlar.jpg`). `.a47-sek` `minmax(96px,1fr)` + `white-space:nowrap`: “Öğrenme alanı”, “Ses ve müzik”, “Ders Atmosferi” sütuna sığmıyor. 360 px ekranda **normal yazıda da** iki sekme (Öğrenme alanı, Ders Atmosferi) taşıyor. İki modda aynı.
4. **Kavram haritası yazıları üst üste** (`3-kavram-haritasi.jpg`). `KMAP.layout` dikey düzende yükseklikler sabit px: `#th` 30, `#ph` 84 (gereken 1,5 katta 126), kök 236, ilişkili kart 62. V62.11'de yalnız `basPay` ölçülür yapılmıştı; aynı yöntem `#th`, `#ph`, kök ve kartlara da gerekli. Ayrıca “Henüz doğrulanmış alt kavram yok…” kutusu öğrenci ekranında editör iş akışı dili (gösterilsin mi: kullanıcı kararı).
5. **Zirve Yarışı ekranı yana kayıyor, sayılar kutudan taşıyor** (`4-zirve-yarisi.jpg`). `.ao53-merdiven` `repeat(5,1fr)` — sütun “16.000/32.000” yazısından küçülemiyor; 1,6 katta sayfa 411 yerine 462 px. Sayfa taşınca Android görünümü iki yönde kaydırıyor (üst çubuk da bu yüzden kesik). 360 px'te 1,3 katta başlıyor.
6. **Üst çubuk** (1, 3, 4. görüntü): “4. Sınıf Merkezi” iki satıra iniyor, “Mod” düğmesi kesiliyor (`#p39bar .p39-bb`).
7. **Altın Profilim** 1,6 katta 419/411 px taşıyor (`#bn50` alt menü) — kullanıcı bildirmedi, taramada çıktı.

## Düzeltirken
- Yazı boyutunu uygulamada kilitlemek (`setTextZoom(100)`) hepsini gizler ama büyük yazıya ihtiyacı olanı zorlar; önce yerleşimi düzelt, gerekirse üst sınır (ör. %130) koy — kullanıcıya sor.
- Denetim: `python3 tests/buyuk_yazi/yap.py` → `node tests/buyuk_yazi/dene.js 1.6 411` (benzetim; gerçek cihaz değil). 360 ve 411 px, 1 / 1,3 / 1,6 / 1,8 kat.
- Taranan: ana ekranlar ve her oyun türünden birer oyun, 411 px, 1 / 1,3 / 1,6 kat, Gündüz. Taranmayan: Öğretmen Modu, Kütüphane, Zamanın İzinde, alt pencereler, gece görünümü, tablet.
