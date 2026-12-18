// Oyun tanıtım broşürü için GERÇEK oyun ekranlarını kaydeder (V62.21 index.html).
// Kullanım (depo kökünden): node tools/tanitim/kayit_oyun.js [ad-öneki ...]  → tools/tanitim/.kayit_oyun/ (depoya eklenmez)
// Telefon 390×844 CSS px 3×, Altın Mod, gece; yatay tablet 1280×800 2× (3B oyunlar). Başsız Chromium (SwiftShader WebGL) — gerçek cihaz kaydı DEĞİLDİR.
// Oyunlar uygulamanın kendi işlevleriyle açılır ve oynanır; doğru cevap oyunun kendi durumundan okunur (yalnız hangi düğmeye
// dokunulacağını seçmek için). Rastgele seçimler sabit tohumla yapılır, böylece aynı ekranlar yeniden üretilebilir.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, '.kayit_oyun'); fs.mkdirSync(OUT, {recursive: true});
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
const SECIM = process.argv.slice(2);
const istendi = (ad) => !SECIM.length || SECIM.some((s) => ad.startsWith(s));
const TEL = {w: 390, h: 844, dpr: 3}, YT = {w: 1280, h: 800, dpr: 2};
let b;

async function sayfa(o) {
  o = Object.assign({mobil: true, tohum: 7}, TEL, o || {});
  const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, deviceScaleFactor: o.dpr, isMobile: o.mobil, hasTouch: o.mobil, locale: 'tr-TR', timezoneId: 'Europe/Istanbul'});
  await ctx.addInitScript((tohum) => {
    // sabit tohumlu rastgele (mulberry32): kayıtlar yeniden üretilebilir
    let a = tohum >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__w = (ms) => new Promise((r) => setTimeout(r, ms));
    window.__b = (t, kok) => [...document.querySelectorAll((kok || '') + ' button')].find((x) => x.offsetParent && !x.disabled && x.innerText.replace(/\s+/g, ' ').trim().startsWith(t));
    if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1');
    const L = {'dk-lite': '0', 'dk-theme': 'dark', 'dk-ptema43': 'gece', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-deneyim39': JSON.stringify({son: 'premium', hatirla: true}),
      'dk-ilerleme39': JSON.stringify({ipucu40: 1}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Elif', sinif: 5, t: 1}}})};
    for (const k in L) localStorage.setItem(k, L[k]);
  }, o.tohum);
  await ctx.addInitScript(() => { let t = 0; const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } if (++t > 800) clearInterval(iv); }, 5); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('  sayfa hatası:', e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForTimeout(2600);
  return {p, ctx};
}
const calis = (p, kod) => p.evaluate(async (kod) => { return await (0, eval)('(async () => {' + kod + '\n})')(); }, kod);
const cek = async (p, ad) => { await p.screenshot({path: path.join(OUT, ad + '.png')}); console.log('✓', ad); };

// ---- Hızlı etkinlik (GP) türleri: kısmen oynanmış, oyunun içinden bir an ----
const GP_KOD = `
const O = V62.Oyun11, Q = (s) => [...document.querySelectorAll('#gp-body ' + s)];
// Her tür ayrı bir konudan gösterilsin diye konu seçilir (yoksa 5. sınıftan ilk görünür oyun).
const KONU = {quiz: 'TPC-5-1-04', eleme: 'TPC-5-2-01', eksik: 'TPC-5-4-02a', hata: 'TPC-5-3-03', matching: 'TPC-5-5-02', grouping: 'TPC-6-2-02', ordering: 'TPC-5-2-03', olay: 'TPC-6-4-02', wheel: 'TPC-5-1-03', wordsearch: 'KUR’AN-I KERİM'};
const sec = (tur) => { const L = Store.all('games').filter((g) => g.gameType === tur && O.gorunur(g)), k = KONU[tur]; return L.find((g) => g.topicId === k || (g.title || '').startsWith(k + ' ·')) || L.find((g) => +g.grade === 5) || L[0]; };
const ac = async (tur) => { try { GP.stop(); } catch (e) {} const g = sec(tur); playGame(g.id); await __w(600); const k = document.querySelector('#gp-body'); if (k) k.scrollTop = 0; return g; };
`;
const GP = {
  quiz: `await ac('quiz'); const s = GP.st, c = s.qs[s.i]; Q('.gx-opts button')[c.ord.indexOf(c.q.answer)].click(); await __w(300);`,
  eleme: `await ac('eleme'); const s = GP.st, c = s.qs[s.i]; let n = 0; for (let j = 0; j < c.ord.length && n < 2; j++) if (c.ord[j] !== c.q.answer && !c.gone[j]) { Q('button.opt30')[j].click(); n++; await __w(250); }`,
  eksik: `await ac('eksik'); const s = GP.st, c = s.its[s.i]; Q('button.opt30')[c.ord.indexOf(c.it.answer)].click(); await __w(300);`,
  hata: `await ac('hata'); const s = GP.st, r = s.rs[s.i]; Q('button.stm')[r.wrong].click(); await __w(300);`,
  matching: `await ac('matching'); for (let i = 0; i < 2; i++) { document.querySelector('#gp-body .mt-c[data-side="l"][data-i="' + i + '"]').click(); await __w(80); document.querySelector('#gp-body .mt-c[data-side="r"][data-i="' + i + '"]').click(); await __w(700); } document.querySelector('#gp-body .mt-c[data-side="l"][data-i="2"]').click(); await __w(300);`,
  grouping: `const g = await ac('grouping'); const s = GP.st; for (let k = 0; k < 3; k++) { document.querySelector('#gp-body .gr-i[data-k="' + k + '"]').click(); await __w(300); document.querySelector('#gp-body .gr-z[data-j="' + GP.g.categories.indexOf(s.it[k].cat) + '"]').click(); await __w(300); } document.querySelector('#gp-body .gr-i[data-k="3"]') && document.querySelector('#gp-body .gr-i[data-k="3"]').click(); await __w(300);`,
  ordering: `await ac('ordering');`,
  olay: `await ac('olay');`,
  wheel: `await ac('wheel'); __b('Çarkı çevir', '#gp-body').click(); await __w(3800);`,
  wordsearch: `await ac('wordsearch'); const s = GP.st; for (const pl of s.placed.slice(0, 2)) { const L = [...pl.w].length; document.querySelector('#ws-grid .wsc[data-r="' + pl.r + '"][data-c="' + pl.c + '"]').click(); await __w(60); document.querySelector('#ws-grid .wsc[data-r="' + (pl.r + pl.d[0] * (L - 1)) + '"][data-c="' + (pl.c + pl.d[1] * (L - 1)) + '"]').click(); await __w(300); }`,
  tabu: `await ac('tabu'); __b('Tek kişi', '#gp-body').click(); await __w(80); __b('Oyunu başlat', '#gp-body').click(); await __w(400);`,
  benkimim: `await ac('benkimim'); __b('Başla', '#gp-body').click(); await __w(400); const b2 = __b('İpucu', '#gp-body') || __b('Yeni ipucu', '#gp-body'); if (b2) { b2.click(); await __w(300); }`,
};

// ---- Altın oyunları (V54.Oyun / V53.Oyun) ----
const ALTIN = {
  a_liste: `go('aoyun53'); await __w(900); scrollTo(0, 0);`,
  a_zirve: `V54.Oyun.git('zirve'); await __w(700); const Z = V53.Oyun.Zirve; for (let k = 0; k < 4; k++) { Z.cevapla(Z.d.sorular[Z.d.i].answer); Z.ileri(); } await __w(200); Z.cevapla(Z.d.sorular[Z.d.i].answer); await __w(300); scrollTo(0, 0);`,
  a_benibul: `V54.Oyun.git('benibul'); await __w(700); V54.Oyun.bbIpucu(); V54.Oyun.bbIpucu(); await __w(300); scrollTo(0, 0);`,
  a_gizemli: `V54.Oyun.git('gizemli'); await __w(700); V54.Oyun.bbIpucu(); await __w(300); scrollTo(0, 0);`,
  a_halka: `V54.Oyun.git('halka'); await __w(700); for (let k = 0; k < 5; k++) { const d = V54.Oyun.d, x = d.harfler[d.sira[d.k]]; const i = document.getElementById('hh54-i'); i.value = x.ad; V54.Oyun.hhCevap(false); await __w(120); } scrollTo(0, 0);`,
  a_harf: `V54.Oyun.git('harf'); await __w(700); const H = V53.Oyun.Harf, d = H.d, w = d.L[d.i][0]; const yan = [...w].reverse().join(''); for (const h of [...yan].slice(1)) H.tus(h); H.gonder(); await __w(200); for (const h of [...w].slice(1)) H.tus(h); H.gonder(); await __w(400); scrollTo(0, 0);`,
  a_arena: `V54.Oyun.git('arena'); await __w(700); V54.Oyun.arBasla('kuran', ''); await __w(500); const d = V54.Oyun.d; V54.Oyun.arCevap(d.L[d.i].q.answer); await __w(300); scrollTo(0, 0);`,
  a_anlat: `V54.Oyun.git('anlat'); await __w(700); V54.Oyun.anBasla(); await __w(300); const b = __b('Turu başlat') || __b('Başla'); if (b) { b.click(); await __w(400); } scrollTo(0, 0);`,
  a_gizli: `V54.Oyun.git('gizli'); await __w(700); V54.Oyun.gbBasla(); await __w(300); V54.Oyun.gbBak(); await __w(300); scrollTo(0, 0);`,
  a_dunya: `go('poyun'); await __w(1200); scrollTo(0, 0);`,
};

// ---- Hikâyeli oyunlar (V41/V44/V45) ----
const HIKAYE = {
  h_zaman_giris: `go('poyna', {oyn: 'zaman', obol: 'GM30-TPC-7-4-02-olay', odevam: 0}); await __w(1300); scrollTo(0, 0);`,
  h_zaman: `__b('Kolay').click(); await __w(1300); for (const t of ["Mekke'den ayrılış", 'Sevr Mağarası']) { const x = __b(t); if (x) { x.click(); await __w(500); } } scrollTo(0, 0);`,
  h_lab_liste: `go('poyna', {oyn: 'lab', obol: '', odevam: 0}); await __w(1300); scrollTo(0, 0);`,
  h_lab: `go('poyna', {oyn: 'lab', obol: 'U-DKAB-5-U02', odevam: 0}); await __w(1300); __b('Kolay').click(); await __w(1300); scrollTo(0, 0);`,
  h_kubbe: `go('poyna', {oyn: 'dunya45', obol: 'g5', odevam: 0}); await __w(1800); scrollTo(0, 0);`,
  h_kubbe_bolge: `V45.Dunya.bolge('DKAB-5-U01'); await __w(1600); scrollTo(0, 0);`,
  h_kubbe_gorev: `V45.Dunya.nokta('not0'); await __w(1300); scrollTo(0, 0);`,
};

(async () => {
  await new Promise((r) => srv.once('listening', r));
  b = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']});
  {
    const {p, ctx} = await sayfa();
    for (const [ad, kod] of Object.entries(ALTIN)) { if (!istendi(ad)) continue; try { await calis(p, kod); await p.waitForTimeout(250); await cek(p, ad); } catch (e) { console.log('✗', ad, e.message.slice(0, 200)); } }
    for (const [ad, kod] of Object.entries(HIKAYE)) { if (!istendi(ad)) continue; try { await calis(p, kod); await p.waitForTimeout(400); await cek(p, ad); } catch (e) { console.log('✗', ad, e.message.slice(0, 200)); } }
    await calis(p, `go('poyun'); await __w(600);`);
    for (const [tur, kod] of Object.entries(GP)) {
      const ad = 'g_' + tur; if (!istendi(ad)) continue;
      try { await calis(p, GP_KOD + kod); await p.waitForTimeout(250); await cek(p, ad); } catch (e) { console.log('✗', ad, e.message.slice(0, 200)); }
    }
    await calis(p, `try { GP.stop(); } catch (e) {}`);
    await ctx.close();
  }
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
