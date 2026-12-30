# Düzeltme listesi (kapalı test sonrası)

Kayıt: 27 Aralık 2026 · Sürüm V62.22 · **Hiçbiri henüz düzeltilmedi.** Kullanıcı yaklaşık 14 gün sonra düzeltme isteyecek.
Ekran görüntüleri (test telefonları): `docs/duzeltme/`.

## Ortak neden (doğrulandı)
Android WebView, telefonun **yazı boyutu** ayarını kendiliğinden uygular (`AwSettings`: `fontScale × 100` → `SetTextZoomFactor`); `MainActivity` `setTextZoom` çağırmıyor. Bütün yazılar (px dahil) büyür, kutuların sabit px ölçüleri büyümez. Görüntüler ~411 px genişlikte yazı ~1,5–1,6 kat iken birebir yeniden oluştu; 1 katta 2. madde dışında sorun yok. Eski testler yazı ölçeğini hiç denemiyordu.

## Maddeler
1. **Merak Köşesi bildirimi.** İzin yalnız ayarlardan açılıyordu; V62.22 ilk açılışta soruyor (`V62.Izin22`). Yapılacak: Play'deki sürüm V62.21 mi V62.22 mi öğren; gerçek telefonda izin → bildirim akışını doğrulat. Kullanıcı yeni bir belirti yazmadı.
2. **Zihin Sandığı (Kelime avı): nasıl oynandığı anlaşılmıyor** (`1-harf-tablosu.jpg`). İlk bildirim “harflere dokunulamıyor”du; kullanıcı sonra “bu sefer oldu, anladı” dedi → dokunma çalışıyor, sorun **yönerge**: ilk harfe dokununca yalnız çerçeve çıkıyor, sözcük ancak SON harfe de dokununca (ya da sürükleyince) bulunuyor; büyük yazıda bunu anlatan cümle ve uyarı satırı ekranın dışında kalıyor. Yapılacak: yönergeyi kısalt, ilk harf seçilince tablonun yanında “Şimdi son harfe dokun” de, ilk açılışta kısa örnek göster. Ek: parmak ~17 px'ten çok kayarsa dokunma iki harflik yanlış deneme sayılıyor (benzetimde 20 px'te doğrulandı) — kısa kaymayı dokunma say.
3. **Ayarlar sekmeleri üst üste** (`2-ayarlar.jpg`). `.a47-sek` `minmax(96px,1fr)` + `white-space:nowrap`: “Öğrenme alanı”, “Ses ve müzik”, “Ders Atmosferi” sütuna sığmıyor. 360 px ekranda **normal yazıda da** iki sekme (Öğrenme alanı, Ders Atmosferi) taşıyor. İki modda aynı.
4. **Kavram haritası yazıları üst üste** (`3-kavram-haritasi.jpg`). `KMAP.layout` dikey düzende yükseklikler sabit px: `#th` 30, `#ph` 84 (gereken 1,5 katta 126), kök 236, ilişkili kart 62. V62.11'de yalnız `basPay` ölçülür yapılmıştı; aynı yöntem `#th`, `#ph`, kök ve kartlara da gerekli. Ayrıca “Henüz doğrulanmış alt kavram yok…” kutusu öğrenci ekranında editör iş akışı dili (gösterilsin mi: kullanıcı kararı).
5. **Zirve Yarışı ekranı yana kayıyor, sayılar kutudan taşıyor** (`4-zirve-yarisi.jpg`). `.ao53-merdiven` `repeat(5,1fr)` — sütun “16.000/32.000” yazısından küçülemiyor; 1,6 katta sayfa 411 yerine 462 px. Sayfa taşınca Android görünümü iki yönde kaydırıyor (üst çubuk da bu yüzden kesik). 360 px'te 1,3 katta başlıyor.
6. **Üst çubuk** (1, 3, 4. görüntü): “4. Sınıf Merkezi” iki satıra iniyor, “Mod” düğmesi kesiliyor (`#p39bar .p39-bb`).
7. **Altın Profilim** 1,6 katta 419/411 px taşıyor (`#bn50` alt menü) — kullanıcı bildirmedi, taramada çıktı.

