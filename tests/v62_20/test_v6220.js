// V62.20 testleri (depo kökünden): node tests/v62_20/test_v6220.js — ekran görüntüleri ve sonuç docs/V62.20_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.20.html', F19 = 'surumler/din-kulturu-platformu-v62.19.html';
const SH = path.join(ROOT, 'docs', 'V62.20_ekran'); fs.mkdirSync(SH, {recursive: true});
const WEB = 'https://dkab-deneme.test';
const YENI = 'https://teknoclvr.github.io/Dikab/', ESKI = 'https://thrclvr1.github.io/Dikab/';
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1200) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const oku = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

(async () => {
  const h20 = AC(oku(F)), h19 = AC(oku(F19));
  const blok = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = m[2]; return o; };
  const b20 = blok(h20), b19 = blok(h19);
  const fark = Object.keys(b19).filter((k) => sha(b19[k]) !== sha(b20[k] || ''));
  const degisen = cp.execSync('git status --porcelain surumler/ apk/ kaynaklar/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.20/.test(x));
  ok('A1 sürüm V62.20, index.html aynı; HİÇBİR veri bloğu değişmedi (ders içeriği, sureler/dualar, oyunlar, Merak, müzik, görsel, içerik ayarı V62.19 ile bayt bayt aynı); eski sürüm dosyaları/APK\'lar değişmedi',
    /V31\.VER="V62\.20"/.test(h20) && oku('index.html') === oku(F) && fark.length === 0 && Object.keys(b20).length === Object.keys(b19).length && degisen.length === 0,
    {blok: Object.keys(b20).length, fark, degisen});
  ok('A2 HTML içinde eski kullanıcı adı (thrclvr) hiç yok; yeni belgeler adresi https://teknoclvr.github.io/Dikab/ 3 yerde (V62.Belge, V62.Gizlilik5, V62.Hizmet); V62.19\'da eski adres 3 yerdeydi',
    !/thrclvr/i.test(h20) && h20.split(YENI).length - 1 === 3 && h19.split(ESKI).length - 1 === 3);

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
    for (const altin of [false, true]) {
      const {p, ctx, dis} = await cihaz({altin});
      await bek(p, 9000);
      await ev(p, () => window.dispatchEvent(new Event('online'))); await bek(p, 4500);
      const r = await ev(p, () => ({adres: V62.Icerik.adres(), meta: V62.Icerik.meta().durum || null}));
      ok(`N${altin ? 2 : 1} ${altin ? 'Altın' : 'Elmas'}: açılıştan sonra 13,5 sn (ve “internet geldi” olayından sonra) içerik güncelleme isteği yok — sayfanın kendi adresi dışında hiçbir dış istek gitmedi`,
        dis.length === 0 && r.adres === '', {dis, adres: r.adres});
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
    ok('L1 Genel Ayarlar › Verilerim ve Uygulama hakkında: “Gizlilik politikası” bağlantısı https://teknoclvr.github.io/Dikab/ adresini gösteriyor ve dokununca tarayıcıda bu adres açılıyor; V62.Belge / V62.Gizlilik5 / V62.Hizmet aynı adres',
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
    const sorun = [];
    for (const a of AD) {
      const s = oku(D + a), k = oku(a === 'index.html' ? 'gizlilik.html' : a);
      if (/thrclvr|teknoclvr/i.test(s)) sorun.push(a + ': kullanıcı/depo adı');
      if (/web sürüm/i.test(s)) sorun.push(a + ': web sürümü ifadesi');
      if (!/Uygulama sürümü 62\.20/.test(s)) sorun.push(a + ': sürüm');
      if (!/<p class="ust">Din Kültürü Öğrenme Platformu \(Android uygulaması\)/.test(s)) sorun.push(a + ': üst satır');
      if (k.replace(/href="gizlilik\.html"/g, 'href="./"') !== s) sorun.push(a + ': depo kökündeki kopya farklı');
    }
    const g = oku(D + 'index.html'), kk = oku(D + 'kullanim-kosullari.html');
    ok('W1 web: 5 sayfada “web sürümü” ifadesi, kullanıcı/depo adı yok; üst satır “(Android uygulaması)”, “Uygulama sürümü 62.20”; gizlilik “Uygulama:” satırı yalnız Android uygulaması, 5. bölüm başlığı “5. Reklamlar”; koşullar yürürlük 17 Aralık 2026; içerik güncellemesi (kapalı) metni duruyor; depo kökündeki kopyalar aynı',
      sorun.length === 0 && /<b>Uygulama:<\/b> Din Kültürü Öğrenme Platformu \(Android uygulaması, paket adı <code>tr\.dkab\.platform<\/code>\)\.<\/li>/.test(g)
        && /<h2>5\. Reklamlar<\/h2>/.test(g) && /Yürürlük: 17 Aralık 2026/.test(g) && /Yürürlük: 17 Aralık 2026/.test(kk)
        && /Ders içeriği güncellemeleri \(kapalı\)/.test(g) && /\(Android uygulaması; bundan sonra “Uygulama”\)/.test(kk), sorun);
  }

  ok('Z1 sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close();
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({surum: 'V62.20', tarih: new Date().toISOString(), sonuc: S}, null, 1));
  const g = S.filter((x) => x.ok).length; console.log(`${g}/${S.length} kontrol geçti`);
  process.exit(g === S.length ? 0 : 1);
})();
