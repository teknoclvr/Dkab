// Genel tanıtım 2 (GÜNDÜZ görünümü, oyunlar hariç) için GERÇEK uygulama ekranlarını kaydeder (V62.21 index.html).
// Kullanım (depo kökünden): node tools/tanitim/kayit_genel2.js [ad-öneki ...]  → tools/tanitim/.kayit_genel2/ (depoya eklenmez)
//   Telefon 390×844 CSS px 3×; yatay tablet 1280×800 2×; dikey tablet 820×1180 2×. Diziler 30 kare/sn (sahte saat + CSS animasyonları kare kare).
// Elmas = dk-theme light; Altın = dk-ptema43 gunduz; Öğretmen = dk-tema54.ogretmenMod gunduz. Başsız Chromium (SwiftShader WebGL) — gerçek cihaz kaydı DEĞİLDİR.
// Önekler: e_ Elmas, a_ Altın (telefon), s_ arama, m_ Merak, c_ Altın koridor (yatay tablet), h_ Kavram Haritası (yatay tablet), t_ Öğretmen Modu (dikey tablet).
// Oyun ekranları bu kayda girmez (oyun tanıtımı: kayit_oyun2.js).
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, '.kayit_genel2'); fs.mkdirSync(OUT, {recursive: true});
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

  /* ---------- Elmas (telefon) ---------- */
  if (istendi('e_')) {
    const {p, ctx} = await sayfa({});
    await git(p, "go('home'); scrollTo(0, 0);"); await cek(p, 'e_ana');
    await kaydir(p, 'e_ana_kaydir', 700, 60);
    await git(p, "go('grade', {g: 5}); scrollTo(0, 0);"); await cek(p, 'e_sinif');
    await git(p, `go('topic', {t: '${KONU}', tab: 'anlat'}); scrollTo(0, 0);`); await cek(p, 'e_konu');
    await kaydir(p, 'e_konu_kaydir', 620, 60);
    await git(p, `go('topic', {t: '${KONU}', tab: 'anlat'}); scrollTo(0, 0);` + sekme('Pekiştir', 'Kartlar')); await cek(p, 'e_kart');
    await p.clock.install();
    await dizi(p, 'e_kart_cevir', 2.0, async (i) => { if (i === 8) await esz(p, "document.querySelector('#app .fx-card').click();"); });
    await p.clock.resume(); await bek(400); await cek(p, 'e_kart2');
    await git(p, `go('topic', {t: '${KONU}', tab: 'anlat'}); scrollTo(0, 0);` + sekme('Kendini Dene', 'Mini Test')); await cek(p, 'e_test');
    await calis(p, dokun('Teste başla') + "const o = document.querySelector('#app button.opt'); scrollTo(0, o.getBoundingClientRect().top + scrollY - 300); await __w(300);"); await cek(p, 'e_test1');
    await p.clock.install();
    await dizi(p, 'e_test_cevap', 2.0, async (i) => { if (i === 10) await esz(p, TEST_DOGRU); });
    await p.clock.resume(); await bek(500); await cek(p, 'e_test2');
    await git(p, "go('pek'); scrollTo(0, 0);"); await cek(p, 'e_pek');
    await git(p, "go('dene'); scrollTo(0, 0);"); await cek(p, 'e_dene');
    await git(p, "go('sd'); scrollTo(0, 0);"); await cek(p, 'e_sd');
    await git(p, "go('atlas57'); scrollTo(0, 0);"); await cek(p, 'e_atlas');
    await git(p, "go('profil46'); scrollTo(0, 0);"); await cek(p, 'e_profil');
    await git(p, "go('ayar47'); scrollTo(0, 0);"); await cek(p, 'e_ayar');
    await ctx.close();
  }

  /* ---------- arama (Elmas, telefon): “namaz” harf harf ---------- */
  if (istendi('s_')) {
    const {p, ctx} = await sayfa({});
    await git(p, "go('search', {q: ''}); scrollTo(0, 0);", 900); await cek(p, 's_0');
    let q = '', i = 0;
    for (const h of 'namaz') { q += h; i++; await git(p, `const e = document.getElementById('q2'); e.value = ${JSON.stringify(q)}; e.dispatchEvent(new Event('input', {bubbles: true})); V30.sq(${JSON.stringify(q)});`, 450); await cek(p, 's_' + i); }
    await ctx.close();
  }

  /* ---------- Merak Köşesi (telefon, Elmas) ---------- */
  if (istendi('m_')) {
    const {p, ctx} = await sayfa({});
    await git(p, "V62.Merak.ac('MK-091');", 2000); await cek(p, 'm_kart');
    await git(p, "const b = [...document.querySelectorAll('#app button')].find((x) => x.offsetParent && /Ayrıntısını konuda oku/.test(x.textContent)); if (b) b.click();", 1600); await cek(p, 'm_bolum');
    await ctx.close();
  }

  /* ---------- Altın (telefon, gündüz) ---------- */
  if (istendi('a_')) {
    const {p, ctx} = await sayfa({mod: 'premium'});
    await git(p, "go('pdunya'); scrollTo(0, 0);", 2500); await cek(p, 'a_ana');
    await git(p, "go('psinif', {pg: 5}); scrollTo(0, 0);", 1500); await cek(p, 'a_sinif');
    await git(p, `go('pders', {pt: '${KONU}', ptab: 'anlat'}); scrollTo(0, 0);`, 1500); await cek(p, 'a_konu');
    await kaydir(p, 'a_konu_kaydir', 660, 60);
    await git(p, `go('pders', {pt: '${KONU}', ptab: 'anlat'}); scrollTo(0, 0);` + sekme('Pekiştir', 'Kartlar'), 1500); await cek(p, 'a_kart');
    await git(p, "go('sd'); scrollTo(0, 0);", 1200); await cek(p, 'a_sd');
    await git(p, "go('atlas57'); scrollTo(0, 0);", 1200); await cek(p, 'a_atlas');
    await git(p, "go('profil46'); scrollTo(0, 0);", 1500); await cek(p, 'a_profil');
    await ctx.close();
  }

  /* ---------- Altın sınıf koridoru (yatay tablet, WebGL, gündüz) ---------- */
  if (istendi('c_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium'}, YT));
    await git(p, "go('pdunya');", 2500); await cek(p, 'c_koridor');
    await p.clock.install();
    await dizi(p, 'c_yuru', 4.0, async (i) => { if (i === 2 || i === 50) await p.evaluate(() => V40.adim(1)); });
    await p.clock.resume(); await bek(500); await cek(p, 'c_kapi');
    await ctx.close();
  }

  /* ---------- Kavram Haritası (yatay tablet, Altın gündüz) ---------- */
  if (istendi('h_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium'}, YT));
    await git(p, "go('links', {lk: {tab: 'harita'}}); scrollTo(0, 0);", 1500);
    await git(p, "V34.sel('concept', 'CON-DKAB-4-ibadet');", 1500);
    await git(p, "const k = document.querySelector('.km'); scrollTo(0, k.getBoundingClientRect().top + scrollY - 70);", 900); await cek(p, 'h_harita');
    await git(p, "const b = [...document.querySelectorAll('.km button.kmn-b')].find((x) => /selam/.test(x.textContent)); if (b) b.click();", 1500); await cek(p, 'h_neden');
    await git(p, "const a = document.querySelector('aside.km-panel'), g = [...a.querySelectorAll('button')].find((x) => /İlgili derse git/.test(x.textContent)); a.scrollTop = Math.min(a.scrollHeight - a.clientHeight, g.offsetTop - a.clientHeight + 120);", 700); await cek(p, 'h_neden2');
    await git(p, "const g = [...document.querySelectorAll('aside.km-panel button')].find((x) => /İlgili derse git/.test(x.textContent)); g.click();", 2200); await cek(p, 'h_ders');
    await ctx.close();
  }

  /* ---------- Öğretmen Modu (dikey tablet, gündüz) ---------- */
  if (istendi('t_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium', ek: {'dk-ogretmen-v1': OGRT, 'dk-tema54': JSON.stringify({v: 1, altin: 'altin', ogretmen: 'altin', ogretmenMod: 'gunduz'})}}, DT));
    await git(p, "V50.Mod.gec('ogretmen');", 2000);
    await git(p, "OGRT.S().tab = 'hafta'; OGRT.S().oid = ''; OGRT.render();", 1000);
    await git(p, "const b = [...document.querySelectorAll('.ogw-wk')].find((x) => /^10\\. Hafta/.test(x.textContent.trim())); if (b) b.click();", 1200);
    await git(p, 'scrollTo(0, 0);', 400); await cek(p, 't_hafta');
    await git(p, "const k = document.querySelector('.ogw-c.c-kaz'); scrollTo(0, k.getBoundingClientRect().top + scrollY - 140);", 900); await cek(p, 't_kazanim');
    await git(p, "OGRT.W.content('DKAB-5-U02-O02');", 1500); await cek(p, 't_icerik');
    await git(p, "if (UI.close) UI.close(); V51.Gorunum.ac('TPC-5-2-03');", 2000); await git(p, 'scrollTo(0, 0);', 500); await cek(p, 't_ders');
    await ctx.close();
  }

  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