8. **Zihin Sandığı ipuçları yetersiz / belirsiz** (`5-zihin-sandigi-ipucu.jpg`; kullanıcı: “hicret demiş, hicret ne, çok manaya gelir, başka da var öyle”). Neden: ipuçları konu tablolarının hücrelerinden otomatik alınmış; tablonun başlığı (“Şehir”, “Yeri”, “Nasıl yapılır?”) kaybolunca tek kelime kalmış. 13 oyundaki 90 ipucunun hepsi okundu; **29'u düzeltilmeli** (9 oyun). Aşağıdaki değerlendirme elle yapıldı.
   - **Cevap bulunamaz ya da yanıltıcı (16):**
     - 4. sınıf Hz. Muhammed'i Tanıyalım: MEDİNE ← “Hicret” · MEKKE ← “İlk vahyin gelişi” · GENÇLİK ← “Mekke halkı”
     - 5. sınıf Mimarimizde Dinî Motifler: ŞEREFE ve KUBBE ← “Dışarıda” · MİNBER ve MİHRAP ← “İçeride” · ŞADIRVAN ← “Avluda”
     - 5. sınıf Namaz: KENDİSİ ← “Disiplin, zaman yönetimi” · BAYRAM ← “Ramazan ve Kurban bayramının ilk günü” · VAKİT ← “Namazın vakti içinde olmak” (son ikisinde cevap ipucunun içinde)
     - 5. sınıf Allah İnancı: KAYNAĞI ← “Allah'ın verdiği bir nimettir” · MEKAN ← “Yerde ve gökte olup biten her şey”
     - 5. sınıf Kur'an-ı Kerim: DÜŞÜNDÜRÜR ← “Aklı kullanmaya çağırır”
     - 7. sınıf Yaşayan Dünya Dinleri: KAYNAĞI ← “Allah'ın İsrailoğulları'na Hz. Musa aracılığıyla bildirdiği din (Musevilik)”
     - 8. sınıf Kader İnancı: ÖRNEK ← “Yer çekiminin bulunması…”
   - **Doğru ama çok kısa/zayıf (13):** NAMAZ ← “Kılınır”, ZEKAT ← “Verilir” (4. ve 5. sınıf), ORUÇ ← “Tutulur” (4), TUTULUR ← “Oruç nasıl yapılır?” (5), KISSALAR, İNANÇ ← “İman esasları” (5), ZEBUR/İNCİL/TEVRAT ← yalnız peygamber adı (6), SEMBOLLER (7), ÇALIŞMAMAK (8).
   - **KAYNAĞI, KENDİSİ, ÖRNEK, GENÇLİK, DÜŞÜNDÜRÜR, ÇALIŞMAMAK** gibi kavram olmayan sözcükler yerine aynı ünitenin gerçek kavramları konmalı.
   - Aynı kaynaktan gelen **Kavram Köprüsü (eşleştirme)** oyunlarında da belirsiz çiftler var: ünite geneli oyunlarda bağlamı kaybolmuş sıra numaraları (“6 — Kuba” 7. sınıf U04, “4 — Şahitlik” 5. sınıf U02), “Kubbe — Dışarıda”, “Mihrap — İçeride”, “Medine — Hicret”, “Kader — Takdir”. Tam liste: `docs/duzeltme/SORU_INCELEME.md`.
   - Kural: yeni ipucu konunun kendi anlatımına dayanmalı (kaynakta olmayan bilgi yok), tek cevabı olmalı, cevabı içermemeli, tek başına okununca anlaşılmalı. Oyun kimlikleri ve `dk2.gscore` değişmez. Derlemeye denetim ekle (en az üç sözcük, cevabı içermez, aynı oyunda aynı ipucu iki kez geçmez).

