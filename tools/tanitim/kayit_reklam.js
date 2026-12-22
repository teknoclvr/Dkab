// “Geçemezsin + Kapı” reklamı (16:9, V62.21) için GERÇEK uygulama görüntülerini kaydeder.
// Kullanım (depo kökünden): node tools/tanitim/kayit_reklam.js [s_|k_ önekleri]  → tools/tanitim/.kayit_reklam/ (depoya eklenmez)
//   s_ bölüm ekranları: dikey tablet 820×1132 (kapı açıklığıyla aynı oran 250:345), gündüz görünümü; kapının içine doku olarak konur, içinden geçilir.
//   k_ koridor: uygulamanın kendi WebGL koridoru (V40.GL) 1920×1080, arayüz gizli, kamera bu betikten sürülür; hareket bulanıklığı alt karelerin
//      ortalamasıdır. Her kare için bir de “ışık maskesi” (yalnız açık kapının içi beyaz) yazılır; ışık sızması kurguda bundan hesaplanır.
//   Başsız Chromium (SwiftShader) — gerçek cihaz kaydı DEĞİLDİR. Önce s_, sonra k_ çalıştırılır.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, '.kayit_reklam'); fs.mkdirSync(OUT, {recursive: true});
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
const SECIM = process.argv.slice(2);
const istendi = (ad) => !SECIM.length || SECIM.some((s) => ad.startsWith(s));
const TEL = {w: 390, h: 844, dpr: 3}, DT = {w: 820, h: 1132, dpr: 2.4};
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
    await p.screenshot({path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92});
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
    await p.screenshot({path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92});
  }
  fs.writeFileSync(path.join(d, 'n.json'), JSON.stringify({n})); console.log('✓', ad, n, 'kare');
}


const KONU = 'TPC-5-2-01';   // Namaz İbadeti ve Önemi (5. sınıf, 2026 TYMM)
const TEST_DOGRU = `const st = MT.s['${KONU}'], q = Store.get('questions', st.order[st.i]), ops = [...document.querySelectorAll('#app button.opt')];
const sec = q.options || q.choices || [], dog = typeof q.answer === 'number' ? sec[q.answer] : q.answer, m = (x) => String(x && (x.text || x) || '').replace(/\\s+/g, ' ').trim();
const x = ops.find((o) => m(o.innerText).startsWith(m(dog).slice(0, 24))) || ops[0]; x.click(); return m(dog);`;
const git = (p, kod, ms) => calis(p, kod + '\nawait __w(' + (ms || 1200) + ');');
const dokun = (ad) => `{ const x = [...document.querySelectorAll('#app button')].find((b) => b.offsetParent && b.innerText.replace(/\\s+/g, ' ').trim() === ${JSON.stringify(ad)}); if (x) x.click(); await __w(900); }`;
const sekme = (grup, ad) => dokun(grup) + dokun(ad) + 'scrollTo(0, 0);';

