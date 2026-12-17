# Din Kültürü Öğrenme Platformu: Google Play Tanıtım Videosu 3 (V62.21)

## Çıktı

| Dosya | Biçim | Süre | Kullanım |
|---|---|---|---|
| `dkab-tanitim-v62.21-16x9.mp4` | 1920×1080, 30 fps, H.264, AAC 256 kb/sn, 42,4 MB; ses −13,1 LUFS (tepe −1,0 dBFS) | 62 sn | Google Play mağaza girişi (YouTube'a yüklenir, bağlantısı Play Console'a yazılır) |

- **Ses:** yalnız müzik ve efekt. Tamamen kodla sentezlendi (`tools/tanitim/muzik3.py`); uygulamanın yapay zekâ ile üretilmiş müzikleri kullanılmadı.
- **Seslendirme yok** (bkz. 4. bölüm). Anlatım ekrandaki yazılarla yapılır; Google Play videoları zaten sessiz başlar.
- **Üretim:** `node tools/tanitim/kayit3.js` → `python3 tools/tanitim/muzik3.py` → `node tools/tanitim/render3.js` (önizleme: `--onizle 3.2,31,45`).

## 1. Kayıt yöntemi (dürüst not)

- Bütün uygulama ekranları **V62.21'in gerçek ekranlarıdır** (`index.html`), ama **başsız Chromium'da (Playwright) kaydedildi; gerçek telefonda/tablette alınmış ekran kaydı DEĞİLDİR.** Talimattaki APK + ekran kaydı bu oturuma ulaşmadı; ekranlar uygulamanın kendi işlevleri çağrılarak açıldı (`kayit3.js`).
- Telefon 390×844 (3×), yatay tablet 1280×800 (2×), dikey tablet 820×1180 (2×). 3B koridor ve Kütüphane WebGL'i SwiftShader (yazılım) ile çizildi.
- Yeni profil: takma ad “Elif”, 5. sınıf. Rehber baloncukları ve giriş ödülü kutlama penceresi kayıtta kapalı (görüntüyü örtmesin diye); uygulama bunları normalde gösterir.
- Ekran görüntülerinin içeriği değiştirilmedi; kurguda yalnız cihaz çerçevesi, yakınlaştırma/kaydırma, geçiş, dokunma işareti, vurgu çerçevesi ve yazı eklendi. Ekranlar kırpılmadan, cihaz çerçevesinin içinde tam gösterilir; yakın çekimler kamera yakınlaşmasıdır.
- **Tek yeniden çizilen öğe Android bildirimidir:** bildirimi telefon çizdiği için kullanıcının gerçek cihazdan aldığı görüntüdeki metinler (uygulama adı, “4. Sınıf · İslam Tarihi”, “DKAB Merak Köşesi”, soru, “Cevabı keşfetmek için dokun.”) ve uygulama simgesiyle aynen çizildi. Operatör adı, durum çubuğu ve hızlı ayarlar gibi kişisel ayrıntılar yok. Saat/tarih görüntüdeki gibi “16:14 · 17 Ara Per”.

## 2. Sahne planı

