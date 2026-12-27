// İki tanıtım PDF'i (A4): uygulama (oyunlar hariç) ve oyunlar. Yalnız gerçek ekran kayıtları; yeni ekran çizilmez.
//   node tools/tanitim/tanitim_pdf.js [uygulama|oyun] [--onizle]
//   → docs/tanitim/dkab-uygulama-tanitimi.pdf, docs/tanitim/dkab-oyun-tanitimi.pdf
// Önce: kayit_genel2.js, kayit_oyun2.js, kayit_cark.js. Kırpımlar tools/tanitim/.tanitim_pdf/ klasörüne yazılır (depoda değil).
const {chromium} = require('playwright'), {execFileSync} = require('child_process'), fs = require('fs'), path = require('path');
const KOK = path.resolve(__dirname, '..', '..'), H = path.join(__dirname, '.tanitim_pdf');
const G = '.kayit_genel2/', O = '.kayit_oyun2/';
// ad → [kaynak, x0, y0, x1, y1 (CSS px; kaynak ölçeği o), ölçek, en büyük genişlik px]
const T = (k, x0, y0, x1, y1) => [k, x0, y0, x1, y1, 3, 1200], Y = (k, x0, y0, x1, y1) => [k, x0, y0, x1, y1, 2, 2560], tam = (k) => [k, 0, 0, 390, 844, 3, 900];
const KIRP = {
  // uygulama
  u_koridor: Y(G + 'c_kapi', 0, 62, 1232, 655), u_ana: tam(G + 'e_ana'), u_sinif: tam(G + 'a_sinif'), u_akonu: tam(G + 'a_konu'), u_sd: tam(G + 'e_sd'),
  u_anlatim: T(G + 'e_konu', 17, 444, 373, 605), u_kart1: T(G + 'e_kart', 17, 483, 373, 740), u_kart2: T(G + 'e_kart2', 17, 483, 373, 740), u_test: T(G + 'e_test2', 24, 230, 366, 566),
  u_ara: T(G + 's_5', 8, 62, 382, 488), u_mkart: T(G + 'm_kart', 18, 124, 372, 446), u_mbolum: T(G + 'm_bolum', 19, 125, 371, 522),
  u_madalyon: Y(G + 'h_harita', 330, 240, 580, 437), u_iliski: Y(G + 'h_harita', 188, 487, 716, 712), u_neden: Y(G + 'h_neden2', 886, 178, 1236, 286),
  u_hafta: Y(G + 't_hafta', 116, 368, 792, 499), u_kazanim: Y(G + 't_hafta', 117, 711, 791, 1073), u_sekme: Y(G + 't_hafta', 116, 263, 792, 317),
  // oyun
  o_quiz: T(O + 'e_quiz', 14, 236, 376, 582), o_eleme: T(O + 'e_eleme', 14, 236, 376, 577), o_eksik: T(O + 'e_eksik', 14, 236, 376, 574), o_hata: T(O + 'e_hata', 14, 296, 376, 566),
  o_kopru: T(O + 'e_matching', 14, 288, 376, 775), o_grup: T(O + 'e_grouping', 14, 280, 376, 656), o_zihin: T(O + 'e_wordsearch', 14, 338, 376, 690), o_sira: T(O + 'e_ordering', 14, 246, 376, 594), o_olay: T(O + 'e_olay', 14, 262, 376, 678),
  o_halka: T(O + 'a_halka', 16, 146, 374, 512), o_harf: T(O + 'a_harf', 12, 258, 378, 560), o_zirve: T(O + 'a_zirve', 6, 172, 384, 636), o_arena: T(O + 'a_arena', 6, 174, 384, 556), o_beni: T(O + 'a_benibul', 6, 176, 384, 566),
  o_anlat: T(O + 'a_anlat', 12, 142, 378, 588), o_gizli: T(O + 'a_gizli', 12, 170, 378, 412), o_kubbe: T(O + 'kubbe_genis', 0, 61, 640, 353), o_kgorev: T(O + 'h_kubbe_bolge', 10, 544, 380, 790), o_zaman: T(O + 'h_zaman', 5, 125, 385, 409), o_lab: T(O + 'h_lab', 5, 149, 385, 441),
  o_oda: Y(O + 'l_oda', 0, 64, 1280, 684), o_muhur: Y(O + 'l_bulmaca', 214, 164, 1068, 638), o_turler: tam(O + 'e_turler'), o_dunya: tam(O + 'a_dunya2'),
};
const PDF = {uygulama: 'dkab-uygulama-tanitimi.pdf', oyun: 'dkab-oyun-tanitimi.pdf'};
const sec = process.argv.slice(2).filter((a) => PDF[a]), isler = sec.length ? sec : Object.keys(PDF), onizle = process.argv.includes('--onizle');
fs.mkdirSync(H, {recursive: true});
execFileSync('python3', ['-I', '-c', `
import sys, json
from PIL import Image
for ad, (k, x0, y0, x1, y1, o, w) in json.loads(sys.argv[1]).items():
    im = Image.open(sys.argv[2] + '/' + k + '.png').convert('RGB').crop((x0*o, y0*o, x1*o, y1*o))
    if im.width > w: im = im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)
    im.save(f'{sys.argv[3]}/{ad}.jpg', quality=88, optimize=True)
im = Image.open(sys.argv[2] + '/.kayit_oyun2/cark_buyuk.png'); im.resize((1900, round(im.height*1900/im.width)), Image.LANCZOS).save(sys.argv[3] + '/cark.webp', quality=88)
`, JSON.stringify(KIRP), __dirname, H], {stdio: 'inherit'});
fs.copyFileSync(path.join(KOK, 'docs/play/simge-512.png'), path.join(H, 'simge.png'));
for (const a of ['elmas', 'altin']) fs.copyFileSync(path.join(KOK, 'tools/v50/gorsel', a + '.webp'), path.join(H, a + '.webp'));
(async () => {
  const b = await chromium.launch();
  for (const ad of isler) {
    const p = await b.newPage({viewport: {width: 794, height: 1123}});
    await p.goto('file://' + path.join(__dirname, 'tanitim_' + ad + '.html')); await p.evaluate(() => document.fonts.ready);
    const sorun = await p.evaluate(() => { const R = [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => 'görsel yok: ' + i.getAttribute('src'));
      // yazılar sayfanın dışına taşmamalı
      document.querySelectorAll('.s').forEach((s, n) => { const S = s.getBoundingClientRect(); s.querySelectorAll('h1,h2,h3,p,li,.dev,b').forEach((e) => { const r = document.createRange(); r.selectNodeContents(e); const z = r.getBoundingClientRect(); if (z.width && (z.left < S.left + 8 || z.right > S.right - 8 || z.top < S.top + 8 || z.bottom > S.bottom - 8)) R.push('sayfa ' + (n + 1) + ' taşan yazı: ' + e.textContent.trim().slice(0, 40)); }); }); return R; });
    sorun.forEach((x) => console.warn('UYARI', ad, x));
    const c = path.join(KOK, 'docs/tanitim', PDF[ad]);
    await p.pdf({path: c, printBackground: true, preferCSSPageSize: true});
    console.log(PDF[ad], Math.round(fs.statSync(c).size / 1024) + ' KB', await p.locator('.s').count() + ' sayfa');
    if (onizle) execFileSync('pdftoppm', ['-r', '72', '-png', c, path.join(H, 'on_' + ad)]);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
