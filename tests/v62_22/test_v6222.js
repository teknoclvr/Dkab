// V62.22 testleri (depo kökünden): node tests/v62_22/test_v6222.js — çıktı docs/V62.22_ekran/.
// APK adresi + SAHTE DKAndroid köprüsü (başsız Chromium). Gerçek telefon ve gerçek Android izin penceresi DEĞİLDİR.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.22.html', F0 = 'surumler/din-kulturu-platformu-v62.21.html';
const APK = 'apk/din-kulturu-v62.22.apk', AAB = 'apk/play/din-kulturu-v62.22.aab';
const SH = path.join(ROOT, 'docs', 'V62.22_ekran'); fs.mkdirSync(SH, {recursive: true});
const KOK = 'https://appassets.androidplatform.net', URLX = KOK + '/assets/index.html', WEB = 'https://dkab-deneme.test/index.html';
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : JSON.stringify(a); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 700) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const oku = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const HTML = {[F]: oku(F), [F0]: oku(F0)};
(async () => {
  { const blok = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
    const h = AC(HTML[F]), a = blok(h), b = blok(AC(HTML[F0]));
    ok('A1 sürüm V62.22, index.html aynı, hiçbir veri bloğu değişmedi', /V31\.VER="V62\.22"/.test(h) && oku('index.html') === HTML[F] && JSON.stringify(a) === JSON.stringify(b), {blok: Object.keys(a).length}); }
  if (fs.existsSync(path.join(ROOT, APK)) && fs.existsSync(path.join(ROOT, AAB))) {
    const al = (z, f) => sha(cp.execSync(`unzip -p ${z} ${f}`, {cwd: ROOT, maxBuffer: 1 << 28})), i = sha(HTML[F]);
    const man = cp.execSync(`${process.env.ANDROID_HOME}/build-tools/36.0.0/aapt2 dump badging ${APK}`, {cwd: ROOT}).toString();
    const izin = [...man.matchAll(/uses-permission: name='([^']+)'/g)].map((m) => m[1].split('.').pop()).sort();
    ok('D1 APK ve AAB içindeki index.html aynı; versionCode 6222; izinler V62.21 ile aynı', al(APK, 'assets/index.html') === i && al(AAB, 'base/assets/index.html') === i && /versionCode='6222'/.test(man) && izin.join() === 'INTERNET,POST_NOTIFICATIONS,RECEIVE_BOOT_COMPLETED', izin);
  } else ok('D1 APK/AAB bulunamadı', false);

  const b = await chromium.launch();
  const cihaz = async (o) => {
    o = Object.assign({dosya: F, apk: true, profil: true, cevap: true, altin: false, hatirla: true, w: 390, h: 844}, o);
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: true, hasTouch: true, locale: 'tr-TR', timezoneId: 'Europe/Istanbul'});
    await ctx.route(() => true, (r) => { const u = r.request().url(); return u === URLX || u === WEB ? r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: HTML[o.dosya]}) : r.abort(); });
    await ctx.addInitScript(([o]) => {
      const ls = {'dk-lite': '0', 'dk-theme': 'light', 'dk-ptema43': 'gunduz', 'dk-gorunum54': '{"v":1,"altin":1}'};
      if (!o.rehber) ls['dk-rehber517'] = '{"v":1,"otomatik":false}';
      if (o.hatirla) ls['dk-deneyim39'] = JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: true});
      if (o.profil) ls['dk-profil53'] = '{"v":1,"h":{"misafir":{"takma":"Deneme","sinif":5}}}';
      if (o.ls) Object.assign(ls, o.ls);
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); }
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
      if (!o.apk) return;
      // sahte telefon: izin durumu yeniden açılışta korunur
      const M = Object.assign({acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-27', izin: false, sorulamaz: false, sdk: 35}, o.merak, JSON.parse(localStorage.getItem('__tel') || '{}'));
      const dl = []; window.__giden = []; window.__mk = M;
      const yan = (y, ms) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), ms || 40);
      window.DKAndroid = {postMessage(m) { const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: M.izin, acik: false, saat: 19, dakika: 0, sdk: M.sdk});
        if (x.tur === 'merak-izin') { M.izin = o.cevap; localStorage.setItem('__tel', JSON.stringify({izin: M.izin})); }
        if (/^merak-(durum|ayar|izin)$/.test(x.tur)) { const h = M.hedef; delete M.hedef; yan(Object.assign({tur: 'merak-durum'}, M, h ? {hedef: h} : {}), x.tur === 'merak-izin' ? 300 : 40); }
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (e) => HATA.push(e.message.slice(0, 200)));
    await p.goto(o.apk ? URLX : WEB); await p.waitForFunction(() => window.V62 && V62.Tanis && !document.getElementById('boot36'), null, {timeout: 60000}); await p.waitForTimeout(2600);
    return {p, ctx};
  };
  const dur = (p) => p.evaluate(() => { const g = (s) => { const x = document.querySelector(s); return !!x && getComputedStyle(x).visibility !== 'hidden' && x.getBoundingClientRect().height > 0; };
    return {ekran: g('#iz6222'), tanis: g('#tn629'), secim: g('#uye39'), kayit: JSON.parse(localStorage.getItem('dk-izin622') || 'null'), istek: (window.__giden || []).filter((x) => x.tur === 'merak-izin').length, view, toast: (document.querySelector('.toast,#toast') || {}).innerText || ''}; });
  const tanis = async (p) => { await p.fill('#tn629-t', 'Kitapsever'); await p.tap('.tn629-s[data-g="6"]'); await p.tap('#tn629-b'); };
  const shot = (p, ad) => p.screenshot({path: path.join(SH, ad + '.png')});
  const isler = [
    async () => { // yeni kurulum, izin verildi
      const {p, ctx} = await cihaz({profil: false, hatirla: false}); const d0 = await dur(p); await tanis(p); await p.waitForTimeout(500);
      const d1 = await dur(p); await shot(p, '1-ilk-acilis-izin-ekrani'); await p.tap('#iz6222-b'); await p.waitForTimeout(900); const d2 = await dur(p); await shot(p, '2-izin-sonrasi');
      ok('S1 yeni kurulum: tanışma → hemen izin ekranı (Android izni henüz istenmedi) → “Bildirimleri aç” → izin bir kez istendi → mod seçim ekranı',
        d0.tanis && !d0.ekran && d1.ekran && !d1.secim && d1.istek === 0 && !d2.ekran && d2.istek === 1 && d2.kayit.d === 'acildi' && d2.secim, {d0, d1, d2});
      await p.reload(); await p.waitForTimeout(4500); const d3 = await dur(p); ok('S2 yeniden açılışta tekrar sorulmuyor', !d3.ekran && d3.istek === 0, d3); await ctx.close(); },
    async () => { // şimdi değil
      const {p, ctx} = await cihaz({profil: false}); await tanis(p); await p.waitForTimeout(400); await p.tap('#iz6222-s'); await p.waitForTimeout(900);
      const d1 = await dur(p), dug = await p.evaluate(() => { const x = document.querySelector('.mk627-iz'); if (x) x.scrollIntoView({block: 'center'}); return x && x.innerText; }); await p.waitForTimeout(400); await shot(p, '3-simdi-degil-ana-sayfa-dugmesi');
      await p.reload(); await p.waitForTimeout(4500); const d2 = await dur(p);
      await p.evaluate(() => document.querySelector('.mk627-iz').click()); await p.waitForTimeout(900); const d3 = await dur(p);
      ok('S3 “Şimdi değil”: Android izni istenmedi, yeniden açılışta çıkmıyor; ana sayfadaki düğme duruyor ve izni istiyor', !d1.ekran && d1.istek === 0 && d1.kayit.d === 'sonra' && !!dug && !d2.ekran && d3.istek === 1, {d1, dug, d2, d3}); await ctx.close(); },
    async () => { // reddetti
      const {p, ctx} = await cihaz({profil: false, cevap: false}); await tanis(p); await p.waitForTimeout(400); await p.tap('#iz6222-b'); await p.waitForTimeout(900); const d = await dur(p);
      ok('S4 Android penceresinde “İzin verme”: uygulama normal sürüyor, kayıt “verilmedi”', !d.ekran && d.istek === 1 && d.kayit.d === 'verilmedi' && d.view === 'home', d); await ctx.close(); },
    async () => { // güncelleme: eski kullanıcı, Altın
      const {p, ctx} = await cihaz({altin: true}); const d = await dur(p); await shot(p, '4-guncelleme-altin'); await p.tap('#iz6222-b'); await p.waitForTimeout(900); const d2 = await dur(p);
      ok('S5 güncelleyen (izni olmayan) kullanıcıya ilk açılışta bir kez çıkıyor', d.ekran && !d2.ekran && d2.kayit.d === 'acildi', {d, d2}); await ctx.close(); },
    async () => { // çıkmaması gerekenler
      const r = {};
      for (const [k, o] of Object.entries({web: {apk: false}, android12: {merak: {sdk: 31, izin: false}}, izinVar: {merak: {izin: true}}, kapatmis: {merak: {acik: false}}, sorulamaz: {merak: {sorulamaz: true}}})) { const {p, ctx} = await cihaz(o); r[k] = (await dur(p)).ekran; await ctx.close(); }
      ok('S6 çıkmıyor: web, Android 12 ve öncesi, izin zaten var, Merak kapalı, Android artık sormuyor', Object.values(r).every((x) => x === false), r); },
    async () => { // bildirimden açılış
      const {p, ctx} = await cihaz({merak: {izin: false, hedef: 'MK-091'}}); await p.waitForTimeout(1500); const d = await dur(p), ev = await p.evaluate(() => !!document.getElementById('mk610-ev'));
      ok('S7 bildirime dokunarak açılışta araya girmiyor, soru kartı açılıyor', !d.ekran && ev, {d, ev}); await ctx.close(); },
    async () => { // yedek ve silme
      const {p, ctx} = await cihaz({ls: {'dk-izin622': '{"v":1,"d":"sonra"}'}}); const r = await p.evaluate(() => ({haric: V62.Yerel.HARIC_KESIN.includes('dk-izin622')}));
      ok('S8 kayıt kişisel yedeğe girmiyor (yeni telefonda yeniden sorulur)', r.haric, r); await ctx.close(); },
    async () => { // küçük ekran + tablet + rehber açıkken
      const r = [];
      for (const [w, h] of [[320, 568], [360, 640], [430, 932], [800, 1280], [1280, 800]]) { const {p, ctx} = await cihaz({w, h, rehber: true});
        r.push(await p.evaluate(() => { const k = document.getElementById('iz6222'); if (!k) return null; k.scrollTop = 0; const kay = document.getElementById('iz6222-s').getBoundingClientRect().bottom <= innerHeight; k.scrollTop = 99999; const s = document.getElementById('iz6222-s').getBoundingClientRect(), b = document.getElementById('iz6222-b').getBoundingClientRect(); return {w: innerWidth, kay, tasma: k.scrollWidth - k.clientWidth, alt: Math.round(innerHeight - s.bottom), bh: b.height, sh: s.height, ustte: document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2).id}; }));
        if (w === 320 || w === 800) { await p.evaluate(() => { document.getElementById('iz6222').scrollTop = 0; }); await shot(p, `5-${w}x${h}`); } await ctx.close(); }
      ok('G1 beş ekran boyutunda taşma yok, iki düğme de kaydırmadan görünüyor ve ≥ 48 px, rehber araya girmiyor', r.every((x) => x && x.kay && x.tasma <= 0 && x.alt >= 0 && x.bh >= 48 && x.sh >= 48 && x.ustte === 'iz6222-b'), r); }
  ];
  let i = 0; const isci = async () => { while (i < isler.length) { const f = isler[i++]; try { await f(); } catch (e) { ok('HATA ' + String(e.message).slice(0, 300), false); } } };
  await Promise.all([isci(), isci(), isci()]);
  ok('Z1 sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5)); await b.close();
  S.sort((a, c) => a.ad < c.ad ? -1 : 1);
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({surum: 'V62.22', tarih: new Date().toISOString(), sonuc: S}, null, 1));
  const g = S.filter((x) => x.ok).length; console.log(`${g}/${S.length} kontrol geçti`); process.exit(g === S.length ? 0 : 1);
})();
