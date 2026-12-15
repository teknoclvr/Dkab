# Google Play'e yükleme rehberi (V62.17)

Bu rehber, uygulamayı Google Play'de yayımlamak için **sizin** Play Console'da yapacağınız adımları sırayla anlatır. Kod tarafındaki durum `docs/V62.17_rapor.md` (ve reklam için `docs/V62.16_rapor.md`) dosyasındadır. Reklamla ilgili Veri güvenliği, Reklamlar, Reklam kimliği ve Aileler beyanları ayrıca `docs/V62.16_reklam_veri_guvenligi.md` dosyasındadır.

> **Not:** Play Console'da, Google Cloud'da ya da GitHub ayarlarında hiçbir şey yapılmadı. Aşağıdakilerin hepsi sizin yapacağınız işlemlerdir.

**V62.16 rehberinden farklar (V62.17)**
- **Belgeler artık uygulamanın içinde değil.** Gizlilik politikası, kullanım koşulları, yapay zekâ destekli içerikler ve açık kaynak lisansları yalnız internet sitesinde (`yayin/gizlilik-sitesi/`, 5 sayfa) yayımlanır.
- Uygulamada tek bir **“Gizlilik politikası”** bağlantısı kalır ve sitedeki sayfayı tarayıcıda açar. Google Play, gizlilik politikasına uygulama içinden de ulaşılmasını ister; bu bağlantıyı kaldırmayın.
- **Bu yüzden 0. adım (sayfaların yayında olması) artık daha da önemli:** sayfa yayında değilse uygulamadaki bağlantı boş sayfaya çıkar.
- Veri güvenliği, Reklamlar ve Aileler cevapları V62.16 ile aynıdır.

**V62.15 rehberinden farklar (V62.16)**
- **Reklam:** Android uygulamasında artık Google AdMob reklamı var.
  - Yalnız ana ekranlarda ve mod seçim ekranında, uygulamanın altında “Reklam” yazan ayrı bir şeritte küçük bir banner görünür.
  - Çocuklara yönelik ayarlar açıktır: kişiselleştirilmiş reklam yok, en çok G düzeyi içerik.
  - Bu yüzden şunlar değişti: **Reklamlar = Evet**, **Veri güvenliği formu** (artık “veri toplanmıyor” değil), mağaza metinlerinden “reklamsız” kaldırıldı, tanıtım görseli yenilendi.
- **Şu an yalnız TEST reklamları var.** Gerçek reklamı açma adımları bu rehberin 8. bölümünde.
- **Gizlilik politikası ve Kullanım Koşulları** yenilendi: yeni 5. bölüm “Reklamlar”, koşullarda üçüncü taraf reklamları maddesi. Adresler aynı; yeni metinlerin yayına çıkması için 0. adım yine gerekli.
- Öğretmen Modu üst çubuğunda uygulama adı yazısı kaldırıldı; amblem duruyor.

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
- **Ayrı bir belge deposu kullanıyorsanız (önerilen):** `yayin/gizlilik-sitesi/` klasöründeki beş sayfayı oraya kopyalayın: `index.html`, `kullanim-kosullari.html`, `hesap-silme.html`, `yapay-zeka-icerikleri.html`, `acik-kaynak-lisanslari.html`. Adım adım anlatım klasördeki `README.md` dosyasında. Yeni adresi bana verin; `tools/v62_5/ayar.json` › `gizlilikUrl` değiştirilip uygulama yeniden derlenmeli, çünkü uygulamadaki bağlantı bu adrese gider.

## Hazır dosyalar

