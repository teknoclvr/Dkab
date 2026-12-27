# Google Play'e yükleme rehberi (V62.22 — reklamsız ilk yayın)

Bu rehber, uygulamayı Google Play'de yayımlamak için **sizin** Play Console'da yapacağınız işleri sırayla anlatır. Play Console'un istediği her dosya hazırdır; kopyalanacak metinler kutuların içindedir.

> **İlk kez yapıyorsanız** sade adım adım anlatım: `docs/play/Google_Play_Adim_Adim.pdf`; kopyalanacak bütün metinler: `docs/play/metinler.txt`.
>
> **Not:** Play Console'da, AdMob'da, Google Cloud'da ya da GitHub ayarlarında hiçbir şey yapılmadı. Aşağıdakilerin hepsini siz yapacaksınız.

**Bu sürümde değişenler (V62.22)**
- **Bildirim izni ilk açılışta soruluyor** (Android 13 ve sonrası). İzinler ve form yanıtları V62.21 ile aynı.

**V62.21'den beri**
- **Reklam yok.** Reklam kitaplığı (Google Mobile Ads SDK) uygulama paketine hiç girmiyor. Bu yüzden:
  - Play Console'da **Reklamlar = Hayır** diyebilirsiniz.
  - Veri güvenliği formunda **“Veri toplanmıyor”** diyebilirsiniz.
  - Ağ durumu izni ve reklam kimliği yok.
- Gizlilik politikası ve Kullanım Koşulları buna göre güncellendi ve yayında.
- AdMob'u sonra eklemek için 9. bölüme bakın.

---

## 0. Gönderilecek dosyalar (hepsi hazır)

| Play Console'un istediği | Dosya | Koşul |
|---|---|---|
| **Uygulama paketi (AAB)** | `apk/play/din-kulturu-v62.22.aab` | versionCode 6222, sürüm adı 62.22, hedef API 36, en düşük API 24. Yeni anahtarla imzalı. |
| **Uygulama simgesi** | `docs/play/simge-512.png` | 512×512, 32 bit PNG, saydamlık yok ✔ |
| **Öne çıkan görsel** (tanıtım görseli) | `docs/play/tanitim-1024x500.png` | 1024×500, PNG ✔ |
| **Telefon ekran görüntüleri** (2–8 adet) | `docs/play/ekran/01-mod-secimi.png` … `08-koleksiyon.png` | 8 adet, 1080×1920 ✔ |
| **7 inç tablet ekran görüntüleri** | `docs/play/tablet7/01…08.png` | 8 adet, 1080×1920 ✔ |
| **10 inç tablet ekran görüntüleri** | `docs/play/tablet10/01…08.png` | 8 adet, 1440×2560 ✔ |
| **Tanıtım videosu** | `docs/play/tanitim-video-16x9.mp4` | 23 sn, 1920×1080. Önce YouTube'a yüklenir (herkese açık ya da liste dışı, reklam kapalı, yaş kısıtlaması yok), sonra adresi mağaza girişine yazılır. |
| **Gizlilik politikası adresi** | `https://teknoclvr.github.io/Dikab/` | Yayında ✔ |
| **Hesap / veri silme adresi** | `https://teknoclvr.github.io/Dikab/hesap-silme.html` | Yayında ✔ (sorulursa) |

