// Oyun tanıtımı 2 (GÜNDÜZ görünümü, Elmas + Altın) için GERÇEK oyun ekranlarını kaydeder (V62.21 index.html).
// Kullanım (depo kökünden): node tools/tanitim/kayit_oyun2.js [ad-öneki ...]  → tools/tanitim/.kayit_oyun2/ (depoya eklenmez)
//   Durgun ekranlar (PDF): telefon 390×844 CSS px 3×; Kütüphane yatay tablet 1280×800 2×.
//   Diziler (video): telefon 2×, 30 kare/sn; sahte saat (Playwright clock) + CSS animasyonları kare kare ilerletilir.
// Elmas = dk-theme light; Altın = dk-ptema43 gunduz. Başsız Chromium (SwiftShader WebGL) — gerçek cihaz kaydı DEĞİLDİR.
// Oyunlar uygulamanın kendi işlevleriyle açılır ve oynanır; doğru cevap oyunun kendi durumundan okunur (yalnız hangi
// düğmeye dokunulacağını seçmek için). Rastgele seçimler sabit tohumla yapılır, ekranlar yeniden üretilebilir.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, '.kayit_oyun2'); fs.mkdirSync(OUT, {recursive: true});
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
const SECIM = process.argv.slice(2);
const istendi = (ad) => !SECIM.length || SECIM.some((s) => ad.startsWith(s));
const TEL = {w: 390, h: 844, dpr: 3}, YT = {w: 1280, h: 800, dpr: 2};
const bek = (ms) => new Promise((r) => setTimeout(r, ms));
let b;