/* Koridor çekimi (sayfada çalışır). Zaman: videonun saniyesi. k_kapi 8.8–12.1 · k_kos 12.0–14.0 · k_gN: kapıdan geçiş anı 14 + 2(N−1) */
const KOR = String.raw`
const C0 = __cekim, GL = V40.GL, W = 1920, H = 1080, SS = C0 === 'k_kapi' ? 1.5 : 1, C = __cekim, E3 = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, kl = (x) => Math.max(0, Math.min(1, x)), ss = (a, b, x) => { const u = kl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
cancelAnimationFrame(V40.raf); if (GL._mo) GL._mo.disconnect();
GL.boyut = () => { GL.W = W; GL.H = H; const w = W * SS, h = H * SS; if (GL.cv.width !== w) { GL.cv.width = w; GL.cv.height = h; } };
const od = GL.dinamik; GL.dinamik = (c, dt) => { const a = GL.kap.map((s) => Object.assign({}, s)), r = od(c, 0); GL.kap.forEach((s, i) => Object.assign(s, a[i])); GL.hareket = false; return r; };
GL.dugmeler = () => {}; V40.dongu = () => {};
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
/* maske dokuları: kapının içi beyaz, geri kalan her şey siyah (saydamlıklar korunur) */
const asil = Object.assign({}, GL.T), kara = {};
for (const ad of ['kasa', 'bitki', 'tabela']) { const [w, h, fn] = GL.URET[ad]; GL.doku('__' + ad, cv(w, h, (x) => { x.save(); fn(x); x.restore(); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, 4096, 4096); })); kara[ad] = GL.T['__' + ad]; }
GL.doku('__k', cv(4, 4, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 4, 4); })); GL.doku('__b', cv(4, 4, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); })); GL.doku('__y', cv(4, 4, (x) => x.clearRect(0, 0, 4, 4)));
for (const ad of ['duvar', 'uc', 'zemin', 'tavan', 'kanat', 'hale']) kara[ad] = GL.T.__k; kara.ic = GL.T.__b;
/* kapının içi: açılışta saf ışık, bölümlerde uygulama ekranı (çizici 1.25 ile aydınlattığı için 1/1.25 karartılır) */
if (C === 'k_kapi') { asil.ic = GL.T.__b; asil.tabela = GL.T.__y; kara.tabela = GL.T.__y; }
if (__img) { const im = new Image(); im.src = __img; await im.decode(); GL.doku('__e', cv(2048, 2048, (x) => { x.drawImage(im, 0, 0, 2048, 2048); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#ccc'; x.fillRect(0, 0, 2048, 2048); })); asil.ic = GL.T.__e;
  /* bölüm kapılarının tabelası: bölümün adı */
  const AD = {k_g1: 'Öğren', k_g2: 'Pekiştir', k_g3: 'Kendini Dene', k_g4: 'Keşfet', k_g5: 'Oyna'}[C];
  GL.doku('__t', cv(1024, 512, (x) => { const cw = 1024 / 3, ch = 512 / 3; for (let i = 0; i < 9; i++) { x.save(); x.translate((i % 3) * cw, ((i / 3) | 0) * ch); x.scale(cw / 176, ch / 64); x.beginPath(); x.roundRect(2, 2, 172, 60, 11); const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#4a3520'); g.addColorStop(1, '#2a1d12'); x.fillStyle = g; x.fill(); x.strokeStyle = '#e0b866'; x.lineWidth = 2.6; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fbe8ba'; x.font = '700 ' + (AD.length > 9 ? 22 : 28) + 'px Literata, Georgia, serif'; x.fillText(AD, 88, 34); x.restore(); } })); asil.tabela = GL.T.__t; }
const KP = V40.kapilar(), L = V40.L, sf = () => GL.kap.forEach((s) => { s.a = 0; s.g = 0; s.t = 1; });
/* kamera ve kapı açısı: poz(t) → {x, z, yaw, P} */
let bas, n, alt, poz, kap;
if (C === 'k_kapi') { bas = 8.8; n = 102; kap = 8; alt = (t) => t > 11.5 ? 12 : 1;
  poz = (t) => { const vur = [9.0, 9.5, 10.0].reduce((a, k) => a + (t >= k ? Math.exp(-(t - k) * 16) * Math.sin((t - k) * 90) : 0), 0);
    GL.kap[8].a = Math.abs(vur) * 1.6 + 9 * ss(10.7, 11.45, t) + 88 * Math.pow(kl((t - 11.35) / .6), 1.6);
    return {x: 0, z: -L + 760 - 150 * ss(8.8, 11.6, t) - 520 * Math.pow(kl((t - 11.45) / .65), 2.4) + vur * 1.5, yaw: vur * .12, P: 850}; }; }
else if (C === 'k_kos') { bas = 12.0; n = 40; kap = 1; alt = () => 14;
  poz = (t) => { const u = (t - 12) / 1.333; return {x: Math.sin(u * 3.1) * -70, z: 420 - 1250 * (1 - Math.pow(Math.max(0, 1 - u), 1.25)), yaw: Math.sin(u * 5.2) * 5, P: 760 + 200 * ss(0, 1, u)}; }; }
else { const N = +C.slice(3); kap = N; const k = KP[N], s = k.side; n = N === 1 ? 20 : 27; const T = 14 + 2 * (N - 1); bas = T - n / 30; alt = () => 16;
  poz = (t) => { const u = kl((t - bas) / (T - bas)), e = N === 1 ? u * (1.5 - .5 * u) : u * u * (2.75 - 1.75 * u), a = N === 1 ? {x: -70 * Math.sin(3.1), z: -830, yaw: Math.sin(5.2) * 5} : {x: -s * 60, z: k.z + 520, yaw: -s * 28}, b = {x: -s * 330, z: k.z + 40}, c = {x: s * (V40.X - 112), z: k.z};
    const q = (m) => (1 - e) * (1 - e) * a[m] + 2 * (1 - e) * e * b[m] + e * e * c[m]; GL.kap[N].a = 100 * ss(.12, .62, u);
    return {x: q('x'), z: q('z'), yaw: a.yaw + (90 * s - a.yaw) * ss(0, .68, u), P: 960}; }; }
const top = cv(W, H, () => {}), tx = top.getContext('2d'), mk = cv(480, 270, () => {}), mx = mk.getContext('2d'); tx.imageSmoothingQuality = 'high';
window.__kare = (i) => { const t = bas + i / 30;
  for (const pas of [0, 1]) { const m = pas ? Math.min(5, alt(t)) : alt(t); Object.assign(GL.T, pas ? kara : asil); const x = pas ? mx : tx, w = pas ? 480 : W, h = pas ? 270 : H;
    for (let j = 0; j < m; j++) { sf(); const c = poz(t + (m > 1 ? (j / m - .5) * .5 / 30 : 0)); V40.P = c.P; V40.cam = c; GL.ciz(); x.globalAlpha = 1 / (j + 1); x.drawImage(GL.cv, 0, 0, w, h); } x.globalAlpha = 1; }
  sf(); V40.cam = poz(t); return {a: top.toDataURL('image/jpeg', .93).split(',')[1], b: mk.toDataURL('image/jpeg', .9).split(',')[1], k: GL.kutu(kap, 0, V40.AR, V40.DW, V40.DH, 0)}; };
return n;
`;

