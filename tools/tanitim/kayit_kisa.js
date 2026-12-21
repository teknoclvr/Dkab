// Kısa yatay tanıtım (16:9, “can alıcı” bölümler) için GERÇEK uygulama ekranlarını kaydeder (V62.21 index.html, gündüz görünümü).
// Kullanım (depo kökünden): node tools/tanitim/kayit_kisa.js [ad-öneki ...]  → tools/tanitim/.kayit_kisa/ (depoya eklenmez)
//   Telefon 390×844 CSS px 3×; koridor ve Kavram Haritası yatay tablet 1280×800 2× (video yatay 16:9). Diziler 30 kare/sn (sahte saat + CSS animasyonları kare kare). Başsız Chromium (SwiftShader WebGL) — gerçek cihaz kaydı DEĞİLDİR.
// Önekler: e_ Elmas konu, k_ Altın konu (Öğren · Pekiştir · Kendini Dene), y_ Altın koridor → sınıf, h_ Kavram Haritası (Altın).
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, '.kayit_kisa'); fs.mkdirSync(OUT, {recursive: true});
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
const SECIM = process.argv.slice(2);
const istendi = (ad) => !SECIM.length || SECIM.some((s) => ad.startsWith(s));
const TEL = {w: 390, h: 844, dpr: 3}, YT = {w: 1280, h: 800, dpr: 2};
const bek = (ms) => new Promise((r) => setTimeout(r, ms));
let b;

async function sayfa(o) {
  o = Object.assign({mobil: true, tohum: 7, mod: 'normal', ek: null}, TEL, o || {});
  const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, deviceScaleFactor: o.dpr, isMobile: o.mobil, hasTouch: o.mobil, locale: 'tr-TR', timezoneId: 'Europe/Istanbul'});
  await ctx.addInitScript(([tohum, mod, ek]) => {
    let a = tohum >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__w = (ms) => new Promise((r) => setTimeout(r, ms));
    window.__b = (t, kok) => [...document.querySelectorAll((kok || '') + ' button')].find((x) => x.offsetParent && !x.disabled && x.innerText.replace(/\s+/g, ' ').trim().startsWith(t));
    // metni eşleşen ilk görünür öğeye kaydır (üstte pay bırakarak)
    window.__kay = async (re, pay) => { const h = [...document.querySelectorAll('body *')].find((x) => x.getClientRects().length && re.test((x.innerText || '').trim()) && ![...x.children].some((c) => re.test((c.innerText || '').trim()))); if (h) document.scrollingElement.scrollTo({top: Math.max(0, h.getBoundingClientRect().top + scrollY - pay), behavior: 'instant'}); await __w(300); return !!h; };
    if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1');
    const L = {'dk-lite': '0', 'dk-theme': 'light', 'dk-ptema43': 'gunduz', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-deneyim39': JSON.stringify({son: mod, hatirla: true}),
      'dk-ilerleme39': JSON.stringify({ipucu40: 1}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Elif', sinif: 5, t: 1}}})};
    for (const k in L) localStorage.setItem(k, L[k]);
    if (ek) for (const k in ek) localStorage.setItem(k, ek[k]);
  }, [o.tohum, o.mod, o.ek]);
  // giriş ödülü kutlama penceresi kayda girmesin (ödül kaydı aynen tutulur)
  await ctx.addInitScript(() => { let t = 0; const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } if (++t > 800) clearInterval(iv); }, 5); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('  sayfa hatası:', e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForTimeout(2600);
  return {p, ctx};
}
const calis = (p, kod) => p.evaluate(async (kod) => { return await (0, eval)('(async () => {' + kod + '\n})')(); }, kod);
const esz = (p, kod) => p.evaluate((kod) => (0, eval)('(() => {' + kod + '\n})')(), kod);   // eşzamanlı (sahte saatte bekleme yok)
const cek = async (p, ad) => { await p.screenshot({path: path.join(OUT, ad + '.png')}); console.log('✓', ad); };

// Dizi: her karede sahte saat 1/30 sn ilerler, CSS animasyonları da aynı zamana getirilir (ekran görüntüsü süresinden bağımsız).
async function dizi(p, ad, sure, adim) {
  const d = path.join(OUT, ad); fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true});
  const n = Math.round(sure * 30);
  for (let i = 0; i < n; i++) {
    if (adim) await adim(i, n);
    await p.clock.runFor(1000 / 30);
    await p.evaluate((i) => { for (const a of document.getAnimations()) { if (a.__f == null) { a.__f = i; a.__b = a.currentTime || 0; a.pause(); } try { a.currentTime = a.__b + (i - a.__f) * 1000 / 30; } catch (e) {} } }, i);
    await p.screenshot({path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 90});
  }
  fs.writeFileSync(path.join(d, 'n.json'), JSON.stringify({n})); console.log('✓', ad, n, 'kare');
}
// kaydırma dizisi: y0 → y1 (yumuşak), n kare
async function kaydir(p, ad, y1, n) {
  const d = path.join(OUT, ad); fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true});
  const y0 = await p.evaluate(() => scrollY), enfazla = await p.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    await p.evaluate((y) => document.scrollingElement.scrollTo({top: y, behavior: 'instant'}), Math.round(y0 + (Math.min(y1, enfazla) - y0) * e)); await bek(40);
    await p.screenshot({path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 90});
  }
  fs.writeFileSync(path.join(d, 'n.json'), JSON.stringify({n})); console.log('✓', ad, n, 'kare');
}

