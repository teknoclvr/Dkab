# DKAB uygulaması — belgeler sitesini yayımlama rehberi

**Yayın durumu (17.12.2026):** GitHub kullanıcı adı `teknoclvr` oldu; site `teknoclvr/Dikab` deposunda yayında. Gizlilik politikası adresi **https://teknoclvr.github.io/Dikab/** (adreste büyük **D** gerekir; küçük harfli `/dikab/` 404 verir). Eski adres `thrclvr1.github.io/Dikab/` artık **404** verir (GitHub, kullanıcı adı değişince Pages adresini yönlendirmez); V62.19 ve önceki uygulamalardaki bağlantı bu yüzden açılmaz. V62.20'den beri uygulamadaki “Gizlilik politikası” bağlantısı yeni adresi açar. V62.21 metinleri (reklam yok) 17.12.2026'da yayınlandı ve doğrulandı. Beş sayfa yeni adreste açıldı ve depodaki dosyalarla bayt bayt aynı. Play Console'daki gizlilik politikası adresini **https://teknoclvr.github.io/Dikab/** yapın; veri silme sayfası `https://teknoclvr.github.io/Dikab/hesap-silme.html`. Kullanıcı adı yeniden değişirse: `tools/v62_5/ayar.json` › `gizlilikUrl` + yeni sürüm derlemesi + yeni APK/AAB + Play Console adresleri.

Bu rehber sizin içindir; ayrı depoya yüklenmez. `gizlilik-sitesi/` klasörü, uygulamanın belgelerini **ayrı bir GitHub Pages sitesi** olarak yayımlamak için hazırdır. V62.17'den beri bu belgeler **uygulamanın içinde metin olarak yer almaz**; yalnız bu sitede okunur. Uygulamada yalnız bir **“Gizlilik politikası”** bağlantısı kalır. Bu bağlantı, Genel Ayarlar › Verilerim, Uygulama hakkında ve Ayarlar › Verilerim bölümlerinde bulunur ve sitedeki gizlilik sayfasını tarayıcıda açar. Google Play, gizlilik politikasına uygulama içinden de ulaşılmasını istediği için bu bağlantı kaldırılmamıştır.

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Gizlilik politikası. Google Play Console'a bu sayfanın adresi yazılır. |
| `hesap-silme.html` | “Verilerimi nasıl silerim?” sayfası. Play Console › Veri güvenliği › Veri silme bağlantısı. |
| `kullanim-kosullari.html` | Kullanım koşulları ve fikrî mülkiyet hakları. |
| `yapay-zeka-icerikleri.html` | Yapay zekâ ile oluşturulan müzik ve görseller (Lyria, ChatGPT, SynthID, C2PA). |
| `acik-kaynak-lisanslari.html` | Inter, Literata (SIL OFL 1.1) ve pako (MIT, Zlib) lisanslarının özgün metinleri. |
| `README.md` | Deponun GitHub'daki açıklaması (sayfaların listesi). Kişisel bilgi içermez. |
| `.nojekyll` | Boş dosya. GitHub Pages'e sayfaları olduğu gibi yayımlamasını söyler (Jekyll dönüştürmesi yapılmaz). Adı noktayla başlar; bazı bilgisayarlarda gizli dosya olarak görünür. |

HTML dosyalarını elle düzenlemeyin; derleme yeniden yazar. Tek kaynaklar şunlardır:

- `tools/v62_21/gizlilik/govde.html` ve `silme_govde.html` (V62.21'den beri; derleme `python3 tools/v62_21/build6221.py`)
- `tools/v62_21/kosullar/govde.html`
- `tools/v62_17/yz/govde.html`
- lisans metinleri: `tools/v62_5/yazi/OFL-*.txt` ve `tools/v62_14/lisans/`

Değiştirdikten sonra en son sürümün derleme betiğini (V62.21: `python3 tools/v62_21/build6221.py`) çalıştırın. Aynı sayfalar iki yere yazılır:

- bu klasör;
- depo kökü (`gizlilik.html`, `hesap-silme.html`, `kullanim-kosullari.html`, `yapay-zeka-icerikleri.html`, `acik-kaynak-lisanslari.html`).

Sayfalarda GitHub kullanıcı adı, kişisel e-posta ya da depo adı **yoktur**. Tek istisna açık kaynak lisansları sayfasıdır: orada yazı tiplerinin kendi telif satırları (ör. `github.com/rsms/inter`) lisansın gereği olarak aynen durur. Geliştirici adı ve iletişim e-postası `tools/v62_5/ayar.json` içindeki `gelistirici` ve `iletisimEposta` alanlarından gelir. Bu alanlar boş bırakılırsa sayfa “Play Store sayfasındaki geliştirici iletişim adresi” der.

## Adresteki kullanıcı adı

GitHub Pages adresi her zaman sahibinin adını içerir: `https://<sahip>.github.io/<depo>/`. Kişisel hesapla yayımlarsanız kullanıcı adınız sayfa metninde görünmez, ama **adreste** görünür. Bunu önlemenin iki yolu var:

1. **Ücretsiz bir GitHub kuruluşu (organization) açın.** Örnek ad: `dkab-uygulama`. Depoyu orada `dkab-uygulama.github.io` adıyla oluşturursanız adres `https://dkab-uygulama.github.io/` olur ve kişisel adınız görünmez.
2. **Kendi alan adınızı bağlayın** (ör. `gizlilik.ornekalanadi.com.tr`). Alan adı ücretlidir.

## Adım adım: kuruluş hesabıyla yayımlama

Bu adımları kendi GitHub hesabınızla siz yapacaksınız. GitHub'da hesap ya da depo oluşturulmadı.

1. github.com'a girin. Sağ üstte **+** › **New organization** › **Free** planını seçin. Bir ad verin (ör. `dkab-uygulama`) ve iletişim e-postanızı girin. Bu e-posta herkese gösterilmez.
2. Kuruluşun sayfasında **New repository**'ye basın. Depo adını tam olarak `dkab-uygulama.github.io` yapın (kuruluş adı + `.github.io`). **Public** seçip oluşturun.
3. **Add file › Upload files** ile `gizlilik-sitesi/` klasöründeki **beş HTML dosyasını ve `README.md`'yi** yükleyin, **Commit changes**'e basın.
   - `.nojekyll` dosyası gizli olduğu için seçim penceresinde görünmeyebilir. O zaman **Add file › Create new file** deyin, ad kutusuna `.nojekyll` yazın, içini boş bırakın ve **Commit changes**'e basın.
4. **Settings › Pages** bölümünde *Source* = **Deploy from a branch**, *Branch* = `main` / `(root)` seçip **Save**'e basın.
5. 1–3 dakika sonra `https://dkab-uygulama.github.io/` adresini açın ve sayfanın göründüğünü denetleyin.
6. `tools/v62_5/ayar.json` içindeki `gizlilikUrl` değerini yeni adresle değiştirin (ör. `https://dkab-uygulama.github.io/`). Ardından yeni bir sürüm derlemesiyle (V62.19 bunu yaptı) yeniden derleyin ve APK/AAB'yi yeniden üretin. Uygulamadaki “Gizlilik politikası” bağlantısı yeni adrese gider.
7. Google Play Console'a şu iki adresi girin:
   - **Uygulama içeriği › Gizlilik politikası**: `https://dkab-uygulama.github.io/`
   - **Veri güvenliği › Veri silme**: `https://dkab-uygulama.github.io/hesap-silme.html`

**Önemli (eski not, V62.18 ve öncesi):** O sürümler `…/Thrclvr/gizlilik.html` adresini açıyordu. V62.20 `https://teknoclvr.github.io/Dikab/` adresini açar.
