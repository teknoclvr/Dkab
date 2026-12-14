# Google Play'e yükleme rehberi (V62.14)

Bu rehber, uygulamayı Google Play'de yayımlamak için **sizin** Play Console'da yapacağınız adımları sırayla anlatır.
Kod tarafındaki denetimin sonucu `docs/V62.14_rapor.md` 3. bölümdedir; orada “eksik” ya da “düzeltilmeli” yazan maddeler bu rehberde de belirtildi.

> **Not:** Play Console'da, Google Cloud'da ya da GitHub ayarlarında hiçbir şey yapılmadı. Aşağıdakilerin hepsi sizin yapacağınız işlemlerdir.

> **V62.2 rehberinden farklar.** Aşağıdakiler artık yok, bu yüzden rehberden çıkarıldı:
> - Google ile giriş
> - Android otomatik yedeği (`allowBackup=false`, V62.9)
> - Google Fonts isteği
> - “Misafir olarak devam et” ekranı (yerine ilk açılışta takma ad + sınıf soran tanışma ekranı geldi)
> - 15 gün koşulu: Altın Öğrenme Alanı V62.9'dan beri herkese açık.

## Hazır dosyalar

| Ne | Dosya / adres | Play Console'da nereye |
|---|---|---|
| Uygulama paketi (AAB) | `apk/play/din-kulturu-v62.14.aab` — versionCode 6214, sürüm adı 62.14, hedef API 36 (Android 16), en düşük API 24 | Test ya da Üretim › Yeni sürüm |
| Uygulama simgesi 512×512 | `docs/play/simge-512.png` | Mağaza girişi › Grafikler |
| Tanıtım görseli 1024×500 | `docs/play/tanitim-1024x500.png` | Mağaza girişi › Grafikler |
| Telefon ekran görüntüleri | `docs/play/ekran/*.png` — **V62.2 döneminden. Uygulama o zamandan beri değişti; yenilenmeli** (aşağıda) | Mağaza girişi › Telefon ekran görüntüleri |
| Gizlilik politikası | `https://thrclvr1.github.io/Thrclvr/gizlilik.html` (adres değişmedi) | Uygulama içeriği › Gizlilik politikası |
| Kullanım Koşulları ve Fikrî Mülkiyet Hakları (YENİ, V62.14) | `https://thrclvr1.github.io/Thrclvr/kullanim-kosullari.html` | Zorunlu alan değil. İsterseniz tam açıklamanın sonuna ya da web sitesine yazılabilir. |
| Hesap ve veri silme | `https://thrclvr1.github.io/Thrclvr/hesap-silme.html` | Veri güvenliği › veri silme (sorulursa) |

> **Önce sayfalar yayında olmalı.** `gizlilik.html`, `kullanim-kosullari.html` ve `hesap-silme.html` depoda duruyor. GitHub Pages'in yayınladığı dala ulaşınca yukarıdaki adreslerde açılırlar.
> - Play Console'a girmeden önce üç adresi de tarayıcıda açıp kontrol edin.
> - Ayrı bir politika deposu kullanıyorsanız `yayin/gizlilik-sitesi/` klasörünün içeriğini oraya kopyalayın. Bu klasörde üç sayfa var: `index.html`, `kullanim-kosullari.html`, `hesap-silme.html`.

**Ekran görüntülerini yenilemek için:**
- Ekran görüntüsü betiği: `node tools/v62_1/play/magaza.js`. V62.2 için yazıldı. V62.9'dan sonra ilk açılışta tanışma ekranı çıktığı için betiğin uyarlanması gerekebilir.
- Simge ve tanıtım görseli: `python3 tools/v62_1/play/gorsel.py`.
- Telefonunuzdan çekilmiş gerçek ekran görüntüleri de kullanılabilir. Play, görüntülerin uygulamayı doğru göstermesini ister.

## 1. Geliştirici hesabı

1. https://play.google.com/console adresinden Google hesabınızla kaydolun. İstenenler:
   - tek seferlik kayıt ücreti
   - kimlik doğrulaması
   - telefon doğrulaması
