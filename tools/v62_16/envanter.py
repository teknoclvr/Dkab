"""V62.16 dahili lisans envanteri: python3 tools/v62_16/envanter.py (V62.15 betiği + Google Mobile Ads SDK kalemi; tanıtım görseli tools/v62_16/play/)
→ kaynaklar/lisans-envanteri/envanter.json (makine için) + README.md (geliştirici için).

HİÇBİR medya dosyasını değiştirmez, yeniden kodlamaz, taşımaz; yalnız okur (SHA-256, boyut, süre, C2PA alanları).
C2PA: özgün dosyalardaki içerik kimlik bilgisinden YALNIZ okunabilen düz metin alanları alınır (imza doğrulaması yapılmaz;
doğrulama için resmî bir C2PA doğrulayıcı kullanılmalı). Zaman damgası = imzalayan kuruluşun zaman damgası (oluşturma/indirme
anına yakın); kesin üretim tarihi geliştiricinin kendi üretim kayıtlarıyla teyit edilmelidir.
"""
import base64, glob, hashlib, json, os, re, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(R, 'kaynaklar', 'lisans-envanteri')
os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.join(R, 'tools', 'v51_3'))
import paket513  # noqa: E402

def yol(*p): return os.path.join(R, *p)
def sha(b): return hashlib.sha256(b).hexdigest()
def oku(p): return open(yol(p), 'rb').read()

def sure(p):
    try:
        o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,bit_rate', '-of', 'json', yol(p)], capture_output=True, text=True, timeout=30)
        f = json.loads(o.stdout)['format']; return round(float(f['duration']), 2), int(f.get('bit_rate', 0))
    except Exception:
        return None, None

def c2pa(b):
    """C2PA içerik kimlik bilgisinden okunabilen düz metin alanları (imza doğrulaması YOK)."""
    if b'c2pa' not in b: return None
    t = [x.decode('latin-1') for x in re.findall(rb'[\x20-\x7e]{4,}', b)]
    j = ' | '.join(t)
    o = {'var': True}
    zd = sorted(set(re.findall(r'(20\d{12}(?:\.\d+)?Z)', j)))
    # sertifika geçerlilik sınırları (gün başı/7 gün sonrası) dışındaki değer = zaman damgası
    if len(zd) >= 3: o['zaman_damgasi_utc'] = '%s-%s-%sT%s:%s:%sZ' % (zd[-2][0:4], zd[-2][4:6], zd[-2][6:8], zd[-2][8:10], zd[-2][10:12], zd[-2][12:14])
    for ad, rx in (('imzalayan', r'(Google LLC|OpenAI[^|]{0,30})'), ('uretici_kutuphane', r'name.?x?"?(Google C2PA Core Generator Library)'),
                   ('yazilim', r'(ChatGPT)'), ('model', r'(gpt-image[\w.-]*)')):
        m = re.search(rx, j)
        if m: o[ad] = m.group(1).strip()
    eyl = re.findall(r'(c2pa\.(?:created|edited|watermarked|converted|opened)[^|]{0,6})', j)
    o['eylemler'] = sorted(set(re.sub(r'[^a-z2.]', '', e) for e in eyl))
    acik = re.findall(r'kdescriptionx.?([A-Z][^|]{8,80}?\.)', j)
    if acik: o['aciklamalar'] = sorted(set(a.strip() for a in acik))
    if 'trainedAlgorithmicMedia' in j: o['dijital_kaynak_turu'] = 'trainedAlgorithmicMedia (IPTC: eğitilmiş algoritmayla üretilmiş medya)'
    if 'SynthID' in j: o['synthid_kaydi'] = 'C2PA kaydında “Applied imperceptible SynthID watermark.” eylemi var'
    return o

# uygulamadaki gömülü bloklar (V62.16)
H = paket513.ac(open(yol('surumler', 'din-kulturu-platformu-v62.16.html'), encoding='utf8').read())
def blok(i):
    m = re.search(r'<script type="text/plain" id="%s">(.*?)</script>' % re.escape(i), H, re.S)
    return base64.b64decode(m.group(1).strip()) if m else None

