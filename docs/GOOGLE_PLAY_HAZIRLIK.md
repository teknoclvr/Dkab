# Google Play'e yükleme rehberi (V62.15)

Bu rehber, uygulamayı Google Play'de yayımlamak için **sizin** Play Console'da yapacağınız adımları sırayla anlatır. Kod tarafındaki denetimin sonucu `docs/V62.15_rapor.md` dosyasındadır: teknik kontrol 7. bölümde, kalan engeller 12. bölümde.

> **Not:** Play Console'da, Google Cloud'da ya da GitHub ayarlarında hiçbir şey yapılmadı. Aşağıdakilerin hepsi sizin yapacağınız işlemlerdir.

**V62.14 rehberinden farklar**
- **Ad:** Uygulamanın adı her yerde **Din Kültürü Öğrenme Platformu**. Telefondaki ad, sayfa başlığı, telif satırı ve gizlilik sayfası aynı adı kullanır.
- **Ekran görüntüleri ve tanıtım görseli** V62.15 ekranlarıyla yenilendi.
- **YouTube:** Gizlilik metnindeki YouTube anlatımı düzeltildi. Uygulamada gömülü video yok; yalnız “Duaları Dinleyelim” düğmesi YouTube'u dışarıda açar.
- **Analiz kodu:** Kullanılmayan ölçüm ve sunucu isteği kodu çıkarıldı.

## 0. Önce: sayfalar yayında mı? (ZORUNLU)

Play, gizlilik politikası adresinin açılmasını ister. Uygulamanın içerik güncellemesi de aynı siteden okunur.

- **Şu anki durum:** `main` dalı eski sürümde (V52.0). `gizlilik.html`, `kullanim-kosullari.html`, `hesap-silme.html` ve `icerik/` klasörü yalnız `claude/uygulama-gorunurlugu-nfjhxv` dalında.
- **Yapılacak:** İki yoldan birini seçin.
  - Bu dalı `main`'e birleştirin. İsterseniz birleştirme isteğini (PR) ben hazırlarım.
  - Ya da GitHub › depo › Settings › Pages bölümünde yayın kaynağını bu dala çevirin.
- **Kontrol:** Sonra şu üç adresi tarayıcıda açın:
  - `https://thrclvr1.github.io/Thrclvr/gizlilik.html`
  - `https://thrclvr1.github.io/Thrclvr/kullanim-kosullari.html`
  - `https://thrclvr1.github.io/Thrclvr/hesap-silme.html`
- **Ayrı bir politika deposu kullanıyorsanız:** `yayin/gizlilik-sitesi/` klasörünün içeriğini oraya kopyalayın. Klasörde üç sayfa var: `index.html`, `kullanim-kosullari.html`, `hesap-silme.html`.

## Hazır dosyalar

| Ne | Dosya / adres | Play Console'da nereye |
|---|---|---|
| Uygulama paketi (AAB) | `apk/play/din-kulturu-v62.15.aab` — versionCode 6215, sürüm adı 62.15, hedef API 36 (Android 16), en düşük API 24 | Test ya da Üretim › Yeni sürüm |
| Uygulama simgesi 512×512 | `docs/play/simge-512.png` | Mağaza girişi › Grafikler |
| Tanıtım görseli 1024×500 | `docs/play/tanitim-1024x500.png` (yeni adla) | Mağaza girişi › Grafikler |
| Telefon ekran görüntüleri (8 adet, 1080×1920) | `docs/play/ekran/01-mod-secimi.png` … `08-koleksiyon.png` (V62.15) | Mağaza girişi › Telefon ekran görüntüleri |
| Gizlilik politikası | `https://thrclvr1.github.io/Thrclvr/gizlilik.html` | Uygulama içeriği › Gizlilik politikası |
| Kullanım Koşulları ve Fikrî Mülkiyet Hakları | `https://thrclvr1.github.io/Thrclvr/kullanim-kosullari.html` | Zorunlu değil; tam açıklamanın sonuna yazılabilir |
| Hesap ve veri silme | `https://thrclvr1.github.io/Thrclvr/hesap-silme.html` | Veri güvenliği › veri silme (sorulursa) |

