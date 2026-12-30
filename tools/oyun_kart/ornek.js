// Hareketli oyun kartı örnekleri → docs/duzeltme/ornek-oyun-kartlari.mp4 (1080×1920, 30 kare/sn, sessiz).
//   node tools/oyun_kart/ornek.js --eski          şimdiki kartları index.html'den kaydeder (.kare/, depoda değil)
//   node tools/oyun_kart/ornek.js --onizle 1,4,7  kontak sayfası (.kare/onizle.jpg)
//   node tools/oyun_kart/ornek.js                 video
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), {spawn, execFileSync} = require('child_process');
const DEPO = path.resolve(__dirname, '../..'), K = path.join(__dirname, '.kare'), FPS = 30; fs.mkdirSync(K, {recursive: true});
const TUR = {'.html': 'text/html; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2'}, IZIN = ['index.html', 'tools/oyun_kart/', 'tools/tanitim/yazi/', 'tools/v62_5/yazi/'];
const srv = http.createServer((q, r) => { const rel = path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/+/, ''), f = path.join(DEPO, rel); if (!IZIN.some((p) => rel.startsWith(p)) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': TUR[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
const oku = (a) => { const i = process.argv.indexOf(a); return i > 0 ? process.argv[i + 1] : null; };
(async () => {
  await new Promise((r) => srv.listening ? r() : srv.once('listening', r)); const URL0 = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch({args: ['--force-color-profile=srgb']});
  if (process.argv.includes('--eski')) {
    const p = await (await b.newContext({viewport: {width: 360, height: 800}, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'tr-TR'})).newPage();
    await p.addInitScript(() => { const L = {'dk-lite': '0', 'dk-theme': 'light', 'dk-ptema43': 'gunduz', 'dk-rehber517': '{"v":1,"otomatik":false}', 'dk-deneyim39': '{"son":"premium","hatirla":true}', 'dk-gorunum54': '{"v":1,"altin":1}', 'dk-ilerleme39': '{"ipucu40":1}', 'dk-profil53': '{"v":1,"h":{"misafir":{"takma":"Elif","sinif":4,"t":1}}}'}; for (const k in L) localStorage.setItem(k, L[k]); const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5); });
    await p.goto(URL0 + 'index.html'); await p.waitForTimeout(3000); await p.evaluate(() => go('poyun')); await p.waitForTimeout(1500);
    for (const k of ['cark', 'harf', 'zirve']) { const e = p.locator(`.ao56-k[data-og="${k}"]`); await e.evaluate((x) => x.scrollIntoView({block: 'center', behavior: 'instant'})); await p.waitForTimeout(700); await e.screenshot({path: path.join(K, `eski_${k}.png`)}); console.log(k, JSON.stringify(await e.boundingBox())); }
    await b.close(); return srv.close();
  }
  const ac = async () => { const p = await (await b.newContext({viewport: {width: 360, height: 640}, deviceScaleFactor: 3})).newPage(); p.on('pageerror', (e) => console.log('sayfa hatası:', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text())); await p.goto(URL0 + 'tools/oyun_kart/ornek.html?video'); await p.evaluate(() => window.hazir); return p; };
  const cek = async (p, t) => { await p.evaluate((t) => window.ciz(t), t); return p.screenshot({type: 'jpeg', quality: 94}); };
  if (oku('--onizle')) { const p = await ac(), F = []; for (const t of oku('--onizle').split(',').map(Number)) { const f = path.join(K, `o_${t}.jpg`); fs.writeFileSync(f, await cek(p, t)); F.push(f); } execFileSync('montage', [...F, '-tile', (oku('--yan') || 4) + 'x', '-geometry', '500x+6+6', path.join(K, 'onizle.jpg')]); await b.close(); return srv.close(); }
  const Y = await Promise.all([ac(), ac(), ac()]), n = Math.round(await Y[0].evaluate(() => window.SURE) * FPS), out = path.join(DEPO, 'docs/duzeltme/ornek-oyun-kartlari.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '' + FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
  const bek = new Map(); let sira = 0; await Promise.all(Y.map(async (p, y) => { for (let i = y; i < n; i += Y.length) { bek.set(i, await cek(p, i / FPS)); while (bek.has(sira)) { const d = bek.get(sira); bek.delete(sira++); if (!ff.stdin.write(d)) await new Promise((r) => ff.stdin.once('drain', r)); } } }));
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('✓', out, n, 'kare', (fs.statSync(out).size / 1e6).toFixed(1) + ' MB'); await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
