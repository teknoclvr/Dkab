// Genel tanıtım broşürü 2 — GÜNDÜZ görünümü, oyunlar hariç (PDF, A4, 10 sayfa, V62.21).
// Görseller: kayit_genel2.js gerçek ekran kayıtları (tools/tanitim/.kayit_genel2/); küçültülüp
// tools/tanitim/.brosur2/ klasörüne JPEG yazılır (depoda değil), sonra brosur2.html PDF'e basılır.
//   node tools/tanitim/brosur2.js            → docs/tanitim/dkab-tanitim-brosur-gunduz-v62.21.pdf
//   node tools/tanitim/brosur2.js --onizle   → ayrıca .brosur2/sayfa-N.png
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const KOK = path.resolve(__dirname, '..', '..');
const KAYIT = path.join(__dirname, '.kayit_genel2');
const HEDEF = path.join(__dirname, '.brosur2');
const CIKTI = path.join(KOK, 'docs', 'tanitim', 'dkab-tanitim-brosur-gunduz-v62.21.pdf');

// ad → en büyük genişlik (px)
const GORSEL = {
  e_ana: 820, e_sinif: 620, e_konu: 820, e_kart: 620, e_kart2: 620, e_test2: 820, s_5: 620, e_atlas: 620, e_sd: 620, e_ayar: 620, e_profil: 620, a_profil: 620, a_ana: 620, m_kart: 620, m_bolum: 620,
  a_konu: 820, a_sinif: 620, a_kart: 620,
  c_kapi: 1900, h_harita: 1000, h_neden: 1000, h_ders: 1900, t_kazanim: 700, t_icerik: 700, t_ders: 700,
};
const kaynak = (ad) => path.join(KAYIT, ad + '.png');

function hazirla() {
  fs.mkdirSync(HEDEF, { recursive: true });
  const eksik = Object.keys(GORSEL).filter(a => !fs.existsSync(kaynak(a)));
  if (eksik.length) throw new Error('Kayıt yok (önce node tools/tanitim/kayit_genel2.js): ' + eksik.join(', '));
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
  await p.goto('file://' + path.join(__dirname, 'brosur2.html'));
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