**Görselleri yeniden üretmek için:**
1. `node tools/v62_15/play/magaza.js` (ekran görüntüleri)
2. `python3 tools/v62_15/play/gorsel.py` (simge ve tanıtım görseli)
3. Ardından `python3 tools/v62_15/envanter.py` (lisans envanterindeki dosya özetleri)

Telefonunuzdan çektiğiniz gerçek ekran görüntülerini de kullanabilirsiniz.

**Görsel içeriği hakkında not:** Mod seçim ekranı görüntüsünde ChatGPT ile üretilmiş kütüphane görseli var. Simgede de kaynağı depoda belgelenmemiş amblem var. Ayrıntı için `kaynaklar/lisans-envanteri/README.md` dosyasına bakın (R3, R7).

## 1. Geliştirici hesabı

1. https://play.google.com/console adresinden Google hesabınızla kaydolun. Kayıt sırasında şunlar istenir:
   - tek seferlik kayıt ücreti
   - kimlik doğrulaması
   - telefon doğrulaması
2. Hesap türünü seçin. Kendi adınıza yayımlayacaksanız **Kişisel**, bir kurum adına yayımlayacaksanız **Kuruluş** seçilir.
3. **Kapalı test (kişisel hesaplar):** Google'ın yardım sayfasına göre 13 Kasım 2023'ten sonra açılan kişisel hesaplarda üretime çıkmadan önce kapalı test gerekir.
   - En az **12 test kullanıcısı**, **14 gün kesintisiz** katılmış olmalıdır.
   - Kuruluş hesaplarında bu koşul yoktur.
   - Kurallar değişebilir; kesin adımları Play Console › Kontrol paneli gösterir.
   - Test kullanıcılarının Gmail adreslerini listeye siz eklersiniz. Bu adresleri bana yazmayın.

## 2. Uygulama oluştur

- **Uygulama adı:** `Din Kültürü Öğrenme Platformu` (29 karakter; sınır 30). Telefondaki ad da aynı. Ana ekranda uzun ad kısaltılarak görünebilir.
- **Varsayılan dil:** Türkçe – tr-TR.
- **Tür:** Uygulama.
- **Fiyat:** Ücretsiz.
- **Beyanlar:** Geliştirici Program Politikaları ve ABD ihracat yasaları kutularını işaretleyin.

## 3. Mağaza girişi

**Kısa açıklama** (en çok 80 karakter):
```
4–12. sınıf Din Kültürü: dersler, testler, oyunlar. Çevrimdışı ve reklamsız.
```

**Tam açıklama** (en çok 4000 karakter):
```
Din Kültürü Öğrenme Platformu, Din Kültürü ve Ahlak Bilgisi dersi için 4–12. sınıf öğrencilerine yönelik bir öğrenme uygulamasıdır. İçerik öğretim programlarına ve ders kitaplarına dayanır. Hesap açmadan, internetsiz ve reklamsız kullanılır.

İKİ ÖĞRENME ALANI
• Elmas: sade ve hızlı
• Altın: okul koridorları, sınıf merkezleri, keşif haritası ve oyun dünyaları
• İçerikler ve ilerleme kaydı iki alanda aynı

DERSLERİM
• 4’ten 12’ye kadar her sınıfın üniteleri ve konuları
• 2026 Türkiye Yüzyılı Maarif Modeli ve 2018 programı ayrı ayrı
• Her konuda Öğren, Pekiştir, Kendini Dene: anlatım, özet, kavram kartları, mini test

OYUNLAR
• Konulara bağlı etkinlik oyunları: eşleştirme, sıralama, boşluk doldurma, Çark Çevirme ve daha fazlası

SURELER VE DUALAR · DKAB MERAK KÖŞESİ
• Arapça metin, okunuş ve meal
• Her gün bir merak sorusu (isteğe bağlı bildirim)

ÖĞRETMENLER İÇİN
• Yıllık plana göre haftalık konu listesi; kendi yıllık plan dosyanı (Excel/CSV) ekleme
• E-postayla sorun bildirme

GİZLİLİK
• Hesap ve giriş yok; reklam, analiz ve uygulama içi satın alma yok
• Öğrenme kayıtların yalnız telefonunda saklanır, kimseye gönderilmez
• İstersen uygulama içinden yedekleyebilir ya da tamamen silebilirsin

Uygulamadaki fon müzikleri ve iki kütüphane görseli yapay zekâ araçlarıyla üretilmiştir (ayrıntı: Genel Ayarlar › Uygulama hakkında).
```