9. **Çok basit, belirsiz ya da hatalı sorular** (kullanıcı: “böyle çok basit düzeyde sorular varsa incele, not et”). 723 soru, 672 kart ve oyunların kendi içerikleri okundu; ayrıntı ve kimlikler **`docs/duzeltme/SORU_INCELEME.md`**. Özet, öncelik sırasıyla:
   - **Yanlış/bozuk:** `Q25-TPC-5-4-03-04` anlamı ters (“yalnız hissetmemizi”); Ben Kimim 8. sınıf Hz. Şuayb ipucu ters okunuyor; `GM28-TPC-5-5-02-grup` üç aynı kart, çözülemez; Eksik Kelime'de 19 cümlede “Iftar, Imsak…” yazımı, 7 yarım cümle; birkaç yazım hatası ve kartta editör notu.
   - **Doğru cevabı yanlış sayan oyun** (kullanıcı bildirdi): 4. sınıf Sevgi ve Saygı gruplandırmasında “Yardımlaşırız” yalnız Komşu kutusunda kabul ediliyor; aile ve arkadaş için de doğru. Benzeri 3 oyunda daha var.
   - **Çok kolay 93 soru** (en çok eski 4. ve 5. sınıf soruları; ör. “Kur'an'ın açıkladığı konulardan değildir → Bir futbol maçının skoru”).
   - **Ele veren kalıplar:** 493/723 soruda doğru şık en uzun şık; Olayı Sırala'nın 10/14 oyununda sıra numarası kartta yazılı; Eksik Kelime'de şıklar alakasız, 28 oyunda aynı cevap tekrarlanıyor.
   - **Tek başına anlaşılmayan:** 20 soruda “(Konu: …)” etiketi, 45 soruda “metne/kitaba göre”; 124 kart tablo başlığı gibi yazılmış.

10. **Harf Avı: ipucu yarıda kesiliyor** (`6-harf-avi-kesik-ipucu.jpg`; kullanıcı: “metnin devamı yok”; örnek MÜMİN “…onları kötülükl…”). Neden (doğrulandı): `V53.Oyun.Harf.ipucu` (`tools/v53/v530_oyun.js`) ipucunu 180 harfte, kelime 70. harften sonraysa başından da keser; sözcüğün ortasından bile böler. Telefonun yazı boyutuyla ilgisi yok, her telefonda olur. Kaynaktaki cümleler tam (en uzunu 317 harf). 4–12. sınıf havuzlarındaki 477 ipucunun **143'ü** kesik (117'si başından, 39'u sonundan, 13'ü iki yandan). Yapılacak: kesmeyi kaldır, tam cümleyi göster; uzun cümlede yalnız cümle/noktalı virgül sınırından kısalt. Aynı taramada çıkanlar:
   - **Cevap ipucunda açık yazıyor (14):** Türkçe İ/ı ve şapkalı harf eşleşmediği için gizlenmiyor. 4: ÂMENTÜ · 5: İHLAS · 7: İTİKAT, BİLİNÇ · 8: BİLİNÇ · 9: İMAN, İBADET, İHLAS, İFFET · 10: İTİKAT, HUDUS · 11: İYİLİK · 12: İCMA, İÇTİHAT.
   - **İpucu kelimeyle ilgisiz (4):** 8 MALİ (“malının”), 11 AYİN (“ayının”), 11 DOGMA (“doğmayı”), 12 SAKİN: kelime başka bir sözcüğün içinde bulunmuş.
   - **Başka sözcüğün içi gizleniyor:** 11 İLİM → “b▢▢▢▢sel”; eşleşme sözcük başından olmalı.
   - **İpucu hiç yok (27):** yalnız “Ders kitabındaki bir kavram.” yazıyor (ör. 5 CÖMERT, ŞÜKÜR, TUFAN; en çok 8. sınıf, 8 kelime).
   - **İpucu yalnız başlık (15):** ör. 4 HELAL ve GÜNAH ← “Sevap, günah, helal, haram”; 4 GÜVEN ← “Selam: ▢ ve barış dileği”.
   - 12 TARİKAT ipucunda “kitabın okunamayan sayfalarındadır” üretim notu görünüyor (V62.18 kuralına aykırı).
   - Büyük yazıda ipucu + tahmin satırları ekranı dolduruyor, harf tuşları aşağıda kalıyor.
   - Metnin yarıda kesildiği başka yerler: Ben Kimim (5) ve Eksik Kelime (7) “Hz.”de kesik (9. madde); Kavram Haritası/Bağlantılar konu önizlemesi 220 harfte kesik (kodda görüldü, ekranda denenmedi). Arama sonuçlarındaki “…” önizlemedir, dokununca tamamı açılır.

