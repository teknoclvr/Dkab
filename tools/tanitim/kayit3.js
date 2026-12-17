// Tanıtım videosu 3 (V62.21, Google Play) için GERÇEK uygulama ekranlarını kaydeder.
// Kullanım (depo kökünden): node tools/tanitim/kayit3.js [bölüm ...]   → tools/tanitim/.kayit3/ (depoya eklenmez)
// Bölümler: m_ (Merak Köşesi, telefon), k_ (Elmas/Altın aynı konu, telefon), a_ (arama, telefon), o_ (oyun türleri, telefon),
//           c_ (Altın sınıf koridoru, yatay tablet), h_ (Kavram Haritası, yatay tablet), l_ (Kayıp Bilgeliğin Kütüphanesi, yatay tablet),
//           t_ (Öğretmen Modu, dikey tablet)
// Telefon 390×844 CSS px 3×; yatay tablet 1280×800 2×; dikey tablet 820×1180 2×. Başsız Chromium (SwiftShader WebGL) — gerçek cihaz kaydı DEĞİLDİR.
// Yeni profil (takma ad “Elif”, 5. sınıf), rehber baloncukları ve giriş ödülü kutlaması kapalı. Ekranlar değiştirilmez; yalnız uygulamanın kendi işlevleri çağrılır.
// Her kayıt için vurgu dikdörtgenleri (CSS px) olcu3.json'a yazılır.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, '.kayit3'); fs.mkdirSync(OUT, {recursive: true});
const TUR = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp'};
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': TUR[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(0);
const bek = (ms) => new Promise((r) => setTimeout(r, ms));
const SECIM = process.argv.slice(2);
const istendi = (ad) => !SECIM.length || SECIM.some((s) => ad.startsWith(s));
const OLCU_F = path.join(__dirname, 'olcu3.json');
const OLCU = fs.existsSync(OLCU_F) ? JSON.parse(fs.readFileSync(OLCU_F, 'utf8')) : {};
const OGRT = JSON.stringify({v: 1, app: 'dkab-ogretmen', classes: [{g: 5, py: '2026'}, {g: 8, py: '2018'}], active: '5|2026', status: {}, plans: [], updatedAt: null});
const TEL = {w: 390, h: 844, dpr: 3}, YT = {w: 1280, h: 800, dpr: 2}, DT = {w: 820, h: 1180, dpr: 2};
let b;

