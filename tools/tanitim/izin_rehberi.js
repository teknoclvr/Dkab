// “Merak Köşesi bildirimini aç” görseli (1080×1920, 2×): node tools/tanitim/izin_rehberi.js → docs/tanitim/dkab-merak-bildirim-izni.png (açılış ekranındaki dişliden; iki modda ortak)
//   ve dkab-merak-bildirim-izni-elmas.png (Elmas ana sayfasının üstündeki ayar simgesinden)
// Uygulama parçaları index.html'den GERÇEK ekran kaydıdır (APK adresi + sahte köprü, izin kapalı durumda; 4×, .kayit_izin/ depoda değil).
// Android'in izin penceresi ve bildirim çubuğundaki soru uygulamanın dışında olduğu için izin_rehberi.html'de YENİDEN ÇİZİLİR (görselde yazar).
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const KOK = path.resolve(__dirname, '..', '..'), K = path.join(__dirname, '.kayit_izin'), URLX = 'https://appassets.androidplatform.net/assets/index.html';
const YOL = {
  disli: {cik: 'dkab-merak-bildirim-izni.png', hatirla: false, a1: ['Dişliye dokun', 'Uygulamayı açınca ilk ekranda, sol üstte.'], a2: ['Ses ve bildirimler’i seç', ''], a3: 'En aşağı kaydır. DKAB Merak Köşesi başlığının altında.'},
  elmas: {cik: 'dkab-merak-bildirim-izni-elmas.png', hatirla: true, a1: ['Ayarlara dokun', 'Elmas ana sayfasında, üstte.'], a2: ['Bildirimler’i seç', ''], a3: 'Biraz aşağı kaydır. DKAB Merak Köşesi başlığının altında.'}};
(async () => {
  fs.mkdirSync(K, {recursive: true});
  const html = fs.readFileSync(path.join(KOK, 'index.html'), 'utf8');
  const b = await chromium.launch({args: ['--lang=tr-TR'], env: {...process.env, LANG: 'tr_TR.UTF-8', LANGUAGE: 'tr_TR'}});
  await Promise.all(Object.entries(YOL).map(([yol, Y]) => uret(b, html, yol, Y)));
  await b.close();
})();
async function uret(b, html, yol, Y) {
  const c = await b.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 4, isMobile: true, hasTouch: true, locale: 'tr-TR', timezoneId: 'Europe/Istanbul'});
  await c.route(() => true, (r) => r.request().url() === URLX ? r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: html}) : r.abort());
  await c.addInitScript((hatirla) => {
    const L = {'dk-lite': '0', 'dk-theme': 'light', 'dk-rehber517': '{"v":1,"otomatik":false}', 'dk-deneyim39': JSON.stringify({son: 'normal', hatirla}), 'dk-profil53': '{"v":1,"h":{"misafir":{"takma":"Elif","sinif":5,"t":1}}}', 'dk-izin622': '{"v":1,"d":"sonra"}'};
    for (const k in L) localStorage.setItem(k, L[k]);
    const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5), dl = [], yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
    window.DKAndroid = {addEventListener(t, f) { if (t === 'message') dl.push(f); }, postMessage(m) { const x = JSON.parse(m);
      if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
      if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: false, acik: false, saat: 19, dakika: 0, sdk: 35});
      if (/^merak-/.test(x.tur)) yan({tur: 'merak-durum', acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-27', izin: false, sorulamaz: false, sdk: 35}); }};
  }, Y.hatirla);
  const p = await c.newPage(); p.on('pageerror', (e) => console.log('sayfa hatası:', e.message));
  await p.goto(URLX); await p.waitForTimeout(3500);
  const kutu = (q, x) => p.evaluate(([q, x]) => { const e = [...document.querySelectorAll(q)].filter((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').find((e) => !x || e.innerText.replace(/\s+/g, ' ').trim().startsWith(x)); const r = e.getBoundingClientRect(); return {x: r.x, y: r.y, w: r.width, h: r.height}; }, [q, x]);
  const olcu = {}, cek = async (ad, k, h) => { await p.screenshot({path: path.join(K, yol + '-' + ad + '.png'), clip: {x: k[0], y: k[1], width: k[2], height: k[3]}}); olcu[ad] = {k, h: h && [h.x - k[0], h.y - k[1], h.w, h.h]}; };
  if (yol === 'disli') {
    await cek('bir', [0, 0, 390, 124], await kutu('.ga614-d'));
    await p.tap('.ga614-d'); await p.waitForTimeout(900);
    const s0 = await kutu('#ga614 button', 'Görünüm ve tema'), s1 = await kutu('#ga614 button', 'Ses ve bildirimler'), s2 = await kutu('#ga614 button', 'Verilerim');
    await cek('iki', [s1.x, s0.y + 1, s1.w, s2.y + s2.h - s0.y - 2], s1);
    await p.evaluate(() => [...document.querySelectorAll('#ga614 button')].find((x) => x.innerText.trim().startsWith('Ses ve bildirimler')).click());
  } else {
    const s = await kutu('header.top button[aria-label="Görünüm ve hareket"]'); await cek('bir', [0, 0, 390, 122], s);
    await p.tap('header.top button[aria-label="Görünüm ve hareket"]'); await p.waitForTimeout(900);
    const s0 = await kutu('#app button', 'Öğrenme alanı'), s1 = await kutu('#app button', 'Bildirimler'), s2 = await kutu('#app button', 'Verilerim');
    await cek('iki', [s0.x - 4, s0.y - 4, 358, s2.y + s2.h + 2 - s0.y], s1);
    await p.evaluate(() => [...document.querySelectorAll('#app button')].find((x) => x.innerText.trim() === 'Bildirimler').click());
  }
  await p.waitForTimeout(1000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => e.offsetParent && e.innerText.trim() === 'Bildirim izni ver').scrollIntoView({block: 'center', behavior: 'instant'})); await p.waitForTimeout(800);
  await p.evaluate(() => { const e = [...document.querySelectorAll('.mk627-ah')].find((e) => e.offsetParent); if (e.previousElementSibling) e.previousElementSibling.style.visibility = 'hidden'; });   // kırpımın üstünde önceki bölümün yazısı kalmasın
  const a = await kutu('.mk627-ah'), t = await kutu('.mk627-anh'), i = await kutu('button', 'Bildirim izni ver'), u = await kutu('.b624-uy', 'Bildirim izni kapalı; soru');
  await cek('merak', [a.x - 12, a.y - 12, a.w + 24, t.y + t.h + 24 - a.y]); await cek('izin', [a.x - 12, u.y - 12, a.w + 24, i.y + i.h + 12 - u.y], i);
  const g = await c.browser().newContext({viewport: {width: 1080, height: 1920}, deviceScaleFactor: 2}), q = await g.newPage();
  await q.addInitScript((o) => { window.OLCU = o.olcu; window.YOL = o.yol; window.Y = o.Y; }, {olcu, yol, Y});
  await q.goto('file://' + path.join(__dirname, 'izin_rehberi.html')); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(400);
  const cik = path.join(KOK, 'docs/tanitim', Y.cik); await q.screenshot({path: cik});
  console.log('✓', path.relative(KOK, cik), (fs.statSync(cik).size / 1e6).toFixed(1) + ' MB', JSON.stringify(await q.evaluate(() => [...document.querySelectorAll('.a')].map((x) => [x.scrollHeight, x.clientHeight]))));
}