11. **Diğer oyunların soruları** (Hatayı Bul, Kütüphane, Sınıf Dünyaları, Zamanın İzinde, Harf Halkası, Beni Bul!, Gizli Bilgin, Gizemli Şahsiyet, Kelimeyi Anlat Bakalım, Zirve Yarışı, Bilgi Arenası, Merak Köşesi) — ayrıntı `docs/duzeltme/SORU_INCELEME.md` 6. bölüm. Önce şunlar:
   - Zamanın İzinde 4. sınıf: “4–6 yaş” ekranda “6 yaş”, “6–8 yaş” ekranda “8 yaş” yazıyor (kod hatası, ekranda görüldü).
   - Harf Halkası: üç soruda ipucu yeri boş (6 ve 9 “meal”, 10 “tefsir”; ekranda görüldü); ipuçları kelimeyi tanımlamıyor.
   - Kütüphane: rafı “1, 2, 3, 4” olan ya da iki cevabı doğru olan bulmacalar.
   - Sınıf Dünyaları ve Zamanın İzinde: öğrenciye “kitapla teyit edilmelidir”, “Kaynak: … PDF s.” görünüyor (ekranda görüldü).
   - Hatayı Bul: yanlış kart cümle uyumundan belli oluyor.
   - Gizemli Şahsiyet'te toplam 7 kişi var; 4. sınıfta hiç zor soru yok.
   - Merak Köşesi: MK-234 ve MK-G03'ün cevabı virgülle, yarım bitiyor.

