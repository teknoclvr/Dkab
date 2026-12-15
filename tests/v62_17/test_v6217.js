// V62.17 testleri (depo kökünden): node tests/v62_17/test_v6217.js — ekran görüntüleri ve sonuç docs/V62.17_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR. Bağlantının açtığı sayfa
// yakalanır (window.open kaydedilir, ağa çıkılmaz). APK'da dış adresin tarayıcıda açılması (WebView → dış tarayıcı) burada denenmez.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.17.html', F16 = 'surumler/din-kulturu-platformu-v62.16.html';
const SH = path.join(ROOT, 'docs', 'V62.17_ekran'); fs.mkdirSync(SH, {recursive: true});
const WEB = 'https://dkab-deneme.test', APK = 'https://appassets.androidplatform.net';
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1400) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const AYAR = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/v62_5/ayar.json'), 'utf8'));
const URL0 = AYAR.gizlilikUrl;
const SAYFA = ['gizlilik.html', 'hesap-silme.html', 'kullanim-kosullari.html', 'yapay-zeka-icerikleri.html', 'acik-kaynak-lisanslari.html'];

(async () => {
  /* ================= A: dosya denetimleri ================= */
  const h17 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h16 = AC(fs.readFileSync(path.join(ROOT, F16), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s17 = seeds(h17), s16 = seeds(h16); const fark = Object.keys(s16).filter((k) => s16[k] !== s17[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/ kaynaklar/ tools/v42/muzik tools/v60/muzik tools/v50/gorsel', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.17/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  ok('A1 sürüm V62.17, index.html aynı; bütün veri blokları (ders içeriği, oyunlar, yıllık plan, Merak, müzik, görsel) V62.16 ile bayt bayt aynı; eski sürüm dosyaları/APK\'lar değişmedi; HTML\'de PIN, gmail adresi, özel anahtar, web reklam kodu yok',
    /V31\.VER="V62\.17"/.test(h17) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.length === 0
      && Object.keys(s17).length === Object.keys(s16).length && degisen.length === 0 && !!PIN && !h17.includes(PIN) && !/@gmail\.com/.test(h17) && !/PRIVATE KEY/.test(h17)
      && !/googlesyndication|adsbygoogle|doubleclick\.net|ca-app-pub-/.test(h17), {blok: Object.keys(s17).length, fark, degisen});
  const metin = (rx) => { const m = h17.match(rx); return m ? JSON.parse(m[1]) : null; };
  const giz = metin(/V62\.Gizlilik5 = \{URL: "[^"]*", METIN: ("(?:[^"\\]|\\.)*")/), kk = metin(/V62\.Kosullar = \{TARIH: [^}]*?METIN: ("(?:[^"\\]|\\.)*")/);
  const lis = metin(/G\.LISANS = ("(?:[^"\\]|\\.)*");/) || '';
  const KALMAMALI = ['Hangi veriler işleniyor?', 'Bölüm A — Kullanım Koşulları', 'Google AI Pro', 'SynthID', 'Lisans metinlerini göster', "kart('Yapay Zekâ Destekli İçerikler'", "kart('Açık kaynak bileşenler'", "kart('Belgelerin yürürlük tarihi'"];
  ok('A2 uygulama dosyasında belge metni yok: gizlilik politikası ve kullanım koşulları metni boş, yapay zekâ içerikleri / açık kaynak / belgeler kartları yok; açık kaynak lisans metinleri (OFL, MIT, Zlib) lisans gereği dosyada gösterilmeyen metin olarak duruyor',
    giz === '' && kk === '' && KALMAMALI.every((x) => !h17.includes(x)) && /SIL OPEN FONT LICENSE Version 1\.1/.test(lis) && /Permission is hereby granted/.test(lis) && /This notice may not be removed or altered/.test(lis),
    {giz: giz === null ? 'yok' : giz.length, kk: kk === null ? 'yok' : kk.length, kalan: KALMAMALI.filter((x) => h17.includes(x)), lis: lis.length});
  // web sitesi
  const oku = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const govde = (t) => (t.match(/<main>([\s\S]*?)<\/main>/) || [, ''])[1].replace(/href="(\.\/|gizlilik\.html|index\.html)"/g, 'href="G"');
  const yerler = SAYFA.map((f) => [f, f === 'gizlilik.html' ? 'yayin/gizlilik-sitesi/index.html' : 'yayin/gizlilik-sitesi/' + f]);
  const var1 = yerler.every(([a, b]) => fs.existsSync(path.join(ROOT, a)) && fs.existsSync(path.join(ROOT, b)));
  const ayni = var1 && yerler.every(([a, b]) => govde(oku(a)) === govde(oku(b)));
  const nav = var1 && yerler.every(([a]) => ['kullanim-kosullari.html', 'hesap-silme.html', 'yapay-zeka-icerikleri.html', 'acik-kaynak-lisanslari.html'].every((u) => oku(a).includes(`href="${u}"`)));
  const g = oku('gizlilik.html'), yz = var1 ? oku('yapay-zeka-icerikleri.html') : '', li = var1 ? oku('acik-kaynak-lisanslari.html') : '', ko = oku('kullanim-kosullari.html');
  ok('A3 web sitesi (depo kökü + yayin/gizlilik-sitesi): 5 sayfa iki yerde aynı (gizlilik, hesap/veri silme, kullanım koşulları, YENİ yapay zekâ destekli içerikler, YENİ açık kaynak lisansları), her sayfada beşine gezinme; gizlilikte “Belgelerin yeri” ve yeni silme yolu (Genel Ayarlar › Verilerim); kullanıcı adı/GitHub/kişisel e-posta yok',
    var1 && ayni && nav && /Belgelerin yeri/.test(g) && /Genel Ayarlar › Verilerim/.test(g) && !/Genel Ayarlar › Gizlilik politikası/.test(g + oku('hesap-silme.html'))
      && /Lyria/.test(yz) && /ChatGPT/.test(yz) && /SynthID/.test(yz) && /C2PA/.test(yz) && /SIL OPEN FONT LICENSE Version 1\.1/.test(li) && /MIT License/.test(li) && /Zlib License/.test(li)
      && /href="yapay-zeka-icerikleri\.html">Yapay Zekâ Destekli İçerikler<\/a>/.test(ko) && /href="acik-kaynak-lisanslari\.html">Açık Kaynak Lisansları<\/a>/.test(ko)
      && SAYFA.every((f) => !/thrclvr/i.test(oku(f))) && SAYFA.filter((f) => f !== 'acik-kaynak-lisanslari.html').every((f) => !/github/i.test(oku(f))),
    {var1, ayni, nav});

  /* ================= tarayıcı ================= */
  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F));
  const bek = (p, ms) => p.waitForTimeout(ms);
  const ev = (p, f, a) => p.evaluate(f, a);
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, secim: false, koken: WEB, ag: [], apk: false}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    const URLX = o.koken + (o.koken === APK ? '/assets/index.html' : '/index.html');
    await ctx.route(() => true, (r) => {
      const q = r.request(), u = q.url();
      if (u === URLX && q.method() === 'GET') return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY});
      o.ag.push(u.slice(0, 160));
      if (u.startsWith(o.koken + '/')) return r.fulfill({status: 204, headers: {date: new Date().toUTCString()}, body: ''});
      return r.abort('internetdisconnected');
    });
    const ls = {'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-ptema43': 'gece', 'dk-theme': 'dark',
      'dk-deneyim39': JSON.stringify({son: 'normal', hatirla: !o.secim}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Deneme', sinif: 5, t: '2026-12-01T10:00:00.000Z'}}})};
    await ctx.addInitScript(([ls, apk]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); }
      window.__acilan = []; window.open = function (u) { window.__acilan.push(String(u)); return null; };
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
      if (!apk) return;
      const dl = []; window.__giden = []; const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      window.DKAndroid = {postMessage(m) { const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (/^merak-(durum|ayar|izin)$/.test(x.tur)) yan({tur: 'merak-durum', acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-15', izin: true, sdk: 34});
        if (x.tur === 'cihaz') yan({tur: 'cihaz', ok: true, android: '16', sdk: 36, model: 'Deneme Telefon X1', paket: '62.17 (6217)'});
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [ls, o.koken === APK]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(URLX);
    await p.waitForFunction(() => window.V62 && V62.Genel && V62.Belge && typeof draw === 'function' && !document.getElementById('boot36'), null, {timeout: 60000});
    await bek(p, 900);
    if (!o.secim) await ev(p, () => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} });
    return {p, ctx};
  };
  const metinG = (p) => ev(p, () => (document.getElementById('ga614') || {innerText: ''}).innerText);
  const acilan = (p) => ev(p, () => window.__acilan.slice());
  const sheetAcik = (p) => ev(p, () => [...document.querySelectorAll('.v-ov')].some((e) => /Gizlilik politikası/.test(e.innerText) && e.getClientRects().length));

  /* G: Genel Ayarlar (mod seçim ekranından, mod seçmeden) */
  {
    const ag = [];
    const {p, ctx} = await cihaz({secim: true, ag});
    await ev(p, () => document.querySelector('#uye39 .ga614-d').click()); await bek(p, 500);
    const liste = await ev(p, () => ({gr: [...document.querySelectorAll('#ga614 .ga614-gr h2')].map((e) => e.textContent.trim()),
      bol: [...document.querySelectorAll('#ga614 .ga614-gr li')].map((e) => e.innerText.split('\n')[0].trim())}));
    await p.screenshot({path: path.join(SH, 'genel_ayarlar_390.png')});
    ok('G1 Genel Ayarlar listesi: yalnız “Ayarlar” ve “Uygulama” grupları; Gizlilik politikası / Kullanım koşulları / Fikrî mülkiyet bölümleri yok; yerine “Verilerim”',
      liste.gr.join('|') === 'Ayarlar|Uygulama' && liste.bol.join('|') === 'Genel ayarlar|Görünüm ve tema|Ses ve bildirimler|Verilerim|Uygulama hakkında|Sürüm bilgisi|Sorun bildir', liste);
    await ev(p, () => V62.Genel.bolum('veri')); await bek(p, 400);
    const v = await ev(p, () => { const o = document.getElementById('ga614'); return {dug: [...o.querySelectorAll('.ga614-bol button')].map((e) => e.textContent.trim()),
      a: [...o.querySelectorAll('.ga614-bol a')].map((e) => [e.textContent.trim(), e.getAttribute('href'), e.getAttribute('target'), Math.round(e.getBoundingClientRect().height)])}; });
    await p.screenshot({path: path.join(SH, 'verilerim_390.png')});
    await ev(p, () => document.querySelector('#ga614 a.bl617').click()); await bek(p, 300);
    const ac1 = await acilan(p), bolum1 = await ev(p, () => V62.Genel._k);
    ok('G2 Verilerim: Verileri yedekle / Yedekten geri yükle / Bütün verilerimi sil düğmeleri aynen; tek bağlantı “Gizlilik politikası” → çevrimiçi sayfa (ayar.json gizlilikUrl) tarayıcıda açılır; uygulama içinde politika penceresi açılmaz; dokunma alanı ≥ 44 px',
      v.dug.join('|') === 'Verileri yedekle|Yedekten geri yükle|Bu cihazdaki bütün verilerimi sil' && v.a.length === 1 && v.a[0][0] === 'Gizlilik politikası' && v.a[0][1] === URL0 && v.a[0][3] >= 44
        && ac1.length === 1 && ac1[0] === URL0 && bolum1 === 'veri' && !(await sheetAcik(p)), {v, ac1, bolum1});
    await ev(p, () => V62.Genel.bolum('hakkinda')); await bek(p, 400);
    const ha = await metinG(p);
    await p.screenshot({path: path.join(SH, 'hakkinda_390.png'), fullPage: false});
    ok('G3 Uygulama hakkında: tanıtım kartı + çevrimiçi “Gizlilik politikası” bağlantısı + telif satırı; Yapay Zekâ Destekli İçerikler, Reklamlar, Açık kaynak bileşenler, Belgeler kartları ve lisans metni yok',
      /Din Kültürü ve Ahlak Bilgisi dersine yönelik/.test(ha) && /Gizlilik politikası/.test(ha) && /© 2026 Din Kültürü Öğrenme Platformu/.test(ha)
        && !/Yapay Zekâ|Açık kaynak|SIL Open Font|Kullanım koşulları|Lisans metin|Reklamlar \(Android/.test(ha), ha.slice(0, 600));
    await ev(p, () => V62.Genel.bolum('surum')); await bek(p, 300);
    const su = await metinG(p);
    ok('G4 Sürüm bilgisi: uygulama sürümü 62.17 gösterilir; “Belgelerin yürürlük tarihi” yok', /62\.17/.test(su) && !/Belgelerin yürürlük|Kullanım koşulları/.test(su), su.slice(0, 300));
    // eski çağrılar
    await ev(p, () => { window.__acilan.length = 0; V62.Genel.bolum('gizlilik'); }); await bek(p, 300);
    const e1 = await ev(p, () => V62.Genel._k);
    await ev(p, () => { V62.Genel.bolum('kosullar'); V62.Genel.ac('telif'); V62.Gizlilik5.ac(); }); await bek(p, 300);
    const e2 = await acilan(p);
    ok('G5 eski çağrılar güvenli: bolum(\'gizlilik\') → Verilerim; Kullanım koşulları / Fikrî mülkiyet / eski gizlilik penceresi çağrıları çevrimiçi sayfayı açar (uygulama içi metin yok)',
      e1 === 'veri' && e2.length === 3 && e2.every((x) => x === URL0) && !(await sheetAcik(p)), {e1, e2});
    // internet yokken
    await ctx.setOffline(true); await ev(p, () => { window.__acilan.length = 0; V62.Genel.bolum('veri'); }); await bek(p, 300);
    await ev(p, () => document.querySelector('#ga614 a.bl617').click()); await bek(p, 400);
    const off = await ev(p, () => ({n: window.__acilan.length, toast: [...document.querySelectorAll('.toast, #toast, [role=status], [role=alert]')].map((e) => e.innerText).join(' ').slice(0, 200)}));
    await ctx.setOffline(false);
    ok('G6 internet yokken bağlantı: sayfa açılmaya çalışılmaz, kısa uyarı gösterilir (“… internet bağlantısı gerekir”); uygulama çalışmaya devam eder', off.n === 0 && /internet bağlantısı gerekir/.test(off.toast), off);
    const dis = ag.filter((u) => !u.startsWith(WEB + '/'));
    ok('G7 açılışta ve Genel Ayarlar boyunca kendiliğinden dış istek yalnız içerik manifesti (belgeler indirilmez)', dis.every((u) => /icerik\/manifest\.json/.test(u)), dis);
    await ctx.close();
  }
  /* Y: Ayarlar › Verilerim (Elmas, APK benzetimi) */
  {
    const {p, ctx} = await cihaz({koken: APK});
    await ev(p, () => go('ayar47', {at: 'veri'})); await bek(p, 900);
    const a = await ev(p, () => [...document.querySelectorAll('#app a')].map((e) => [e.textContent.trim(), e.getAttribute('href')]).filter((x) => /Gizlilik|Kullanım|Genel Ayarlar|koşul/i.test(x[0])));
    await p.screenshot({path: path.join(SH, 'ayarlar_verilerim_apk.png')});
    await ev(p, () => { const x = [...document.querySelectorAll('#app a')].find((e) => e.textContent.trim() === 'Gizlilik politikası'); x && x.click(); }); await bek(p, 500);
    const ac = await acilan(p);
    ok('Y1 Ayarlar › Verilerim (APK benzetimi): “Gizlilik politikası” bağlantısı çevrimiçi sayfayı açar (uygulama içi pencere yok); “Kullanım koşulları” bağlantısı yok; “Genel Ayarlar” bağlantısı duruyor',
      a.some((x) => x[0] === 'Gizlilik politikası' && x[1] === URL0) && !a.some((x) => /Kullanım koşulları/.test(x[0])) && a.some((x) => x[0] === 'Genel Ayarlar')
        && ac.length === 1 && ac[0] === URL0 && !(await sheetAcik(p)), {a, ac});
    // reklam alanı kararı V62.16 ile aynı çalışıyor mu (kısa denetim)
    const r = await ev(p, async () => { const sl = (ms) => new Promise((x) => setTimeout(x, ms)); go('home'); await sl(800); const a1 = V62.Reklam.uygun(); go('topic', {t: 'TPC-5-1-01'}); await sl(600); const a2 = V62.Reklam.uygun(); return [a1, a2]; });
    ok('Y2 APK benzetimi: reklam alanı kararı değişmedi (Elmas ana sayfa açık, ders ekranı kapalı)', r[0] === true && r[1] === false, r);
    await ctx.close();
  }
  await b.close();
  ok('Z1 sayfa hatası yok', HATA.length === 0, HATA);
  const n = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n, toplam: S.length, S}, null, 1));
  console.log(`\n${n}/${S.length} kontrol geçti`);
  process.exit(n === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
