"""Gerileme: V62.7, V62.6 ve V62.5 testlerini V62.8 dosyasına yönlendirilmiş kopyalarla çalıştırır.
Çalıştırma (depo kökünden): python3 tests/v62_8/gerileme.py
V62.8 notu: V62.7 gerilemesinin bütün düzeltmeleri aynen uygulanır; V62.7 testi de (t627.js) kopyalanır. V62.8 Merak kartından
öğrenciye “Kaynak:” satırını kaldırdı (editörde duruyor): V62.7 testinin kaynak satırını öğrenci ekranında arayan kontrolleri bilinçli ✘.
V62.7 notu: V62.6 gerilemesinin bütün düzeltmeleri aynen uygulanır; V62.6 testi de (t626.js) kopyalanır. V62.7 yalnız Merak Köşesi'ni
ekler (ana sayfa Keşif bölümünde tek kart, Ayarlar › Bildirimler'de ayrı bölüm, editör alanında denetim ekranı); eski testlerin
sahte köprüleri 'merak-*' mesajlarını yanıtlamaz (APK'da kart, uygulamanın seçtiği soru gelene kadar görünmez).
Önceki notlar için tests/v62_6/gerileme.py. Kopyalar tests/v62_7/.gerileme/ altına yazılır."""
import os, re, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = os.path.join(R, 'tests', 'v62_8', '.gerileme'); os.makedirs(D, exist_ok=True)
OKU = os.path.join(D, 'v62.8-okunur.html')
subprocess.run(['node', os.path.join(R, 'tests', 'v51_3', 'ac513.js'), os.path.join(R, 'surumler', 'din-kulturu-platformu-v62.8.html'), OKU], check=True)
K0 = "const ROOT = path.resolve(__dirname, '..', '..', '..');"
def kopya(src, dst, eski, ver, ekran, rehber=True, gecis=True, giris=True):
    s = open(os.path.join(R, src), encoding='utf-8').read()
    s = s.replace("path.resolve(__dirname, '..', '..')", "path.resolve(__dirname, '..', '..', '..')")
    s = re.sub(r"path\.join\(ROOT, 'docs', '[^']+_ekran'\)", "path.join(__dirname, '%s')" % ekran, s)
    s = s.replace("din-kulturu-platformu-%s.html" % eski, "din-kulturu-platformu-v62.8.html")
    s = s.replace(ver.replace('.', '\\.'), 'V62\\.8').replace("'%s'" % ver, "'V62.8'")
    s = s.replace("x.includes('%s')" % eski, "x.includes('v62.8')")
    s = s.replace("'tools', 'v43', 'denetim_sonuc.json'", "'tools', 'v51', 'denetim_sonuc.json'").replace("'tools', 'v45', 'denetim_sonuc.json'", "'tools', 'v51', 'denetim_sonuc.json'").replace("'tools', 'v44', 'denetim_sonuc.json'", "'tools', 'v51', 'denetim_sonuc.json'").replace("'tools', 'v46', 'denetim_sonuc.json'", "'tools', 'v51', 'denetim_sonuc.json'").replace("'tools', 'v47', 'denetim_sonuc.json'", "'tools', 'v51', 'denetim_sonuc.json'").replace("'tools', 'v48', 'denetim_sonuc.json'", "'tools', 'v51', 'denetim_sonuc.json'")
    s = s.replace("path.join(__dirname, 'son_sonuc.json')", "path.join(__dirname, '%s.json')" % ekran)
    # V48: Ses ve müzik bölümü yeni ses paneliyle değişti; eski seçiciler yeni karşılıklarına yönlendirilir
    s = s.replace("document.querySelector('.a47-rng')", "document.querySelector('.sp48-vol input')").replace("p.click('.a47-mz button')", "p.click('ul.sp48-l:nth-of-type(2) button')")
    # V50: Öğrenme alanı kartları ortak mod kartlarıyla değişti; eski seçiciler yeni karşılıklarına yönlendirilir
    s = s.replace("await p.click('.a47-oz'); await p.waitForTimeout(400);", "await p.evaluate(() => go('ayar47', {at: 'alan'})); await p.waitForTimeout(400);").replace("'.a47-dk.al'", "'.mk50-k.altin'").replace("'.a47-dk.el'", "'.mk50-k.elmas'").replace("'.a47-dk.on b'", "'.mk50-k.on b'").replace("querySelectorAll('.a47-dk')", "querySelectorAll('.mk50-k')")
    # V51.1: Ana Panel'deki editör düğmesi kaldırıldı; adım editör rotasına yönlendirilir (T10/T10b bilinçli olarak farklı)
    s = s.replace("await p.click('.ap51-bb button'); await bek(500);", "await p.evaluate(() => go('editor')); await bek(500);")
    s = s.replace("path.join(__dirname, 'yp_karsilastir.js')", "path.join(ROOT, 'tests', 'v51', 'yp_karsilastir.js')")
    s = s.replace("require('../v51_3/ac513.js')", "require(path.join(ROOT, 'tests', 'v51_3', 'ac513.js'))")
    s = s.replace("require('./ac513.js')", "require(path.join(ROOT, 'tests', 'v51_3', 'ac513.js'))")
    # V51.3: paketli veri blokları — .html dosya okumaları açılmış metni döndürür
    a = "const ROOT = path.resolve(__dirname, '..', '..', '..');"
    assert a in s, src
    s = s.replace(a, a + "\n{const _r = fs.readFileSync, AC = require(path.join(ROOT, 'tests', 'v51_3', 'ac513.js')); fs.readFileSync = function (f) { const x = _r.apply(this, arguments); return (typeof x === 'string' && /\\.html$/.test(String(f))) ? AC(x) : x; };}", 1)
    s = s.replace("[path.join(ROOT, 'tests', 'v51', 'yp_karsilastir.js'), path.join(ROOT, F51)]", "[path.join(ROOT, 'tests', 'v51', 'yp_karsilastir.js'), OKU]")
    s = s.replace(a, a + "\nconst OKU = %r;" % OKU, 1)
    # V51.7: eski testlerde rehber kendiliğinden açılmasın (kullanıcının “kendiliğinden gösterme” tercihiyle aynı)
    if gecis: s = s.replace(a, a + "\n{const _l = chromium.launch.bind(chromium); chromium.launch = async (...x) => { const br = await _l(...x); const _n = br.newContext.bind(br); br.newContext = async (...y) => { const c = await _n(...y); await c.addInitScript(() => { try { if (!sessionStorage.getItem('dk-yonetici519')) sessionStorage.setItem('dk-yonetici519', JSON.stringify({v: 1, yol: 'gecis', t: Date.now()})); } catch (e) {} }); return c; }; return br; };}", 1)
    if rehber: s = s.replace(a, a + "\n{const _l = chromium.launch.bind(chromium); chromium.launch = async (...x) => { const br = await _l(...x); const _n = br.newContext.bind(br); br.newContext = async (...y) => { const c = await _n(...y); await c.addInitScript(() => { try { if (!localStorage.getItem('dk-rehber517')) localStorage.setItem('dk-rehber517', JSON.stringify({v: 1, otomatik: false})); } catch (e) {} }); return c; }; return br; };}", 1)
    # V51.8: Altın Mod kapalı — V51.4'ün Altın arama bölümü yarıda kesilirse kalan (öğretmen) bölümleri sürsün; bölüm ✘ sayılır
    s = s.replace("  /* ---------- L. Altın ---------- */\n  {", "  /* ---------- L. Altın ---------- */\n  try {", 1)
    s = s.replace("  }\n\n  /* ---------- T. Öğretmen", "  } catch (e) { ok('L* Altın arama bölümü yarıda kaldı (V51.8: Altın Mod kapalı): ' + String(e.message).slice(0, 90), false); }\n\n  /* ---------- T. Öğretmen", 1)
    s = s.replace("  for (const [ad, d] of [['Altın', 'premium'], ['Elmas', 'normal'], ['Öğretmen', 'normal']]) {", "  ok('M* Altın küçük ekran/klavye araması çalıştırılmadı (V51.8: Altın Mod kapalı)', false);\n  for (const [ad, d] of [['Elmas', 'normal'], ['Öğretmen', 'normal']]) {", 1)
    # V51.9: V51.5'in PIN ve e-postayla sıfırlama testleri, yönetici girişinin 1. adımı (Google) tamamlanmış sayılarak çalıştırılır
    # (V51.Yonetici.tamam = () => true); Google adımının kendisi tests/v51_9/test_v519.js'de gerçek sunucuyla sınanır.
    s = s.replace("const editorAc = (p) => p.evaluate(async () => { go('editor');", "const editorAc = (p) => p.evaluate(async () => { try { V51.Yonetici.tamam = () => true; } catch (e) {} go('editor');", 1)
    # V52.0: kurulum ekranının açıklaması uzadı; V51.9 testi ekran metninin ilk 260 karakterini okuyordu
    s = s.replace("c.innerText.replace(/\\s+/g, ' ').slice(0, 260)", "c.innerText.replace(/\\s+/g, ' ').slice(0, 900)")
    # V62.6: editör girişinin e-posta adımı tamamlanmış sayılır (şifre oturumu yine gerekir; bkz. üst not)
    s = s.replace(K0, K0 + "\n{const _l = chromium.launch.bind(chromium); chromium.launch = async (...x) => { const br = await _l(...x); const _n = br.newContext.bind(br); br.newContext = async (...y) => { const c = await _n(...y); await c.addInitScript(() => { try { if (!sessionStorage.getItem('dk-editor626')) sessionStorage.setItem('dk-editor626', JSON.stringify({v: 1, t: Date.now()})); } catch (e) {} }); return c; }; return br; };}", 1)
    # V52.3: APK adresinde giriş ekranı geçilmiş sayılır (misafir); eski testler giriş ekranından habersiz
    if giris: s = s.replace(K0, K0 + "\n{const _l = chromium.launch.bind(chromium); chromium.launch = async (...x) => { const br = await _l(...x); const _n = br.newContext.bind(br); br.newContext = async (...y) => { const c = await _n(...y); await c.addInitScript(() => { try { if (!localStorage.getItem('dk-giris523')) localStorage.setItem('dk-giris523', JSON.stringify({v: 1, tur: 'misafir'})); } catch (e) {} }); return c; }; return br; };}", 1)
    # V52.3: seçim ekranındaki Google düğmesi APK'da gizli (giriş ayrı ekranda); eski K1 aynı işlevi doğrudan çağırır
    s = s.replace("await p.click('#uye39 .hs46-g');", "await p.evaluate(() => V46.Hesap.googleGiris());")
    # V53.0: sınıf sorusu eski testlerde kapalı (her yükleniş), bütün sınıflar görünümü açık
    # V62.7: V62.6 testi kendi sınıf kaydını kurar; bu ekleme silmeden sonra dk-profil53'ü yeniden yazıp O7'yi bozuyordu
    if dst != 't626.js': s = s.replace(K0, K0 + "\n{const _l = chromium.launch.bind(chromium); chromium.launch = async (...x) => { const br = await _l(...x); const _n = br.newContext.bind(br); br.newContext = async (...y) => { const c = await _n(...y); await c.addInitScript(() => { try { sessionStorage.setItem('dk-tum53', '1'); if (!localStorage.getItem('dk-profil53')) localStorage.setItem('dk-profil53', JSON.stringify({v: 1, h: {misafir: {sinif: 5}}})); let t = 0; const iv = setInterval(() => { if (window.V53 && V53.Hesap) { V53.Hesap.gerekli = () => false; clearInterval(iv); } if (++t > 400) clearInterval(iv); }, 5); } catch (e) {} }); return c; }; return br; };}", 1)
    # V54.0: sınıf sorusu açılışta zorunlu değil (öğrenme bölümüne girerken); V53 S bölümü için pencere elle açılır
    s = s.replace("await p.click('#gir523 .g523-m'); await bek(500);", "await p.click('#gir523 .g523-m'); await bek(500); await p.evaluate(() => V53.Hesap.sinifAc(false)); await bek(200);")
    # V55.0: akordiyon düğmesi .ak54 → .ak55-b (konu listesi artık [hidden] değil, ünite gövdesi kapanır; E3 bilinçli olarak farklı)
    s = s.replace("'.ak54'", "'.ak55-b'").replace("querySelectorAll('.ak54')", "querySelectorAll('.ak55-b')")
    # V56.0: tema seçim ekranında beş palet yerine Açık/Koyu/Otomatik (.tm56-k); V55 AL7 seçicileri yönlendirilir (çökmesin, kalan kontroller çalışsın)
    s = s.replace("document.querySelector('.tm54-k.on')", "document.querySelector('.tm54-k.on, .tm56-k.on, .tm57-k.on')").replace("document.querySelector('.gg54 button[aria-pressed=\"true\"]')", "document.querySelector('.gg54 button[aria-pressed=\"true\"], .tm56-k.on')")
    # V57.0: Elmas Profilim'de “İlerlemem” (.pr49-ilr) yok; V56 H bölümü ekran görüntüsü için kaydırırken çökmesin (H1 bilinçli olarak farklı)
    s = s.replace("document.querySelector('.pr49-ilr').getBoundingClientRect()", "(document.querySelector('.pr49-ilr') || document.body).getBoundingClientRect()")
    # V57.0: V56 ortak tema (V56.Tema) bilinçli olarak geri alındı; V56 T bölümü çalıştırılmaz (✘ sayılır), Altın gündüz/gece V43 ile
    s = s.replace("  /* ---------- T: ortak tema ---------- */\n  {", "  /* ---------- T: ortak tema ---------- */\n  ok('T* V56 ortak tema bölümü çalıştırılmadı (V57: Altın/Öğretmen kendi temalarına döndü; yeni davranış test_v570.js T1–T7)', false);\n  if (false) {", 1)
    s = s.replace("V56.Tema.sec('acik')", "V43.ayarla('gunduz')").replace("V56.Tema.sec('koyu')", "V43.ayarla('gece')")
    # V57.0: “Nereden başlamalıyım?” (.sn55) yerine “Nerede Kaldım?” (.nk57); V55 AL6 tema kontrastı yeni devam düğmesinde ölçülür
    s = s.replace("dv = cs('.sn55-dv em')", "dv = cs('.sn55-dv em') || cs('.nk57-d')")
    # V61.0: ödül kutlaması (İlk Adım) ilk açılışta pencere açar; eski testlerde kapalı (V61'in kendi testi kutlamayı sınar)
    if dst != 't610.js': s = s.replace(K0, K0 + "\n{const _l = chromium.launch.bind(chromium); chromium.launch = async (...x) => { const br = await _l(...x); const _n = br.newContext.bind(br); br.newContext = async (...y) => { const c = await _n(...y); await c.addInitScript(() => { try { let t = 0; const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } if (++t > 400) clearInterval(iv); }, 5); } catch (e) {} }); return c; }; return br; };}", 1)
    # V62: V61 testinde internet saati = tarayıcının sahte saati (test sunucusu Date başlığını ona eşitler)
    if dst == 't610.js':
        x = "const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));"
        assert x in s
        s = s.replace(x, x + " r.sendDate = false; if (globalThis.__SAAT) r.setHeader('Date', new Date(globalThis.__SAAT).toUTCString());")
        s = s.replace("setFixedTime(new Date(", "setFixedTime(globalThis.__SAAT = new Date(")
        x = "const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {}"
        assert x in s
        s = s.replace(x, x + " try { clearTimeout(V61.Odul._kt); } catch (e) {}")
        # V62: koleksiyon ekranı yeniden tasarlandı (.kol61-r yok); V61 K bölümü çökmesin, ✘ sayılsın, kalan kontroller çalışsın
        k1 = "  /* ---------- K: koleksiyon ekranı ---------- */\n  {"
        k2 = "  }\n\n  /* ---------- G: giriş ödülleri öğrenme verisine dokunmaz ---------- */"
        assert k1 in s and k2 in s
        s = s.replace(k1, "  /* ---------- K: koleksiyon ekranı ---------- */\n  try {").replace(k2, "  } catch (e) { ok('K* V61 koleksiyon bölümü çalıştırılmadı (V62: koleksiyon ekranı yeniden tasarlandı; yeni ekran test_v620.js K1–K2): ' + String(e.message).slice(0, 80), false); }\n\n  /* ---------- G: giriş ödülleri öğrenme verisine dokunmaz ---------- */")   # V62: internet saati doğrulamasından sonraki gecikmeli kutlama testin açtığı pencereyle çakışmasın
    # V62.2: kullanım ölçümü (dk-olcum61) ve sunucu gizlilik arayüzü bilinçli olarak kaldırıldı; o kontroller çökmesin, ✘ sayılsın, kalanlar çalışsın
    if dst == 't610.js':
        x = "const ol = await p.evaluate(() => V61.Olcum.oku().g[V61.gunStr()]);"
        assert x in s
        s = s.replace(x, "const ol = (await p.evaluate(() => V61.Olcum.oku().g[V61.gunStr()])) || {};")
        k1 = "  /* ---------- I: istatistik (bu cihaz) ---------- */\n  {"
        k2 = "  }\n\n  /* ---------- P/C: palet uygulama"
        assert k1 in s and k2 in s
        s = s.replace(k1, "  /* ---------- I: istatistik (bu cihaz) ---------- */\n  try {").replace(k2, "  } catch (e) { ok('I* V61 istatistik bölümü çalıştırılmadı (V62.2: İstatistikler ekranı ve kullanım ölçümü kaldırıldı): ' + String(e.message).slice(0, 80), false); }\n\n  /* ---------- P/C: palet uygulama")
    if dst == 't621.js':
        k1 = "  /* ---------- P: gizlilik ve verilerim ---------- */\n  {"
        k2 = "  }\n\n  /* ---------- M: dar ekran ---------- */"
        assert k1 in s and k2 in s
        s = s.replace(k1, "  /* ---------- P: gizlilik ve verilerim ---------- */\n  try {").replace(k2, "  } catch (e) { ok('P* V62.1 gizlilik bölümü çalıştırılmadı (V62.2: anonim istatistik anahtarı ve sunucu silme düğmeleri kaldırıldı; yeni ekran test_v622.js P1): ' + String(e.message).slice(0, 80), false); }\n\n  /* ---------- M: dar ekran ---------- */")
    # V62.4: “Gizlilik ve verilerim” kartı (#hz62p) Profilim'den Ayarlar › Verilerim'e taşındı; V62.2 S1 ekran görüntüsü çökmesin
    # (S1 bilinçli olarak ✘: silme düğmesi Profilim'de değil), P1 silme akışı yeni yerden çalıştırılır (onay penceresi ve “SİL” aynı)
    if dst == 't622.js':
        x = "await p.locator('#hz62p').screenshot({path: path.join(SH, 's01-gizlilik.png')});"
        assert x in s
        s = s.replace(x, "await p.screenshot({path: path.join(SH, 's01-gizlilik.png')});")
        x = "await p.click('#hz62p .hz62-tehlike'); await bek(p, 500);"
        assert x in s
        s = s.replace(x, "await p.evaluate(() => go('ayar47', {at: 'veri'})); await bek(p, 600); await p.click('#a47b [onclick*=\"cihazSil\"]'); await bek(p, 500);")
    # V62.4: ana sayfadaki “Öğren” kartı bilinçli olarak kaldırıldı; V62.3 E3 o kartı atlar (E1/E2/E3 ✘ beklenir), kalan kontroller çalışır
    if dst == 't623.js':
        x = "    for (const k of ['ogren', 'pek', 'dene']) {\n"
        assert x in s
        s = s.replace(x, x + "      if (k === 'ogren' && !(await p.$('.ops623-k[data-k=\"ogren\"]'))) { yol.push({k, view: 'yok (V62.4: Öğren kartı kaldırıldı)'}); continue; }\n")
    # V62.8: giriş ekranındaki küçük editör bağlantısı (.g626-ed) üç eşit seçenekten biri olan tam boy düğmeye (.g628-e) dönüştü
    s = s.replace("#gir523 .g626-ed", "#gir523 .g628-e")
    # V62.8: seed-yayin626 artık sürüm bilgisi taşıyor ({"v":1,"surum":1,...}); test bloğu birebir arıyordu
    s = s.replace("const govde = p6.replace(blok, ", "const govde = p6.replace(/<script type=\"application\\/json\" id=\"seed-yayin626\">[^<]*<\\/script>/, ")
    # V62.8: editör girişi alt satırının başına "Giriş yapamıyor musun?" (.g628-tb) eklendi; ilk .pin37-x artık o
    s = s.replace(".e626 .pin37-ft .pin37-x'", ".e626 .pin37-ft .pin37-x:not(.g628-tb)'")
    open(os.path.join(D, dst), 'w', encoding='utf-8').write(s)
kopya('tests/v62_7/test_v627.js', 't627.js', 'v62.7', 'V62.7', 'ekran627', rehber=False, gecis=False, giris=False)
kopya('tests/v62_6/test_v626.js', 't626.js', 'v62.6', 'V62.6', 'ekran626', rehber=False, gecis=False, giris=False)
kopya('tests/v62_5/test_v625.js', 't625.js', 'v62.5', 'V62.5', 'ekran625', rehber=False, gecis=False, giris=False)
for t in (sys.argv[1:] or ['t627.js', 't626.js', 't625.js']):
    r = subprocess.run(['node', os.path.join(D, t)], cwd=R, capture_output=True, text=True)
    print(t); print('\n'.join(l[:260] for l in r.stdout.splitlines() if l.startswith(('✘', 'KALDI', 'Toplam')) or 'kontrol geçti' in l or ' geçti, ' in l))
    if r.returncode and not any('kontrol geçti' in l for l in r.stdout.splitlines()): print('  (çıkış kodu %d) %s' % (r.returncode, r.stderr.strip().splitlines()[-1:] if r.stderr.strip() else ''))