12. **Okuma notları ve ders metniyle karşılaştırma** (kullanıcı: “ders notlarından bağımsız inceleme”). 447 okuma notu tek tek okundu; soru, kart ve eşleştirmeler ders metniyle karşılaştırıldı — ayrıntı `docs/duzeltme/SORU_INCELEME.md` 7. bölüm. Okuma notları dersin kendi paragrafları olduğu için **önce ders düzeltilmeli.** Özet:
   - Kütüphane ve Sınıf Dünyaları notlarında 18 tablonun yalnız ilk 3 satırı çıkıyor (“Dört büyük ilahi kitap” notunda Kur'an-ı Kerim yok).
   - Ders ekranında üretim notu kalmış (ekranda görüldü): 54 konunun Kodlama sekmesinde “kodlama gerekmiyor”, 15 konuda “doğrulanmalıdır / teyit edilmelidir / eklenmelidir”.
   - `TPC-6-3-02` merhamet ile şefkati iki yerde farklı anlatıyor; birkaç bilgi (Nepal, Hindistan nüfusu, oruç kazası) öğretmen denetimi istiyor.
   - 18 konuda kitaptaki etkinliği anlatan, kitabı görmeyene anlamsız paragraf var.
   - “Yardımlaşma” bulgusunu ders de doğruluyor: kardeşler için de yazıyor.
   - İpuçlarını yazarken kullanılacak ders tanımları: `docs/duzeltme/TANIM_KAYNAKLARI.md`.

13. **İstek: oyun görselleri canlansın** (`7-oyun-dunyasi-kartlari.jpg`, `8-oyun-turleri-kartlari.jpg`; kullanıcı, 30 Aralık 2026: “gif tarzı olabilir… çocukların ilgisini çeken… oyunun kendi içeriğiyle ilgili dikkat çekici bir görsel”). Hata değil, tasarım isteği. Bugün kartlarda ince çizgili, durağan ve soluk simgeler var (`tools/v56/v560_oyun.js` `IL`); oyun türü kartlarında da yalnız beyaz simge. Yapılacak: her kart, **oyunun nasıl oynandığını 2–4 saniyede gösteren renkli, hareketli küçük bir sahne** olsun.
   - **Oyun Dünyası** (13 kart):
     - Beni Bul!: büyüteç gezer, üç ipucu kartı sırayla açılır, soru işareti ampule döner.
     - Gizemli Şahsiyet: kapalı bir kitap ve perde; ipuçları açıldıkça perde aralanır, arkasından yine “?” çıkar (yüz ya da insan çizilmez).
     - Harf Halkası: harfler halkada sırayla yanar, biri yeşil olur.
     - Harf Avı: boş kutulara harfler zıplayarak yerleşir, kelime tamamlanınca parlar.
     - Çark Çevirme: renkli çark döner, yavaşlar, ibre bir dilimde durur.
     - Zirve Yarışı: basamaklar tek tek yanar, tepede bayrak dalgalanır.
     - Bilgi Arenası: kupa parlar, iki puan sütunu yarışır.
     - Kelimeyi Anlat Bakalım: iki konuşma balonu; yasak kelimenin üstü çizilir, kum saati akar.
     - Gizli Bilgin: üç kart döner, biri “?” kalır.
     - Sınıf Dünyaları: o sınıfın kendi dünyası (4. sınıfta Işık Bahçesi: ışıklar yanar, kapı aralanır); her sınıfta ayrı sahne.
     - Kayıp Bilgeliğin Kütüphanesi: raftan kitap çıkar, mühür açılır, içinden ışık süzülür.
     - Zamanın İzinde: olay kartları zaman çizgisinde yer değiştirip doğru sıraya girer.
     - Bilgi Laboratuvarı: şişe kabarcıklanır, iki kart eşleşip birleşir.
   - **Oyun türleri** (12 kart): Kavram Köprüsü iki parça birleşir · Doğru cevabı bul şıklardan biri yeşil yanar · Gruplandırma kart kutuya düşer · Sıralama basamaklar yer değiştirir · Çark döner · Zihin Sandığı harf tablosunda kelime çizilir · Kelimeyi Anlat yasak kelime çizilir · Beni Bul! ipucu açılır · Hata Avcısı büyüteç yanlış kelimeyi yakalar · Eksik Kelime sözcük boşluğa oturur · Eleme Turu yanlış şıklar düşer · Zaman Yolculuğu noktalar çizgide sıralanır.
   - **Oyunun içinde:** girişte aynı sahnenin büyüğü (nasıl oynandığını da anlatır → 2. maddeye de çözüm); doğru cevapta kısa kutlama, yanlışta yumuşak sallanma; bölüm sonunda oyuna özel bitiş sahnesi. Sahnedeki kelimeler o sınıfın gerçek kavramlarından seçilir, uydurulmaz.
   - **Yöntem:** GIF dosyası değil, uygulamanın içinde çizilen hareketli görsel (SVG + CSS; yalnız `transform`/`opacity`). GIF bulanık olur, gece görünümüne uymaz ve uygulamayı büyütür.
   - **Kurallar:** yalnız ekranda görünen kart oynar (`V60.Duzen` `.gor61` yöntemi) ve birkaç turdan sonra durur; Ayarlar › Hareket kapalıysa ya da telefon “hareketi azalt” diyorsa durağan kare görünür; peygamber ve dinî şahsiyet çizilmez, haç/artı, altı köşeli ve geometrik yıldız deseni yok; büyük yazıda (1,6 kat) kart taşmaz; Elmas'ta Altın rengi kullanılmaz; kaydırma akıcılığı ölçülür (`tools/v60_1/olcum/kaydirma.js`).
   - **Renk:** kullanıcı “renkleri bol bol olsun” dedi → kart baştan başa renkli sahne, altta oyunun kendi renginde koyu şerit ve beyaz yazı; ortak sevimli karakter (sarı, yüzlü ışık topu) her kartta.
   - **Sıra:** 3 örnek kart (Çark Çevirme, Harf Avı, Zirve Yarışı) hazır, uygulamaya eklenmedi: `tools/oyun_kart/ornek.html` (tarayıcıda canlı oynar), video `docs/duzeltme/ornek-oyun-kartlari.mp4` (`node tools/oyun_kart/ornek.js`). Kullanıcı beğenirse kalanlar aynı tarzda yapılır. Uygulamaya girerken: kart 98 px yerine 186 px → liste uzar (telefonda iki sütunlu düzeni de dene); gece görünümü, büyük yazı ve gerçek telefonda akıcılık henüz denenmedi.

## Düzeltirken
- Yazı boyutunu uygulamada kilitlemek (`setTextZoom(100)`) hepsini gizler ama büyük yazıya ihtiyacı olanı zorlar; önce yerleşimi düzelt, gerekirse üst sınır (ör. %130) koy — kullanıcıya sor.
- Denetim: `python3 tests/buyuk_yazi/yap.py` → `node tests/buyuk_yazi/dene.js 1.6 411` (benzetim; gerçek cihaz değil). 360 ve 411 px, 1 / 1,3 / 1,6 / 1,8 kat.
- Taranan: ana ekranlar ve her oyun türünden birer oyun, 411 px, 1 / 1,3 / 1,6 kat, Gündüz. Taranmayan: Öğretmen Modu, Kütüphane, Zamanın İzinde, alt pencereler, gece görünümü, tablet.