async function sayfa(o) {
  o = Object.assign({mod: 'normal', tema: 'light', mobil: true, ek: null}, TEL, o || {});
  const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, deviceScaleFactor: o.dpr, isMobile: o.mobil, hasTouch: o.mobil, locale: 'tr-TR', timezoneId: 'Europe/Istanbul'});
  await ctx.addInitScript(([o]) => {
    if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1');
    const L = {'dk-lite': '0', 'dk-theme': o.tema, 'dk-ptema43': 'gece', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-deneyim39': JSON.stringify({son: o.mod, hatirla: true}),
      'dk-ilerleme39': JSON.stringify({ipucu40: 1}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Elif', sinif: 5, t: 1}}})};
    for (const k in L) localStorage.setItem(k, L[k]);
    if (o.ek) for (const k in o.ek) localStorage.setItem(k, o.ek[k]);
  }, [o]);
  // giriş ödülü kutlama penceresi videoya girmesin (ödül kaydı aynen tutulur)
  await ctx.addInitScript(() => { let t = 0; const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } if (++t > 800) clearInterval(iv); }, 5); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('  sayfa hatası:', e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForTimeout(2600);
  return {p, ctx};
}
const js = (p, kod, ms) => p.evaluate(kod).then(() => bek(ms == null ? 800 : ms));
const cek = async (p, ad) => { await p.screenshot({path: path.join(OUT, ad + '.png')}); console.log('✓', ad); };
async function olc(p, ad, H) {
  OLCU[ad] = await p.evaluate((H) => {
    const o = {};
    for (const [k, v] of Object.entries(H)) {
      let el = null;
      if (typeof v === 'string') el = [...document.querySelectorAll(v)].find((x) => x.offsetParent || x.getClientRects().length);
      else el = [...document.querySelectorAll(v.sec || '#app *')].find((x) => (x.offsetParent || x.getClientRects().length) && x.textContent.replace(/\s+/g, ' ').includes(v.metin));
      if (el) { const r = el.getBoundingClientRect(); o[k] = [r.left, r.top, r.width, r.height].map((n) => Math.round(n)); } else o[k] = null;
    }
    return o;
  }, H);
  fs.writeFileSync(OLCU_F, JSON.stringify(OLCU, null, 1));
}
async function dizi(p, ad, sure, adim) {
  const d = path.join(OUT, ad); fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true});
  const n = Math.round(sure * 30);
  for (let i = 0; i < n; i++) { if (adim) await adim(i, n); await p.clock.runFor(1000 / 30); await p.screenshot({path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92}); }
  fs.writeFileSync(path.join(d, 'n.json'), JSON.stringify({n})); console.log('✓', ad, n, 'kare');
}
// kaydırma dizisi: y0 → y1 (yumuşak), n kare
async function kaydir(p, ad, y1, n) {
  const d = path.join(OUT, ad); fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true});
  const y0 = await p.evaluate(() => scrollY), enfazla = await p.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const y = Math.round(y0 + (Math.min(y1, enfazla) - y0) * e);
    await p.evaluate((y) => document.scrollingElement.scrollTo({top: y, behavior: 'instant'}), y); await bek(40);
    await p.screenshot({path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92});
  }
  fs.writeFileSync(path.join(d, 'n.json'), JSON.stringify({n})); console.log('✓', ad, n, 'kare');
}
const tik = (sec, re) => `(()=>{const b=[...document.querySelectorAll(${JSON.stringify(sec)})].find(x=>x.offsetParent&&${re}.test(x.textContent));if(b)b.click();return !!b})()`;
const KONU = 'TPC-5-2-01';   // Namaz İbadeti ve Önemi (5. sınıf, 2026 TYMM)