(async () => {
  await new Promise((r) => srv.once('listening', r));
  b = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']});

  /* ---------- Bölüm ekranları (dikey tablet, Altın gündüz) ---------- */
  if (istendi('s_konu')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium'}, DT));
    const ac = (grup, ad) => git(p, `go('pders', {pt: '${KONU}', ptab: 'anlat'}); scrollTo(0, 0); await __w(900);` + sekme(grup, ad), 1200);
    await ac('Öğren', 'Anlatım'); await cek(p, 's_ogren');
    await ac('Pekiştir', 'Kartlar'); await cek(p, 's_kart');
    await p.clock.install();
    await dizi(p, 's_kart_cevir', 1.2, async (i) => { if (i === 12) await esz(p, "document.querySelector('#app .fx-card').click();"); });
    await p.clock.resume(); await bek(300);
    await ac('Kendini Dene', 'Mini Test'); await calis(p, dokun('Teste başla') + "scrollTo(0,0); await __w(300);"); await cek(p, 's_test');
    await p.clock.install();
    await dizi(p, 's_test_cevap', 1.2, async (i) => { if (i === 13) await esz(p, TEST_DOGRU); });
    await p.clock.resume(); await bek(300);
    await ctx.close();
  }
  if (istendi('s_harita')) {
    const {p, ctx} = await sayfa({mod: 'premium', w: 1280, h: 800, dpr: 4});   // “alt kavram yok” kutusu kadraja girmesin diye merkez + ilişkili kavramlar kırpılır
    await git(p, "go('links', {lk: {tab: 'harita'}}); scrollTo(0, 0);", 1500);
    await git(p, "V34.sel('concept', 'CON-DKAB-4-ibadet');", 1500);
    await git(p, "const k = document.querySelector('.km'); scrollTo(0, k.getBoundingClientRect().top + scrollY - 60);", 900); await cek(p, 's_harita');
    await p.screenshot({path: path.join(OUT, 's_harita_kapi.png'), clip: {x: 243, y: 237, width: 359, height: 495}});
    await ctx.close();
  }
  if (istendi('s_oyun')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium'}, DT));
    await calis(p, `go('poyna', {oyn: 'kutuphane', obol: '5-2026-U01'}); await __w(3800); V41.oyunlar.kutuphane.girisBitti(); await __w(4000);`); await cek(p, 's_oyun');
    await calis(p, `V54.Oyun.git('halka'); await __w(900); scrollTo(0, 0);`); await cek(p, 's_halka');
    await ctx.close();
  }
  /* ---------- Koridor: uygulamanın kendi WebGL çizicisi, kamera betikten ---------- */
  for (const cekim of ['k_kapi', 'k_kos', 'k_g1', 'k_g2', 'k_g3', 'k_g4', 'k_g5'].filter(istendi)) {
    const {p, ctx} = await sayfa({mod: 'premium', w: 1280, h: 800, dpr: 1, mobil: false});
    await git(p, "go('pdunya'); scrollTo(0, 0);", 200);
    await p.waitForFunction(() => (0, eval)('V40.GL.hazir'), null, {timeout: 60000});
    const ekran = {k_g1: 's_ogren', k_g2: 's_kart', k_g3: 's_test', k_g4: 's_harita_kapi', k_g5: 's_oyun'}[cekim];
    const img = ekran ? 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, ekran + '.png')).toString('base64') : '';
    await p.evaluate(([img, cekim]) => { window.__img = img; window.__cekim = cekim; }, [img, cekim]);
    const n = await calis(p, KOR);
    const d = path.join(OUT, cekim); fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true});
    const kutu = [], t0 = Date.now();
    const bas = +(process.env.KARE || 0), son = process.env.KARE ? bas + 1 : n;
    for (let i = bas; i < son; i++) {
      const r = await p.evaluate((i) => window.__kare(i), i); kutu.push(r.k);
      fs.writeFileSync(path.join(d, String(i).padStart(4, '0') + '.jpg'), Buffer.from(r.a, 'base64'));
      fs.writeFileSync(path.join(d, 'm' + String(i).padStart(4, '0') + '.jpg'), Buffer.from(r.b, 'base64'));
    }
    fs.writeFileSync(path.join(d, 'n.json'), JSON.stringify({n, kutu})); console.log('✓', cekim, n, 'kare', ((Date.now() - t0) / 1000).toFixed(0) + ' sn');
    await ctx.close();
  }
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