MUZ = [('esik', 'before_the_sacred_threshold', 'Kutsal Eşikte'), ('sessizdua', 'sessiz_dua', 'Sessiz Dua'), ('neynefes', 'the_reed_s_breath', 'Neyin Nefesi'),
       ('neydua', 'the_prayer_of_the_reed', 'Neyin Duası'), ('isik', 'where_the_light_rests', 'Işığın Dinlendiği Yer'),
       ('kubbe', 'the_vaulted_study', 'Kubbeli Çalışma Odası'), ('cam', 'rain_on_the_pane', 'Cama Vuran Yağmur')]
GOR = [('elmas', 'elmas-kutuphane', 'Elmas kütüphane görseli'), ('altin', 'altin-kutuphane', 'Altın kütüphane görseli')]

MUZ_ORTAK = {
    'arac': 'Google Gemini uygulaması — müzik oluşturma özelliği (Lyria modeli)',
    'hesap': 'Geliştiricinin kişisel Google hesabı; öğrenci teklifiyle edinilmiş Google AI Pro aboneliği (geliştiricinin beyanı)',
    'yontem': 'Metin istemiyle yapay zekâ üretimi; geliştirici tarafından indirildi. Uygulamaya giren kopyalar yalnız boyut için yeniden kodlandı (V42: 64 kbps MP3, V60: 40 kbps Opus/WebM).',
    'lisans_belgesi': 'YOK (ayrı bir lisans belgesi bulunmuyor). Geçerli olan: Google hizmet şartları + Gemini uygulamasına ilişkin ek şartlar/üretken yapay zekâ politikaları (üretim tarihindeki sürümleri arşivlenmeli).',
    'ticari_durum': 'BELİRSİZ — KONTROL EDİLMELİ. Google, üretilen içeriğin sahipliğini üstlenmediğini belirtir; bu, ticari kullanım İZNİ anlamına gelmez. Gemini uygulamasıyla üretilen müziğin bir uygulamada (ücretsiz de olsa) yayımlanmasına açıkça izin veren bir metin bu denetimde bulunamadı. Uygulama ücretsiz ve reklamsızdır; yine de yayından önce güncel şartlar okunmalı ya da gerekirse hukuki görüş alınmalıdır.',
    'synthid': 'Özgün dosyaların C2PA kaydında SynthID filigranının uygulandığı yazılıdır. Filigranı kaldırmaya yönelik işlem YAPILMADI. Uygulamadaki sıkıştırılmış kopyalarda filigranın sürüp sürmediği bu ortamda DOĞRULANAMADI (ses filigranının sıkıştırmaya dayanıklı olduğu Google tarafından belirtilir); geliştirici, uygulamadaki bir kopyayı Gemini uygulamasındaki SynthID denetimiyle kontrol edebilir.',
}
GOR_ORTAK = {
    'arac': 'OpenAI ChatGPT (görsel üretimi)',
    'yontem': 'Metin istemiyle yapay zekâ üretimi; geliştirici tarafından indirildi (PNG). Uygulamaya giren kopyalar yalnız boyutu küçültülerek WebP yapıldı (V50); içerik değiştirilmedi.',
    'lisans_belgesi': 'YOK (ayrı bir lisans belgesi bulunmuyor). Geçerli olan: OpenAI kullanım şartları (üretim tarihindeki sürümü arşivlenmeli; AB/AEA kullanıcıları için ayrı şartlar vardır).',
    'ticari_durum': 'OpenAI şartlarına göre kullanıcı, yasaların izin verdiği ölçüde çıktının sahibidir ve OpenAI çıktıdaki haklarını kullanıcıya devreder; çıktının benzersiz olmayabileceği ve kullanımından kullanıcının sorumlu olduğu belirtilir. Telif koruması doğup doğmadığı ülkeye göre değişir — KONTROL EDİLMELİ (kesin lisans olarak sunulmamalı).',
    'c2pa_uygulamada': 'Uygulamadaki küçültülmüş WebP kopyalarda C2PA kaydı YOK (yeniden kodlamada düştü). Özgün PNG dosyaları C2PA kaydıyla depoda saklanıyor.',
}