| Ne | Dosya / adres | Play Console'da nereye |
|---|---|---|
| Uygulama paketi (AAB) | `apk/play/din-kulturu-v62.17.aab` — versionCode 6217, sürüm adı 62.17, hedef API 36 (Android 16), en düşük API 24 | Test ya da Üretim › Yeni sürüm |
| Uygulama simgesi 512×512 | `docs/play/simge-512.png` | Mağaza girişi › Grafikler |
| Tanıtım görseli 1024×500 | `docs/play/tanitim-1024x500.png` (V62.16: “Reklamsız” yerine “Hesap gerekmez”) | Mağaza girişi › Grafikler |
| Telefon ekran görüntüleri (8 adet, 1080×1920) | `docs/play/ekran/01-mod-secimi.png` … `08-koleksiyon.png` (V62.15 ekranları; tarayıcıda çekildiği için alttaki reklam şeridi görünmez, isterseniz telefonunuzdan çekilenleri kullanın) | Mağaza girişi › Telefon ekran görüntüleri |
| Gizlilik politikası | `https://thrclvr1.github.io/Thrclvr/gizlilik.html` | Uygulama içeriği › Gizlilik politikası |
| Kullanım Koşulları ve Fikrî Mülkiyet Hakları | `https://thrclvr1.github.io/Thrclvr/kullanim-kosullari.html` | Zorunlu değil; tam açıklamanın sonuna yazılabilir |
| Hesap ve veri silme | `https://thrclvr1.github.io/Thrclvr/hesap-silme.html` | Veri güvenliği › veri silme (sorulursa) |

**Görselleri yeniden üretmek için:**
1. `node tools/v62_15/play/magaza.js` (ekran görüntüleri)
2. `python3 tools/v62_16/play/gorsel.py` (simge ve tanıtım görseli)
3. Ardından `python3 tools/v62_16/envanter.py` (lisans envanterindeki dosya özetleri)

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
4–12. sınıf Din Kültürü: dersler, testler, oyunlar. Çevrimdışı da çalışır.
```

**Tam açıklama** (en çok 4000 karakter):
```
Din Kültürü Öğrenme Platformu, Din Kültürü ve Ahlak Bilgisi dersi için 4–12. sınıf öğrencilerine yönelik bir öğrenme uygulamasıdır. İçerik öğretim programlarına ve ders kitaplarına dayanır. Hesap açmadan ve internetsiz kullanılır.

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
• Hesap ve giriş yok; analiz ve uygulama içi satın alma yok
• Android uygulamasında yalnız ana ekranların altında küçük bir reklam alanı var; dersler, testler, oyunlar, sureler ve dualar ile öğretmen bölümü reklamsızdır. Reklamlar çocuklara yönelik ayarlarla istenir ve kişiselleştirilmez
• Öğrenme kayıtların yalnız telefonunda saklanır, kimseye gönderilmez
• İstersen uygulama içinden yedekleyebilir ya da tamamen silebilirsin

