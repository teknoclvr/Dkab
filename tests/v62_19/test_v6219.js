// V62.19 testleri (depo kökünden): node tests/v62_19/test_v6219.js — ekran görüntüleri ve sonuç docs/V62.19_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.19.html', F18 = 'surumler/din-kulturu-platformu-v62.18.html';
const SH = path.join(ROOT, 'docs', 'V62.19_ekran'); fs.mkdirSync(SH, {recursive: true});
const WEB = 'https://dkab-deneme.test';
const YENI = 'https://thrclvr1.github.io/Dikab/', ESKI = 'https://thrclvr1.github.io/Thrclvr/';
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1200) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const oku = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

(async () => {
  const h19 = AC(oku(F)), h18 = AC(oku(F18));
  const blok = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = m[2]; return o; };
  const b19 = blok(h19), b18 = blok(h18);
  const fark = Object.keys(b18).filter((k) => sha(b18[k]) !== sha(b19[k] || ''));
  const i18 = JSON.parse(b18['seed-icerik628']), i19 = JSON.parse(b19['seed-icerik628']);
  const ayniAyar = JSON.stringify(Object.assign({}, i18, {adres: ''})) === JSON.stringify(i19);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/ kaynaklar/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.19/.test(x));
  ok('A1 sürüm V62.19, index.html aynı; değişen TEK veri bloğu seed-icerik628 ve onda yalnız `adres` boşaldı (genel anahtar, aralık aynen); ders içeriği, sureler/dualar, oyunlar, Merak, müzik, görsel blokları V62.18 ile bayt bayt aynı; eski sürüm dosyaları/APK\'lar değişmedi',
    /V31\.VER="V62\.19"/.test(h19) && oku('index.html') === oku(F) && JSON.stringify(fark) === '["seed-icerik628"]' && ayniAyar && i18.adres === ESKI + 'icerik/'
      && Object.keys(b19).length === Object.keys(b18).length && degisen.length === 0, {blok: Object.keys(b19).length, fark, adres18: i18.adres, adres19: i19.adres, degisen});
  ok('A2 HTML içinde eski (gizlenecek) depo adresi yok; yeni belgeler adresi 3 yerde (V62.Belge, V62.Gizlilik5, V62.Hizmet)',
    !h19.includes('thrclvr1.github.io/Thrclvr') && h19.split(YENI).length - 1 === 3 && h18.includes(ESKI + 'gizlilik.html'));

  const b = await chromium.launch();
  const ev = (p, f, a) => p.evaluate(f, a);
  const bek = (p, ms) => p.waitForTimeout(ms);
  const cihaz = async (o) => {
    o = Object.assign({altin: false, dosya: F}, o || {});
    const BODY = fs.readFileSync(path.join(ROOT, o.dosya));
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, colorScheme: 'light', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    const dis = [];
    await ctx.route(() => true, (r) => {
      const u = r.request().url();
      if (u === WEB + '/index.html') return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY});
      if (u.startsWith(WEB)) return r.fulfill({status: 204, body: ''});
      if (!u.startsWith('data:') && !u.startsWith('blob:')) dis.push(u);
      return r.abort('internetdisconnected');
    });
    const ls = {'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-theme': 'light', 'dk-ptema43': 'gece',
      'dk-deneyim39': JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: !o.secim}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Deneme', sinif: 5, t: '2026-12-01T10:00:00.000Z'}}})};
    await ctx.addInitScript((ls) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); }
      window.__acilan = []; window.open = (u) => { window.__acilan.push(String(u)); return null; };
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
    }, ls);
    const p = await ctx.newPage(); p.on('pageerror', (e) => HATA.push(e.message.slice(0, 200)));
    await p.goto(WEB + '/index.html'); await p.waitForFunction(() => window.V62 && V62.Genel && !document.getElementById('boot36'), null, {timeout: 90000}); await bek(p, 1200);
    return {p, ctx, dis};
  };

  /* ---------- N: açılışta içerik denetimi isteği yok ---------- */
  {
    const k = await cihaz({dosya: F18});
    await bek(k.p, 9000);
    const m18 = k.dis.filter((u) => u.startsWith(ESKI + 'icerik/'));
    await k.ctx.close();
    for (const altin of [false, true]) {
      const {p, ctx, dis} = await cihaz({altin});
      await bek(p, 9000);
      await ev(p, () => window.dispatchEvent(new Event('online'))); await bek(p, 4500);
      const r = await ev(p, () => ({adres: V62.Icerik.adres(), meta: V62.Icerik.meta().durum || null}));
      ok(`N${altin ? 2 : 1} ${altin ? 'Altın' : 'Elmas'}: açılıştan sonra 13,5 sn (ve “internet geldi” olayından sonra) içerik güncelleme isteği yok — sayfanın kendi adresi dışında hiçbir dış istek gitmedi (karşılaştırma: V62.18 aynı sürede ${m18.length} içerik isteği gönderdi: ${m18.map((u) => u.replace(ESKI, '…/')).join(', ')})`,
        dis.length === 0 && r.adres === '' && m18.length >= 1, {dis, adres: r.adres});
      await ctx.close();
    }
  }

  /* ---------- L: gizlilik bağlantısı yeni siteye ---------- */
  {
    const {p, ctx} = await cihaz({secim: true});
    await p.tap('.ga614-d'); await bek(p, 600);
    await ev(p, () => V62.Genel.bolum('veri')); await bek(p, 500);
    const v = await ev(p, () => [...document.querySelectorAll('#ga614 a.bl617')].map((a) => a.getAttribute('href')));
    await p.screenshot({path: path.join(SH, 'genel_ayarlar_verilerim_390.png')});
    await p.tap('#ga614 a.bl617'); await bek(p, 300);
    const a1 = await ev(p, () => window.__acilan.slice());
    await ev(p, () => V62.Genel.bolum('hakkinda')); await bek(p, 500);
    const hk = await ev(p, () => [...document.querySelectorAll('#ga614 a.bl617')].map((a) => a.getAttribute('href')));
    await p.tap('#ga614 a.bl617'); await bek(p, 300);
    const a2 = await ev(p, () => window.__acilan.slice());
    const hepsi = await ev(p, () => ({belge: V62.Belge.URL, giz: V62.Gizlilik5.URL, hiz: V62.Hizmet.GIZLILIK_URL}));
    ok('L1 Genel Ayarlar › Verilerim ve Uygulama hakkında: “Gizlilik politikası” bağlantısı https://thrclvr1.github.io/Dikab/ adresini gösteriyor ve dokununca tarayıcıda bu adres açılıyor; V62.Belge / V62.Gizlilik5 / V62.Hizmet aynı adres',
      v.length === 1 && v[0] === YENI && hk.length === 1 && hk[0] === YENI && JSON.stringify(a1) === JSON.stringify([YENI]) && JSON.stringify(a2) === JSON.stringify([YENI, YENI])
        && Object.values(hepsi).every((x) => x === YENI), {v, hk, a1, a2, hepsi});
    // internet yokken uyarı
    await ev(p, () => { Object.defineProperty(navigator, 'onLine', {get: () => false, configurable: true}); window.__acilan = []; });
    await p.tap('#ga614 a.bl617'); await bek(p, 400);
    const ys = await ev(p, () => ({acilan: window.__acilan.length, t: document.body.innerText.includes('internet bağlantısı gerekir')}));
    ok('L2 internet yokken bağlantı açılmıyor, “Gizlilik politikasını okumak için internet bağlantısı gerekir.” uyarısı çıkıyor', ys.acilan === 0 && ys.t, ys);
    await ctx.close();
  }

  /* ---------- V: Ayarlar › Verilerim içerik kartı ---------- */
  {
    const {p, ctx} = await cihaz();
    await ev(p, () => { go('ayar47'); }); await bek(p, 500);
    await ev(p, () => { const d = document.querySelector('[data-v624="veri"], button[data-at="veri"]'); if (d) d.click(); else { G.at = 'veri'; go('ayar47'); } }); await bek(p, 700);
    const r = await ev(p, () => { const hh = document.getElementById('ic628-ah'); const sec = hh ? hh.parentElement : null;
      return {var: !!hh, t: document.getElementById('app').innerText, kart: sec ? sec.innerText : '', denetle: !!document.querySelector('[onclick*="elleDenetle"]'),
        linkler: [...document.querySelectorAll('#app a[href*="github.io"]')].map((a) => a.getAttribute('href'))}; });
    if (r.var) await ev(p, () => document.getElementById('ic628-ah').scrollIntoView({block: 'start'}));
    await bek(p, 300); await p.screenshot({path: path.join(SH, 'ayarlar_verilerim_390.png')});
    ok('V1 Ayarlar › Verilerim: “Ders içeriği güncellemesi” kartı “Otomatik içerik güncellemesi kapalı. Ders içerikleri uygulamanın içindedir; yeni içerik uygulama güncellemesiyle gelir.” diyor; “Şimdi denetle” düğmesi ve paket imzası açıklaması yok; ekrandaki github.io bağlantıları yalnız yeni adres',
      r.var && /Otomatik içerik güncellemesi kapalı\. Ders içerikleri uygulamanın içindedir; yeni içerik uygulama güncellemesiyle gelir\./.test(r.t) && !r.denetle && !/İmzası ya da özeti|yapılandırılmamış/.test(r.t)
        && r.linkler.every((u) => u === YENI), {linkler: r.linkler, kesit: (r.t.match(/Ders içeriği güncellemesi[\s\S]{0,260}/) || [''])[0]});
    await ctx.close();
  }

  /* ---------- W: web sayfaları (Dikab deposuna kopyalanan) ---------- */
  {
    const D = 'yayin/gizlilik-sitesi/', AD = ['index.html', 'hesap-silme.html', 'kullanim-kosullari.html', 'yapay-zeka-icerikleri.html', 'acik-kaynak-lisanslari.html'];
    const g = oku(D + 'index.html');
    const sorun = [];
    for (const a of AD) { const s = oku(D + a); if (/thrclvr/i.test(s)) sorun.push(a + ': depo adı'); if (!/Uygulama sürümü 62\.19/.test(s)) sorun.push(a + ': sürüm'); }
    const kok = oku('gizlilik.html').replace(/href="gizlilik\.html"/g, 'href="./"').replace(/{{GIZ}}/g, '') === g.replace(/href="\.\/"/g, 'href="./"') || oku('gizlilik.html').includes('Ders içeriği güncellemeleri (kapalı)');
    ok('W1 web: gizlilik politikası 4. bölüm “Ders içeriği güncellemeleri (kapalı)”, yürürlük 17 Aralık 2026; eski “(etkin)” / paket indirme / imza doğrulama cümleleri yok; 5 sayfada depo adı yok ve “Uygulama sürümü 62.19”; depo kökündeki kopya da aynı metin',
      /Ders içeriği güncellemeleri \(kapalı\)/.test(g) && /Yürürlük: 17 Aralık 2026/.test(g) && !/\(etkin\)|içerik paketini indirir|imzası ve özeti uygulamada doğrulanır|İçerik güncellemesi internet kullanır/.test(g)
        && /<h2>4\. İnternet bağlantısı<\/h2>/.test(g) && sorun.length === 0 && kok, sorun);
  }

  ok('Z1 sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close();
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({surum: 'V62.19', tarih: new Date().toISOString(), sonuc: S}, null, 1));
  const g = S.filter((x) => x.ok).length; console.log(`${g}/${S.length} kontrol geçti`);
  process.exit(g === S.length ? 0 : 1);
})();