dosyalar, kalemler = [], []
for mid, ad, gor_ad in MUZ:
    oz = 'kaynaklar/muzik/%s.mp3' % ad; t1 = 'tools/v42/muzik/%s.mp3' % ad; t2 = 'tools/v60/muzik/%s.webm' % ad
    b0, b1, b2 = oku(oz), oku(t1), oku(t2); g = blok('m42-' + mid)
    s0, br0 = sure(oz); s2, br2 = sure(t2)
    c = c2pa(b0[:20000])
    k = {'kimlik': 'MUZIK-' + mid, 'tur': 'müzik (yapay zekâ)', 'uygulamadaki_adi': gor_ad, 'uygulamada_nerede': 'Ses paneli › Müzikler (Ders Atmosferi); veri bloğu m42-' + mid,
         'ozgun': {'yol': oz, 'sha256': sha(b0), 'bayt': len(b0), 'sure_sn': s0, 'bit_hizi': br0, 'c2pa': c},
         'turevler': [{'yol': t1, 'sha256': sha(b1), 'bayt': len(b1), 'not': 'V42 (64 kbps MP3) — artık uygulamaya girmiyor, arşiv'},
                      {'yol': t2, 'sha256': sha(b2), 'bayt': len(b2), 'sure_sn': s2, 'bit_hizi': br2, 'not': 'V60+ uygulamaya gömülen kopya (40 kbps Opus/WebM)'}],
         'gomulu_blok': {'id': 'm42-' + mid, 'sha256_cozulmus': sha(g) if g else None, 'turev_ile_ayni': bool(g) and sha(g) == sha(b2)},
         'depoya_eklenme': '2026-11-17 (V42.0) — üretim tarihi DEĞİL',
         'uretim_tarihi': (c or {}).get('zaman_damgasi_utc', 'Kaynakta veri bulunmuyor') + ' (C2PA zaman damgası; geliştirici teyit etmeli)',
         'uretim_konusmasi': 'ARŞİVLENMEDİ — kullanıcı işlemi gerekli (uretim-arsivi/muzik/ klasörüne)'}
    k.update(MUZ_ORTAK); kalemler.append(k)
    dosyalar += [{'yol': oz, 'sha256': sha(b0)}, {'yol': t1, 'sha256': sha(b1)}, {'yol': t2, 'sha256': sha(b2)}]
for gid, ad, gor_ad in GOR:
    oz = 'kaynaklar/v50-gorsel/%s.png' % ad; t = 'tools/v50/gorsel/%s.webp' % gid
    b0, b1 = oku(oz), oku(t); g = blok('g50-' + gid)
    c = c2pa(b0)
    k = {'kimlik': 'GORSEL-' + gid, 'tur': 'görsel (yapay zekâ)', 'uygulamadaki_adi': gor_ad, 'uygulamada_nerede': 'Mod seçim ekranı ve Mod paneli kartları; veri bloğu g50-' + gid,
         'ozgun': {'yol': oz, 'sha256': sha(b0), 'bayt': len(b0), 'c2pa': c},
         'turevler': [{'yol': t, 'sha256': sha(b1), 'bayt': len(b1), 'not': 'uygulamaya gömülen küçültülmüş WebP'}],
         'gomulu_blok': {'id': 'g50-' + gid, 'sha256_cozulmus': sha(g) if g else None, 'turev_ile_ayni': bool(g) and sha(g) == sha(b1)},
         'depoya_eklenme': '2026-11-19 (V50.0) — üretim tarihi DEĞİL',
         'uretim_tarihi': (c or {}).get('zaman_damgasi_utc', 'Kaynakta veri bulunmuyor') + ' (C2PA zaman damgası)',
         'uretim_konusmasi': 'ARŞİVLENMEDİ — kullanıcı işlemi gerekli (uretim-arsivi/gorsel/ klasörüne)'}
    k.update(GOR_ORTAK); kalemler.append(k)
    dosyalar += [{'yol': oz, 'sha256': sha(b0)}, {'yol': t, 'sha256': sha(b1)}]

# uygulamanın kendi ürettiği / açık lisanslı bileşenler
for p in sorted(glob.glob(yol('tools/v62_5/yazi/*.woff2'))):
    r = os.path.relpath(p, R); dosyalar.append({'yol': r, 'sha256': sha(open(p, 'rb').read())})
kp = 'tools/v42/kart_premium.webp'; dosyalar.append({'yol': kp, 'sha256': sha(oku(kp))})
ik = 'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.webp'
if os.path.exists(yol(ik)): dosyalar.append({'yol': ik, 'sha256': sha(oku(ik))})
for p in ('docs/play/simge-512.png', 'docs/play/tanitim-1024x500.png'):
    if os.path.exists(yol(p)): dosyalar.append({'yol': p, 'sha256': sha(oku(p))})