Uygulamadaki fon müzikleri ve iki kütüphane görseli yapay zekâ araçlarıyla üretilmiştir (ayrıntı: uygulamanın internet sitesindeki “Yapay Zekâ Destekli İçerikler” sayfası).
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
| **Reklamlar** | **Evet.** Google AdMob (`play-services-ads` 25.6.0), yalnız banner. Mağazada “Reklam içerir” etiketi görünür. |
| **Reklam kimliği** | **Hayır.** `AD_ID` izni manifestten kaldırıldı (ayrıntı: `docs/V62.16_reklam_veri_guvenligi.md` 4. bölüm). |
| **Uygulama erişimi** | “Tüm işlevler özel erişim olmadan kullanılabilir.” Hesap ve giriş yok. İnceleme ekibi için not: “İlk açılışta bir takma ad yazıp sınıf seçin. Öğretmen Modu için mod seçim ekranında sağ üstteki ‘Öğretmen girişi’ne dokunun (şifre yok).” |
| **İçerik derecelendirmesi** | IARC anketini doldurun. Kategori: Eğitim / Referans. Şiddet, cinsellik, küfür, kumar, uyuşturucu: hayır. Kullanıcılar birbiriyle iletişim kuramaz, konum paylaşılmaz, dijital satın alma yok. Dinî içerik eğitim amaçlıdır. Sonuç anketi doldurunca belli olur. |
| **Hedef kitle ve içerik** | Yaş gruplarını siz seçersiniz. 4. sınıf öğrencisi 13 yaşın altındadır; 13 yaş altı bir grup seçerseniz Google'ın **Aileler politikası** geçerli olur. Reklam açısından istenenler ve koddaki durum: Aileler için kendi kendini sertifikalandırmış SDK (AdMob — listeyi kendiniz doğrulayın), çocuklara yönelik işaret (TFCD) ve rıza yaşı altı işareti (TFUA) her istekte açık, en yüksek içerik derecesi G, reklam kimliği izni yok, aracılık (mediation) yok, tam ekran/geçiş/ödüllü reklam yok, reklam içeriği kapatmaz. Ayrıntı ve AdMob hesabında yapılacaklar: `docs/V62.16_reklam_veri_guvenligi.md`. Ayrıca kullanıcı dokununca olan iki dış bağlantı (gizlilik politikasında yazılı): “Duaları Dinleyelim” YouTube'u uygulamanın **dışında** açar; sorun bildirme e-posta uygulamasını açar. |
| **Veri güvenliği** | 5. bölüme bakın. |
| **Kamu / devlet uygulaması** | Hayır. |
| **Finans, sağlık, haber, VPN** | Hayır / ilgili değil. |
| **Hesap silme** | Uygulamada hesap oluşturma yok. Form sorarsa uygulama içindeki yol: **Profilim › Ayarlar › Verilerim › Bu cihazdaki bütün verilerimi sil** (aynı seçenek Genel Ayarlar › Verilerim'de de var). Web adresi: `hesap-silme.html`. |
| **Yapay zekâ ile üretilmiş içerik** | Play Console ayrıca sorarsa: müzikler (Google Gemini / Lyria) ve iki görsel (OpenAI ChatGPT) yapay zekâ ile üretildi. Uygulama kullanıcıya yapay zekâ ile içerik ürettirmez. |

## 5. Veri güvenliği formu — taslak

> **V62.16 ile değişti.** Önceki cevap (“veri toplanmıyor”) artık doğru değil, çünkü Android uygulamasındaki reklam SDK'sı veri toplar. Ayrıntılı cevaplar: **`docs/V62.16_reklam_veri_guvenligi.md`**.

**Kısaca:**
- **Uygulamanın kendisi** hâlâ hiçbir kullanıcı verisini göndermez. Takma ad, sınıf, öğrenme kayıtları, ödüller ve öğretmen kayıtları yalnız telefonda kalır.
- **Google Mobile Ads SDK** (reklam gösterilirken) Google'ın açıklamasına göre şunları toplar:
  - IP adresi (yaklaşık konum)
  - reklam etkileşimleri
  - tanılama / çökme bilgileri
  - cihaz ve uygulama tanımlayıcıları
  
  Amaçlar: reklam, analiz, sahtekârlığı önleme. Veriler şifreli iletilir.
- Formda “Topluyor ya da paylaşıyor mu?” → **Evet**. Yukarıdaki dört veri türünü işaretleyin. “Paylaşılıyor” seçimini Google'ın SDK açıklama sayfasına göre yapın (**KONTROL EDİLMELİ**).
- Diğer dış bağlantılar V62.15 ile aynıdır:
  - içerik manifesti (GET, kişisel veri yok)
  - eski Android sürümlerinde saat denetimi (`generate_204`)
  - YouTube, yalnız kullanıcı dokununca dışarıda açılır
  - sorun bildirme, kullanıcının kendi e-posta uygulamasıyla

## 6. Sürüm yükleme

1. **Test › Kapalı test** bölümünde bir test kanalı oluşturun ve test kullanıcı listesini ekleyin.
2. **Yeni sürüm oluştur**'a dokunun. İlk yüklemede **Play Uygulama İmzalama**'yı kabul edin. Sizin anahtarınız “yükleme anahtarı” olur; Google uygulamayı kendi anahtarıyla imzalar.
3. `apk/play/din-kulturu-v62.17.aab` dosyasını yükleyin (sürüm adı `62.17`).
4. Yüklemeden sonra **Ön lansman raporu**nu inceleyin. Bu rapor, Google'ın test cihazlarında yaptığı otomatik denemelerin sonucudur. Çökme ya da erişilebilirlik uyarısı varsa bana iletin.
5. İncelemeye gönderin. Kapalı test koşulları tamamlanınca **Üretim** için başvurun.
6. Sonraki her sürümü **aynı yükleme anahtarıyla** imzalayın. versionCode derlemede `V31.VER`'den kendiliğinden büyür. Anahtar depoda değil; yedeğini güvenli bir yerde iki kopya tutun.

## 7. Bilmeniz gerekenler

**Elle kurulmuş APK ile Play sürümü birbirinin üzerine kurulamaz.** Play, uygulamayı Google'ın imza anahtarıyla dağıtır; `apk/` klasöründeki APK ise sizin anahtarınızla imzalıdır. Telefonunda elle kurulmuş APK olan kişi şu sırayı izlemelidir:
1. Uygulamada **Profilim › Verileri yedekle** (ya da Genel Ayarlar › Verilerim › Verileri yedekle) ile yedek dosyasını kaydetsin.
2. Eski uygulamayı kaldırsın. **Android yedeği kapalı olduğu için kaldırınca bütün veriler silinir; yedek almadan kaldırmayın.**
3. Play'den kursun.
4. **Profilim › Yedekten geri yükle** ile dosyayı seçsin.

Bu yol tarayıcıda (ayrı cihaz benzetimiyle) doğrulandı; **gerçek telefonda denenmedi.**

**Hedef API 36 (Android 16):** Google Play'in yeni sürümler için istediği hedef API düzeyi zamanla yükselir; yükleme sırasında Play Console uyarır. Uygulamada yerel (native) kitaplık yok, bu yüzden 16 KB sayfa boyutu koşulu sorun çıkarmaz.

**İçerik hakları:** Ders anlatımları öğretim programlarına ve ders kitaplarına dayanır; sure/dua mealleri ve görselleri de kaynaklardan alınmıştır. Bu kaynakların hakları ilgili hak sahiplerine aittir (Kullanım Koşulları 7. bölüm). Yapay zekâ ile üretilen müzik ve görsellerin kökeni ile belirsiz kalemler `kaynaklar/lisans-envanteri/README.md` dosyasında. Yayından önce şu kalemlere bakın:
- R1: sure ve dua görselleri ile mealleri için kullanım izni
- R4: Gemini müziklerinin ticari dağıtım durumu

## 8. Gerçek reklamı açma (bu sürümde açılmadı) — KULLANICI İŞLEMİ GEREKLİ

V62.16 ve V62.17 paketleri yalnız Google'ın **test** reklam kimliklerini içerir. Uygulama Play'e bu hâliyle yüklenirse reklam alanında yalnız “Test Ad” etiketli test reklamları çıkar ve gelir oluşmaz.

**Gerçek reklam için sıra:**
1. Kapalı testte, gerçek telefonda test reklamlarını deneyin:
   - reklam yalnız ana ekranlarda görünmeli;
   - derse, teste ya da oyuna geçince kaybolmalı;
   - internet yokken hiç yer kaplamamalı.
2. AdMob hesabı açın, uygulamayı ekleyin, uygulamayı çocuklara yönelik olarak işaretleyin, hassas kategori engellerini ve G derecesini ayarlayın. Gerekirse `app-ads.txt` dosyasını hazırlayın (`docs/V62.16_reklam_veri_guvenligi.md` 5. bölüm).
3. Play Console'da Reklamlar, Reklam kimliği, Hedef kitle ve Veri güvenliği beyanlarını tamamlayın (yukarıdaki 4. ve 5. bölümler).
4. `tools/v62_16/reklam.json` dosyasına AdMob'daki uygulama kimliğini ve banner birim kimliğini yazın. Politika kontrolleri bitince `"gercekReklamOnay": true` yapın. Bu değer `false` iken gerçek kimlikle derleme kendiliğinden durur.
5. Yeni sürüm numarasıyla derleyip yükleyin. Kendi reklamınıza dokunmayın; telefonunuzu AdMob'da test cihazı olarak ekleyin.

**SDK ömrü:** Kullanılan “klasik” Google Mobile Ads SDK (25.x) için Google yeni “Next-Gen” SDK'ya geçişi öneriyor. Klasik SDK'nın kullanımdan kalkma tarihi kaynaklarda 2027–2028 arası veriliyor (**KONTROL EDİLMELİ**). Next-Gen SDK'nın Aileler sertifikası doğrulanamadığı için bu sürümde kullanılmadı.