**Ekran görüntülerinin sırası** (Play'e bu sırayla yükleyin):
1. Mod seçimi
2. Ana sayfa
3. Konu anlatımı
4. Kendini dene
5. Oyunlar
6. Altın ders ekranı
7. Merak Köşesi
8. Ödül koleksiyonu

**Ekran görüntüleri hakkında:**
- Gündüz görünümünde çekildi; üç boyutta da oran 9:16 (tablet7 1080×1920, tablet10 1440×2560).
- Görüntüler uygulamanın gerçek ekranlarıdır. Bilgisayarda, tarayıcının telefon/tablet benzetimiyle çekildi; gerçek telefonda çekilmedi.
- Örnek kullanıcı “Elif”, 5. sınıftır. Koleksiyonda örnek ödül ilerlemesi gösterilir.
- İsterseniz telefonunuzdan çektiğiniz görüntüleri de kullanabilirsiniz.

**Görselleri yeniden üretmek için:**
- `node tools/v62_21/play/magaza.js telefon` (ayrıca `tablet7`, `tablet10`)
- `python3 tools/v62_21/play/gorsel.py` (simge ve tanıtım görseli)

---

## 1. Geliştirici hesabı

1. https://play.google.com/console adresinden kaydolun. Kayıt sırasında tek seferlik ücret, kimlik doğrulaması ve telefon doğrulaması istenir.
2. Hesap türü:
   - Kendi adınıza yayımlayacaksanız **Kişisel**.
   - Bir kurum adına yayımlayacaksanız **Kuruluş**.
3. **Kişisel hesapta kapalı test zorunlu olabilir.** Google'ın açıkladığına göre yeni kişisel hesaplarda üretime çıkmadan önce kapalı test gerekir: en az **12 test kullanıcısı**, **14 gün** kesintisiz.
   - Kesin koşulu Play Console › Kontrol paneli gösterir.
   - Test kullanıcılarının Gmail adreslerini listeye siz eklersiniz. Bu adresleri bana yazmayın.

## 2. Uygulama oluştur

| Alan | Yazılacak |
|---|---|
| Uygulama adı | `Din Kültürü Öğrenme Platformu` (29 karakter; sınır 30) |
| Varsayılan dil | Türkçe – tr-TR |
| Uygulama mı, oyun mu? | Uygulama |
| Ücretsiz mi, ücretli mi? | Ücretsiz |
| Beyanlar | Geliştirici Program Politikaları ve ABD ihracat yasaları kutularını işaretleyin |

## 3. Mağaza girişi (Büyüme › Mağazadaki varlık › Ana mağaza girişi)

**Uygulama adı:** `Din Kültürü Öğrenme Platformu`

**Kısa açıklama** (en çok 80 karakter; bu metin 74 karakter):
```
4–12. sınıf Din Kültürü: dersler, testler, oyunlar. Çevrimdışı da çalışır.
```

**Tam açıklama** (en çok 4000 karakter; bu metin yaklaşık 1400 karakter):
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
• Hesap, giriş, reklam ve uygulama içi satın alma yok
• Analiz ya da izleme hizmeti yok
• Öğrenme kayıtların yalnız telefonunda saklanır, kimseye gönderilmez
• İstersen uygulama içinden yedekleyebilir ya da tamamen silebilirsin

Uygulamadaki fon müzikleri ve iki kütüphane görseli yapay zekâ araçlarıyla üretilmiştir (ayrıntı: uygulamanın internet sitesindeki “Yapay Zekâ Destekli İçerikler” sayfası).
```

> **AdMob'u sonra eklerseniz** “Hesap, giriş, reklam ve uygulama içi satın alma yok” satırını değiştirmeniz gerekir. Reklamlı sürüm yayına çıkmadan önce bu satırdan “reklam” kelimesini çıkarın.

**Grafikler:** 0. bölümdeki tablodaki simge, öne çıkan görsel ve ekran görüntüleri.

**Mağaza metinlerinde kullanmayın:**
- MEB ya da başka bir resmî kurumun logosu
- “resmî uygulama” ifadesi
- sınav başarısı vaadi

Uygulama resmî bir kurum uygulaması değildir. Bu, Play'in yanıltıcı beyan politikası açısından önemlidir.

**Mağaza ayarları (Büyüme › Mağazadaki varlık › Mağaza ayarları):**

| Alan | Yazılacak |
|---|---|
| Uygulama kategorisi | Eğitim |
| Etiketler | Eğitim ile ilgili olanlardan seçin |
| E-posta adresi (zorunlu, mağazada herkese görünür) | `report.clvr@gmail.com` (uygulamadaki sorun bildirme adresi) |
| Web sitesi (isteğe bağlı) | `https://teknoclvr.github.io/Dikab/` |
| Telefon (isteğe bağlı) | Boş bırakın |

## 4. Uygulama içeriği (Politika › Uygulama içeriği)

Her satır Play Console'daki bir beyana karşılık gelir.

| Beyan | Yanıt |
|---|---|
| **Gizlilik politikası** | `https://teknoclvr.github.io/Dikab/` |
| **Uygulama erişimi** | “Tüm işlevler özel erişim olmadan kullanılabilir.” Hesap ve giriş yok. |
| **Reklamlar** | **Hayır, uygulamam reklam içermiyor.** |
| **İçerik derecelendirmesi** | 5. bölüm |
| **Hedef kitle ve içerik** | 6. bölüm |
| **Veri güvenliği** | 7. bölüm |
| **Reklam kimliği** | **Hayır** (uygulama reklam kimliğini kullanmıyor; `AD_ID` izni yok) |
| **Kamu / devlet uygulaması** | Hayır |
| **Finansal özellikler** | Uygulamam finansal özellik sunmuyor |
| **Sağlık** | Uygulamam sağlık özelliği sunmuyor |
| **Haber uygulaması** | Hayır |
| **Hesap silme** | Uygulamada hesap oluşturma yok: “Kullanıcılar uygulamamda hesap oluşturamaz” seçeneği. Veri silme yine sorulursa: **Profilim › Ayarlar › Verilerim › Bu cihazdaki bütün verilerimi sil** ve `https://teknoclvr.github.io/Dikab/hesap-silme.html` |
| **Yapay zekâ ile üretilmiş içerik** (sorulursa) | Müzikler (Google Gemini / Lyria) ve iki görsel (OpenAI ChatGPT) yapay zekâ ile üretildi. Uygulama kullanıcıya yapay zekâ ile içerik ürettirmez. |

**İnceleme ekibi için not** (Uygulama erişimi › isteğe bağlı açıklama):
```
Hesap ve giriş yoktur. İlk açılışta bir takma ad yazıp sınıf seçin. Öğretmen Modu için mod seçim ekranında sağ üstteki “Öğretmen girişi”ne dokunun (şifre yoktur).
```

## 5. İçerik derecelendirmesi (IARC anketi)

1. **E-posta adresi:** Size ulaşılabilecek bir adres yazın.
2. **Kategori:** “Referans, Haber veya Eğitim”.
3. **Sorular** (uygulamadaki duruma göre):

| Soru | Yanıt |
|---|---|
| Şiddet, kan | Hayır |
| Cinsellik, çıplaklık | Hayır |
| Küfür, kaba dil | Hayır |
| Uyuşturucu, alkol, tütün | Hayır |
| Kumar, gerçek parayla şans oyunu | Hayır |
| Korku öğeleri | Hayır |
| Kullanıcılar birbiriyle iletişim kurabiliyor / içerik paylaşabiliyor mu? | Hayır |
| Kullanıcının konumunu paylaşıyor mu? | Hayır |
| Dijital ürün satın alma | Hayır |
| İnternet tarayıcısı ya da arama motoru mu? | Hayır |

Sonuç (ör. 3+ / Genel) anketi bitirince belli olur.

## 6. Hedef kitle ve içerik

1. **Hedef yaş grupları:** Kararı siz verirsiniz. 4–12. sınıf öğrencileri yaklaşık 9–18 yaşındadır. Bu durumda **9–12, 13–15, 16–17** (öğretmenler için isterseniz **18+**) seçilir.
2. **13 yaş altı bir grup seçerseniz** Google'ın **Aileler politikası** geçerli olur. Bu sürüm bu politikaya göre hazırlandı:

| Aileler politikasının istediği | Uygulamadaki durum |
|---|---|
| Reklam varsa Aileler için sertifikalı SDK | **Reklam yok**, reklam SDK'sı yok |
| Kişisel bilgi toplanmaması | Toplanmıyor. Takma ad ve sınıf yalnız telefonda kalır. |
| Konum, kamera, mikrofon, rehber izni | İstenmiyor |
| Dış bağlantılar | Yalnız kullanıcı dokununca açılır, uygulamanın dışında: “Duaları Dinleyelim” (YouTube), sorun bildirme (e-posta uygulaması), gizlilik politikası (tarayıcı) |
| Uygun içerik | Ders içeriği |

3. **“Uygulamanız çocuklara hitap ediyor mu?”** sorusu gelirse dürüst yanıt verin: öğrencilere yöneliktir.
4. **Aileler politikası beyanı** sorulursa kabul edin.
5. **Öğretmen Onaylı** (Teacher Approved) programı isteğe bağlıdır; Google kendisi seçer, başvurmanız gerekmez.

## 7. Veri güvenliği formu

| Soru | Yanıt |
|---|---|
| Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu? | **Hayır** |
| (Hayır deyince) Formu gönder | — |

**Neden “Hayır”:**
- **Telefonda kalan bilgiler:** Takma ad, sınıf, öğrenme kayıtları, ödüller, öğretmen notları ve yıllık planlar yalnız telefonda saklanır, hiçbir yere gönderilmez. Play'in tanımına göre yalnız cihazda işlenen veri “toplanan veri” sayılmaz.
- **Reklam, analiz, çökme raporlama, giriş ve sunucu yok.**
- **Saat doğrulaması:** Android 12 ve öncesinde uygulama, saati doğrulamak için `generate_204` adresine kişisel bilgi taşımayan bir istek gönderir. Android 13 ve sonrasında telefonun ağ saati kullanılır.
- **Sorun bildirme:** Uygulama bilgi göndermez; kullanıcının **kendi e-posta uygulamasını** açar ve göndermek ya da göndermemek kullanıcının elindedir.
  - E-posta taslağında kullanıcının yazdığı açıklama ile telefon modeli ve Android sürümü bulunur.
  - Bunu da beyan etmek isterseniz (daha temkinli yol): “Evet” → **Uygulama bilgileri ve performans › Diğer uygulama performansı verileri** + **Kişisel bilgiler › Diğer bilgiler**; amaç “Uygulama işlevselliği”, isteğe bağlı, şifreli değil (e-posta). Karar sizin.

**Ek sorular** (Evet derseniz sorulur):
- Veriler aktarım sırasında şifreleniyor mu? Gizlilik sayfası ve dış bağlantılar HTTPS.
- Kullanıcılar veri silinmesini isteyebiliyor mu? Evet: uygulama içinden “Bu cihazdaki bütün verilerimi sil”.

## 8. Sürüm yükleme

1. **Test › Kapalı test** bölümünde bir test kanalı oluşturun ve test kullanıcı listesini ekleyin.
2. **Yeni sürüm oluştur**'a dokunun.
3. **Play Uygulama İmzalama**'yı kabul edin. Sizin anahtarınız “yükleme anahtarı” olur; Google uygulamayı kendi anahtarıyla imzalayıp dağıtır.
4. `apk/play/din-kulturu-v62.22.aab` dosyasını yükleyin.
   - **Sürüm adı:** `62.22`
   - **Sürüm notu** (tr-TR):
     ```
     İlk sürüm: 4–12. sınıf Din Kültürü ve Ahlak Bilgisi dersleri, testler, oyunlar, sureler ve dualar, DKAB Merak Köşesi ve Öğretmen Modu.
     ```
5. **Ülkeler / bölgeler:** En az Türkiye'yi seçin.
6. Yüklemeden sonra **Ön lansman raporu**nu inceleyin. Bu rapor Google'ın test cihazlarındaki otomatik denemelerin sonucudur. Çökme ya da erişilebilirlik uyarısı varsa bana iletin.
7. İncelemeye gönderin. Kapalı test koşulları tamamlanınca **Üretim** için başvurun.

**Yükleme anahtarı uyarısı (önemli):**
- AAB yeni anahtarla imzalandı. Sertifika SHA-1: `12:89:35:FE:96:3F:B6:7E:F0:A1:43:BF:71:04:21:82:3E:CE:D8:25`
- **Uygulamayı Play Console'a ilk kez yüklüyorsanız** sorun yok. Bu anahtar yükleme anahtarı olur.
- **Daha önce eski sürümleri (V62.17 ve öncesi) Play Console'a yüklediyseniz:** O yüklemeler eski (kayıp) anahtarla yapılmıştı. Play yeni AAB'yi “yanlış anahtar” diye reddeder. Şunları yapın:
  1. Play Console › Test ve yayın › Uygulama bütünlüğü › Uygulama imzalama › **Yükleme anahtarı sıfırlama isteği**.
  2. İstenen sertifika dosyası: imza zip'inizdeki `yukleme_sertifikasi.pem`.
  3. Google onayladıktan sonra (genellikle birkaç gün) AAB'yi yükleyin.
- Sonraki her sürümü **aynı anahtarla** imzalayın. Anahtar dosyası ve şifresi yalnız sizde. Zip'in iki yedeğini güvenli yerlerde tutun; kaybolursa yeniden sıfırlama gerekir.

## 9. Bilmeniz gerekenler

- **Elle kurulmuş APK ile Play sürümü birbirinin üzerine kurulamaz.** Play, uygulamayı Google'ın anahtarıyla dağıtır. Telefonunda elle kurulmuş APK olan kişi şu sırayı izlemelidir:
  1. Uygulamada **Profilim › Verileri yedekle** ile yedek alsın.
  2. Uygulamayı kaldırsın. **Android yedeği kapalı olduğu için kaldırınca veriler silinir.**
  3. Play'den kursun.
  4. **Profilim › Yedekten geri yükle** ile yedeği geri yüklesin.
- **Eski ana depo:** `teknoclvr/Dkab` herkese açık ve GitHub Pages ile eski V52.0 web sürümünü `https://teknoclvr.github.io/Dkab/` adresinde yayımlıyor. Mağazada yalnız Android uygulaması var. İsterseniz: GitHub › Dkab › Settings › Pages › yayını kapatın ve depoyu gizleyin. Belgeler Dikab deposunda olduğu için bundan etkilenmez.
- **İçerik hakları:** Yayından önce `kaynaklar/lisans-envanteri/README.md` dosyasındaki şu kalemlere bakın:
  - R1: sure ve dua görselleri ile mealleri için kullanım izni
  - R4: Gemini müziklerinin ticari dağıtım durumu
- **Mod seçim ekranı görüntüsünde** (01) ChatGPT ile üretilmiş kütüphane görseli var. Simgedeki amblemin kaynağı depoda belgelenmemiş (envanter R3, R7).

## 10. AdMob'u sonra eklemek (bu sürümde YOK)

Reklam kodu silinmedi; yalnız kapalı. `android/app/src/reklam/` reklamlı, `android/app/src/reklamsiz/` reklamsız sürümün kaynağıdır.

**Açmak için sıra:**
1. AdMob hesabı açın ve uygulamayı ekleyin. Uygulamayı çocuklara yönelik olarak işaretleyin ve en yüksek içerik derecesini G yapın.
2. `tools/v62_16/reklam.json` dosyasını şöyle değiştirin:
   - `"etkin": true`
   - gerçek uygulama kimliği ve banner birim kimliği
   - politika kontrolleri bitince `"gercekReklamOnay": true`
3. Gizlilik politikası 5. bölümü, Kullanım Koşulları ve Hakkında metnini reklamlı hâline çevirin. Örnek metin V62.20 sürümünde (`tools/v62_20/gizlilik/`) duruyor. Sonra yeni sürüm derleyin.
4. Play Console'da şunları güncelleyin:
   - Reklamlar = Evet
   - Veri güvenliği: reklam SDK'sının topladığı veriler
   - Hedef kitle: Aileler reklam koşulları
   - Mağaza açıklamasındaki “reklam yok” satırı
   - Ayrıntı: `docs/V62.16_reklam_veri_guvenligi.md`
5. Yeni sürüm numarasıyla yükleyin.