diger = [
    {'kalem': 'Yazı tipleri Inter ve Literata (tools/v62_5/yazi/*.woff2, HTML’e gömülü)', 'kaynak': 'açık kaynak', 'lisans': 'SIL Open Font License 1.1 (metinler tools/v62_5/yazi/OFL-*.txt; uygulamada Genel Ayarlar › Uygulama hakkında)', 'durum': 'TAMAMLANDI'},
    {'kalem': 'pako 1.0.11 (inflate; veri paketlerini açar)', 'kaynak': 'açık kaynak', 'lisans': 'MIT + Zlib (tools/v62_14/lisans/; uygulamada Uygulama hakkında)', 'durum': 'TAMAMLANDI'},
    {'kalem': 'Altın seçim kartı görseli (tools/v42/kart_premium.webp, V42.KP)', 'kaynak': 'uygulamanın kendi 3B koridor kodundan ekran görüntüsü (tools/v42/kart_gorsel.js)', 'lisans': 'geliştiricinin kendi çalışması', 'durum': 'TAMAMLANDI'},
    {'kalem': 'Koridor dokuları (ahşap, mermer, lambri vb.)', 'kaynak': 'çalışma anında canvas koduyla üretilir (V40/V40.1/V40.2)', 'lisans': 'geliştiricinin kendi kodu', 'durum': 'TAMAMLANDI'},
    {'kalem': 'SVG simgeler, avatar/çerçeve/madalya çizimleri, motifler, animasyonlar (CSS)', 'kaynak': 'uygulama kodunda elle yazılmış SVG/CSS (V48–V62)', 'lisans': 'geliştiricinin kendi kodu', 'durum': 'TAMAMLANDI'},
    {'kalem': 'Odak sesleri (kahverengi/beyaz gürültü) ve arayüz ses efektleri', 'kaynak': 'Web Audio ile çalışma anında sentezlenir', 'lisans': 'geliştiricinin kendi kodu', 'durum': 'TAMAMLANDI'},
    {'kalem': 'Bildirim simgesi (res/drawable/ic_bildirim.xml)', 'kaynak': 'elle yazılmış vektör', 'lisans': 'geliştiricinin kendi çalışması', 'durum': 'TAMAMLANDI'},
    {'kalem': 'Tanıtım videoları (docs/tanitim/*.mp4)', 'kaynak': 'uygulama ekran kayıtları + tools/tanitim/muzik.py ile sentezlenen müzik', 'lisans': 'geliştiricinin kendi çalışması; ekranlarda yapay zekâ görselleri görünebilir (yukarıdaki görsel kalemleri geçerli)', 'durum': 'TAMAMLANDI'},
    {'kalem': 'Google Mobile Ads SDK (com.google.android.gms:play-services-ads 25.6.0 ve Google Play hizmetleri / AndroidX bağımlılıkları; yalnız Android APK/AAB, V62.16)', 'kaynak': 'Google (Maven deposu); HTML’e girmez', 'lisans': 'Maven POM: “Android Software Development Kit License” (developer.android.com/studio/terms); AdMob kullanımı ayrıca Google AdMob ve AdSense şartlarına bağlıdır. Geçişli açık kaynak bağımlılıkların (ör. AndroidX, Apache 2.0) uygulama içinde bildirim gerekip gerekmediği denetlenmedi', 'durum': 'KONTROL EDİLMELİ'},
    {'kalem': 'Google Play mağaza ekran görüntüleri ve tanıtım görseli (docs/play/)', 'kaynak': 'uygulamanın kendi ekranları (tools/v62_15/play/magaza.js; tanıtım görseli tools/v62_16/play/gorsel.py), simge ve Inter yazı tipi', 'lisans': 'geliştiricinin kendi çalışması; seçim ekranı görüntüsünde ChatGPT görselleri, simgede amblem (aşağıda işaretli) yer alır', 'durum': 'KONTROL EDİLMELİ'},
]

