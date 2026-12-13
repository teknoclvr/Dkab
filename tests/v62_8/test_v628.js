// V62.8 testleri (depo kökünden): node tests/v62_8/test_v628.js — ekran görüntüleri ve sonuç docs/V62.8_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
// APK adresi (appassets kökeni) + SAHTE DKAndroid köprüsü. İnternet: yalnız içerik adresi (https://thrclvr1.github.io/Thrclvr/icerik/)
// testte YEREL bir klasörden yanıtlanır (gerçek GitHub Pages'e bu ortamdan ulaşılamıyor); geri kalan her dış istek engellenir ve sayılır.
// İçerik imzası testte DENEME anahtarıyla yapılır: uygulamanın kopyasında yalnız genel anahtar deneme anahtarıyla değiştirilir.
// Gerçek özel anahtar, gerçek editör e-postası ve şifresi bu dosyada YOKTUR.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const D = require('../../tools/v62_8/v628_denetim.js');
const F = 'surumler/din-kulturu-platformu-v62.8.html', F0 = 'surumler/din-kulturu-platformu-v62.7.html';
const SH = path.join(ROOT, 'docs', 'V62.8_ekran'); fs.mkdirSync(SH, {recursive: true});
const APK = 'https://appassets.androidplatform.net', ICERIK = 'https://thrclvr1.github.io/Thrclvr/icerik/';
const S = [], HATA = [], DIS = [], ICISTEK = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 700) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const ED_EP = 'editor.deneme@example.com', ED_GMAIL = 'denemeeditor@gmail.com', ED_SIFRE = '482916', V1_PIN = '731905', ILK_DENEME = '111111', ED_YENI = '246810';
const SALT = 'a1b2c3d4e5f60718293a4b5c6d7e8f90', V1_SALT = '0f1e2d3c4b5a69788796a5b4c3d2e1f0', ILK_SALT = '00112233445566778899aabbccddeeff';
const KAYIT_SIFRE = JSON.stringify({v: 2, salt: SALT, h: sha('dkab38-editor|' + SALT + '|' + ED_SIFRE), surum: 3, kaynak: 'yonetici', at: '2026-11-01T09:00:00.000Z'});
const KAYIT_V1 = JSON.stringify({v: 1, salt: V1_SALT, h: sha('dkab38-editor|' + V1_SALT + '|' + V1_PIN), at: '2025-03-01T09:00:00.000Z'});
const ILK = {v: 2, salt: ILK_SALT, h: sha('dkab38-editor|' + ILK_SALT + '|' + ILK_DENEME), surum: 0, kaynak: 'ilk'};

/* ---------- deneme içerik yayını: geçici klasör + deneme anahtarı ---------- */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'v628-'));
const KL = path.join(TMP, 'icerik'), PEM = path.join(TMP, 'deneme.pem'), PEM2 = path.join(TMP, 'yabanci.pem'), AYAR = path.join(TMP, 'ayar.json');
const YAY = path.join(ROOT, 'tools', 'v62_8', 'yayinla.js');
const yayinla = (args) => { const r = cp.spawnSync('node', [YAY, ...args, '--klasor', KL, '--ayar', AYAR, '--html', path.join(ROOT, F)], {encoding: 'utf8'}); return {kod: r.status, cikti: (r.stdout || '') + (r.stderr || '')}; };
const anahtarUret = (f) => JSON.parse(cp.execFileSync('node', [YAY, '--anahtar-uret', f], {encoding: 'utf8'}).trim().split('\n').pop());
const istekYaz = (o) => { const f = path.join(TMP, 'istek-' + crypto.randomBytes(4).toString('hex') + '.json'); fs.writeFileSync(f, JSON.stringify(o)); return f; };
const bosIstek = (taban) => ({tur: 'dkab-icerik-istegi', v: 1, islem: 'yayin', t: new Date().toISOString(), taban: {surum: taban}, hedef: taban + 1, kaldir: [], adet: 0, sha256: sha(D.kararli([])), kayitlar: []});