const DT = {w: 820, h: 1180, dpr: 2};
const OGRT = JSON.stringify({v: 1, app: 'dkab-ogretmen', classes: [{g: 5, py: '2026'}, {g: 8, py: '2018'}], active: '5|2026', status: {}, plans: [], updatedAt: null});
const KONU = 'TPC-5-2-01';
// Mini Test'te doğru şıkka dokunur (doğru cevap soru kaydından okunur; yalnız hangi düğmeye dokunulacağını seçmek için)
const TEST_DOGRU = `const st = MT.s['${KONU}'], q = Store.get('questions', st.order[st.i]), ops = [...document.querySelectorAll('#app button.opt')];
const sec = q.options || q.choices || [], dog = typeof q.answer === 'number' ? sec[q.answer] : q.answer, m = (x) => String(x && (x.text || x) || '').replace(/\\s+/g, ' ').trim();
const x = ops.find((o) => m(o.innerText).startsWith(m(dog).slice(0, 24))) || ops[0]; x.click(); return m(dog);`;   // Namaz İbadeti ve Önemi (5. sınıf, 2026 TYMM)
const git = (p, kod, ms) => calis(p, kod + '\nawait __w(' + (ms || 1200) + ');');
const dokun = (ad) => `{ const x = [...document.querySelectorAll('#app button')].find((b) => b.offsetParent && b.innerText.replace(/\\s+/g, ' ').trim() === ${JSON.stringify(ad)}); if (x) x.click(); await __w(900); }`;
const sekme = (grup, ad) => dokun(grup) + dokun(ad) + 'scrollTo(0, 0);';
// açık sekmenin ilk görünür öğelerini yazdırır (inceleme için)
const dok = (p) => calis(p, "return [...document.querySelectorAll('#app *')].filter((x) => x.offsetParent && x.children.length < 3 && /(fc|kart|card|mt|quiz|opt)/i.test(x.className)).slice(0, 12).map((x) => x.tagName + '.' + x.className + ' ' + (x.innerText || '').slice(0, 30).replace(/\\s+/g, ' ')).join('\\n');").then(console.log);