**Mağaza metinlerinde kullanmayın:**
- MEB ya da başka bir resmî kurumun logosu
- “resmî uygulama” ifadesi
- sınav başarısı vaadi

Uygulama resmî bir kurum uygulaması değildir; bu, Play'in yanıltıcı beyan politikası açısından önemlidir.

**Kategori:** Uygulama › Eğitim.

**İletişim e-postası:** Zorunludur ve mağazada herkese görünür. Uygulamadaki sorun bildirme adresi (report.clvr) kullanılabilir.

## 4. Uygulama içeriği (Politika › Uygulama içeriği)

| Bölüm | Yanıt (koddaki duruma göre) |
|---|---|
| **Gizlilik politikası** | `https://thrclvr1.github.io/Thrclvr/gizlilik.html` (önce 0. adım) |
| **Reklamlar** | Hayır. Reklam SDK'sı yok; tek kitaplık `androidx.webkit`. |
| **Uygulama erişimi** | “Tüm işlevler özel erişim olmadan kullanılabilir.” Hesap ve giriş yok. İnceleme ekibi için not: “İlk açılışta bir takma ad yazıp sınıf seçin. Öğretmen Modu için mod seçim ekranında sağ üstteki ‘Öğretmen girişi’ne dokunun (şifre yok).” |
| **İçerik derecelendirmesi** | IARC anketini doldurun. Kategori: Eğitim / Referans. Şiddet, cinsellik, küfür, kumar, uyuşturucu: hayır. Kullanıcılar birbiriyle iletişim kuramaz, konum paylaşılmaz, dijital satın alma yok. Dinî içerik eğitim amaçlıdır. Sonuç anketi doldurunca belli olur. |
| **Hedef kitle ve içerik** | Yaş gruplarını siz seçersiniz. 4. sınıf öğrencisi 13 yaşın altındadır; 13 yaş altı bir grup seçerseniz Google'ın **Aileler politikası** geçerli olur. Koddaki durum bu politikayla uyumludur: reklam ve analiz kitaplığı yok, hesap yok, konum ve kişi izinleri yok, kişisel veri gönderilmiyor. Dikkat edilecek iki nokta var, ikisi de yalnız kullanıcının dokunmasıyla olur ve gizlilik politikasında yazılıdır: (1) “Duaları Dinleyelim” YouTube'u uygulamanın **dışında** açar; (2) sorun bildirme kullanıcının e-posta uygulamasını açar. |
| **Veri güvenliği** | 5. bölüme bakın. |
| **Kamu / devlet uygulaması** | Hayır. |
| **Finans, sağlık, haber, VPN** | Hayır / ilgili değil. |
| **Hesap silme** | Uygulamada hesap oluşturma yok. Form sorarsa uygulama içindeki yol: **Profilim › Ayarlar › Verilerim › Bu cihazdaki bütün verilerimi sil** (aynı seçenek Genel Ayarlar › Gizlilik politikası › Verilerim'de de var). Web adresi: `hesap-silme.html`. |
| **Yapay zekâ ile üretilmiş içerik** | Play Console ayrıca sorarsa: müzikler (Google Gemini / Lyria) ve iki görsel (OpenAI ChatGPT) yapay zekâ ile üretildi. Uygulama kullanıcıya yapay zekâ ile içerik ürettirmez. |

## 5. Veri güvenliği formu — taslak

**Koddaki durum (V62.15, tarayıcıda bütün istekler kaydedilerek doğrulandı; rapor 5. bölüm):**
- Sunucu, hesap, giriş, analiz ve reklam yok.
- Kayıtlar yalnız telefonda tutulur. Android yedeği kapalı (`allowBackup=false`).
- Uygulamadan dışarı çıkan bağlantılar şunlardır:
  1. **Ders içeriği güncellemesi:** Uygulama `…/icerik/manifest.json` adresinden imzalı içerik paketini indirir. Bu bir GET isteğidir; kişisel veri ve çerez taşımaz.
  2. **Saat denetimi:** Android 13 ve sonrasında telefonun ağ saati kullanılır. Daha eski sürümlerde `www.google.com/generate_204` adresine bir HEAD isteği gider; bu istek kişisel veri taşımaz.
  3. **YouTube:** Yalnız kullanıcı dokununca, uygulamanın dışında açılır.
  4. **Sorun bildirme:** Kullanıcının kendi e-posta uygulaması açılır; e-postayı kullanıcı kendisi gönderir.

**Koda uygun cevaplar:**
- “Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu?” → **Hayır**.
- “Aktarılan tüm kullanıcı verileri şifreleniyor mu?” Form bunu sorarsa → **Evet**. İçerik güncellemesi yalnız HTTPS ile yapılır.
- **Temkinli seçenek:** Sorun bildirme e-postası için iki veri türünü **isteğe bağlı**, amacı **Uygulama işlevselliği / destek** olarak işaretleyebilirsiniz:
  - Kişisel bilgiler › E-posta adresi
  - Uygulama bilgileri ve performans › Diğer (e-postaya eklenen cihaz modeli ve Android sürümü)

Hangisini seçeceğiniz sizin kararınızdır.

## 6. Sürüm yükleme

1. **Test › Kapalı test** bölümünde bir test kanalı oluşturun ve test kullanıcı listesini ekleyin.
2. **Yeni sürüm oluştur**'a dokunun. İlk yüklemede **Play Uygulama İmzalama**'yı kabul edin. Sizin anahtarınız “yükleme anahtarı” olur; Google uygulamayı kendi anahtarıyla imzalar.
3. `apk/play/din-kulturu-v62.15.aab` dosyasını yükleyin (sürüm adı `62.15`).
4. Yüklemeden sonra **Ön lansman raporu**nu inceleyin. Bu rapor, Google'ın test cihazlarında yaptığı otomatik denemelerin sonucudur. Çökme ya da erişilebilirlik uyarısı varsa bana iletin.
5. İncelemeye gönderin. Kapalı test koşulları tamamlanınca **Üretim** için başvurun.
6. Sonraki her sürümü **aynı yükleme anahtarıyla** imzalayın. versionCode derlemede `V31.VER`'den kendiliğinden büyür. Anahtar depoda değil; yedeğini güvenli bir yerde iki kopya tutun.

## 7. Bilmeniz gerekenler

**Elle kurulmuş APK ile Play sürümü birbirinin üzerine kurulamaz.** Play, uygulamayı Google'ın imza anahtarıyla dağıtır; `apk/` klasöründeki APK ise sizin anahtarınızla imzalıdır. Telefonunda elle kurulmuş APK olan kişi şu sırayı izlemelidir:
1. Uygulamada **Profilim › Verileri yedekle** (ya da Genel Ayarlar › Gizlilik politikası › Verilerim › Verileri yedekle) ile yedek dosyasını kaydetsin.
2. Eski uygulamayı kaldırsın. **Android yedeği kapalı olduğu için kaldırınca bütün veriler silinir; yedek almadan kaldırmayın.**
3. Play'den kursun.
4. **Profilim › Yedekten geri yükle** ile dosyayı seçsin.

Bu yol tarayıcıda (ayrı cihaz benzetimiyle) doğrulandı; **gerçek telefonda denenmedi.**

**Hedef API 36 (Android 16):** Google Play'in yeni sürümler için istediği hedef API düzeyi zamanla yükselir; yükleme sırasında Play Console uyarır. Uygulamada yerel (native) kitaplık yok, bu yüzden 16 KB sayfa boyutu koşulu sorun çıkarmaz.

**İçerik hakları:** Ders anlatımları öğretim programlarına ve ders kitaplarına dayanır; sure/dua mealleri ve görselleri de kaynaklardan alınmıştır. Bu kaynakların hakları ilgili hak sahiplerine aittir (Kullanım Koşulları 7. bölüm). Yapay zekâ ile üretilen müzik ve görsellerin kökeni ile belirsiz kalemler `kaynaklar/lisans-envanteri/README.md` dosyasında. Yayından önce şu kalemlere bakın:
- R1: sure ve dua görselleri ile mealleri için kullanım izni
- R4: Gemini müziklerinin ticari dağıtım durumu