isaretli = [
    {'kimlik': 'R1', 'oncelik': 'YÜKSEK', 'kalem': 'Sureler ve Dualar bölümündeki 20 Arapça sure/dua GÖRSELİ ve meal/okunuş metinleri (veri bloğu seed-sd)',
     'neden': 'Kaynak: “Mealleriyle Namaz Sureleri ve Dualar” PDF’i (başlıkta bir ilçe müftülüğü adı, altbilgide bir web sitesi adresi). Meal ve okunuşun kaynağı PDF’te belirtilmemiş. Görseller PDF’ten alınmış; yayıncının kullanım izni belgelenmemiş.',
     'oneri': 'Yayıncıdan yazılı izin al ya da Diyanet İşleri Başkanlığı’nın kullanım izni açık olan kaynaklarıyla değiştir. Değiştirme kararı geliştiricinindir (bu sürümde içerik DEĞİŞTİRİLMEDİ).', 'durum': 'KULLANICI İŞLEMİ GEREKLİ'},
    {'kimlik': 'R2', 'oncelik': 'ORTA', 'kalem': 'Ders konu anlatımları ve DKAB Merak Köşesi cevaplarında MEB ders kitaplarından birebir alınan metin parçaları',
     'neden': 'Ders kitapları MEB’in yayınıdır; eğitim amaçlı ücretsiz kullanım için bile kapsamlı birebir aktarımın hukuki durumu bu denetimde değerlendirilemez.',
     'oneri': 'MEB’in ders kitabı içeriklerinin dijital platformlarda kullanımına ilişkin güncel izin koşullarını kontrol et; gerekiyorsa izin iste. Kullanım koşullarında “üçüncü taraflara ait içerikler” bölümü bu içerikler için uygulamaya hak iddia etmez.', 'durum': 'KONTROL EDİLMELİ'},
    {'kimlik': 'R3', 'oncelik': 'ORTA', 'kalem': 'Uygulama amblemi ve Android/Play simgesi (V31.EMB gömülü PNG’ler, mipmap-*/ic_launcher*.webp, docs/play/simge-512.png)',
     'neden': 'Amblemin nasıl/hangi araçla üretildiği depoda belgelenmemiş (ilk görüldüğü yer V31 amblemi; Android simgesi 2026-11-15, V36 APK).',
     'oneri': 'Geliştirici amblemin kaynağını (kendi çizimi / yapay zekâ / başka) bu envantere yazmalı; yapay zekâ ile üretildiyse Hakkında kartına eklenmeli.', 'durum': 'KULLANICI İŞLEMİ GEREKLİ'},
    {'kimlik': 'R4', 'oncelik': 'ORTA', 'kalem': '7 yapay zekâ müziğinin (Gemini/Lyria) ticari dağıtım durumu',
     'neden': 'Sahiplik iddiası olmaması ≠ ticari kullanım izni. Gemini uygulaması için açık ticari kullanım izni bu denetimde bulunamadı.',
     'oneri': 'Yayından önce üretim tarihindeki Google şartlarını oku/arşivle; emin olunamazsa müzikleri kendi sentezlediğin ya da lisansı açık müziklerle değiştir (bu sürümde müzikler DEĞİŞTİRİLMEDİ).', 'durum': 'KONTROL EDİLMELİ'},
    {'kimlik': 'R5', 'oncelik': 'DÜŞÜK', 'kalem': 'Dinleme Merkezi’ndeki YouTube oynatma listesi bağlantısı',
     'neden': 'Uygulama yalnız bağlantı verir, videoları içine almaz. Oynatma listesinin sahibi listede adı geçen okuyucudan farklı bir kişi olarak görünüyor; videoların okuyucunun izniyle yayımlanıp yayımlanmadığı bilinmiyor.',
     'oneri': 'Mümkünse okuyucunun ya da resmî bir kurumun kendi kanalındaki listeyle değiştir.', 'durum': 'KONTROL EDİLMELİ'},
    {'kimlik': 'R6', 'oncelik': 'DÜŞÜK', 'kalem': 'Diyanet (Kur’an-ı Kerim meali), MEB ve TYMM sitelerine verilen bağlantılar', 'neden': 'Yalnız bağlantı; içerik kopyalanmıyor.', 'oneri': 'Ek işlem gerekmez.', 'durum': 'TAMAMLANDI'},
    {'kimlik': 'R7', 'oncelik': 'DÜŞÜK', 'kalem': 'ChatGPT ile üretilen iki kütüphane görseli', 'neden': 'Çıktının benzersiz olmayabileceği ve başka bir eserle benzerlik riski şartlarda belirtilir; görsellerde marka/logo/tanınır kişi yok (gözle bakıldı).', 'oneri': 'Ek işlem gerekmez; üretim konuşmasını arşivle.', 'durum': 'KONTROL EDİLMELİ'},
]

