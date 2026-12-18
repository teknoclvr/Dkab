// Oyun tanıtım broşürü (PDF, A4, 10 sayfa, V62.21).
// Görseller: kayit_oyun.js (tools/tanitim/.kayit_oyun/) ve kayit3.js (.kayit3/, Kütüphane tablet ekranları)
// gerçek ekran kayıtları; küçültülüp tools/tanitim/.oyun_brosur/ klasörüne JPEG yazılır (depoda değil),
// sonra oyun_brosur.html başsız Chromium ile PDF'e basılır.
//   node tools/tanitim/oyun_brosur.js            → docs/tanitim/dkab-oyun-tanitim-v62.21.pdf
//   node tools/tanitim/oyun_brosur.js --onizle   → ayrıca .oyun_brosur/sayfa-N.png
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const KOK = path.resolve(__dirname, '..', '..');
const KAYIT = path.join(__dirname, '.kayit_oyun'), KAYIT3 = path.join(__dirname, '.kayit3');
const HEDEF = path.join(__dirname, '.oyun_brosur');
const CIKTI = path.join(KOK, 'docs', 'tanitim', 'dkab-oyun-tanitim-v62.21.pdf');

// ad → en büyük genişlik (px); l_* Kütüphane ekranları .kayit3/'ten
const GORSEL = {
  a_dunya: 760, a_liste: 760, a_zirve: 900, a_arena: 900, a_halka: 820, a_harf: 820, a_benibul: 820, a_anlat: 900, a_gizli: 900,
  h_zaman_giris: 620, h_zaman: 620, h_lab_liste: 620, h_lab: 620, h_kubbe: 780, h_kubbe_gorev: 780,
  g_quiz: 560, g_eleme: 560, g_eksik: 560, g_hata: 560, g_matching: 560, g_grouping: 560, g_wheel: 560, g_wordsearch: 560,
  l_oda: 1900, l_ipucu: 1000, l_bulmaca: 1000,
};
const kaynak = (ad) => path.join(ad.startsWith('l_') ? KAYIT3 : KAYIT, ad + '.png');

function hazirla() {
  fs.mkdirSync(HEDEF, { recursive: true });
  const eksik = Object.keys(GORSEL).filter(a => !fs.existsSync(kaynak(a)));
  if (eksik.length) throw new Error('Kayıt yok (önce node tools/tanitim/kayit_oyun.js, Kütüphane için kayit3.js): ' + eksik.join(', '));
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
  await p.goto('file://' + path.join(__dirname, 'oyun_brosur.html'));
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
