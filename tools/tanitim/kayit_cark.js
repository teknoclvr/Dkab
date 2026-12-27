// Oyun tanıtım PDF'i için: Çark Çevirme çarkı (kapak, büyük çözünürlük) ve 5. sınıf dünyasının bölge haritası (geniş ekran). Çarkı kaydeder (gerçek ekran, V62.22 index.html).
//   node tools/tanitim/kayit_cark.js → tools/tanitim/.kayit_oyun2/cark_buyuk.png (saydam zemin, depoda değil)
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const srv = http.createServer((q, r) => { r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(path.join(ROOT, 'index.html')).pipe(r); }).listen(0);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 8, isMobile: true, hasTouch: true, locale: 'tr-TR'});
  await ctx.addInitScript(() => { const L = {'dk-lite': '0', 'dk-theme': 'light', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-deneyim39': JSON.stringify({son: 'normal', hatirla: true}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Elif', sinif: 5, t: 1}}})}; for (const k in L) localStorage.setItem(k, L[k]);
    let t = 0; const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } if (++t > 800) clearInterval(iv); }, 5); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('sayfa hatası:', e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForTimeout(3000);
  const bilgi = await p.evaluate(async () => {
    const g = Store.all('games').find((x) => x.gameType === 'wheel' && x.topicId === 'TPC-5-1-03'); playGame(g.id); await new Promise((r) => setTimeout(r, 900)); scrollTo(0, 0);
    const s = [...document.querySelectorAll('#gp-body svg, #gp-body canvas')].sort((a, c) => c.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
    // yalnız çark görünsün: çarkın kabı dışındaki her şey ve zeminler gizlenir
    const kap = s.closest('div'); kap.id = '__cark';
    const st = document.createElement('style'); st.textContent = 'html,body{background:none!important}html::before,html::after,body::before,body::after{display:none!important}body *{visibility:hidden!important}#__cark,#__cark *{visibility:visible!important}'; document.head.appendChild(st);
    const r = kap.getBoundingClientRect(), z = s.getBoundingClientRect(); return {kap: [kap.className, r.x, r.y, r.width, r.height], s: [s.tagName, z.x, z.y, z.width, z.height], html: kap.outerHTML.slice(0, 600)}; });
  console.log(JSON.stringify(bilgi));
  const [, x, y, w, h] = bilgi.kap;
  await p.screenshot({path: path.join(__dirname, '.kayit_oyun2', 'cark_buyuk.png'), omitBackground: true, clip: {x: x - 14, y: y - 14, width: w + 28, height: h + 28}});
  // tanıtım filmi: dönen gövde (ibresiz) ve ibre ayrı katman
  for (const [ad, css] of [['cark_govde', '#__cark path[fill="#FF5C7A"]{visibility:hidden!important}'], ['cark_ibre', '#__cark *{visibility:hidden!important}#__cark path[fill="#FF5C7A"]{visibility:visible!important}']]) {
    await p.evaluate((css) => { let s = document.getElementById('__kat'); if (!s) { s = document.createElement('style'); s.id = '__kat'; document.head.appendChild(s); } s.textContent = css; }, css);
    await p.screenshot({path: path.join(__dirname, '.kayit_oyun2', ad + '.png'), omitBackground: true, clip: {x: x - 14, y: y - 14, width: w + 28, height: h + 28}});
  }
  // 5. sınıf dünyası · Gözlem Kubbesi bölge haritası (640 px genişlik: telefonda kenarda kalan ad kesilmesin)
  const c2 = await b.newContext({viewport: {width: 640, height: 900}, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'tr-TR'});
  await c2.addInitScript(() => { const L = {'dk-lite': '0', 'dk-ptema43': 'gunduz', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-deneyim39': JSON.stringify({son: 'premium', hatirla: true}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-izin622': JSON.stringify({v: 1, d: 'sonra'}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Elif', sinif: 5, t: 1}}})}; for (const k in L) localStorage.setItem(k, L[k]);
    let t = 0; const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } if (++t > 800) clearInterval(iv); }, 5); });
  const q = await c2.newPage(); await q.goto('http://127.0.0.1:' + srv.address().port + '/'); await q.waitForTimeout(3000);
  await q.evaluate(async () => { go('poyna', {oyn: 'dunya45', obol: 'g5', odevam: 0}); await new Promise((r) => setTimeout(r, 1800)); V45.Dunya.bolge('DKAB-5-U01'); await new Promise((r) => setTimeout(r, 1600)); scrollTo(0, 0); });
  await q.screenshot({path: path.join(__dirname, '.kayit_oyun2', 'kubbe_genis.png')});
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