E = {'v': 1, 'olusturan': 'tools/v62_16/envanter.py', 'uygulama_surumu': 'V62.16',
     'not': 'Dahili belge. Kesin lisans beyanı değildir; “KONTROL EDİLMELİ” kalemler yayından önce geliştirici tarafından teyit edilmelidir.',
     'yz_kalemleri': kalemler, 'diger_kalemler': diger, 'isaretli': isaretli, 'dosyalar': dosyalar,
     'kaynaklar': ['https://openai.com/policies/row-terms-of-use/', 'https://openai.com/policies/eu-terms-of-use/', 'https://policies.google.com/terms', 'https://support.google.com/gemini/ (Gemini uygulaması yardım ve ek şartlar)']}
json.dump(E, open(os.path.join(OUT, 'envanter.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)

# ---------------- README ----------------
L = ['# Dahili lisans envanteri (V62.16)', '',
     '> Geliştirici için iç belge. Uygulamaya girmez, yayımlanmaz. Kesin lisans beyanı değildir. Yeniden üretmek için: `python3 tools/v62_15/envanter.py` (dosyaları yalnız okur).', '',
     '## 1. Yapay zekâ ile üretilen müzikler (7)', '',
     '| Uygulamadaki adı | Özgün dosya | Süre | C2PA zaman damgası (UTC) | C2PA kaydı | Uygulamadaki kopya | Gömülü blok = kopya |', '|---|---|---|---|---|---|---|']
for k in kalemler[:7]:
    c = k['ozgun']['c2pa'] or {}
    L.append('| %s | `%s` | %s sn | %s | %s | `%s` | %s |' % (k['uygulamadaki_adi'], k['ozgun']['yol'], k['ozgun']['sure_sn'], c.get('zaman_damgasi_utc', '—'),
             ('Google; ' + '; '.join(c.get('aciklamalar', []))) if c else 'yok', k['turevler'][1]['yol'], 'evet' if k['gomulu_blok']['turev_ile_ayni'] else 'HAYIR'))
L += ['', '- **Araç:** ' + MUZ_ORTAK['arac'] + '.', '- **Hesap/abonelik:** ' + MUZ_ORTAK['hesap'] + '.', '- **Yöntem:** ' + MUZ_ORTAK['yontem'],
      '- **Lisans belgesi:** ' + MUZ_ORTAK['lisans_belgesi'], '- **Ticari durum:** ' + MUZ_ORTAK['ticari_durum'], '- **SynthID:** ' + MUZ_ORTAK['synthid'],
      '- **Üretim tarihi:** Depoya eklenme tarihi (2026-11-17) üretim tarihi değildir. Tablodaki C2PA zaman damgası, Google’ın içerik kimlik bilgisini imzaladığı anı gösterir; geliştirici kendi kayıtlarıyla teyit etmelidir.', '',
      '## 2. Yapay zekâ ile üretilen görseller (2)', '', '| Uygulamadaki adı | Özgün dosya | C2PA zaman damgası (UTC) | Araç (C2PA) | Uygulamadaki kopya | Gömülü blok = kopya |', '|---|---|---|---|---|---|']
for k in kalemler[7:]:
    c = k['ozgun']['c2pa'] or {}
    L.append('| %s | `%s` | %s | %s | `%s` | %s |' % (k['uygulamadaki_adi'], k['ozgun']['yol'], c.get('zaman_damgasi_utc', '—'), ', '.join(x for x in (c.get('yazilim'), c.get('model'), c.get('imzalayan')) if x) or '—',
             k['turevler'][0]['yol'], 'evet' if k['gomulu_blok']['turev_ile_ayni'] else 'HAYIR'))
L += ['', '- **Araç:** ' + GOR_ORTAK['arac'] + '.', '- **Yöntem:** ' + GOR_ORTAK['yontem'], '- **Lisans belgesi:** ' + GOR_ORTAK['lisans_belgesi'],
      '- **Ticari durum:** ' + GOR_ORTAK['ticari_durum'], '- **C2PA:** ' + GOR_ORTAK['c2pa_uygulamada'], '',
      '## 3. Diğer medya ve bileşenler', '', '| Kalem | Kaynak | Lisans | Durum |', '|---|---|---|---|']
for d in diger: L.append('| %s | %s | %s | %s |' % (d['kalem'], d['kaynak'], d['lisans'], d['durum']))
L += ['', '## 4. Ayrıca işaretlenen (üçüncü taraf hakları / belirsiz) kalemler', '', '| No | Öncelik | Kalem | Neden | Öneri | Durum |', '|---|---|---|---|---|---|']
for d in isaretli: L.append('| %s | %s | %s | %s | %s | %s |' % (d['kimlik'], d['oncelik'], d['kalem'], d['neden'], d['oneri'], d['durum']))
L += ['', '## 5. Korunması gerekenler (geliştiricinin yapacakları)', '',
      '1. **Özgün dosyalar:** `kaynaklar/muzik/*.mp3` ve `kaynaklar/v50-gorsel/*.png` olduğu gibi saklanır (yeniden kaydetme, düzenleme, yeniden kodlama yok — C2PA kaydı ve SynthID filigranı bozulabilir). SHA-256 özetleri `envanter.json` › `dosyalar` içinde; değişirse test (A8) uyarır. Depo dışında da bir yedek önerilir.',
      '2. **Üretim konuşmaları:** Gemini ve ChatGPT konuşmalarını (istem + yanıt + tarih) dışa aktarıp `uretim-arsivi/` altına koy (bkz. oradaki README). Konuşmada kişisel bilgi varsa depoya değil, kendi güvenli arşivine koy; burada yalnız dosya adını ve tarihini yaz.',
      '3. **Şartların o tarihteki sürümü:** Google hizmet şartları, Gemini ek şartları / yasaklanan kullanım politikası ve OpenAI kullanım şartlarının üretim tarihindeki sürümlerini PDF olarak `uretim-arsivi/sartlar/` altına kaydet.',
      '4. **Öğrenci teklifi aboneliği:** Abonelik kaydını (başlangıç tarihi, teklif adı) kendi arşivine koy. Öğrenci teklifinin ticari kullanımı kısıtlayıp kısıtlamadığı bu denetimde doğrulanamadı — KONTROL EDİLMELİ.',
      '5. **Yeni bir yapay zekâ içeriği eklenirse:** bu envantere satır ekle, Genel Ayarlar › Uygulama hakkında › “Yapay Zekâ Destekli İçerikler” kartını ve Kullanım koşulları 7. bölümü güncelle.', '']
open(os.path.join(OUT, 'README.md'), 'w', encoding='utf8').write('\n'.join(L))

AR = os.path.join(OUT, 'uretim-arsivi')
for k in ('muzik', 'gorsel', 'sartlar'): os.makedirs(os.path.join(AR, k), exist_ok=True)
ar = os.path.join(AR, 'README.md')
if not os.path.exists(ar):
    open(ar, 'w', encoding='utf8').write('''# Üretim arşivi (geliştirici dolduracak)

Bu klasör BOŞ başlatıldı: üretim konuşmaları ve tarihleri depoda yoktu, tahminle doldurulmadı.

- `muzik/` — Gemini müzik oluşturma konuşmaları (her parça için: istem metni, tarih, indirilen dosyanın adı). Gemini › konuşma › Paylaş/Dışa aktar ya da Google Takeout (Gemini Apps etkinliği).
- `gorsel/` — ChatGPT görsel konuşmaları (istem, tarih). ChatGPT › Ayarlar › Veri denetimleri › Verileri dışa aktar.
- `sartlar/` — üretim tarihindeki Google / Gemini / OpenAI şartlarının PDF kopyaları.

Kişisel bilgi (e-posta, ad, hesap ayrıntısı) içeren dosyaları depoya EKLEME; kendi güvenli arşivinde tut, buraya yalnız dosya adı ve tarihini yaz.

| Dosya | İçerik | Tarih | Not |
|---|---|---|---|
| | | | |
''')
for k in ('muzik', 'gorsel', 'sartlar'):
    g = os.path.join(AR, k, '.gitkeep')
    if not os.path.exists(g): open(g, 'w').close()
print('envanter: %d YZ kalemi, %d diğer, %d işaretli, %d dosya özeti → %s' % (len(kalemler), len(diger), len(isaretli), len(dosyalar), os.path.relpath(OUT, R)))
for k in kalemler: print(' ', k['kimlik'], (k['ozgun']['c2pa'] or {}).get('zaman_damgasi_utc'), k['gomulu_blok']['turev_ile_ayni'], (k['ozgun']['c2pa'] or {}).get('aciklamalar'), (k['ozgun']['c2pa'] or {}).get('yazilim'))