(async () => {
  const h8 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h7 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s8 = seeds(h8), s7 = seeds(h7); const ia = s8['seed-icerik628']; delete s8['seed-icerik628']; delete s8['seed-yayin626']; delete s7['seed-yayin626'];
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.8/.test(x));
  const yon = (s) => (s.match(/YONETICI: \[([^\]]*)\]/) || [])[1];
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  const IA = JSON.parse(h8.match(/<script type="application\/json" id="seed-icerik628">([\s\S]*?)<\/script>/)[1]);
  const Y6 = JSON.parse(h8.match(/<script type="application\/json" id="seed-yayin626">([\s\S]*?)<\/script>/)[1]);
  ok('A1 sürüm V62.8, index.html aynı; ders/müfredat/Merak/müzik/görsel blokları V62.7 ile bayt bayt aynı (yalnız seed-icerik628 eklendi, seed-yayin626 imzalı içerik sürümü 1); editör hesabı özeti ve ilk şifre özeti değişmedi; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta/özel anahtar yok',
    /V31\.VER="V62\.8"/.test(h8) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(s8) === JSON.stringify(s7) && !!ia
      && yon(h8) === yon(h7) && !!yon(h7) && (h8.match(/P5\.ILK = \{[^}]*\}/) || [])[0] === (h7.match(/P5\.ILK = \{[^}]*\}/) || [])[0] && degisen.length === 0 && !!PIN && !h8.includes(PIN)
      && !/@gmail\.com/.test(h8) && !/PRIVATE KEY/.test(h8) && Y6.surum === 1,
    {seed: Object.keys(s8).length, degisen, yayin: {surum: Y6.surum, adet: Y6.kayitlar.length}});
  ok('A2 içerik ayarı: adres HTTPS, yalnız GENEL anahtar (EC P-256 x/y; “d” yok), aralık 6 sa, boyut sınırı; depodaki icerik/ imzası bu anahtarla geçerli',
    /^https:\/\/thrclvr1\.github\.io\/Thrclvr\/icerik\/$/.test(IA.adres) && IA.anahtarlar.length === 1 && IA.anahtarlar.every((a) => a.kty === 'EC' && a.crv === 'P-256' && a.x && a.y && !('d' in a)) && IA.aralikSaat === 6
      && /Tamam: imza geçerli/.test(cp.execFileSync('node', [YAY, '--dogrula'], {cwd: ROOT, encoding: 'utf8'})), IA);
  const gz = fs.readFileSync(path.join(ROOT, 'gizlilik.html'), 'utf8'), gzs = fs.readFileSync(path.join(ROOT, 'yayin/gizlilik-sitesi/index.html'), 'utf8');
  ok('A3 gizlilik sayfaları V62.8: ders içeriği güncellemesi (yalnız içerik indirilir, kişisel veri gönderilmez) ve kişisel yedek dosyası anlatılıyor; kullanıcı adı/GitHub/kişisel e-posta yok',
    gz === gzs && /Uygulama sürümü 62\.8/.test(gz) && /Ders içeriği güncelle/.test(gz) && /[Kk]işisel yedek/.test(gz) && !/thrclvr|github|@gmail/i.test(gz));

  // deneme anahtarı + deneme yayın klasörü (sürüm 1 = boş, gömülü taban ile aynı) + uygulamanın deneme kopyası
  const JW = anahtarUret(PEM), JW2 = anahtarUret(PEM2);
  fs.writeFileSync(AYAR, JSON.stringify(Object.assign({}, IA, {anahtarlar: [JW]})));
  const r1 = yayinla([istekYaz(bosIstek(0)), '--anahtar', PEM, '--not', 'deneme başlangıç']);
  const hamTest = fs.readFileSync(path.join(ROOT, F), 'utf8').replace(/(<script type="application\/json" id="seed-icerik628">)[\s\S]*?(<\/script>)/, (m, a, b) => a + JSON.stringify(Object.assign({}, IA, {anahtarlar: [JW]})) + b);
  ok('A4 deneme düzeneği: yayinla.js deneme anahtarıyla sürüm 1 (boş) yayınladı; uygulama kopyasında yalnız genel anahtar değişti', r1.kod === 0 && hamTest.length > 1e6 && hamTest.includes(JW.x), r1.cikti.trim());

  const b = await chromium.launch();
  const BODY8 = fs.readFileSync(path.join(ROOT, F)), BODYT = Buffer.from(hamTest, 'utf8');
  let AG = true;   // içerik adresi erişilebilir mi (çevrimdışı benzetimi için)
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, alan: 'normal', ls: {}, giris: true, sifre: true, ilk: false, test: false, renk: 'dark', ekYon: []}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: o.renk, timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    await ctx.route(() => true, (r) => {
      const q = r.request(), u = q.url();
      if (u === APK + '/assets/index.html') return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: o.test ? BODYT : BODY8});
      if (u.startsWith(ICERIK)) {
        ICISTEK.push({u, m: q.method(), h: q.headers(), g: q.postData() || ''});
        if (!AG || !o.test) return r.abort('internetdisconnected');
        const f = path.join(KL, u.slice(ICERIK.length).split('?')[0]);
        if (!f.startsWith(KL) || !fs.existsSync(f)) return r.fulfill({status: 404, headers: {'access-control-allow-origin': '*'}, body: 'yok'});
        return r.fulfill({status: 200, headers: {'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*'}, body: fs.readFileSync(f)});
      }
      DIS.push(u.slice(0, 100)); return r.abort();
    });
    await ctx.addInitScript(([o, ozler, kayit, v1, ilk]) => {
      if (!localStorage.getItem('__s')) {
        localStorage.setItem('__s', '1');
        const L = Object.assign({'dk-lite': '0', 'dk-deneyim39': JSON.stringify({son: o.alan, hatirla: true}), 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}),
          'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 5}}}), 'dk-ptema43': 'gece', 'dk-theme': o.renk === 'light' ? 'light' : 'dark'},
        o.sifre ? {'dk-editor-pin38': kayit} : {}, o.v1 ? {'dk-editor-pin38-v1-yedek515': v1} : {}, o.giris ? {'dk-giris523': JSON.stringify({v: 1, tur: 'misafir'})} : {}, o.ls);
        for (const k in L) localStorage.setItem(k, L[k]);
      }
      const iv = setInterval(() => { if (window.V61 && V61.Odul && V61.Erisim) { V61.Odul.kutla = () => {}; V61.Erisim.durum = () => ({izin: true, neden: 'test'}); clearInterval(iv); } }, 5);
      const iv2 = setInterval(() => { if (window.V52 && V52.Tek) { V52.Tek.YONETICI = ozler; clearInterval(iv2); } }, 2);
      if (o.ilk) { const iv3 = setInterval(() => { if (window.V51 && V51.EdPin) { V51.EdPin.ILK = ilk; clearInterval(iv3); } }, 2); }
      const dl = []; window.__giden = [];
      const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      window.DKAndroid = {postMessage(m) {
        const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'yedek-oku') yan({tur: 'yedek-oku', ok: false});
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (/^merak-/.test(x.tur)) yan({tur: 'merak-durum', acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-13', izin: true, sdk: 34});
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [o, [sha('dkab521|' + ED_EP), sha('dkab521|' + ED_GMAIL)], KAYIT_SIFRE, KAYIT_V1, ILK]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(APK + '/assets/index.html'); await p.waitForTimeout(2600);
    await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady, null, {timeout: 30000});
    return {p, ctx};
  };
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518, #sn53, #gg54').forEach((x) => x.remove()); document.documentElement.classList.remove('sn53-acik'); try { V39.secim(false); } catch (e) {} });
  const lsHepsi = (p) => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
  const gir = async (p, ep, s) => { await p.fill('#e626-ep', ep); await p.fill('#e626-s', s); await p.click('.e626 .e626-f button[type=submit]'); await bek(p, 600); };
  const editoreGit = async (p) => { await kapat(p); await p.evaluate(() => go('editor')); await bek(p, 600); };
  const edDurum = (p) => p.evaluate(() => ({edOk: V38.edOk(), form: !!document.querySelector('#app .e626 #e626-ep'), yeni: !!document.querySelector('#app .e626 #e626-y1'), edHome: !!document.querySelector('#app .ed38-cats'),
    mesaj: (document.getElementById('e626-m') || {}).textContent || '', pin: localStorage.getItem('dk-editor-pin38') || '', giris: localStorage.getItem('dk-giris523') || '', v1: localStorage.getItem('dk-editor-pin38-v1-yedek515') || ''}));
  const indir = async (p, fn) => { const [d] = await Promise.all([p.waitForEvent('download', {timeout: 8000}), p.evaluate(fn)]); const f = path.join(TMP, d.suggestedFilename()); await d.saveAs(f); return {ad: d.suggestedFilename(), f, metin: fs.readFileSync(f, 'utf8')}; };

  /* ================= L. yerel veri: sunucusuz açılış, /api yok, ilerleme kalıcı ================= */
  {
    AG = false; DIS.length = 0;
    const {p, ctx} = await cihaz({});
    const yol = [['home', {}], ['classes', {}], ['grade', {g: 5}], ['topic', {t: 'TPC-5-1-01', tab: 'anlat'}], ['pek', {}], ['dene', {}], ['games', {}], ['profil46', {}], ['ayar47', {}], ['sd', {}], ['atlas57', {}], ['merak627', {}]];
    const hata0 = HATA.length;
    for (const [r, a] of yol) { await p.evaluate(([r, a]) => go(r, a), [r, a]); await bek(p, 450); }
    await p.evaluate(() => go('topic', {t: 'TPC-5-1-02', tab: 'anlat'})); await bek(p, 600);
    const api = await p.evaluate(async () => { let red = ''; try { await fetch('/api/ben'); } catch (er) { red = er.message; } return {red, n: V62.Yerel.engellenen}; });
    ok('L1 internet yokken (APK): ana sayfa, sınıflar, konu, Pekiştir, Kendini Dene, oyunlar, Profilim, Ayarlar, Sureler, Bilgi Atlası, Merak açılır; sayfa hatası yok; hiçbir /api isteği yok, sunucu adresi boşken /api çağrısı ağa çıkmadan reddedilir',
      HATA.length === hata0 && DIS.filter((u) => /\/api\//.test(u)).length === 0 && /sunucu|yerel/i.test(api.red) && api.n >= 1, {dis: DIS.slice(0, 5), api});
    await p.reload(); await bek(p, 3200); await kapat(p); await p.evaluate(() => go('home')); await bek(p, 700);
    const dv = await p.evaluate(() => { const c = document.querySelector('#app .h30-cont, #app .dv624, #app [class*="devam"]'); return {var: !!c, t: (Store.ov.last || {}).t || Store.ov.last && Store.ov.last.id || JSON.stringify(Store.ov.last || null).slice(0, 80), metin: c ? c.innerText.slice(0, 120) : ''}; });
    await shot(p, 'l1-cevrimdisi-ana-sayfa');
    ok('L2 yeniden açılış (çevrimdışı): son çalışılan konu korunur, “Kaldığın yerden devam et” kartı görünür', dv.var && /TPC-5-1-02|TPC-5-1-02/.test(JSON.stringify(dv)), dv);
    // editör ekranlarında sunucu iddiası yok, yerel durum kartı
    await editoreGit(p); await gir(p, ED_EP, ED_SIFRE);
    const y = await p.evaluate(() => { const k = document.querySelector('#app .y628'); return k ? k.innerText : ''; });
    await shot(p, 'l3-editor-yerel-durum', {fullPage: true});
    ok('L3 editör ana sayfası “Yerel çalışma durumu”: yerel çalışanlar ve sunucu gerektirenler (kapalı) açıkça yazılı; ekranda hiçbir sunucu isteği yok',
      /Yerel çalışma durumu/.test(y) && /sunucu/i.test(y) && DIS.filter((u) => /\/api\//.test(u)).length === 0, y.slice(0, 400));
    await ctx.close(); AG = true;
  }

  /* ================= Y. kişisel yedek: dışa aktar, bozuk dosya, onaylı geri yükleme ================= */
  {
    const {p, ctx} = await cihaz({ls: {'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Yıldız', sinif: 7, t: 1}}}), 'dk-ilerleme39': JSON.stringify({fav: {s: [7], k: ['TPC-7-1-01']}, son: 'TPC-7-1-01'}),
      'dk-hesap46': JSON.stringify({mod: 'misafir'}), 'dk-yedek-test628': 'kisisel'}});
    await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('dk2') || '{}'); d.patch = Object.assign({}, d.patch, {'questions:Q-TEST': {text: 'editör yaması'}}); localStorage.setItem('dk2', JSON.stringify(d)); });
    await kapat(p); await p.evaluate(() => { go('ayar47'); try { G.at = 'veri'; V47.Ayar.sekme('veri'); } catch (e) {} }); await bek(p, 700);
    const ekran = await p.evaluate(() => ({yedek: !!document.querySelector('#y628-yh'), icerik: !!document.querySelector('#ic628-ah'), metin: (document.querySelector('#app') || {}).innerText || ''}));
    await shot(p, 'y1-ayarlar-verilerim', {fullPage: true});
    const d1 = await indir(p, () => V62.Yerel.disaAktar());
    const Y1 = JSON.parse(d1.metin);
    const dk2 = JSON.parse(Y1.veri.ls.dk2 || '{}');
    ok('Y1 Ayarlar › Verilerim: “Kişisel yedek” (dışa aktar / geri yükle) ve “Ders içeriği güncellemesi” bölümleri; dışa aktarılan dosya biçimli ve özetli; kişisel kayıtlar var; giriş/hesap, editör şifresi, editör yamaları (dk2.patch) ve içerik önbelleği YOK',
      ekran.yedek && ekran.icerik && Y1.tur === 'dkab-kisisel-yedek' && Y1.v === 1 && /^[0-9a-f]{64}$/.test(Y1.sha256) && Y1.veri.ls['dk-profil53'] && Y1.veri.ls['dk-ilerleme39'] && Y1.veri.ls['dk-yedek-test628']
        && !Y1.veri.ls['dk-giris523'] && !Y1.veri.ls['dk-hesap46'] && !Y1.veri.ls['dk-editor-pin38'] && !Object.keys(Y1.veri.ls).some((k) => /^dk-icerik628|^__/.test(k)) && !dk2.patch && !/482916|editor\.deneme/.test(d1.metin),
      {ad: d1.ad, anahtar: Object.keys(Y1.veri.ls), idb: Object.keys(Y1.veri.idb)});
    // bozuk yedek
    const once = await lsHepsi(p);
    const bozuk = d1.metin.replace('Yıldız', 'Yildiz');
    await p.evaluate((m) => V62.Yerel.onayAc(m), bozuk); await bek(p, 500);
    const b1 = await p.evaluate(() => (document.querySelector('.v-ov') || {}).innerText || '');
    await shot(p, 'y2-bozuk-yedek');
    await kapat(p);
    const b2 = await p.evaluate(() => { const r = []; for (const m of ['', '{"tur":"baska"}', 'xx{']) { try { V62.Yerel.coz(m); r.push('kabul'); } catch (e) { r.push(e.message); } } return r; });
    ok('Y2 bozuk/yabancı yedek reddedilir (özet tutmuyor, başka dosya, JSON değil, boş); cihazdaki veri değişmez',
      /bozulmuş|özet tutmuyor/.test(b1) && /değişmedi/.test(b1) && b2.every((x) => x !== 'kabul') && JSON.stringify(await lsHepsi(p)) === JSON.stringify(once), {b1: b1.slice(0, 200), b2});
    // değişiklik yap, sonra geri yükle
    await p.evaluate(() => { localStorage.setItem('dk-profil53', JSON.stringify({v: 1, h: {misafir: {takma: 'Başka', sinif: 11, t: 2}}})); localStorage.setItem('dk-yeni-kayit', 'x'); localStorage.removeItem('dk-yedek-test628'); });
    await p.evaluate((m) => V62.Yerel.onayAc(m), d1.metin); await bek(p, 500);
    const o1 = await p.evaluate(() => (document.querySelector('.v-ov') || {}).innerText || '');
    await shot(p, 'y3-geri-yukleme-onayi');
    await p.click('.v-ov button.hz62-tehlike'); await bek(p, 400);
    const o2 = await p.evaluate(() => JSON.parse(localStorage.getItem('dk-profil53')).h.misafir.takma);
    await p.check('#y628-c'); await p.click('.v-ov button.hz62-tehlike'); await bek(p, 3600);
    await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady, null, {timeout: 30000});
    const son = await lsHepsi(p);
    const dk2s = JSON.parse(son.dk2 || '{}');
    ok('Y3 geri yükleme: üzerine yazma uyarısı + onay kutusu; kutu işaretlenmeden hiçbir şey değişmez; onaydan sonra kişisel veriler yedekteki hâline döner (yedekten sonra eklenen kayıt kalkar), giriş, editör şifresi ve editör yamaları (dk2.patch) korunur',
      /üzerine yazılacağını|değiştirilecek/.test(o1) && o2 === 'Başka' && JSON.parse(son['dk-profil53']).h.misafir.takma === 'Yıldız' && son['dk-yedek-test628'] === 'kisisel' && !('dk-yeni-kayit' in son)
        && son['dk-giris523'] && son['dk-editor-pin38'] === KAYIT_SIFRE && dk2s.patch && dk2s.patch['questions:Q-TEST'], {o1: o1.slice(0, 300)});
    await ctx.close();
  }

  /* ================= G. giriş sistemleri ================= */
  {
    const {p, ctx} = await cihaz({giris: false});
    const g = await p.evaluate(() => { const d = document.getElementById('gir523'); return d ? {b: [...d.querySelectorAll('button')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()), metin: d.innerText} : null; });
    await shot(p, 'g1-giris-ekrani');
    await p.click('#gir523 .g523-g').catch(() => {}); await bek(p, 600);
    const gg = await p.evaluate(() => ({google: window.__giden.filter((x) => x.tur === 'google').length, acik: !!document.getElementById('gir523'), hesap: localStorage.getItem('dk-hesap46') || ''}));
    ok('G1 giriş ekranı (APK): üç ayrı seçenek — “Google ile öğrenci girişi”, “Misafir olarak devam et”, “Editör girişi (e-posta ve şifreyle; öğrenci girişinden ayrı)”; Google yapılandırılmadığı için “henüz etkin değil”: dokununca uygulamaya istek gitmez, sahte giriş olmaz',
      g && g.b.length >= 3 && /Google ile öğrenci girişi/.test(g.metin) && /Misafir/.test(g.metin) && /Editör girişi/.test(g.metin) && /öğrenci girişinden ayrı/.test(g.metin) && /henüz etkin değil/.test(g.metin)
        && gg.google === 0 && !/google/.test(gg.hesap), {g, gg});
    await p.click('#gir523 .g628-e'); await bek(p, 700);
    const e1 = await edDurum(p);
    await shot(p, 'g2-editor-giris-formu');
    await p.click('.e626 .g628-tb'); await bek(p, 400);
    const tani = await p.evaluate(() => (document.querySelector('.v-ov') || {}).innerText || '');
    await shot(p, 'g3-giris-yapamiyor-musun');
    await p.evaluate(() => UI.close()); await bek(p, 300);
    await gir(p, '  Editor.Deneme@EXAMPLE.com​ ', ED_SIFRE);
    const e2 = await edDurum(p);
    ok('G2 giriş ekranındaki “Editör girişi” ayrı e-posta + şifre formunu açar; “Giriş yapamıyor musun?” bu cihazdaki şifre kaydının türünü (kendi şifren) ve kilit durumunu söyler, e-postanın doğruluğunu söylemez; büyük harf/boşluk/görünmez karakterli e-posta kabul edilir; öğrenci girişi (dk-giris523) oluşmaz',
      e1.form && /kendi belirlediğin editör şifren/.test(tani) && /kilitli değil/.test(tani) && !/e-posta(n)? (doğru|yanlış)/i.test(tani) && e2.edOk && e2.edHome && !e2.giris, {tani: tani.slice(0, 300), e2: Object.assign({}, e2, {pin: !!e2.pin})});
    // editör çıkışı öğrenci girişini, öğrenci çıkışı editör oturumunu etkilemez
    await p.evaluate(() => { localStorage.setItem('dk-giris523', JSON.stringify({v: 1, tur: 'misafir', t: Date.now()})); });
    await p.evaluate(() => V38.edLogout()); await bek(p, 500);
    const c1 = await edDurum(p);
    await editoreGit(p); await gir(p, ED_EP, ED_SIFRE);
    await p.evaluate(() => { try { V46.Hesap.cikis(); } catch (e) { localStorage.removeItem('dk-giris523'); } }); await bek(p, 700);
    const c2 = await edDurum(p);
    ok('G3 çıkışlar bağımsız: editör çıkışı misafir/öğrenci girişini bırakır; öğrenci çıkışı editör oturumunu kapatmaz',
      !c1.edOk && !!c1.giris && c2.edOk && !c2.giris, {c1: c1.edOk + '/' + !!c1.giris, c2: c2.edOk + '/' + !!c2.giris});
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz({});
    await editoreGit(p);
    await gir(p, ED_EP, '482917');
    const y1 = await edDurum(p);
    await gir(p, 'baska@example.com', ED_SIFRE);
    const y2 = await edDurum(p);
    await gir(p, 'Deneme.Editor+dkab@GoogleMail.com', '４８２９１６');
    const y3 = await edDurum(p);
    await shot(p, 'g4-editor-ana-sayfa', {fullPage: true});
    const gh = await p.evaluate(() => (document.querySelector('#app #g628-gh') || {}).parentElement ? document.querySelector('#app #g628-gh').parentElement.innerText : '');
    ok('G4 yanlış şifre ve yanlış e-posta aynı tek iletiyle reddedilir; Gmail nokta/+etiket/googlemail biçimi ve tam genişlikli rakamlar kabul edilir (şifre değişmeden); editör ana sayfasında Google yapılandırma durumu dürüstçe (istemci kimliği boş, paket adı, SHA-1) yazılı',
      !y1.edOk && !y2.edOk && y1.mesaj && y1.mesaj.replace(/\d+/g, 'N') === y2.mesaj.replace(/\d+/g, 'N') && y3.edOk && y3.pin === KAYIT_SIFRE && /Etkin değil/.test(gh) && /tr\.dkab\.platform/.test(gh) && /62:4F:81/.test(gh), {m: y1.mesaj, y3: [y3.edOk, y3.mesaj, y3.pin === KAYIT_SIFRE], gh: /tr\.dkab\.platform/.test(gh) && /62:4F:81/.test(gh)});
    // öğrencinin Google hesabı (doğrulanmış, e-postası editörünkiyle aynı) editör yetkisi vermez
    await p.evaluate(() => V38.edLogout()); await bek(p, 300);
    await p.evaluate((o) => { localStorage.setItem('dk-hesap46', JSON.stringify({mod: 'google', yerel: 1, cihaz: 1, oturum: '', kullanici: {ad: 'Öğrenci', eposta: 'editor.deneme@example.com', o, roller: ['ogrenci'], dogrulandi: {v: 1, yol: 'credential-manager'}}})); localStorage.setItem('dk-giris523', JSON.stringify({v: 1, tur: 'google', t: Date.now()})); }, sha('dkab521|' + ED_EP));
    await p.reload(); await bek(p, 3000); await editoreGit(p);
    const gy = await p.evaluate(() => ({edOk: V38.edOk(), yh: V52.Tek.yoneticiHesap(), form: !!document.querySelector('#app .e626 #e626-ep')}));
    ok('G5 öğrenci Google hesabı (editör e-postasıyla aynı adres olsa bile) editör yetkisi vermez: editör alanı yine e-posta + şifre ister', !gy.edOk && !gy.yh && gy.form, gy);
    await ctx.close();
  }
  {
    // eski V38 PIN'i: cihazda kendi v2 şifresi yok, v1 yedeği var
    const {p, ctx} = await cihaz({sifre: false, v1: true});
    await editoreGit(p);
    const t0 = await p.evaluate(() => V62.Giris8.durum().tur);
    await gir(p, ED_EP, V1_PIN);
    const v = await edDurum(p);
    const R = JSON.parse(v.pin || '{}');
    await p.evaluate(() => V38.edLogout()); await bek(p, 300); await editoreGit(p); await gir(p, ED_EP, V1_PIN);
    const v2 = await edDurum(p);
    ok('G6 eski (V38) editör PIN’i: tanı “eski PIN yedeği” der; aynı PIN kabul edilir ve AYNI şifre yeni biçime taşınır (yeni tuz, goc v1, kaynak yonetici); eski yedek silinmez; sonraki girişler yeni kayıtla',
      t0 === 'v1' && v.edOk && R.v === 2 && R.goc === 'v1' && R.kaynak === 'yonetici' && R.salt !== V1_SALT && R.h === sha('dkab38-editor|' + R.salt + '|' + V1_PIN) && v.v1 === KAYIT_V1 && v2.edOk, {R: {v: R.v, goc: R.goc, kaynak: R.kaynak}});
    await ctx.close();
  }
  {
    // kendi şifresi yok, v1 yok: ilk (geçiş) şifresi → yeni şifre zorunlu (V62.6 akışı aynen)
    const {p, ctx} = await cihaz({sifre: false, ilk: true});
    await editoreGit(p);
    const t0 = await p.evaluate(() => V62.Giris8.durum().tur);
    await gir(p, ED_EP, ILK_DENEME);
    const i1 = await edDurum(p);
    await p.fill('#e626-y1', ED_YENI); await p.fill('#e626-y2', ED_YENI); await p.click('.e626 .e626-f button[type=submit]'); await bek(p, 600);
    const i2 = await edDurum(p);
    ok('G7 cihazda kendi şifresi yoksa: tanı “ilk şifre” der; ilk şifre editör alanını açmaz, yeni şifre ister; yeni şifreyle editör alanı açılır (şifre rastgele değiştirilmez/sıfırlanmaz)',
      t0 === 'ilk' && !i1.edOk && i1.yeni && i2.edOk && JSON.parse(i2.pin).h === sha('dkab38-editor|' + JSON.parse(i2.pin).salt + '|' + ED_YENI), {t0});
    await ctx.close();
  }

  /* ================= C. sınıf seçim ekranları (Elmas / Altın, açık / koyu, telefon / tablet) ================= */
  const sinifEkrani = async (p) => {
    await kapat(p); await p.evaluate(() => V53.Hesap.sinifAc(false)); await bek(p, 700);
    return p.evaluate(() => {
      const s = document.getElementById('sn53'); if (!s) return null;
      const B = [...s.querySelectorAll('.sn53-s')];
      const g = s.querySelector('[role="radiogroup"]');
      return {cls: s.className, rg: !!g, n: B.map((x) => +((x.querySelector('b') || {}).textContent)), aria: B.map((x) => x.getAttribute('aria-label')), sec: B.filter((x) => x.getAttribute('aria-checked') === 'true').map((x) => +x.querySelector('b').textContent),
        rol: B.every((x) => x.getAttribute('role') === 'radio'), min: Math.min(...B.map((x) => Math.min(x.getBoundingClientRect().width, x.getBoundingClientRect().height))),
        fs: B.length ? [parseFloat(getComputedStyle(B[0].querySelector('b')).fontSize), parseFloat(getComputedStyle(B[0].querySelector('small')).fontSize)] : [], arka: (() => { const on = s.querySelector('.sn53-s[aria-checked="true"]'), c = getComputedStyle(on); return c.backgroundImage.slice(0, 90) + ' | ' + c.borderColor + ' | ' + getComputedStyle(on.querySelector('b')).color; })(),
        tasma: document.documentElement.scrollWidth > innerWidth, kolon: getComputedStyle(s.querySelector('.sn53-g')).gridTemplateColumns.split(' ').length};
    });
  };
  {
    const R = {};
    for (const [ad, o] of [['elmas-koyu-telefon', {}], ['elmas-acik-telefon', {renk: 'light'}], ['elmas-koyu-tablet', {w: 820, h: 1180}], ['altin-gece-telefon', {alan: 'premium'}], ['altin-gunduz-telefon', {alan: 'premium', ls: {'dk-ptema43': 'gunduz'}}], ['altin-gece-tablet', {alan: 'premium', w: 1180, h: 820}]]) {
      const {p, ctx} = await cihaz(o);
      if (o.alan === 'premium') { await p.evaluate(() => { try { V50.Mod.gec('altin'); } catch (e) {} }); await bek(p, 1200); }
      const d = await sinifEkrani(p);
      await shot(p, 'c-' + ad);
      R[ad] = Object.assign(d || {}, {on: await p.evaluate(() => V39.on)});
      await ctx.close();
    }
    const hepsi = Object.values(R);
    ok('C1 sınıf seçimi (6 görünüm): 4–12 dokuz kart, radiogroup/radio + aria-checked, her kartta “N. sınıf, kademe” etiketi, dokunma alanı ≥ 64 px, numara “sınıf” yazısından büyük, seçili sınıf (5) işaretli, yatay taşma yok',
      hepsi.every((d) => d.rg && d.rol && JSON.stringify(d.n) === '[4,5,6,7,8,9,10,11,12]' && d.aria.every((a, i) => new RegExp('^' + (i + 4) + '\\. sınıf, (İlkokul|Ortaokul|Lise)').test(a)) && d.min >= 64 && d.fs[0] > d.fs[1] * 1.6 && JSON.stringify(d.sec) === '[5]' && !d.tasma),
      Object.fromEntries(Object.entries(R).map(([k, d]) => [k, {min: Math.round(d.min), fs: d.fs, kolon: d.kolon, sec: d.sec}])));
    ok('C2 mod kimliği: Elmas ekranı sn628-e (lacivert/mavi), Altın ekranı sn628-a (koyu zemin üzerinde altın); telefonda ve dikey/yatay tablette 3 sütun (tablette kartlar büyür), alçak yatay ekranda 5 sütun',
      ['elmas-koyu-telefon', 'elmas-acik-telefon', 'elmas-koyu-tablet'].every((k) => /sn628-e/.test(R[k].cls) && !R[k].on) && ['altin-gece-telefon', 'altin-gunduz-telefon', 'altin-gece-tablet'].every((k) => /sn628-a/.test(R[k].cls) && R[k].on)
        && hepsi.every((d) => d.kolon === 3) && R['elmas-koyu-tablet'].min > R['elmas-koyu-telefon'].min && R['altin-gece-tablet'].min > R['altin-gece-telefon'].min, Object.fromEntries(Object.entries(R).map(([k, d]) => [k, d.cls + ' | ' + d.arka])));
  }
  {
    const {p, ctx} = await cihaz({});
    await sinifEkrani(p);
    await p.focus('#sn53 .sn53-s[aria-checked="true"]'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
    const odak = await p.evaluate(() => +((document.activeElement && document.activeElement.querySelector('b')) || {}).textContent);
    await p.click('#sn53 .sn53-s:nth-child(4)'); await bek(p, 900);
    const kayit = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('dk-profil53')).h.misafir.sinif; } catch (e) { return null; } });
    await p.reload(); await bek(p, 3000);
    const d2 = await sinifEkrani(p);
    await kapat(p); await p.evaluate(() => { sessionStorage.setItem('dk-tum53', '1'); go('classes'); }); await bek(p, 900);
    const kart = await p.evaluate(() => { const c = document.querySelector('#app .gc3.sn54-ben'); return c ? {n: (c.querySelector('.gn') || {}).textContent, aria: c.getAttribute('aria-current'), etiket: c.getAttribute('aria-label') || ''} : null; });
    await shot(p, 'c-elmas-siniflar-kartlari', {fullPage: true});
    ok('C3 seçim kaydedilir ve değiştirilebilir: ok tuşlarıyla odak gezinir; 7 seçilince dk-profil53’e yazılır, yeniden açılışta 7 işaretli; Sınıflar ekranında 7. sınıf kartı “senin sınıfın” (aria-current)',
      odak === 7 && kayit === 7 && JSON.stringify(d2.sec) === '[7]' && kart && /7/.test(kart.n) && kart.aria && /senin sınıfın/.test(kart.etiket), {odak, kayit, sec: d2.sec, kart});
    await ctx.close();
  }

  /* ================= M. Merak kartı: öğrencide kaynak satırı yok, editörde var ================= */
  {
    const {p, ctx} = await cihaz({});
    await kapat(p); await p.evaluate(() => go('home')); await bek(p, 1200);
    const m1 = await p.evaluate(() => { const k = document.querySelector('#app .mk627-ev, #app .mk627'); return k ? {k: k.querySelectorAll('.mk627-k').length, metin: k.innerText} : null; });
    await p.evaluate(() => V62.Merak.ac('MK-091', 'bildirim')); await bek(p, 1400);
    const m2 = await p.evaluate(() => { const k = document.querySelector('#tb .mk627, #app .mk627'); return k ? {k: k.querySelectorAll('.mk627-k').length, metin: k.innerText} : null; });
    await p.evaluate(() => document.querySelector('#tb .mk627, #app .mk627').scrollIntoView({block: 'start'})); await bek(p, 300);
    await shot(p, 'm1-merak-ogrenci');
    await editoreGit(p); await gir(p, ED_EP, ED_SIFRE);
    await p.evaluate(() => V62.Merak.ac('MK-091', 'bildirim')); await bek(p, 1400);
    const m3 = await p.evaluate(() => { const k = document.querySelector('#tb .mk627, #app .mk627'); return k ? {k: k.querySelectorAll('.mk627-k').length, metin: k.innerText} : null; });
    const veri = await p.evaluate(() => { const q = V62.Merak.havuz ? (V62.Merak.havuz().find ? V62.Merak.havuz().find((x) => x.id === 'MK-091') : null) : null; return q ? !!q.k : JSON.parse(document.getElementById('seed-merak627').textContent).liste.find((x) => x.id === 'MK-091').k ? true : false; });
    ok('M1 Merak kartı: öğrencide (ana sayfa ve konu kartı) uzun “Kaynak:” satırı yok; editör oturumunda görünür; kaynak bilgisi veride duruyor',
      m1 && m1.k === 0 && !/Kaynak:/.test(m1.metin) && m2 && m2.k === 0 && !/Kaynak:/.test(m2.metin) && m3 && m3.k >= 1 && /Kaynak:/.test(m3.metin) && veri, {m1: m1 && m1.metin.slice(0, 160), m3: m3 && m3.k});
    await ctx.close();
  }

  /* ================= P. merkezi içerik yayını (1–12) ================= */
  const QID = 'Q-DKAB-5-0008', FID = await (async () => null)();
  // P1–P4: editör telefonu (deneme genel anahtarlı kopya)
  let ED_SONUC = {};
  {
    ICISTEK.length = 0;
    const {p, ctx} = await cihaz({test: true});
    await editoreGit(p); await gir(p, ED_EP, ED_SIFRE);
    const hazirla = await p.evaluate((qid) => {
      const ED = V38.ED, r = ED.R('questions', qid), F = JSON.parse(JSON.stringify(ED.curF('questions', r)));
      const eski = F.text; F.text = F.text + ' (V62.8 merkezi yayın denemesi)';
      ED.srcDone('questions', qid, 'test'); ED.addVersion('questions', qid, F, 'edit', 'test'); const a = ED.approve('questions', qid, 'test');
      const fc = Store.all('flashcards').find((x) => x.topicId === 'TPC-5-1-01' && ED.hasContent('flashcards', x));
      const F2 = JSON.parse(JSON.stringify(ED.curF('flashcards', fc))); F2.answer = String(F2.answer) + ' (deneme)';
      ED.srcDone('flashcards', fc.id, 'test'); ED.addVersion('flashcards', fc.id, F2, 'edit', 'test'); const a2 = ED.approve('flashcards', fc.id, 'test');
      return {a, a2, eski, yeni: F.text, fc: fc.id, fcEski: fc.answer, fcYeni: F2.answer, store: Store.get('questions', qid).text};
    }, QID);
    ED_SONUC = hazirla;
    ok('P1 onay ≠ yayın: iki kayıt (soru + kart) düzenlenip onaylandı; onaydan sonra içerik bu telefonda bile değişmedi (Store eski metin)', hazirla.a && hazirla.a2 && hazirla.store === hazirla.eski, {fc: hazirla.fc});
    await p.evaluate(() => V38.edGo({k: 'yayin628', cid: '', mode: ''})); await bek(p, 800);
    const pan = await p.evaluate(() => ({h: (document.querySelector('#app h1') || {}).textContent || '', bolum: [...document.querySelectorAll('#app .ic628-b h2')].map((x) => x.textContent), adim: [...document.querySelectorAll('#app .ic628-ad li b')].map((x) => x.textContent),
      a: [...document.querySelectorAll('#app .ic628-b:nth-of-type(1) .ic628-g summary, #app .ic628-g summary')].map((x) => x.innerText.replace(/\s+/g, ' ')).slice(0, 4), adres: /thrclvr1\.github\.io/.test(document.getElementById('app').innerText)}));
    await shot(p, 'p1-icerik-yayinlama-paneli', {fullPage: true});
    ok('P2 editör “İçerik Yayınlama” paneli: A bekleyenler (sınıf · ünite · kayıt sayısı · son değişiklik), B yayındakiler, C geçmiş; 7 adım (Onayla → Hazır havuz → Gözden geçir → Paket oluştur → Doğrula → Yayınla → Karşılaştır); yayın adresi yazılı',
      /İçerik Yayınlama/.test(pan.h) && pan.bolum.length === 3 && /^A/.test(pan.bolum[0]) && /^B/.test(pan.bolum[1]) && /^C/.test(pan.bolum[2]) && pan.adim.join('>') === 'Onayla>Hazır havuz>Gözden geçir>Paket oluştur>Doğrula>Yayınla>Karşılaştır'
        && pan.a.some((x) => /5\. sınıf/.test(x) && /2 kayıt/.test(x)) && pan.adres, pan);
    // P3: kalite denetimi — bozuk kayıt yayını durdurur
    const qa = await p.evaluate(() => {
      const ED = V38.ED, q = Store.all('questions').find((x) => x.id !== 'Q-DKAB-5-0008' && x.grade === 6 && ED.hasContent('questions', x)) || Store.all('questions').find((x) => x.id !== 'Q-DKAB-5-0008' && ED.hasContent('questions', x));
      const F = JSON.parse(JSON.stringify(ED.curF('questions', q))); F.answer = 9; F.options = [];
      ED.srcDone('questions', q.id, 'test'); ED.addVersion('questions', q.id, F, 'edit', 'test'); ED.approve('questions', q.id, 'test');
      const s = V62.Icerik.olusturVeDogrula(); const ist = V62.Icerik.istekIndir();
      return {id: q.id, hata: s.d.hata.map((x) => x.m), ist: ist === null, dugme: !!document.querySelector('#app .ic628-s button.p')};
    });
    await bek(p, 500); await shot(p, 'p3-denetim-hatasi', {fullPage: true});
    ok('P3 kalite denetimi: seçeneği boş / cevabı geçersiz soru yayını durdurur (hata listesi, istek düğmesi yok, istek oluşmaz)', qa.hata.length >= 1 && qa.ist && !qa.dugme, qa);
    await p.evaluate((id) => V62.Icerik.haric('questions:' + id, true), qa.id); await bek(p, 300);
    const s2 = await p.evaluate(() => { const s = V62.Icerik.olusturVeDogrula(); return {h: s.d.hata.length, n: s.p.kayitlar.length, e: s.d.degisim.eklenen}; });
    const d = await indir(p, () => V62.Icerik.istekIndir());
    const IST = JSON.parse(d.metin);
    await bek(p, 500); await shot(p, 'p4-istek-indirildi', {fullPage: true});
    ok('P4 hatalı kayıt pakete alınmayınca denetim geçer; “yayın isteği” dosyası (sürüm 2, taban 1, özetli, 2 kayıt) indirilir; dosyada imza/anahtar ya da kişisel veri yok',
      s2.h === 0 && s2.n === 2 && d.ad === 'dkab-icerik-istegi-s2.json' && IST.tur === 'dkab-icerik-istegi' && IST.taban.surum === 1 && IST.hedef === 2 && IST.kayitlar.length === 2 && IST.sha256 === sha(D.kararli(IST.kayitlar))
        && !/imza|PRIVATE|482916|editor\.deneme|dk-profil53|dk-giris/.test(d.metin), {s2, ad: d.ad});
    fs.writeFileSync(path.join(TMP, 'istek2.json'), d.metin);
    // P5: yayinla.js — bozuk istek reddedilir, doğrusu imzalanır
    const boz = JSON.parse(d.metin); boz.kayitlar[0].fields.text = 'değiştirilmiş';
    const y0 = yayinla([istekYaz(boz), '--anahtar', PEM]);
    const yb = yayinla([path.join(TMP, 'istek2.json'), '--anahtar', PEM2]);
    const y1 = yayinla([path.join(TMP, 'istek2.json'), '--anahtar', PEM, '--not', 'deneme yayın']);
    const y1b = yayinla([path.join(TMP, 'istek2.json'), '--anahtar', PEM]);
    const man2 = JSON.parse(fs.readFileSync(path.join(KL, 'manifest.json'), 'utf8'));
    ok('P5 yayinla.js: özeti tutmayan istek ve uygulamada genel anahtarı olmayan anahtar reddedilir (dosya yazılmaz); doğru istek imzalanıp sürüm 2 yazılır; aynı istek ikinci kez (taban 1 ≠ yayındaki 2) reddedilir',
      y0.kod === 2 && /özeti tutmuyor/.test(y0.cikti) && yb.kod === 2 && /genel anahtarı uygulamada/.test(yb.cikti) && y1.kod === 0 && /sürüm 2/.test(y1.cikti) && y1b.kod === 2 && /sürüm 1 üzerine/.test(y1b.cikti) && JSON.parse(man2.govde).surum === 2,
      {y0: y0.cikti.trim().slice(-120), y1: y1.cikti.trim().split('\n')[0]});
    // Karşılaştır: editör yayındaki durumu denetler
    await p.evaluate(() => V62.Icerik.yayindakiniDenetle()); await bek(p, 1200);
    const c1 = await p.evaluate(() => ({man: V62.Icerik.sonManifest && V62.Icerik.sonManifest.surum, satir: [...document.querySelectorAll('#app .ic628-t tbody tr')].map((x) => x.innerText.replace(/\s+/g, ' '))}));
    ok('P6 editör “Yayındaki durumu denetle”: imzalı manifest okunur (sürüm 2), C geçmiş tablosu sürüm 2 ve 1’i, “Bu sürüme dön” düğmesini gösterir', c1.man === 2 && c1.satir.length === 2 && /Bu sürüme dön/.test(c1.satir[1]), c1);
    await shot(p, 'p6-yayin-gecmisi', {fullPage: true});
    await ctx.close();
  }
  // P7–P9: öğrenci telefonu
  {
    const L0 = {'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Öğrenci-A', sinif: 5, t: 1}}}), 'dk-ilerleme39': JSON.stringify({fav: {s: [5], k: ['TPC-5-1-01']}, son: 'TPC-5-1-01'}), 'dk-odul61': JSON.stringify({v: 1, aktif: 'misafir', h: {misafir: {gunler: ['2026-12-01', '2026-12-02']}}})};
    ICISTEK.length = 0;
    const {p, ctx} = await cihaz({test: true, ls: L0});
    await bek(p, 6500);   // açılıştan ~5 sn sonra kendiliğinden denetim
    const s1 = await p.evaluate((q) => ({m: JSON.parse(localStorage.getItem('dk-icerik628') || '{}'), b: !!document.getElementById('ic628-b'), bt: (document.getElementById('ic628-b') || {}).innerText || '', txt: Store.get('questions', q).text}), QID);
    await shot(p, 'p7-ogrenci-yeni-icerik-hazir');
    ok('P7 öğrenci (internet var): açılıştan sonra kendiliğinden küçük manifest okunur, sürüm 2 indirilir, imza + özet + denetim geçer, BEKLEYEN olarak saklanır ve “Yeni ders içeriği hazır” bildirimi çıkar; içerik henüz değişmez',
      s1.m.bekleyen && s1.m.bekleyen.surum === 2 && s1.b && /Yeni ders içeriği hazır/.test(s1.bt) && s1.txt === ED_SONUC.eski, {durum: s1.m.durum, istek: ICISTEK.map((x) => x.u.slice(ICERIK.length))});
    const L1 = await p.evaluate(() => ({p: localStorage.getItem('dk-profil53'), i: localStorage.getItem('dk-ilerleme39'), o: localStorage.getItem('dk-odul61')}));
    await p.click('#ic628-b .ic628-u'); await bek(p, 3600);
    await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady, null, {timeout: 30000});
    const s2 = await p.evaluate(([q, f]) => ({u: V62.Icerik.uygulanan, txt: Store.get('questions', q).text, fc: Store.get('flashcards', f).answer, ls: {p: localStorage.getItem('dk-profil53'), i: localStorage.getItem('dk-ilerleme39'), o: localStorage.getItem('dk-odul61')}}), [QID, ED_SONUC.fc]);
    await kapat(p); await p.evaluate((q) => go('topic', {t: Store.get('questions', q).topicId, tab: 'anlat'}), QID); await bek(p, 600);
    ok('P8 “Şimdi uygula” → yeniden açılış: sürüm 2 etkin, soru ve kart yeni metinde; öğrencinin profil/sınıf ve favori/son konu kayıtları aynen, ödül günleri korunur (ödül kaydının ziyaret saati her açılışta güncellenir)',
      s2.u.surum === 2 && s2.u.kaynak === 'indirilen' && s2.txt === ED_SONUC.yeni && s2.fc === ED_SONUC.fcYeni && s2.ls.p === L1.p && s2.ls.i === L1.i && ['2026-12-01', '2026-12-02'].every((g) => (((JSON.parse(s2.ls.o || '{}').h || {}).misafir || {}).gunler || []).includes(g)) && /Öğrenci-A/.test(s2.ls.p) && /TPC-5-1-01/.test(s2.ls.i), {u: s2.u, txt: s2.txt === ED_SONUC.yeni, fc: s2.fc === ED_SONUC.fcYeni, fark: ['p', 'i', 'o'].filter((k) => s2.ls[k] !== L1[k]), odul: [L1.o, s2.ls.o]});
    // çevrimdışı: içerik korunur
    AG = false;
    await p.reload(); await bek(p, 3000);
    const s3 = await p.evaluate((q) => ({u: V62.Icerik.uygulanan.surum, txt: Store.get('questions', q).text}), QID);
    const s3d = await p.evaluate(async () => (await V62.Icerik.denetle(true)));
    ok('P9 internet yokken: uygulama indirilmiş son içerikle (sürüm 2) açılır; denetim başarısız olur, “mevcut içerik değişmedi” der', s3.u === 2 && s3.txt === ED_SONUC.yeni && s3d.kod === 'hata' && /değişmedi/.test(s3d.metin), s3d);
    AG = true;
    // P10: bozuk paket / yanlış imza / değiştirilmiş manifest → reddedilir, mevcut içerik korunur
    // sürüm 3: kart kaldırılır (editör telefonunda “kaldır” ile; burada istek doğrudan, uygulamanın ürettiği biçimde)
    const ist2 = JSON.parse(fs.readFileSync(path.join(TMP, 'istek2.json'), 'utf8'));
    const k3 = ist2.kayitlar.filter((k) => k.c !== 'flashcards');
    const ist3 = Object.assign({}, ist2, {taban: {surum: 2}, hedef: 3, kaldir: ['flashcards:' + ED_SONUC.fc], kayitlar: k3, adet: k3.length, sha256: sha(D.kararli(k3))});
    const yanlis = Object.assign({}, ist3, {kaldir: []});
    const yy = yayinla([istekYaz(yanlis), '--anahtar', PEM]);
    const y3 = yayinla([istekYaz(ist3), '--anahtar', PEM, '--not', 'kart kaldırıldı']);
    ok('P10 kaldırma: işaretlenmeden eksilen kayıt “yanlışlıkla silme” sayılır ve yayın durur; açıkça kaldırılan kayıtla sürüm 3 yayınlanır (kaldırılan 1)', yy.kod === 2 && /kald|sil/i.test(yy.cikti) && y3.kod === 0 && /kaldırılan 1/.test(y3.cikti), {yy: yy.cikti.trim().slice(-160), y3: y3.cikti.trim().split('\n')[0]});
    // bozuk paket: v/3.json bir bayt değişir
    const p3 = path.join(KL, 'v', '3.json'), p3m = fs.readFileSync(p3, 'utf8');
    fs.writeFileSync(p3, p3m.replace('kart kaldırıldı', 'kart kaldirildi'));
    const r1x = await p.evaluate(async () => V62.Icerik.denetle(true));
    fs.writeFileSync(p3, p3m);
    // değiştirilmiş manifest gövdesi (imza aynı)
    const mf = path.join(KL, 'manifest.json'), mm = fs.readFileSync(mf, 'utf8'), M3 = JSON.parse(mm);
    fs.writeFileSync(mf, JSON.stringify(Object.assign({}, M3, {govde: M3.govde.replace('"adet":1', '"adet":2')})));
    const r2x = await p.evaluate(async () => V62.Icerik.denetle(true));
    // yabancı anahtarla imzalanmış manifest
    const yab = crypto.createPrivateKey(fs.readFileSync(PEM2, 'utf8'));
    fs.writeFileSync(mf, JSON.stringify(Object.assign({}, M3, {anahtar: JW2.kid, imza: crypto.sign('sha256', Buffer.from(M3.govde), {key: yab, dsaEncoding: 'ieee-p1363'}).toString('base64')})));
    const r3x = await p.evaluate(async () => V62.Icerik.denetle(true));
    fs.writeFileSync(mf, JSON.stringify(Object.assign({}, M3, {imza: crypto.sign('sha256', Buffer.from(M3.govde), {key: yab, dsaEncoding: 'ieee-p1363'}).toString('base64')})));
    const r4x = await p.evaluate(async () => V62.Icerik.denetle(true));
    fs.writeFileSync(mf, mm);
    const s4 = await p.evaluate((q) => ({u: V62.Icerik.uygulanan.surum, txt: Store.get('questions', q).text, bek: (JSON.parse(localStorage.getItem('dk-icerik628')).bekleyen || null)}), QID);
    ok('P11 güvenlik: özeti tutmayan paket, gövdesi değiştirilmiş manifest, bilinmeyen anahtar ve sahte imza reddedilir; hiçbiri bekleyen olmaz, etkin içerik (sürüm 2) değişmez',
      r1x.kod === 'hata' && /özet/.test(r1x.metin) && r2x.kod === 'hata' && /imza/.test(r2x.metin) && r3x.kod === 'hata' && /bilinmeyen/.test(r3x.metin) && r4x.kod === 'hata' && /imza/.test(r4x.metin) && s4.u === 2 && !s4.bek && s4.txt === ED_SONUC.yeni,
      [r1x.metin, r2x.metin, r3x.metin, r4x.metin]);
    const r5 = await p.evaluate(async () => V62.Icerik.denetle(true));
    await p.reload(); await bek(p, 3200);
    const s5 = await p.evaluate(([q, f]) => ({u: V62.Icerik.uygulanan.surum, txt: Store.get('questions', q).text, fc: Store.get('flashcards', f).answer}), [QID, ED_SONUC.fc]);
    ok('P12 sürüm 3 (kaldırma) indirilir ve yeniden açılışta uygulanır: soru yeni metinde kalır, kaldırılan kart gömülü (yayın öncesi) hâline döner', r5.kod === 'hazir' && s5.u === 3 && s5.txt === ED_SONUC.yeni && s5.fc === ED_SONUC.fcEski, s5);
    // geri alma: sürüm 2 içeriği sürüm 4 olarak
    const g4 = yayinla(['--geri', '2', '--anahtar', PEM]);
    const r6 = await p.evaluate(async () => V62.Icerik.denetle(true));
    await p.reload(); await bek(p, 3200);
    const s6 = await p.evaluate(([q, f]) => ({u: V62.Icerik.uygulanan.surum, fc: Store.get('flashcards', f).answer}), [QID, ED_SONUC.fc]);
    const g4m = JSON.parse(JSON.parse(fs.readFileSync(mf, 'utf8')).govde);
    const dg = cp.spawnSync('node', [YAY, '--dogrula', '--klasor', KL, '--ayar', AYAR], {encoding: 'utf8'});
    ok('P13 geri alma (yayinla.js --geri 2): sürüm 2 içeriği YENİ sürüm 4 olarak yayınlanır (numara hep artar, eski dosyalar silinmez, geçmişte “geri → 2”); öğrenci sürüm 4’ü alır, kart yeniden yayın metninde; klasör doğrulaması geçer',
      g4.kod === 0 && r6.kod === 'hazir' && s6.u === 4 && s6.fc === ED_SONUC.fcYeni && g4m.gecmis[0].islem === 'geri' && g4m.gecmis[0].hedef === 2 && g4m.gecmis.length === 4 && [1, 2, 3, 4].every((n) => fs.existsSync(path.join(KL, 'v', n + '.json'))) && dg.status === 0,
      {g4: g4.cikti.trim().split('\n')[0], gecmis: g4m.gecmis.map((x) => x.surum + ':' + x.islem)});
    // aralık: 6 saatten önce yeniden denetlenmez; gömülü sürüm daha yeniyse indirilen bırakılır
    const n0 = ICISTEK.length; const r7 = await p.evaluate(async () => V62.Icerik.denetle(false)); const n1 = ICISTEK.length;
    const r8 = await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('dk-icerik628')); m.aktif.surum = 1; localStorage.setItem('dk-icerik628', JSON.stringify(m)); V62.Icerik.baslat(); return {u: V62.Icerik.uygulanan.surum, a: JSON.parse(localStorage.getItem('dk-icerik628')).aktif, k: localStorage.getItem('dk-icerik628-aktif')}; });
    ok('P14 öğrenci ağı yormaz: denetimden sonra 6 saat dolmadan kendiliğinden denetim istek göndermez; uygulamayla gelen içerik indirilenden yeni/eşitse indirilen bırakılır',
      r7.kod === 'erken' && n1 === n0 && !r8.a && !r8.k, {r7, r8: {a: r8.a}});
    // öğrenci yayın yapamaz
    const yy2 = await p.evaluate(() => ({ok: V38.edOk(), ist: V62.Icerik.istekIndir(), geri: V62.Icerik.geriIstek(1), ah: V62.Icerik.ayar.anahtarlar.some((a) => 'd' in a), sub: typeof crypto.subtle.sign}));
    ok('P15 öğrenci yayın yapamaz: editör oturumu olmadan istek/geri alma oluşmaz; uygulamada yalnız genel anahtar var (özel anahtar ve erişim jetonu yok)', !yy2.ok && yy2.ist === null && yy2.geri === null && !yy2.ah && !/PRIVATE KEY|ghp_|github_pat_/.test(hamTest), yy2);
    // istekler: yalnız içerik dosyaları, GET, çerez/kimlik/yönlendiren yok, kişisel veri yok
    const tumu = ICISTEK.filter((x) => x.u.startsWith(ICERIK));
    const kisisel = ['Öğrenci-A', 'Yıldız', 'misafir', 'TPC-5-1-01', 'dk-', 'sinif'];
    ok('P16 kullanıcı verisi gönderilmez: içerik adresine giden bütün istekler (' + tumu.length + ') yalnız manifest.json ve v/N.json; GET, gövde yok, sorgu dizesi yok, çerez/Authorization/Referer yok, adreste kişisel bilgi yok',
      tumu.length >= 8 && tumu.every((x) => x.m === 'GET' && !x.g && !x.u.includes('?') && /^(manifest\.json|v\/\d+\.json)$/.test(x.u.slice(ICERIK.length)) && !x.h.cookie && !x.h.authorization && !x.h.referer && !kisisel.some((k) => x.u.includes(k))),
      {ornek: tumu.slice(0, 3).map((x) => ({u: x.u.slice(ICERIK.length), m: x.m, basliklar: Object.keys(x.h)}))});
    await kapat(p); await p.evaluate(() => { go('ayar47'); try { G.at = 'veri'; V47.Ayar.sekme('veri'); } catch (e) {} }); await bek(p, 700);
    await p.evaluate(() => { const h = document.getElementById('ic628-ah'); if (h) h.scrollIntoView({block: 'start'}); }); await bek(p, 300);
    await shot(p, 'p16-ayarlar-icerik-guncellemesi');
    await ctx.close();
  }
  // gerçek (derlenmiş) uygulama: gerçek anahtarla imzalı depodaki sürüm 1 ile aynı, ağ yokken sessiz
  ok('P17 deneme dışı derleme: gömülü merkezi içerik depodaki imzalı icerik/ sürüm 1’in birebir kopyası (aynı özet)',
    (() => { const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'icerik', 'manifest.json'), 'utf8')), g = JSON.parse(m.govde), pk = JSON.parse(fs.readFileSync(path.join(ROOT, 'icerik', 'v', g.surum + '.json'), 'utf8')); return g.surum === Y6.surum && JSON.stringify(pk.kayitlar) === JSON.stringify(Y6.kayitlar); })());

  ok('Z1 bütün senaryolarda sayfa hatası yok; içerik adresi dışında dış istek yok', HATA.length === 0 && DIS.filter((u) => !/^data:|^blob:/.test(u)).length === 0, {HATA: HATA.slice(0, 6), DIS: DIS.slice(0, 6)});
  await b.close();
  fs.rmSync(TMP, {recursive: true, force: true});
  const gec = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: gec, toplam: S.length, sonuclar: S}, null, 1));
  console.log(`\n${gec}/${S.length} kontrol geçti`);
  process.exit(gec === S.length ? 0 : 1);
})().catch((e) => { console.error(e); try { fs.rmSync(TMP, {recursive: true, force: true}); } catch (x) {} process.exit(1); });