| Zaman | Sahne | Gerçek ekran (kayit3.js) | Ekran yazısı |
|---|---|---|---|
| 0,0–7,8 | **Merak Köşesi bildirimi** → dokunma → uygulama | bildirim (yeniden çizim), `m_kart` (MK-091 kartı), `m_bolum` (“Sütannesi Halime'nin yanında”, cevap işaretli) | “DKAB MERAK KÖŞESİ · Her gün bir merak sorusu.” / “Cevabı, dersin kendi metninde.” |
| 7,8–10,8 | Başlık | uygulama simgesi (`docs/play/simge-512.png`) | “Din Kültürü Öğrenme Platformu · 4–12. sınıf Din Kültürü ve Ahlak Bilgisi dersi için” |
| 10,8–17,6 | **Elmas ve Altın:** aynı konu yan yana | `k_elmas*`, `k_altin*` (“Namaz İbadeti ve Önemi”, iki telefon aynı anda kaydırılır) | “Aynı ders, iki farklı deneyim” · ELMAS / ALTIN |
| 17,6–21,2 | Arama | `a_0…a_5` (“namaz” harf harf) | “ARAMA · Konu, kavram, kişi: tek aramada.” |
| 21,2–27,4 | **Altın sınıf koridoru** | `c_koridor`, `c_yuru` (koridorda ilerleme), `c_kapi` (5. sınıf kapısı) | “ALTIN MOD · Her sınıf, bir kapının ardında.” |
| 27,4–40,6 | **Kavram Haritası** (en uzun bölüm, 13 sn) | `h_giris` → `h_harita` (ana kavram “ibadet”, 4. sınıf) → “selam”a dokunma → `h_neden` (Neden ilişkili? ders cümlesi) → `h_panel` (panel kaydırma) → “İlgili derse git” → `h_ders` (cümle işaretli) | “KAVRAM HARİTASI · Kavramlar arasındaki bağı gör.” / “NEDEN İLİŞKİLİ? · Bağlantının nedeni, ders metnindeki cümlesiyle.” / “İLGİLİ DERSE GİT · Tek dokunuşla o cümleye.” |
| 40,6–43,4 | Oyun türleri | `o_dunya`, `o_liste` (Altın Oyun Dünyası) | “OYUNLAR · Ders kayıtlarından kurulan oyunlar.” (uygulamanın kendi cümlesi) |
| 43,4–50,4 | **Kayıp Bilgeliğin Kütüphanesi** | `l_oda`, `l_don` (kamera dönüşü), `l_ipucu` (Okuma kürsüsü · Defter'e yazıldı), `l_bulmaca` (Mühürlü kapı) | “KAYIP BİLGELİĞİN KÜTÜPHANESİ · Odayı incele, ipuçlarını topla.” / “Ünitenin bilgileriyle mühürlü kapıyı aç.” |
| 50,4–57,6 | **Öğretmen Modu** | `t_kazanim` (10. hafta, 5.2.2) → “İçeriği aç” → `t_icerik` (ilgili konular) → `t_ders` (öğretmen görünümünde “Namazın Kılınışı”) | “ÖĞRETMEN MODU · Yıllık plandan derse üç adım.” + adımlar 1 Kazanım · 2 İlgili içerik · 3 Ders içeriği |
| 57,6–62,0 | Kapanış | uygulama simgesi | “Din Kültürü Öğrenme Platformu · Elmas · Altın · Öğretmen Modu · 4–12. SINIF” |

Geçişler: yakınlaşarak bulanıklaşan çıkış + küçükten gelen giriş + altın ışık süpürmesi; bildirime dokununca ışık patlaması; Merak kartından konuya sayfa kaydırma. Geometrik desen/yıldız motifi kullanılmadı.

## 3. Doğruluk denetimi

- Videodaki her özellik V62.21'de var ve kayıt sırasında çalıştı. Olmayan bir özellik gösterilmedi.
- “Resmî”, “MEB onaylı”, “en iyi”, “reklamsız” gibi iddialar yok (reklamsızlık şimdilik doğru ama AdMob ileride açılabileceği için videoya yazılmadı).
- Kavram Haritası'nda hiçbir ana kavramın doğrulanmış alt kavramı yok (uygulamadaki gerçek durum, “Henüz doğrulanmış alt kavram yok” kutusu ekranda görünür); video “dersle ilişkili kavramlar” bağını gösterir, alt kavram hiyerarşisi iddia etmez.
- Kütüphane bölümü 5. sınıf 2026 programı 1. ünite (V41'den beri var olan bölüm).

## 4. Seslendirme

Türkçe seslendirme için ücretsiz ve ticari kullanıma açık bir yapay ses bulunamadı: açık kaynak Piper'ın tek Türkçe sesi (`tr_TR-dfki-medium`) **CC BY-NC-SA 4.0 (ticari olmayan)** veriyle eğitilmiş; Google Play tanıtımında kullanmak lisansa aykırı olabileceği için kullanılmadı. Ücretli bulut sesleri kullanılmadı (kullanıcı kuralı). En iyi seçenek **kendi sesinizle kayıt**: telefonda sessiz bir odada aşağıdaki metni okuyup ses dosyasını gönderirseniz müzikle karıştırılıp video yeniden üretilir (`render3.js --ses karisim.wav`).

Önerilen metin (ekrandaki yazılarla aynı; sakin, abartısız okuma; her satır kendi zaman aralığına sığar):

| Zaman | Okunacak |
|---|---|
| 0,8–3,8 | Her gün bir merak sorusu. |
| 4,6–7,6 | Bildirime dokun; cevap, dersin kendi metninde. |
| 8,2–10,6 | Din Kültürü Öğrenme Platformu. |
| 11,2–17,2 | Aynı ders, iki farklı deneyim: sade Elmas, atmosferli Altın. |
| 17,9–21,0 | Konu, kavram ya da kişi; hepsi tek aramada. |
| 21,6–27,0 | Altın Mod'da her sınıf, koridordaki bir kapının ardında. |
| 28,0–32,2 | Kavram Haritası, kavramlar arasındaki bağı gösterir. |
| 32,8–36,6 | Bir bağlantıya dokun; neden ilişkili olduğunu ders metnindeki cümlesiyle gör. |
| 37,2–40,4 | Tek dokunuşla o cümleye geç. |
| 40,8–43,2 | Oyunlar, ders kayıtlarından kurulur. |
| 43,8–50,2 | Kayıp Bilgeliğin Kütüphanesi'nde odayı incele, ipuçlarını topla, mühürlü kapıyı aç. |
| 50,8–57,2 | Öğretmen Modu'nda kazanımdan ilgili içeriğe, oradan ders anlatımına üç adımda geç. |
| 58,0–61,5 | Din Kültürü Öğrenme Platformu. |

Karıştırma (ses dosyası `ses.wav` gelince; müzik konuşma sırasında kısılır):
`ffmpeg -i tools/tanitim/.ses/muzik3_16x9.wav -i ses.wav -filter_complex "[1:a]asplit[v][k];[0:a][k]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[m];[m][v]amix=inputs=2:weights=1 1.6:normalize=0" tools/tanitim/.ses/karisim3.wav` → `node tools/tanitim/render3.js --ses tools/tanitim/.ses/karisim3.wav`

## 5. Google Play'e koyma

1. Videoyu YouTube'a yükleyin (Herkese açık ya da **Liste dışı**; Özel olmaz). Reklamları kapalı, yaş sınırı yok. “Çocuklar için yapıldı mı?” sorusu sizin kararınız (uygulama 4–12. sınıflar için).
2. Play Console › Ana mağaza girişi › **Video** alanına YouTube bağlantısını yapıştırın. Kapak olarak tanıtım görseli (`docs/play/tanitim-1024x500.png`) kullanılır.
3. Bu adımlar Play Console ve YouTube'da sizin yapacağınız işlerdir; bu oturumdan yapılmadı.