(async () => {
  await new Promise((r) => srv.once('listening', r));
  b = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']});

  /* ---------- Merak Köşesi: bildirime dokununca açılan gerçek ekran (MK-091) ---------- */
  if (istendi('m_')) {
    const {p, ctx} = await sayfa({});
    await js(p, "V62.Merak.ac('MK-091')", 2000);   // açılış konumu: kart ekranın üstünde (bildirime dokunma ile aynı)
    await cek(p, 'm_kart');
    await olc(p, 'm_kart', {kart: '#app .mk627', soru: '#app .mk627 h2, #app .mk627 h3, #app .mk627 strong', cevap: '#app .mk627 blockquote, #app .mk627 .mk627-c'});
    await js(p, tik('#app button', '/Ayrıntısını konuda oku/'), 1600); await cek(p, 'm_bolum');
    await olc(p, 'm_bolum', {isaret: '#app mark'});
    await ctx.close();
  }

  /* ---------- aynı konu: Elmas ve Altın (telefon) ---------- */
  if (istendi('k_')) {
    {
      const {p, ctx} = await sayfa({});
      await js(p, `go('topic',{t:'${KONU}',tab:'anlat'});scrollTo(0,0)`, 1200); await cek(p, 'k_elmas');
      await kaydir(p, 'k_elmas_kaydir', 520, 60);
      await ctx.close();
    }
    {
      const {p, ctx} = await sayfa({mod: 'premium', tema: 'dark'});
      await js(p, `go('pders',{pt:'${KONU}',ptab:'anlat'});scrollTo(0,0)`, 1500); await cek(p, 'k_altin');
      await kaydir(p, 'k_altin_kaydir', 560, 60);
      await ctx.close();
    }
  }

  /* ---------- arama (Elmas, telefon): “namaz” harf harf ---------- */
  if (istendi('a_')) {
    const {p, ctx} = await sayfa({});
    await js(p, "go('search',{q:''});scrollTo(0,0)", 900); await cek(p, 'a_0');
    let q = '', i = 0;
    for (const h of 'namaz') { q += h; i++; await js(p, `(()=>{const e=document.getElementById('q2');e.value=${JSON.stringify(q)};e.dispatchEvent(new Event('input',{bubbles:true}));V30.sq(${JSON.stringify(q)})})()`, 450); await cek(p, 'a_' + i); }
    await olc(p, 'a_5', {kutu: '#q2', sonuc: '#app .s30-r'});
    await ctx.close();
  }

  /* ---------- oyun türleri (Altın, telefon) ---------- */
  if (istendi('o_')) {
    const {p, ctx} = await sayfa({mod: 'premium', tema: 'dark'});
    await js(p, "go('poyun');scrollTo(0,0)", 1500); await cek(p, 'o_dunya');
    await js(p, "(()=>{const e=document.querySelector('.ao55, .ao54-h');if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-70)})()", 700);
    await kaydir(p, 'o_liste', 1500, 60);
    await js(p, "go('aoyun53');scrollTo(0,0)", 1200); await cek(p, 'o_altin_oyunlari');
    await ctx.close();
  }

  /* ---------- Altın sınıf koridoru (yatay tablet, WebGL) ---------- */
  if (istendi('c_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium', tema: 'dark'}, YT));
    await js(p, "go('pdunya')", 2500); await cek(p, 'c_koridor');
    await p.clock.install();
    await dizi(p, 'c_yuru', 4.0, async (i) => { if (i === 2 || i === 50) await p.evaluate(() => V40.adim(1)); });
    await p.clock.resume(); await bek(500); await cek(p, 'c_kapi');
    await ctx.close();
  }

  /* ---------- Kavram Haritası (yatay tablet, Altın): ibadet → selam → neden ilişkili → ilgili ders ---------- */
  if (istendi('h_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium', tema: 'dark'}, YT));
    await js(p, "go('links',{lk:{tab:'harita'}});scrollTo(0,0)", 1500); await cek(p, 'h_giris');
    await js(p, "V34.sel('concept','CON-DKAB-4-ibadet')", 1500);
    await js(p, "(()=>{const k=document.querySelector('.km');scrollTo(0,k.getBoundingClientRect().top+scrollY-70)})()", 900); await cek(p, 'h_harita');
    await olc(p, 'h_harita', {ana: '.km .kmr', iliskili: {metin: 'DERSLE İLİŞKİLİ', sec: '.km *'}, selam: {metin: 'selam', sec: '.km .kmn'}, km: '.km'});
    await js(p, tik('.km button.kmn-b', '/selam/'), 1500); await cek(p, 'h_neden');
    await olc(p, 'h_neden', {panel: 'aside.km-panel', neden: {metin: 'NEDEN İLİŞKİLİ', sec: 'aside.km-panel *'}, git: {metin: 'İlgili derse git', sec: 'aside.km-panel button'}});
    // panelin kendi kaydırması: “Neden ilişkili?” → “İlgili derse git” (yumuşak, 45 kare)
    {
      const d = path.join(OUT, 'h_panel'); fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true});
      const hedef = await p.evaluate(() => { const a = document.querySelector('aside.km-panel'), g = [...a.querySelectorAll('button')].find((x) => /İlgili derse git/.test(x.textContent)); return Math.min(a.scrollHeight - a.clientHeight, g.offsetTop - a.clientHeight + 120); });
      for (let i = 0; i < 45; i++) { const u = i / 44, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; await p.evaluate((y) => { document.querySelector('aside.km-panel').scrollTop = y; }, Math.round(hedef * e)); await bek(40); await p.screenshot({path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92}); }
      fs.writeFileSync(path.join(d, 'n.json'), JSON.stringify({n: 45})); console.log('✓ h_panel 45 kare');
    }
    await cek(p, 'h_neden2');
    await olc(p, 'h_neden2', {panel: 'aside.km-panel', git: {metin: 'İlgili derse git', sec: 'aside.km-panel button'}});
    await js(p, tik('aside.km-panel button', '/İlgili derse git/'), 2200); await cek(p, 'h_ders');
    await olc(p, 'h_ders', {isaret: 'mark.km60-k, .km-jump, mark', serit: {metin: 'Kavram haritasından', sec: '#app *'}});
    await ctx.close();
  }

  /* ---------- Kayıp Bilgeliğin Kütüphanesi (yatay tablet, WebGL) ---------- */
  if (istendi('l_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium', tema: 'dark'}, YT));
    await js(p, "go('poyun');scrollTo(0,0)", 1200);
    await js(p, "go('poyna',{oyn:'kutuphane',obol:'5-2026-U01'})", 3800); await cek(p, 'l_giris');
    await js(p, 'V41.oyunlar.kutuphane.girisBitti()', 4000); await cek(p, 'l_oda');
    await p.clock.install();
    await dizi(p, 'l_don', 2.6, async (i) => { if (i === 3) await p.evaluate(() => V41.oyunlar.kutuphane.don(40)); });
    await dizi(p, 'l_geri', 2.0, async (i) => { if (i === 2) await p.evaluate(() => V41.oyunlar.kutuphane.don(-40)); });
    await p.clock.resume(); await bek(600);
    await olc(p, 'l_oda2', {kursu: {metin: 'Okuma kürsüsü', sec: 'button.o41-nes'}, kapi: {metin: 'Mühürlü kapı', sec: 'button.o41-nes'}});
    await js(p, tik('button.o41-nes', '/Okuma kürsüsü/'), 1800); await cek(p, 'l_ipucu');
    await js(p, tik('button', '/^\\s*Tamam\\s*$/'), 1200);
    await js(p, tik('button.o41-nes', '/Gök küresi/'), 1500); await js(p, tik('button', '/^\\s*Tamam\\s*$/'), 1200);
    await js(p, tik('button.o41-nes', '/Mühürlü/'), 2200); await cek(p, 'l_bulmaca');
    await olc(p, 'l_bulmaca', {mühür: {metin: 'Su', sec: 'button'}});
    await ctx.close();
  }

  /* ---------- Öğretmen Modu (dikey tablet): kazanım → ilgili içerik → ders içeriği ---------- */
  if (istendi('t_')) {
    const {p, ctx} = await sayfa(Object.assign({mod: 'premium', tema: 'dark', ek: {'dk-ogretmen-v1': OGRT}}, DT));
    await js(p, "V50.Mod.gec('ogretmen')", 2000);
    await js(p, "OGRT.S().tab='hafta';OGRT.S().oid='';OGRT.render()", 1000);
    await js(p, "(()=>{const b=[...document.querySelectorAll('.ogw-wk')].find(x=>/^10\\. Hafta/.test(x.textContent.trim()));b&&b.click()})()", 1200);
    await js(p, 'scrollTo(0,0)', 400); await cek(p, 't_hafta');
    await js(p, "(()=>{const k=document.querySelector('.ogw-c.c-kaz');scrollTo(0,k.getBoundingClientRect().top+scrollY-140)})()", 900); await cek(p, 't_kazanim');
    await olc(p, 't_kazanim', {kaz: '.ogw-c.c-kaz', ac: {metin: 'İçeriği aç', sec: 'button'}});
    await js(p, "OGRT.W.content('DKAB-5-U02-O02')", 1500); await cek(p, 't_icerik');
    await olc(p, 't_icerik', {liste: '.v-ov .sheet, .v-ov', konu: {metin: 'Namazın Kılınışı', sec: '.v-ov button'}});
    await js(p, "UI.close&&UI.close();V51.Gorunum.ac('TPC-5-2-03')", 2000); await js(p, 'scrollTo(0,0)', 500); await cek(p, 't_ders');
    await olc(p, 't_ders', {baslik: '#app h1'});
    await kaydir(p, 't_ders_kaydir', 900, 60);
    await ctx.close();
  }

  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
