// Üç tanıtım filmi (16:9, 1920×1080, 30 kare/sn, gündüz): film.html kare kare çizilir, ffmpeg ile MP4 yapılır.
// Önce: kayit_kisa.js, kayit_oyun2.js, kayit_genel2.js, kayit_cark.js (gerçek ekran kayıtları) ve python3 tools/tanitim/film_muzik.py <film>
//   node tools/tanitim/film.js uygulama|oyun|ikisi                 → docs/tanitim/dkab-film-<film>.mp4
//   node tools/tanitim/film.js uygulama --onizle 2.5,17 [--yan 4]  → .kare/film_<film>.jpg (tek kontak sayfası)
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), {spawn, execFileSync} = require('child_process');
const KOK = __dirname, DEPO = path.resolve(KOK, '..', '..'), FILM = process.argv[2], FPS = 30;
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const IZIN = ['tools/tanitim/', 'tools/v62_5/yazi/', 'docs/play/simge-512.png'], TUR = {'.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2'};
const srv = http.createServer((q, r) => { const rel = path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/+/, ''), f = path.join(DEPO, rel);
  if (!IZIN.some((p) => rel.startsWith(p)) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': TUR[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(0);
(async () => {
  await new Promise((r) => srv.once('listening', r)); const b = await chromium.launch({args: ['--force-color-profile=srgb']});
  const ac = async () => { const p = await (await b.newContext({viewport: {width: 1920, height: 1080}})).newPage(); p.setDefaultTimeout(180000); p.on('pageerror', (e) => console.log('sayfa hatası:', e.message));
    p.on('console', (m) => { if (m.type() === 'error') console.log('konsol:', m.text()); }); await p.goto(`http://127.0.0.1:${srv.address().port}/tools/tanitim/film.html?film=${FILM}`); await p.evaluate(() => window.hazir); return p; };
  const cek = async (p, t) => Buffer.from(await p.evaluate(async (t) => { await window.ciz(t); return document.getElementById('c').toDataURL('image/jpeg', .95).split(',')[1]; }, t), 'base64');
  const K = path.join(KOK, '.kare'); fs.mkdirSync(K, {recursive: true}); const p = await ac();
  if (arg('--onizle')) {
    const T = arg('--onizle').split(',').map(Number), F = []; for (const t of T) { const f = path.join(K, `film_${FILM}_${t}.jpg`); fs.writeFileSync(f, await cek(p, t)); F.push(f); }
    execFileSync('montage', [...F, '-tile', (arg('--yan') || 4) + 'x', '-geometry', '640x360+4+4', path.join(K, `film_${FILM}.jpg`)]); await b.close(); srv.close(); return;
  }
  const SURE = await p.evaluate(() => window.SURE), out = path.join(DEPO, 'docs', 'tanitim', `dkab-film-${FILM}.mp4`), ses = path.join(KOK, '.ses', `film_${FILM}.wav`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', ses, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-g', '60', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-metadata', 'title=Din Kültürü Öğrenme Platformu', out], {stdio: ['pipe', 'inherit', 'inherit']});
  const n = Math.round(SURE * FPS), t0 = Date.now(), Y = [p, ...(await Promise.all([ac()]))], bek = new Map(); let sira = 0;   // iki sayfa kareleri paylaşır
  await Promise.all(Y.map(async (p, y) => { for (let i = y; i < n; i += Y.length) { while (i > sira + 60) await new Promise((r) => setTimeout(r, 20)); bek.set(i, await cek(p, i / FPS)); while (bek.has(sira)) { const d = bek.get(sira); bek.delete(sira++); if (!ff.stdin.write(d)) await new Promise((r) => ff.stdin.once('drain', r)); if (sira % 300 === 0) console.log(FILM, sira + '/' + n, ((Date.now() - t0) / 1000).toFixed(0) + ' sn'); } } }));
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('✓', path.relative(DEPO, out), (fs.statSync(out).size / 1e6).toFixed(1) + ' MB'); await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