2. Hesap türü: kendi adınıza yayımlayacaksanız **Kişisel**.
3. **Kişisel hesaplarda kapalı test zorunlu:** Uygulama Üretim'e çıkmadan önce kapalı test yapılır.
   - En az 12 test kullanıcısı katılmalı ve test 14 gün kesintisiz sürmeli. (Kurallar değişebilir; Play Console'daki Kontrol paneli adımları gösterir.)
   - Test kullanıcılarının Gmail adreslerini Play Console'daki listeye siz eklersiniz. Bu adresleri bana yazmayın.

## 2. Uygulama oluştur

- **Uygulama adı:** Örneğin “Din Kültürü ve Ahlak Bilgisi” (sınır 30 karakter). Adlar şu an üç yerde farklı:
  - telefondaki uygulama adı: “Din Kültürü”
  - telif satırındaki ad: “Din Kültürü Öğrenme Platformu”
  - mağaza adı (önerilen): “Din Kültürü ve Ahlak Bilgisi”

  Bu bir kural ihlali değildir; tek ad isterseniz söyleyin, uygulamayı ona göre değiştireyim.
- **Varsayılan dil:** Türkçe – tr-TR.
- **Tür:** Uygulama. **Fiyat:** Ücretsiz.
- **Beyanlar:** Geliştirici Program Politikaları ve ABD ihracat yasaları kutuları.

## 3. Mağaza girişi

**Kısa açıklama** (en çok 80 karakter):
```
4–12. sınıf Din Kültürü: dersler, testler, oyunlar. Çevrimdışı ve reklamsız.
```

**Tam açıklama** (en çok 4000 karakter):
```
Din Kültürü ve Ahlak Bilgisi dersi için 4–12. sınıf dijital öğrenme platformu. Öğretim programına ve ders kitaplarına dayalı içerik; hesap açmadan, internetsiz ve reklamsız kullanılır.

İKİ ÖĞRENME ALANI
• Elmas: sade ve hızlı
• Altın: 3B okul koridorları, sınıf merkezleri, keşif haritası ve oyun dünyaları
• İçerikler ve ilerleme kaydı iki alanda aynı

DERSLERİM
• 4’ten 12’ye kadar her sınıfın üniteleri ve konuları
• 2026 Türkiye Yüzyılı Maarif Modeli ve 2018 programı ayrı ayrı
• Her konuda Öğren, Pekiştir, Kendini Dene: anlatım, özet, kavram kartları, mini test

OYUNLAR
• Konulara bağlı etkinlik oyunları: eşleştirme, sıralama, boşluk doldurma, Çark Çevirme ve daha fazlası

SURELER VE DUALAR · DKAB MERAK KÖŞESİ
• Arapça metin, okunuş ve meal; Dinleme Merkezi
• Her gün bir merak sorusu (isteğe bağlı bildirim)

ÖĞRETMENLER İÇİN
• Yıllık plana göre haftalık konu listesi; kendi yıllık plan dosyanı (Excel/CSV) ekleme
• Sınıflarım ve e-postayla sorun bildirme

GİZLİLİK
• Hesap ve giriş yok; reklam ve uygulama içi satın alma yok
• Bütün kayıtlar yalnız telefonunda saklanır; hiçbir sunucuya gönderilmez
• İstersen uygulama içinden yedekleyebilir ya da tamamen silebilirsin
```
Mağaza metinlerinde şunları kullanmayın:
- MEB ya da başka bir resmî kurumun logosu
- “resmî uygulama” ifadesi
- sınav başarısı vaadi

Uygulama resmî bir kurum uygulaması değildir. Bu, Play'in yanıltıcı beyan politikası açısından önemlidir.

**Kategori:** Uygulama › Eğitim.

**İletişim e-postası:** Zorunludur ve mağazada herkese görünür. Uygulamadaki sorun bildirme adresi (report.clvr) kullanılabilir.

## 4. Uygulama içeriği (Politika › Uygulama içeriği)

| Bölüm | Yanıt (koddaki duruma göre) |
|---|---|
| **Gizlilik politikası** | `https://thrclvr1.github.io/Thrclvr/gizlilik.html` |
| **Reklamlar** | Hayır, reklam içermiyor (reklam SDK'sı yok; tek kitaplık `androidx.webkit`). |
| **Uygulama erişimi** | “Tüm işlevler özel erişim olmadan kullanılabilir.” Hesap/giriş yok. Öğretmen Modu, mod seçim ekranının sağ üstündeki “Öğretmen girişi” ile şifresiz açılır (V62.14 testinde doğrulandı). İnceleme ekibi için not: “İlk açılışta bir takma ad yazıp sınıf seçin; Öğretmen Modu için seçim ekranında sağ üstteki ‘Öğretmen girişi’ne dokunun.” |
| **İçerik derecelendirmesi** | IARC anketini doldurun. Kategori: Eğitim / Referans. Şiddet, cinsellik, küfür, kumar, uyuşturucu: hayır. Kullanıcılar birbiriyle iletişim kuramaz, konum paylaşılmaz, dijital satın alma yok. Sonuç anketi doldurunca belli olur. |
| **Hedef kitle ve içerik** | Yaş gruplarını siz seçersiniz. 4. sınıf öğrencisi 13 yaşın altındadır; 13 yaş altı bir grup seçerseniz Google'ın **Aileler politikası** geçerli olur. Koddaki durum bu politikayla uyumludur: reklam/analiz kitaplığı yok, hesap yok, konum ve kişi izinleri yok, kişisel veri gönderilmiyor. Dikkat edilecek iki nokta var: (1) Dinleme Merkezi'nde kullanıcı dokununca YouTube oynatıcısı açılır (`youtube-nocookie.com`); (2) sorun bildirme kullanıcının e-posta uygulamasını açar. İkisi de kullanıcının açık eylemiyle olur ve gizlilik politikasında yazılıdır. |
| **Veri güvenliği** | 5. bölüm |
| **Kamu / devlet uygulaması** | Hayır |
| **Finans, sağlık, haber, VPN** | Hayır / ilgili değil |
| **Hesap silme** | Uygulamada hesap oluşturma yok. Form sorarsa: uygulama içinde **Ayarlar › Verilerim › Bu cihazdaki bütün verilerimi sil** (Genel Ayarlar › Gizlilik politikası › Verilerim'de de var) ve `hesap-silme.html`. |

## 5. Veri güvenliği formu

Koddaki durum (V62.14):
- Sunucu, hesap, giriş, analiz ve reklam yok.
- Kayıtlar yalnız telefonda tutulur. Android yedeği kapalı (`allowBackup=false`).
- Uygulamadan dışarı çıkan istekler:
  1. **Ders içeriği güncellemesi:** imzalı içerik paketi indirilir (`…/icerik/manifest.json`). Bu bir GET isteğidir ve kişisel veri taşımaz.
  2. **Saat denetimi:** Android 13 ve sonrasında telefonun ağ saati kullanılır. Daha eski sürümlerde `google.com/generate_204` adresine bir HEAD isteği gider; kişisel veri taşımaz.
  3. **YouTube:** Yalnız kullanıcı dokununca açılır.
  4. **Sorun bildirme:** Kullanıcının kendi e-posta uygulaması açılır, e-postayı kullanıcı kendisi gönderir.

Bu durumda koda uygun cevap şöyledir:
- “Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu?” → **Hayır**.
- Temkinli seçmek isterseniz sorun bildirme e-postası için şunları **isteğe bağlı** ve amacı **Uygulama işlevselliği / destek** olarak işaretleyebilirsiniz:
  - “Kişisel bilgiler › E-posta adresi”
  - “Uygulama bilgileri ve performans › Diğer” (e-postaya eklenen cihaz modeli ve Android sürümü)

Karar sizindir.

> `dk-anon61` adlı rastgele bir kimlik telefonda oluşabilir (V61'den kalan kod; bildirim ayarları açılınca oluşur). Hiçbir yere gönderilmez, bu yüzden “toplama” sayılmaz.

## 6. Sürüm yükleme

1. **Test › Kapalı test** bölümünde bir test kanalı (parça) oluşturun ve test kullanıcı listesini ekleyin.
2. **Yeni sürüm oluştur.** İlk yüklemede **Play Uygulama İmzalama**'yı kabul edin. Sizin anahtarınız “yükleme anahtarı” olur, Google uygulamayı kendi anahtarıyla imzalar.
3. `apk/play/din-kulturu-v62.14.aab` dosyasını yükleyin (sürüm adı `62.14`).
4. Yüklemeden sonra **Ön lansman raporu**nu (Google'ın test cihazlarındaki otomatik denemeler) inceleyin. Çökme ya da erişilebilirlik uyarısı varsa bana iletin.
5. İncelemeye gönderin. Kapalı test koşulları tamamlanınca **Üretim** için başvurun.
6. Sonraki her sürüm **aynı yükleme anahtarıyla** imzalanmalı. versionCode derlemede `V31.VER`'den kendiliğinden büyür. Anahtar depoda değil; yedeğini güvenli bir yerde iki kopya tutun.

## 7. Bilmeniz gerekenler

- **Elle kurulmuş APK ile Play sürümü birbirinin üzerine kurulamaz.** Play, uygulamayı Google'ın imza anahtarıyla dağıtır.
  - Telefonunda `apk/` klasöründeki APK kurulu olan kişi, Play sürümünü kurmadan önce eskisini kaldırmalıdır.
  - **Android yedeği kapalı olduğu için kaldırınca veriler silinir.** Kaldırmadan önce uygulamada **Profilim › Verileri yedekle** (ya da Genel Ayarlar › Gizlilik politikası › Verilerim › Verileri yedekle) ile yedek dosyası alınmalı. Play sürümü kurulduktan sonra “Yedekten geri yükle” ile geri yüklenir.
  - Bu yol gerçek cihazda denenmedi.
- **Hedef API 36 (Android 16):** Hedef API 36'dır; Google Play'in yeni sürümler için istediği hedef API düzeyi zamanla yükselir, yükleme sırasında Play Console uyarır. Uygulamada yerel (native) kitaplık yok, bu yüzden 16 KB sayfa boyutu koşulu sorun çıkarmaz.
- **İçerik hakları:** Ders anlatımları öğretim programlarına ve ders kitaplarına dayanır; sure/dua mealleri de kaynaklardan alınmıştır. Bu kaynakların hakları ilgili hak sahiplerine aittir (Kullanım Koşulları 7. madde). Müzik kayıtlarının ve seçim ekranındaki iki büyük görselin kaynağı ve lisansı depoda belgelenmemiş. Ayrıntı: `docs/V62.14_rapor.md` 3. bölüm.
