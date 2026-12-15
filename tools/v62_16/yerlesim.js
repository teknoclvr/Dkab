// V62.16 reklam yerleşimi BENZETİMİ (gerçek reklam değil): node tools/v62_16/yerlesim.js → docs/V62.16_ekran/yerlesim_*.png
// Android'de reklam WebView'in ALTINDA ayrı yerel alandadır; WebView o kadar kısalır. Burada sayfa 390×(844−74) çizilir,
// altına Reklam.java ölçüleriyle (1 dp çizgi + “Reklam” etiketi 4/3 dp boşluk + 320×50 banner + 2 dp) gri bir yer tutucu eklenir.
const {chromium} = require('playwright'); const fs = require('fs'); const path = require('path'); const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'); const SH = path.join(ROOT, 'docs', 'V62.16_ekran'); fs.mkdirSync(SH, {recursive: true});
const BODY = fs.readFileSync(path.join(ROOT, 'surumler/din-kulturu-platformu-v62.16.html'));
const W = 390, H = 844, AD = 74;
(async () => {
  const b = await chromium.launch();
  for (const [ad, f] of [['elmas', () => { V39.secim(false); go('home'); }], ['altin', () => { V39.secim(false); V42.gec('premium'); go('pdunya'); }]]) {
    const ctx = await b.newContext({viewport: {width: W, height: H - AD}, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
    await ctx.route(() => true, (r) => r.request().url().endsWith('/assets/index.html') ? r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY}) : r.abort());
    await ctx.addInitScript(() => {
      window.DKAndroid = {postMessage() {}, addEventListener() {}};
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); Object.entries({'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}),
        'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Deneme', sinif: 5, t: 'x'}}})}).forEach(([k, v]) => localStorage.setItem(k, v)); }
    });
    const p = await ctx.newPage(); await p.goto('https://appassets.androidplatform.net/assets/index.html');
    await p.waitForFunction(() => window.V62 && !document.getElementById('boot36'), null, {timeout: 60000}); await p.waitForTimeout(900);
    await p.evaluate(f); await p.waitForTimeout(1600);
    await p.evaluate(() => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} });
    await p.waitForTimeout(500);
    const g = path.join(SH, '.w_' + ad + '.png'); await p.screenshot({path: g}); await ctx.close();
    cp.execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw, ImageFont
g, o, W, H, AD = sys.argv[1], sys.argv[2], ${W * 2}, ${H * 2}, ${AD * 2}
s = Image.open(g).convert('RGB'); im = Image.new('RGB', (W, H), (11, 16, 32)); im.paste(s, (0, 0)); d = ImageDraw.Draw(im)
y = s.height; d.rectangle((0, y, W, y + 1), fill=(42, 52, 80))
F = '/usr/share/fonts/opentype/inter/Inter-%s.otf'
f1 = ImageFont.truetype(F % 'Regular', 22); d.text((W / 2, y + 2 + 8 + 14), 'Reklam', font=f1, fill=(169, 178, 198), anchor='mm')
by = y + 2 + 42; bx = (W - 640) // 2
d.rectangle((bx, by, bx + 640, by + 100), fill=(58, 62, 72), outline=(120, 126, 140), width=2)
d.text((W / 2, by + 34), 'BENZETİM: 320×50 test banner alanı', font=ImageFont.truetype(F % 'Bold', 22), fill=(235, 235, 240), anchor='mm')
d.text((W / 2, by + 68), 'gerçek reklam değil · yüklenmezse bu şerit hiç görünmez', font=ImageFont.truetype(F % 'Regular', 18), fill=(200, 204, 214), anchor='mm')
im.save(o)`, g, path.join(SH, 'yerlesim_' + ad + '.png'), String(W * 2), String(H * 2), String(AD * 2)]);
    fs.unlinkSync(g);
  }
  await b.close(); console.log('tamam');
})();