async function sayfa(o) {
  o = Object.assign({mobil: true, tohum: 7, mod: 'premium'}, TEL, o || {});
  const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, deviceScaleFactor: o.dpr, isMobile: o.mobil, hasTouch: o.mobil, locale: 'tr-TR', timezoneId: 'Europe/Istanbul'});
  await ctx.addInitScript(([tohum, mod]) => {
    let a = tohum >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__w = (ms) => new Promise((r) => setTimeout(r, ms));
    window.__b = (t, kok) => [...document.querySelectorAll((kok || '') + ' button')].find((x) => x.offsetParent && !x.disabled && x.innerText.replace(/\s+/g, ' ').trim().startsWith(t));
    // metni eşleşen ilk görünür öğeye kaydır (üstte pay bırakarak)
    window.__kay = async (re, pay) => { const h = [...document.querySelectorAll('body *')].find((x) => x.getClientRects().length && re.test((x.innerText || '').trim()) && ![...x.children].some((c) => re.test((c.innerText || '').trim()))); if (h) document.scrollingElement.scrollTo({top: Math.max(0, h.getBoundingClientRect().top + scrollY - pay), behavior: 'instant'}); await __w(300); return !!h; };
    if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1');
    const L = {'dk-lite': '0', 'dk-theme': 'light', 'dk-ptema43': 'gunduz', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-deneyim39': JSON.stringify({son: mod, hatirla: true}),
      'dk-ilerleme39': JSON.stringify({ipucu40: 1}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Elif', sinif: 5, t: 1}}})};
    for (const k in L) localStorage.setItem(k, L[k]);
  }, [o.tohum, o.mod]);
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

// ---- Hızlı etkinlik (GP) türleri ----
const GP_KOD = `
const O = V62.Oyun11, Q = (s) => [...document.querySelectorAll('#gp-body ' + s)];
// Her tür ayrı bir konudan gösterilsin diye konu seçilir (yoksa 5. sınıftan ilk görünür oyun).
const KONU = {quiz: 'TPC-5-1-04', eleme: 'TPC-5-2-01', eksik: 'TPC-5-4-02a', hata: 'TPC-5-3-03', matching: 'TPC-5-5-02', grouping: 'TPC-6-2-02', ordering: 'TPC-5-2-03', olay: 'TPC18-4-4-02', wheel: 'TPC-5-1-03', wordsearch: 'KUR’AN-I KERİM', tabu: 'TPC-5-1-04', benkimim: ''};
const sec = (tur) => { const L = Store.all('games').filter((g) => g.gameType === tur && O.gorunur(g)), k = KONU[tur]; return L.find((g) => k && (g.topicId === k || (g.title || '').startsWith(k + ' ·'))) || L.find((g) => +g.grade === 5) || L[0]; };
window.__gpac = async (tur) => { try { GP.stop(); } catch (e) {} const g = sec(tur); playGame(g.id); await __w(600); const k = document.querySelector('#gp-body'); if (k) k.scrollTop = 0; scrollTo(0, 0); return g.id; };
const ac = window.__gpac;
`;
const GP = {
  quiz: `await ac('quiz'); const s = GP.st, c = s.qs[s.i]; Q('.gx-opts button')[c.ord.indexOf(c.q.answer)].click(); await __w(300);`,
  eleme: `await ac('eleme'); const s = GP.st, c = s.qs[s.i]; let n = 0; for (let j = 0; j < c.ord.length && n < 2; j++) if (c.ord[j] !== c.q.answer && !c.gone[j]) { Q('button.opt30')[j].click(); n++; await __w(250); }`,
  eksik: `await ac('eksik'); const s = GP.st, c = s.its[s.i]; Q('button.opt30')[c.ord.indexOf(c.it.answer)].click(); await __w(300);`,
  hata: `await ac('hata'); const s = GP.st, r = s.rs[s.i]; Q('button.stm')[r.wrong].click(); await __w(300);`,
  matching: `await ac('matching'); for (let i = 0; i < 2; i++) { document.querySelector('#gp-body .mt-c[data-side="l"][data-i="' + i + '"]').click(); await __w(80); document.querySelector('#gp-body .mt-c[data-side="r"][data-i="' + i + '"]').click(); await __w(700); } document.querySelector('#gp-body .mt-c[data-side="l"][data-i="2"]').click(); await __w(300);`,
  grouping: `await ac('grouping'); const s = GP.st; for (let k = 0; k < 3; k++) { document.querySelector('#gp-body .gr-i[data-k="' + k + '"]').click(); await __w(300); document.querySelector('#gp-body .gr-z[data-j="' + GP.g.categories.indexOf(s.it[k].cat) + '"]').click(); await __w(300); } const g3 = document.querySelector('#gp-body .gr-i[data-k="3"]'); if (g3) g3.click(); await __w(300);`,
  ordering: `await ac('ordering');`,
  olay: `await ac('olay');`,
  wheel: `await ac('wheel'); __b('Çarkı çevir', '#gp-body').click(); await __w(3800);`,
  wordsearch: `await ac('wordsearch'); const s = GP.st; for (const pl of s.placed.slice(0, 2)) { const L = [...pl.w].length; document.querySelector('#ws-grid .wsc[data-r="' + pl.r + '"][data-c="' + pl.c + '"]').click(); await __w(60); document.querySelector('#ws-grid .wsc[data-r="' + (pl.r + pl.d[0] * (L - 1)) + '"][data-c="' + (pl.c + pl.d[1] * (L - 1)) + '"]').click(); await __w(300); }`,
  tabu: `await ac('tabu'); __b('Tek kişi', '#gp-body').click(); await __w(80); __b('Oyunu başlat', '#gp-body').click(); await __w(400);`,
  benkimim: `await ac('benkimim'); __b('Başla', '#gp-body').click(); await __w(400); const b2 = __b('İpucu', '#gp-body') || __b('Yeni ipucu', '#gp-body'); if (b2) { b2.click(); await __w(300); }`,
};
const ELMAS_TUR = ['quiz', 'eleme', 'eksik', 'hata', 'matching', 'grouping', 'ordering', 'olay', 'wheel', 'wordsearch'];

// ---- Elmas ekranları ----
const ELMAS = {
  e_liste: `go('games'); await __w(900); scrollTo(0, 0);`,
  e_turler: `go('games'); await __w(900); await __kay(/^Oyun türleri$/, 70);`,
};
// ---- Altın oyunları ----
const ALTIN = {
  a_dunya: `go('poyun'); await __w(1200); scrollTo(0, 0);`,
  a_dunya2: `go('poyun'); await __w(1200); await __kay(/^Kısa bilgi ve kelime oyunları/, 80);`,
  a_liste: `go('aoyun53'); await __w(900); scrollTo(0, 0);`,
  a_zirve: `V54.Oyun.git('zirve'); await __w(700); const Z = V53.Oyun.Zirve; for (let k = 0; k < 4; k++) { Z.cevapla(Z.d.sorular[Z.d.i].answer); Z.ileri(); } await __w(200); Z.cevapla(Z.d.sorular[Z.d.i].answer); await __w(300); scrollTo(0, 0);`,
  a_benibul: `V54.Oyun.git('benibul'); await __w(700); V54.Oyun.bbIpucu(); V54.Oyun.bbIpucu(); await __w(300); scrollTo(0, 0);`,
  a_gizemli: `V54.Oyun.git('gizemli'); await __w(700); V54.Oyun.bbIpucu(); await __w(300); scrollTo(0, 0);`,
  a_halka: `V54.Oyun.git('halka'); await __w(700); for (let k = 0; k < 5; k++) { const d = V54.Oyun.d, x = d.harfler[d.sira[d.k]]; const i = document.getElementById('hh54-i'); i.value = x.ad; V54.Oyun.hhCevap(false); await __w(120); } scrollTo(0, 0);`,
  a_harf: `V54.Oyun.git('harf'); await __w(700); const H = V53.Oyun.Harf, d = H.d, w = d.L[d.i][0]; const yan = [...w].reverse().join(''); for (const h of [...yan].slice(1)) H.tus(h); H.gonder(); await __w(200); for (const h of [...w].slice(1)) H.tus(h); H.gonder(); await __w(400); scrollTo(0, 0);`,
  a_arena: `V54.Oyun.git('arena'); await __w(700); V54.Oyun.arBasla('kuran', ''); await __w(500); const d = V54.Oyun.d; V54.Oyun.arCevap(d.L[d.i].q.answer); await __w(300); scrollTo(0, 0);`,
  a_anlat: `V54.Oyun.git('anlat'); await __w(700); V54.Oyun.anBasla(); await __w(300); const b = __b('Turu başlat') || __b('Başla'); if (b) { b.click(); await __w(400); } scrollTo(0, 0);`,
  a_gizli: `V54.Oyun.git('gizli'); await __w(700); V54.Oyun.gbBasla(); await __w(300); V54.Oyun.gbBak(); await __w(300); scrollTo(0, 0);`,
  a_cark: `go('cark56'); await __w(900); scrollTo(0, 0);`,
  a_hizli: `go('games'); await __w(900); scrollTo(0, 0);`,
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
const tik = (sec, re) => `(()=>{const b=[...document.querySelectorAll(${JSON.stringify(sec)})].find(x=>x.offsetParent&&${re}.test(x.textContent));if(b)b.click();return !!b})()`;

// ---- Video dizileri (telefon 2×) ----
const DIZI = {
  // Elmas: Oyunlar ekranı yukarıdan oyun türlerine kayar
  de_kaydir: {mod: 'normal', hazir: `go('games'); await __w(900); scrollTo(0, 0);`, kaydir: 1500, n: 75},
  // Elmas: Çark Çevirme döner, soru gelir
  de_cark: {mod: 'normal', hazir: GP_KOD + `await ac('wheel');`, sure: 4.6, adim: {6: `__b('Çarkı çevir', '#gp-body').click();`}},
  // Elmas: Kavram Köprüsü eşleştirmeleri
  de_esles: {mod: 'normal', hazir: GP_KOD + `await ac('matching');`, sure: 3.6, adim: Object.fromEntries([0, 1, 2, 3].flatMap((i) => [[6 + i * 24, `document.querySelector('#gp-body .mt-c[data-side="l"][data-i="${i}"]').click();`], [16 + i * 24, `document.querySelector('#gp-body .mt-c[data-side="r"][data-i="${i}"]').click();`]]))},
  // Elmas: Zihin Sandığı'nda sözcükler bulunur
  de_zihin: {mod: 'normal', hazir: GP_KOD + `await ac('wordsearch');`, sure: 3.4, adim: Object.fromEntries([0, 1, 2].flatMap((i) => [[6 + i * 30, `const pl = GP.st.placed[${i}]; document.querySelector('#ws-grid .wsc[data-r="' + pl.r + '"][data-c="' + pl.c + '"]').click();`], [16 + i * 30, `const pl = GP.st.placed[${i}], L = [...pl.w].length; document.querySelector('#ws-grid .wsc[data-r="' + (pl.r + pl.d[0] * (L - 1)) + '"][data-c="' + (pl.c + pl.d[1] * (L - 1)) + '"]').click();`]]))},
  // Elmas: Gruplandırma
  de_grup: {mod: 'normal', hazir: GP_KOD + `await ac('grouping');`, sure: 3.4, adim: Object.fromEntries([0, 1, 2].flatMap((k) => [[6 + k * 30, `document.querySelector('#gp-body .gr-i[data-k="${k}"]').click();`], [18 + k * 30, `const s = GP.st; document.querySelector('#gp-body .gr-z[data-j="' + GP.g.categories.indexOf(s.it[${k}].cat) + '"]').click();`]]))},
  // Elmas: Doğru cevabı bul
  de_quiz: {mod: 'normal', hazir: GP_KOD + `await ac('quiz');`, sure: 2.4, adim: {18: `const s = GP.st, c = s.qs[s.i]; Q('.gx-opts button')[c.ord.indexOf(c.q.answer)].click();`}},
  // Altın: Oyun Dünyası listesi kayar
  da_kaydir: {mod: 'premium', hazir: `go('poyun'); await __w(1200); scrollTo(0, 0);`, kaydir: 2600, n: 90},
  // Altın: Zirve Yarışı — iki soru cevaplanır, basamak çıkılır
  da_zirve: {mod: 'premium', hazir: `V54.Oyun.git('zirve'); await __w(700); const Z = V53.Oyun.Zirve; for (let k = 0; k < 2; k++) { Z.cevapla(Z.d.sorular[Z.d.i].answer); Z.ileri(); } await __w(300); scrollTo(0, 0);`, sure: 3.6,
    adim: {14: `const Z = V53.Oyun.Zirve; Z.cevapla(Z.d.sorular[Z.d.i].answer);`, 48: `V53.Oyun.Zirve.ileri(); scrollTo(0, 0);`, 76: `const Z = V53.Oyun.Zirve; Z.cevapla(Z.d.sorular[Z.d.i].answer);`}},
  // Altın: Harf Halkası — harfler sırayla yeşile döner
  da_halka: {mod: 'premium', hazir: `V54.Oyun.git('halka'); await __w(700); scrollTo(0, 0);`, sure: 3.6,
    adim: Object.fromEntries([0, 1, 2, 3, 4].map((k) => [8 + k * 20, `const d = V54.Oyun.d, x = d.harfler[d.sira[d.k]]; const i = document.getElementById('hh54-i'); i.value = x.ad; V54.Oyun.hhCevap(false); scrollTo(0, 0);`]))},
  // Altın: Harf Avı — kelime harf harf yazılır
  da_harf: {mod: 'premium', hazir: `V54.Oyun.git('harf'); await __w(700); scrollTo(0, 0);`, sure: 3.4,
    adim: (() => { const o = {}; for (let k = 1; k < 9; k++) o[4 + k * 7] = `const H = V53.Oyun.Harf, w = [...H.d.L[H.d.i][0]]; if (${k} < w.length) H.tus(w[${k}]); else if (${k} === w.length) H.gonder();`; return o; })()},
  // Altın: Zamanın İzinde — olaylar sıraya yerleşir
  da_zaman: {mod: 'premium', hazir: `go('poyna', {oyn: 'zaman', obol: 'GM30-TPC-7-4-02-olay', odevam: 0}); await __w(1300); __b('Kolay').click(); await __w(1300); scrollTo(0, 0);`, sure: 3.4,
    adim: {10: `const x = __b("Mekke'den ayrılış"); if (x) x.click();`, 34: `const x = __b('Sevr Mağarası'); if (x) x.click();`, 58: `const x = __b('Kuba'); if (x) x.click();`}},
};

async function diziKaydet(ad, D) {
  const {p, ctx} = await sayfa({mod: D.mod, dpr: 2});
  if (D.mod === 'normal') await calis(p, `if (window.V39 && V39.on) V42.gec('normal'); await __w(400);`);
  await calis(p, D.hazir); await p.waitForTimeout(500);
  if (D.kaydir) { await kaydir(p, ad, D.kaydir, D.n); await ctx.close(); return; }
  await p.clock.install();
  await dizi(p, ad, D.sure, async (i) => { const k = typeof D.adim === 'function' ? null : D.adim && D.adim[i]; if (k) { try { await esz(p, GP_KOD + k); } catch (e) { console.log('  adım hatası', ad, i, e.message.slice(0, 120)); } } });
  await ctx.close();
}

(async () => {
  await new Promise((r) => srv.once('listening', r));
  b = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']});
  // Elmas (telefon 3×)
  if (Object.keys(ELMAS).some(istendi) || ELMAS_TUR.some((t) => istendi('e_' + t))) {
    const {p, ctx} = await sayfa({mod: 'normal'});
    const mod = await p.evaluate(() => (window.V39 && V39.on) ? 'altin' : 'elmas'); console.log('  Elmas sayfası modu:', mod);
    for (const [ad, kod] of Object.entries(ELMAS)) { if (!istendi(ad)) continue; try { await calis(p, kod); await p.waitForTimeout(300); await cek(p, ad); } catch (e) { console.log('✗', ad, e.message.slice(0, 200)); } }
    for (const tur of ELMAS_TUR) {
      const ad = 'e_' + tur; if (!istendi(ad)) continue;
      try { await calis(p, GP_KOD + GP[tur]); await p.waitForTimeout(250); await cek(p, ad); } catch (e) { console.log('✗', ad, e.message.slice(0, 200)); }
    }
    await calis(p, `try { GP.stop(); } catch (e) {}`); await ctx.close();
  }
  // Altın (telefon 3×)
  if ([...Object.keys(ALTIN), ...Object.keys(HIKAYE), 'g_tabu', 'g_benkimim', 'g_wheel'].some(istendi)) {
    const {p, ctx} = await sayfa({mod: 'premium'});
    for (const [ad, kod] of Object.entries(ALTIN)) { if (!istendi(ad)) continue; try { await calis(p, kod); await p.waitForTimeout(300); await cek(p, ad); } catch (e) { console.log('✗', ad, e.message.slice(0, 200)); } }
    for (const [ad, kod] of Object.entries(HIKAYE)) { if (!istendi(ad)) continue; try { await calis(p, kod); await p.waitForTimeout(400); await cek(p, ad); } catch (e) { console.log('✗', ad, e.message.slice(0, 200)); } }
    await calis(p, `go('poyun'); await __w(600);`);
    for (const tur of ['tabu', 'benkimim', 'wheel']) {
      const ad = 'g_' + tur; if (!istendi(ad)) continue;
      try { await calis(p, GP_KOD + GP[tur]); await p.waitForTimeout(250); await cek(p, ad); } catch (e) { console.log('✗', ad, e.message.slice(0, 200)); }
    }
    await calis(p, `try { GP.stop(); } catch (e) {}`); await ctx.close();
  }
  // Kayıp Bilgeliğin Kütüphanesi (yatay tablet 2×, WebGL; Altın gündüz)
  if (['l_giris', 'l_oda', 'l_ipucu', 'l_bulmaca', 'dl_don'].some(istendi)) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium'}, YT, {mobil: false}));
    await calis(p, `go('poyun'); await __w(1200); scrollTo(0, 0);`);
    await calis(p, `go('poyna', {oyn: 'kutuphane', obol: '5-2026-U01'}); await __w(3800);`); await cek(p, 'l_giris');
    await calis(p, `V41.oyunlar.kutuphane.girisBitti(); await __w(4000);`); await cek(p, 'l_oda');
    if (istendi('dl_don')) {
      await p.clock.install();
      await dizi(p, 'dl_don', 2.6, async (i) => { if (i === 3) await p.evaluate(() => V41.oyunlar.kutuphane.don(40)); });
      await dizi(p, 'dl_geri', 2.0, async (i) => { if (i === 2) await p.evaluate(() => V41.oyunlar.kutuphane.don(-40)); });
      await p.clock.resume(); await bek(600);
    }
    await p.evaluate(tik('button.o41-nes', '/Okuma kürsüsü/')); await bek(1800); await cek(p, 'l_ipucu');
    await p.evaluate(tik('button', '/^\\s*Tamam\\s*$/')); await bek(1200);
    await p.evaluate(tik('button.o41-nes', '/Gök küresi/')); await bek(1500); await p.evaluate(tik('button', '/^\\s*Tamam\\s*$/')); await bek(1200);
    await p.evaluate(tik('button.o41-nes', '/Mühürlü/')); await bek(2200); await cek(p, 'l_bulmaca');
    await ctx.close();
  }
  // Video dizileri
  for (const [ad, D] of Object.entries(DIZI)) { if (!istendi(ad)) continue; try { await diziKaydet(ad, D); } catch (e) { console.log('✗', ad, e.message.slice(0, 300)); } }
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