(async () => {
  await new Promise((r) => srv.once('listening', r));
  b = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']});
  const P = process.env.PROBE;
  if (P) {   // inceleme: PROBE='mod|kod' → .kayit_kisa/_probe.png
    const i = P.indexOf('|'), mod = P.slice(0, i), kod = P.slice(i + 1); const {p, ctx} = await sayfa({mod});
    console.log(await git(p, kod, 1800)); await cek(p, '_probe'); await ctx.close(); await b.close(); srv.close(); return;
  }

  /* ---------- Elmas (telefon): aynı konu ---------- */
  if (istendi('e_')) {
    const {p, ctx} = await sayfa({});
    await git(p, "go('home'); scrollTo(0, 0);"); await cek(p, 'e_ana');
    await git(p, `go('topic', {t: '${KONU}', tab: 'anlat'}); scrollTo(0, 0);`); await cek(p, 'e_konu');
    await ctx.close();
  }

  /* ---------- Altın konu: Öğren · Pekiştir · Kendini Dene ---------- */
  if (istendi('k_')) {
    const {p, ctx} = await sayfa({mod: 'premium'});
    const ac = (grup, ad) => git(p, `go('pders', {pt: '${KONU}', ptab: 'anlat'}); scrollTo(0, 0); await __w(900);` + sekme(grup, ad), 1200);
    await ac('Öğren', 'Anlatım'); await cek(p, 'k_ogren');
    await kaydir(p, 'k_kaydir', 700, 75);
    await ac('Öğren', 'Özet'); await cek(p, 'k_ozet');
    await ac('Öğren', '30 Saniyede'); await cek(p, 'k_30');
    await ac('Pekiştir', 'Kodlama'); await cek(p, 'k_kodlama');
    await ac('Pekiştir', 'Tablo'); await cek(p, 'k_tablo');
    await ac('Pekiştir', 'Karışanlar'); await cek(p, 'k_karisan');
    await ac('Pekiştir', 'Kartlar'); await cek(p, 'k_kart');
    await p.clock.install();
    await dizi(p, 'k_kart_cevir', 2.0, async (i) => { if (i === 8) await esz(p, "document.querySelector('#app .fx-card').click();"); });
    await p.clock.resume(); await bek(400); await cek(p, 'k_kart2');
    await ac('Kendini Dene', 'Mini Test'); await cek(p, 'k_test');
    await calis(p, dokun('Teste başla') + "const o = document.querySelector('#app button.opt'); scrollTo(0, o.getBoundingClientRect().top + scrollY - 300); await __w(300);"); await cek(p, 'k_test1');
    await p.clock.install();
    await dizi(p, 'k_test_cevap', 2.0, async (i) => { if (i === 10) await esz(p, TEST_DOGRU); });
    await p.clock.resume(); await bek(500); await cek(p, 'k_test2');
    await ctx.close();
  }

  /* ---------- Altın koridor (yatay tablet, WebGL): kapıya yürü → sınıfa gir ---------- */
  if (istendi('y_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium'}, YT));
    await git(p, "go('pdunya'); scrollTo(0, 0);", 2500); await cek(p, 'y_koridor');
    await p.clock.install();
    await dizi(p, 'y_yuru', 3.4, async (i) => { if (i === 2 || i === 46) await p.evaluate(() => V40.adim(1)); });
    await p.clock.resume(); await bek(600); await cek(p, 'y_kapi');
    await p.clock.install();
    await dizi(p, 'y_gir', 2.4, async (i) => { if (i === 4) await esz(p, "const b = __b('Sınıfa Gir'); if (b) b.click();"); });
    await p.clock.resume(); await bek(1200); await git(p, 'scrollTo(0, 0);', 300); await cek(p, 'y_sinif');
    await ctx.close();
  }

  /* ---------- Kavram Haritası (yatay tablet, Altın): kavram → bağlantının nedeni → ilgili ders ---------- */
  if (istendi('h_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium'}, YT));
    await git(p, "go('links', {lk: {tab: 'harita'}}); scrollTo(0, 0);", 1500);
    await git(p, "V34.sel('concept', 'CON-DKAB-4-ibadet');", 1500);
    await git(p, "const k = document.querySelector('.km'); scrollTo(0, k.getBoundingClientRect().top + scrollY - 60);", 900); await cek(p, 'h_harita');
    await git(p, "const b = [...document.querySelectorAll('.km button.kmn-b')].find((x) => /selam/.test(x.textContent)); if (b) b.click();", 1500); await cek(p, 'h_neden');
    await git(p, "const a = document.querySelector('aside.km-panel'), g = [...a.querySelectorAll('button')].find((x) => /İlgili derse git/.test(x.textContent)); a.scrollTop = Math.min(a.scrollHeight - a.clientHeight, g.offsetTop - a.clientHeight + 120);", 700); await cek(p, 'h_neden2');
    await git(p, "const g = [...document.querySelectorAll('aside.km-panel button')].find((x) => /İlgili derse git/.test(x.textContent)); g.click();", 2200); await cek(p, 'h_ders');
    await ctx.close();
  }

  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
