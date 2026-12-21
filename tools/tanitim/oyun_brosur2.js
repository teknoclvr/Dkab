// Oyun tanıtım broşürü 2 — GÜNDÜZ görünümü, Elmas + Altın (PDF, A4, 14 sayfa, V62.21).
// Görseller: kayit_oyun2.js gerçek ekran kayıtları (tools/tanitim/.kayit_oyun2/); küçültülüp
// tools/tanitim/.oyun_brosur2/ klasörüne JPEG yazılır (depoda değil), sonra oyun_brosur2.html PDF'e basılır.
//   node tools/tanitim/oyun_brosur2.js            → docs/tanitim/dkab-oyun-tanitim-gunduz-v62.21.pdf
//   node tools/tanitim/oyun_brosur2.js --onizle   → ayrıca .oyun_brosur2/sayfa-N.png
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const KOK = path.resolve(__dirname, '..', '..');
const KAYIT = path.join(__dirname, '.kayit_oyun2');
const HEDEF = path.join(__dirname, '.oyun_brosur2');
const CIKTI = path.join(KOK, 'docs', 'tanitim', 'dkab-oyun-tanitim-gunduz-v62.21.pdf');

// ad → en büyük genişlik (px)
const GORSEL = {
  e_liste: 820, e_turler: 880, e_quiz: 620, e_eleme: 620, e_eksik: 620, e_hata: 620, e_wheel: 900, e_matching: 900, e_grouping: 620, e_wordsearch: 620, e_ordering: 620, e_olay: 620,
  a_dunya: 820, a_dunya2: 780, a_liste: 780, a_zirve: 820, a_arena: 820, a_cark: 820, a_halka: 940, a_harf: 820, a_benibul: 820, a_anlat: 900, a_gizli: 900, a_hizli: 600,
  g_wheel: 600, g_tabu: 600, g_benkimim: 600,
  h_zaman_giris: 620, h_zaman: 620, h_lab_liste: 620, h_lab: 620, h_kubbe: 760, h_kubbe_bolge: 760, h_kubbe_gorev: 760,
  l_oda: 1900, l_ipucu: 1000, l_bulmaca: 1000,
};
const kaynak = (ad) => path.join(KAYIT, ad + '.png');

function hazirla() {
  fs.mkdirSync(HEDEF, { recursive: true });
  const eksik = Object.keys(GORSEL).filter(a => !fs.existsSync(kaynak(a)));
  if (eksik.length) throw new Error('Kayıt yok (önce node tools/tanitim/kayit_oyun2.js): ' + eksik.join(', '));
  const py = `
import sys, json
from PIL import Image
g = json.loads(sys.argv[1]); h = sys.argv[2]
for ad, (w, k) in g.items():
    im = Image.open(k).convert("RGB")
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f"{h}/{ad}.jpg", quality=88, optimize=True, progressive=True)
`;
  execFileSync('python3', ['-I', '-c', py, JSON.stringify(Object.fromEntries(Object.entries(GORSEL).map(([a, w]) => [a, [w, kaynak(a)]]))), HEDEF], { stdio: 'inherit' });
  fs.copyFileSync(path.join(KOK, 'docs', 'play', 'simge-512.png'), path.join(HEDEF, 'simge.png'));
}

(async () => {
  hazirla();
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'oyun_brosur2.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
  const bozuk = await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src));
  if (bozuk.length) throw new Error('Görsel yüklenmedi: ' + bozuk.join(', '));
  const tasan = await p.evaluate(() => [...document.querySelectorAll('.sayfa')]
    .map((s, i) => s.scrollHeight > s.clientHeight + 1 ? i + 1 : 0).filter(Boolean));
  if (tasan.length) console.warn('UYARI: taşan sayfa(lar): ' + tasan.join(', '));
  await p.pdf({ path: CIKTI, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log('PDF:', path.relative(KOK, CIKTI), Math.round(fs.statSync(CIKTI).size / 1024) + ' KB');
  if (process.argv.includes('--onizle')) {
    await p.setViewportSize({ width: 794, height: 1123 });
    const n = await p.locator('.sayfa').count();
    for (let i = 0; i < n; i++) {
      await p.locator('.sayfa').nth(i).screenshot({ path: path.join(HEDEF, `sayfa-${i + 1}.png`) });
    }
    console.log('Önizleme:', n, 'sayfa →', path.relative(KOK, HEDEF));
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
