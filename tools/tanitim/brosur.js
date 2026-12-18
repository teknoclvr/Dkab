// Tanıtım broşürü (PDF, A4, V62.21).
// Görseller: kayit3.js'in gerçek ekran kayıtları (tools/tanitim/.kayit3/) küçültülüp
// tools/tanitim/.brosur/ klasörüne JPEG olarak yazılır (depoda değil), sonra
// brosur.html başsız Chromium ile PDF'e basılır.
//   node tools/tanitim/brosur.js            → docs/tanitim/dkab-tanitim-brosur-v62.21.pdf
//   node tools/tanitim/brosur.js --onizle   → ayrıca .brosur/sayfa-N.png
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const KOK = path.resolve(__dirname, '..', '..');
const KAYIT = path.join(__dirname, '.kayit3');
const HEDEF = path.join(__dirname, '.brosur');
const CIKTI = path.join(KOK, 'docs', 'tanitim', 'dkab-tanitim-brosur-v62.21.pdf');

// ad → en büyük genişlik (px)
const GORSEL = {
  k_elmas: 820, k_altin: 820, m_kart: 820, m_bolum: 820, a_5: 820,
  o_altin_oyunlari: 820, o_dunya: 820,
  c_kapi: 1900, h_neden: 1900, h_ders: 1900, l_oda: 1500, l_bulmaca: 1500, l_ipucu: 1500,
  t_hafta: 1000, t_icerik: 1000, t_ders: 1000,
};

function hazirla() {
  fs.mkdirSync(HEDEF, { recursive: true });
  const eksik = Object.keys(GORSEL).filter(a => !fs.existsSync(path.join(KAYIT, a + '.png')));
  if (eksik.length) throw new Error('Kayıt yok (önce node tools/tanitim/kayit3.js): ' + eksik.join(', '));
  const py = `
import sys, json
from PIL import Image
g = json.loads(sys.argv[1]); k, h = sys.argv[2], sys.argv[3]
for ad, w in g.items():
    im = Image.open(f"{k}/{ad}.png").convert("RGB")
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f"{h}/{ad}.jpg", quality=88, optimize=True, progressive=True)
`;
  execFileSync('python3', ['-I', '-c', py, JSON.stringify(GORSEL), KAYIT, HEDEF], { stdio: 'inherit' });
  fs.copyFileSync(path.join(KOK, 'docs', 'play', 'simge-512.png'), path.join(HEDEF, 'simge.png'));
}

(async () => {
  hazirla();
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'brosur.html'));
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
