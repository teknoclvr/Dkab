// “Geçemezsin + Kapı” reklamı (V62.21, 16:9, 32 sn): sahne_reklam.html'i kare kare çizer, ffmpeg ile MP4 yapar.
// Kullanım (depo kökünden):
//   node tools/tanitim/kayit_reklam.js  → koridor + bölüm ekranları (.kayit_reklam/; kesmeler için ayrıca kayit_kisa.js, kayit_oyun2.js, kayit_genel2.js)
//   python3 tools/tanitim/muzik_reklam.py   → müzik + efektler (.ses/muzik_reklam_16x9.wav; fluidsynth + FluidR3_GM + pedalboard)
//   node tools/tanitim/render_reklam.js --onizle 2.5,11.2,16.5      → tools/tanitim/.kare/onizle_reklam_<t>.jpg
//   node tools/tanitim/render_reklam.js [--ses dosya.wav]       → docs/tanitim/dkab-reklam-gecemezsin-v62.21-16x9.mp4 (1920×1080, 30 fps)
//   node tools/tanitim/render_reklam.js --play   → Google Play mağaza videosu (ilk 8,6 sn ve “Yakında” yazısı yok) → docs/play/tanitim-video-16x9.mp4
//   (--ses: müziğin yerine/üstüne karıştırılmış başka bir ses izi, ör. seslendirmeli karışım)
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), {spawn} = require('child_process');
const KOK = __dirname, DEPO = path.resolve(KOK, '..', '..');
const IZIN = ['tools/tanitim/', 'tools/v62_5/yazi/', 'docs/play/simge-512.png'];
const W = 1920, H = 1080, FPS = 30;
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const onizle = arg('--onizle') ? arg('--onizle').split(',').map(Number) : null;
const PLAY = process.argv.includes('--play'), BAS = PLAY ? 8.6 : 0;
const TUR = {'.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.js': 'text/javascript', '.woff2': 'font/woff2'};
const srv = http.createServer((q, r) => {
  const rel = decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, ''), f = path.join(DEPO, rel);
  if (!IZIN.some((p) => rel.startsWith(p)) || !f.startsWith(DEPO) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'Content-Type': TUR[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
}).listen(0);

(async () => {
  await new Promise((r) => srv.once('listening', r));
  const b = await chromium.launch({args: ['--force-color-profile=srgb']});
  const p = await (await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 1})).newPage();
  p.setDefaultTimeout(180000);
  p.on('pageerror', (e) => console.log('sayfa hatası:', e.message));
  p.on('console', (m) => { if (m.type() === 'error') console.log('konsol:', m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/tanitim/sahne_reklam.html${PLAY ? '?play=1' : ''}`);
  await p.evaluate(() => window.hazir);
  const SURE = await p.evaluate(() => window.SURE);
  const kareDir = path.join(KOK, '.kare'); fs.mkdirSync(kareDir, {recursive: true});
  const cek = async () => Buffer.from(await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', .95).split(',')[1]), 'base64');
  if (onizle) {
    for (const t of onizle) { await p.evaluate((t) => window.ciz(t), t); fs.writeFileSync(path.join(kareDir, `onizle_reklam_${t}.jpg`), await cek()); console.log('✓', t); }
    await b.close(); srv.close(); return;
  }
  const out = PLAY ? path.join(DEPO, 'docs', 'play', 'tanitim-video-16x9.mp4') : path.join(DEPO, 'docs', 'tanitim', 'dkab-reklam-gecemezsin-v62.21-16x9.mp4');
  fs.mkdirSync(path.dirname(out), {recursive: true});
  const ses = arg('--ses') || path.join(KOK, '.ses', 'muzik_reklam_16x9.wav');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-ss', String(BAS), '-i', ses,
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS),
    '-g', String(FPS * 2), '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
    '-shortest', '-metadata', 'title=Din Kültürü Öğrenme Platformu — reklam', out], {stdio: ['pipe', 'inherit', 'inherit']});
  const N = Math.round((SURE - BAS) * FPS), t0 = Date.now();
  for (let i = 0; i < N; i++) {
    await p.evaluate((t) => window.ciz(t), BAS + i / FPS);
    const buf = await cek();
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`kare ${i}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  console.log('✓', path.relative(DEPO, out), (fs.statSync(out).size / 1e6).toFixed(1), 'MB');
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
