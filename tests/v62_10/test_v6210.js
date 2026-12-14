// V62.10 testleri (depo kökünden): node tests/v62_10/test_v6210.js — ekran görüntüleri ve sonuç docs/V62.10_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
// APK adresi (appassets kökeni) + SAHTE DKAndroid köprüsü: bildirim/Merak/zaman yanıtları; Merak bildirimine dokunma, gerçek
// uygulamadaki gibi (a) soğuk açılışta ilk “merak-durum” yanıtındaki `hedef` ile, (b) açıkken onNewIntent'in çağırdığı
// V62.Merak.ac(id,'bildirim') ile benzetilir. Bütün dış istekler engellenir (internetsiz çalışma).
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.10.html', F9 = 'surumler/din-kulturu-platformu-v62.9.html';
const SH = path.join(ROOT, 'docs', 'V62.10_ekran'); fs.mkdirSync(SH, {recursive: true});
const APK = 'https://appassets.androidplatform.net', WEB = 'https://dkab-deneme.test';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 900) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');

(async () => {
  const h10 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h9 = AC(fs.readFileSync(path.join(ROOT, F9), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s10 = seeds(h10), s9 = seeds(h9); const fark = Object.keys(s9).filter((k) => s9[k] !== s10[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.10/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  ok('A1 sürüm V62.10, index.html aynı; Merak havuzu dışındaki bütün veri blokları (müfredat, ilişkiler, sureler-dualar, yıllık plan, oyun, merkezi içerik, müzik, görsel) V62.9 ile bayt bayt aynı; eski sürüm dosyaları/APK\'lar değişmedi; HTML\'de PIN, gmail adresi, özel anahtar yok',
    /V31\.VER="V62\.10"/.test(h10) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.join() === 'seed-merak627'
      && Object.keys(s10).length === Object.keys(s9).length && degisen.length === 0 && !!PIN && !h10.includes(PIN) && !/@gmail\.com/.test(h10) && !/PRIVATE KEY/.test(h10), {blok: Object.keys(s10).length, fark, degisen});

  /* ---------- Merak havuzu (statik) ---------- */
  const mk = (h) => JSON.parse(/<script type="application\/json" id="seed-merak627">([\s\S]*?)<\/script>/.exec(h)[1]).liste;
  const L9 = mk(h9), L10 = mk(h10), I10 = Object.fromEntries(L10.map((q) => [q.id, q]));
  const eskiAyni = L9.every((q) => { const y = I10[q.id]; return y && ['s', 'c', 't', 'h', 'sd', 'ay', 'y', 'g', 'sn', 'sl', 'a', 'k'].every((k) => JSON.stringify(q[k]) === JSON.stringify(y[k])); });
  const yeni = L10.filter((q) => !L9.some((o) => o.id === q.id)), yayinda = L10.filter((q) => q.y === 1);
  const eksik = yeni.filter((q) => !(q.id && q.s && q.sl && q.a && Array.isArray(q.c) && q.c.length && q.t && q.h && q.k && q.y === 1 && q.g));
  const eskiSira = L9.filter((q) => q.y === 1).map((q) => q.id), yeniSira = yayinda.map((q) => q.id).filter((id) => eskiSira.includes(id));
  let grupCakisma = 0; for (let i = 0; i < yayinda.length; i++) { const w = new Set(); for (let j = 0; j < 40 && j < yayinda.length; j++) { const g = yayinda[(i + j) % yayinda.length].g; if (w.has(g)) { grupCakisma++; break; } w.add(g); } }
  const sinifDag = {}; yeni.forEach((q) => { sinifDag[q.sl] = (sinifDag[q.sl] || 0) + 1; });
  ok('M1 Merak havuzu genişledi: V62.9 = ' + L9.length + ' soru (' + L9.filter((q) => q.y === 1).length + ' yayında) → V62.10 = ' + L10.length + ' (' + yayinda.length + ' yayında); en az 100 yeni soru, hepsinde kimlik, sınıf etiketi, alan, soru, cevap, konu kimliği, bölüm, kaynak, grup, yayın durumu; eski soruların bütün alanları ve yayın sırası aynen; döngüsel 40 günde aynı grup tekrarı yok',
    L9.length === 127 && yeni.length >= 100 && eksik.length === 0 && eskiAyni && JSON.stringify(yeniSira) === JSON.stringify(eskiSira) && grupCakisma === 0,
    {yeni: yeni.length, eksik: eksik.map((q) => q.id), grupCakisma, sinifDag});
  // cevap parçaları konunun anlatımında birebir geçiyor mu (çalışma anında değil, veri bloğundan)
  const cur = JSON.parse(AC.blok ? AC.blok(h10, 'seed-curriculum') : /<script type="application\/json" id="seed-curriculum">([\s\S]*?)<\/script>/.exec(h10)[1]);
  const konuBul = (id) => { for (const k in cur) { const a = cur[k]; if (Array.isArray(a)) { const t = a.find((x) => x && x.id === id); if (t) return t; } } return null; };
  const kaynaksiz = yeni.filter((q) => { const t = konuBul(q.t); if (!t) return true; const b = (((t.sections || {}).anlatim) || []).find((x) => x.h === q.h); return !b || !q.c.every((c) => (b.p || '').includes(c)); });
  ok('M2 Yeni soruların her cevap parçası, işaret ettiği konunun aynı başlıklı anlatım bölümünde birebir geçer (kaynakta olmayan bilgi yok)', kaynaksiz.length === 0, {kontrol: yeni.length, kaynaksiz: kaynaksiz.map((q) => q.id)});

  const b = await chromium.launch();
  const BODY = {10: fs.readFileSync(path.join(ROOT, F)), 9: fs.readFileSync(path.join(ROOT, F9))};
  const PR = (sinif) => JSON.stringify({v: 1, h: {misafir: {takma: 'Deneme', sinif, t: '2026-12-01T10:00:00.000Z'}}});
  const TEMEL = (o) => Object.assign({'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-ptema43': 'gece', 'dk-theme': 'light',
    'dk-deneyim39': JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: true}), 'dk-profil53': PR(o.sinif || 4)}, o.ls || {});
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, surum: 10, kutla: false, merak: {}, koken: APK, saat: null, sinif: 4}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: 'light', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    ctx.__surum = o.surum;
    const URLX = o.koken + '/assets/index.html';
    await ctx.route(() => true, (r) => { const u = r.request().url(); if (u === URLX) return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY[ctx.__surum]}); DIS.push(u.slice(0, 100)); return r.abort('internetdisconnected'); });
    if (o.saat) await ctx.clock.setFixedTime(new Date(o.saat));
    await ctx.addInitScript(([ls, kutla, m0, apk]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) if (ls[k] !== null) localStorage.setItem(k, ls[k]); }
      if (!kutla) { const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5); }
      if (!apk) return;
      const M = window.__mk = Object.assign({acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-14', izin: true, sdk: 34}, m0);
      const dl = []; window.__giden = [];
      const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      window.DKAndroid = {postMessage(m) { const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (/^merak-(durum|ayar|izin)$/.test(x.tur)) { const h = M.hedef; delete M.hedef; yan(Object.assign({tur: 'merak-durum'}, M, h ? {hedef: h} : {})); }
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [TEMEL(o), o.kutla, o.merak, o.koken === APK]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(URLX); await p.waitForTimeout(2400);
    await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady, null, {timeout: 30000});
    return {p, ctx};
  };
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} });
  const goE = (p, r, a) => p.evaluate(([r, a]) => go(r, a), [r, a]);

  /* ================= R: Sınıfım yönlendirmesi (iki mod) ================= */
  {
    const {p, ctx} = await cihaz({sinif: 4});
    // Elmas: 12. sınıfa bak → çubuktaki “Kendi sınıfıma dön” → 4; Derslerim → “Sınıfıma git” → 4; profil 5 → 5
    await goE(p, 'grade', {g: 12}); await bek(p, 700);
    const e1 = await p.evaluate(() => ({g: G.g, bar: [...document.querySelectorAll('#app .sn53-bar')].map((x) => x.innerText).join(' / '), prof: V53.Hesap.sinif()}));
    await shot(p, 'r1-elmas-12-sinifa-bakarken');
    await p.click('#app .sn53-bar button:has-text("Kendi sınıfıma dön")'); await bek(p, 600);
    const e2 = await p.evaluate(() => ({view, g: G.g, prof: V53.Hesap.sinif()}));
    await goE(p, 'grade', {g: 12}); await bek(p, 500);
    await p.click('nav.bnav button:has-text("Derslerim")'); await bek(p, 700);
    await p.click('.sn54-ust button:has-text("Sınıfıma git")'); await bek(p, 600);
    const e2b = await p.evaluate(() => ({view, g: G.g}));
    await p.evaluate(() => V53.Hesap.sinifSec(5)); await bek(p, 400);
    await goE(p, 'grade', {g: 12}); await bek(p, 500);
    await p.click('nav.bnav button:has-text("Derslerim")'); await bek(p, 700);
    await p.click('.sn54-ust button:has-text("Sınıfıma git")'); await bek(p, 600);
    const e3 = await p.evaluate(() => ({view, g: G.g, prof: V53.Hesap.sinif()}));
    ok('R1 Elmas: profil 4 iken 12. sınıfa bakmak profili değiştirmez (çubuk “12. sınıfa bakıyorsun · Kendi sınıfıma dön (4.)”); bu düğme 4. sınıfı açar; Derslerim › “Sınıfıma git” 4. sınıfı açar; profil 5 yapılınca “Sınıfıma git” 5. sınıfı açar',
      e1.g === 12 && e1.prof === 4 && /12\. sınıfa bakıyorsun/.test(e1.bar) && /\(4\.\)/.test(e1.bar) && e2.view === 'grade' && e2.g === 4 && e2.prof === 4 && e2b.g === 4 && e3.g === 5 && e3.prof === 5, {e1, e2, e2b, e3});
    await p.evaluate(() => V53.Hesap.sinifSec(4)); await bek(p, 300);
    // Altın: psinif 12 → alt menü Sınıfım → 4; şerit; seçici; profil 5 → 5
    await p.evaluate(() => V42.gec('premium')); await bek(p, 1200); await kapat(p);
    await goE(p, 'psinif', {pg: 12}); await bek(p, 900);
    const a1 = await p.evaluate(() => { const nb = [...document.querySelectorAll('#bn50 button')].find((x) => /Sınıf/.test(x.textContent)); return {pg: G.pg, prof: V53.Hesap.sinif(), on: nb && nb.classList.contains('on'), oc: nb && nb.getAttribute('onclick'), serit: (document.querySelector('#app .sc610-bar') || {}).innerText || '', cip: (document.querySelector('.sc610') || {}).innerText || ''}; });
    await shot(p, 'r2-altin-12-sinifa-bakarken-serit');
    await p.evaluate(() => { const nb = [...document.querySelectorAll('#bn50 button')].find((x) => /Sınıf/.test(x.textContent)); nb.click(); }); await bek(p, 900);
    const a2 = await p.evaluate(() => ({view, pg: G.pg, prof: V53.Hesap.sinif()}));
    await goE(p, 'psinif', {pg: 9}); await bek(p, 700);
    await p.click('#app .sc610-bar button'); await bek(p, 800);
    const a3 = await p.evaluate(() => ({view, pg: G.pg}));
    await p.evaluate(() => V53.Hesap.sinifSec(5)); await bek(p, 300);
    await goE(p, 'psinif', {pg: 12}); await bek(p, 600);
    await p.evaluate(() => { const nb = [...document.querySelectorAll('#bn50 button')].find((x) => /Sınıf/.test(x.textContent)); nb.click(); }); await bek(p, 900);
    const a4 = await p.evaluate(() => ({view, pg: G.pg, prof: V53.Hesap.sinif(), cip: (document.querySelector('.sc610 .sc610-n') || {}).textContent}));
    ok('R2 Altın: profil 4 iken 12. sınıfa bakmak profili değiştirmez (alt menü “Sınıfım” seçili görünmez, şerit “12. sınıfa bakıyorsun · Sınıfım: 4”); alt menü Sınıfım → 4; şeritteki “Sınıfıma dön” → 4; profil 5 → Sınıfım 5 (üst çubuk çipi 5)',
      a1.pg === 12 && a1.prof === 4 && a1.on === false && /12\. sınıfa/.test(a1.serit) && /Sınıfım: 4/.test(a1.serit) && a2.view === 'psinif' && a2.pg === 4 && a2.prof === 4 && a3.pg === 4 && a4.pg === 5 && a4.prof === 5 && a4.cip === '5', {a1, a2, a3, a4});
    await ctx.close();
  }

  /* ================= C: sınıf seçici (iki mod, telefon + tablet) ================= */
  for (const [w, h, ad] of [[390, 844, 'telefon'], [820, 1180, 'tablet']]) {
    const {p, ctx} = await cihaz({w, h, sinif: 6, altin: true});
    await kapat(p); await goE(p, 'pdunya'); await bek(p, 1200);
    await p.click('.ust40 .sc610, .sc610', {force: true}); await bek(p, 700);
    const c1 = await p.evaluate(() => { const k = [...document.querySelectorAll('.v-ov .sc610-k')]; return {n: k.length, siniflar: k.map((x) => x.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)), ben: k.filter((x) => x.classList.contains('ben')).map((x) => x.textContent.replace(/\s+/g, ' ').trim()), don: !!document.querySelector('.v-ov .sc610-don'), min: Math.min(...k.map((x) => x.getBoundingClientRect().height))}; });
    await shot(p, `c1-altin-sinif-secici-${ad}`);
    await p.click('.v-ov .sc610-k:nth-child(4)'); await bek(p, 900);
    const c2 = await p.evaluate(() => ({view, pg: G.pg, prof: V53.Hesap.sinif()}));
    await p.evaluate(() => V42.gec('normal')); await bek(p, 1000); await kapat(p);
    await goE(p, 'classes'); await bek(p, 900);
    const c3 = await p.evaluate(() => { const k = [...document.querySelectorAll('#app [onclick*="go(\'grade\'"]')].filter((x) => x.offsetParent); return {n: new Set(k.map((x) => (x.getAttribute('onclick').match(/g:\s*(\d+)/) || [])[1])).size, ben: k.filter((x) => x.classList.contains('sn54-ben')).map((x) => x.textContent.replace(/\s+/g, ' ').trim().slice(0, 40))}; });
    await shot(p, `c2-elmas-sinif-secici-${ad}`);
    ok(`C1 Sınıf seçici (${ad} ${w}px): Altın üst çubukta “Sınıfım” çipi → 4–12 dokuz kart, kendi sınıfı (6) “Sınıfım” etiketli, “Sınıfıma dön” var, kartlar ≥ 44 px; 7. sınıfa dokunmak 7'yi açar, profil 6 kalır; Elmas Sınıflar ekranında 9 sınıf, kendi sınıfı “Sınıfım” etiketli`,
      c1.n === 9 && c1.ben.length === 1 && /6/.test(c1.ben[0]) && /Sınıfım/.test(c1.ben[0]) && c1.don && c1.min >= 44 && c2.view === 'psinif' && c2.pg === 7 && c2.prof === 6 && c3.n === 9 && c3.ben.length >= 1 && /Sınıfım/.test(c3.ben[0]), {c1, c2, c3});
    await ctx.close();
  }

  /* ================= D: Altın mod düğmesi (altın sikke) + Elmas değişmedi ================= */
  {
    const stil = async (surum, altin) => {
      const {p, ctx} = await cihaz({surum, altin}); await kapat(p);
      if (altin) { await goE(p, 'psinif', {pg: 4}); await bek(p, 800); }
      const r = await p.evaluate(() => [...document.querySelectorAll('.md50')].filter((x) => x.offsetParent).map((m) => { const i = m.querySelector('.md50-i') || m, s = m.querySelector('svg'), ci = getComputedStyle(i); return {tur: m.dataset.md50, bg: ci.backgroundImage.slice(0, 120), bgc: ci.backgroundColor, svg: s ? {d: getComputedStyle(s).display, w: Math.round(s.getBoundingClientRect().width), c: s.getAttribute('class')} : null}; }));
      if (altin) await shot(p, 'd1-altin-ust-cubuk-sikke', {clip: {x: 0, y: 0, width: 390, height: 140}});
      await ctx.close(); return r;
    };
    const a10 = await stil(10, true), e10 = await stil(10, false), e9 = await stil(9, false);
    const al = a10.find((x) => x.tur === 'altin') || {};
    ok('D1 Altın modda mod düğmesi: sikke simgesi (svg.ap51) görünür (display ≠ none, ≥ 20 px), daire altın degradeli; Elmas modundaki düğme V62.9 ile aynı hesaplanmış stilde',
      al.svg && al.svg.d !== 'none' && al.svg.w >= 20 && /gradient/.test(al.bg) && JSON.stringify(e10) === JSON.stringify(e9), {altin: al, elmas10: e10, elmas9: e9});
  }

  /* ================= Y: Altın Yolculuk kartı yok, ödül kazanımı kutlamalı ================= */
  {
    const {p, ctx} = await cihaz({kutla: true, saat: '2026-12-01T10:00:00+03:00', ls: {'dk-odul61': null}});
    await bek(p, 800);
    const y1 = await p.evaluate(() => ({view, ay: document.querySelectorAll('.ay61').length, sheet: (document.querySelector('.v-ov') || {}).innerText || '', rozet: Object.keys(V61.Yolculuk.rec().sahip.rozet)}));
    await shot(p, 'y1-elmas-ilk-gun-odul-kutlamasi');
    await kapat(p); await bek(p, 300);
    const y2 = await p.evaluate(() => document.querySelectorAll('.ay61').length);
    await shot(p, 'y2-elmas-ana-sayfa-yolculuk-karti-yok');
    await p.evaluate(() => V42.gec('premium')); await bek(p, 1400); await kapat(p); await goE(p, 'pdunya'); await bek(p, 1200);
    const y3 = await p.evaluate(() => ({view, ay: document.querySelectorAll('.ay61').length, ah: !!document.querySelector('.ah55')}));
    await shot(p, 'y3-altin-ana-sayfa-koridor-yolculuk-karti-yok', {fullPage: false});
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await bek(p, 400);
    await shot(p, 'y4-altin-ana-sayfa-alt-kisim');
    await kapat(p); await p.clock.setFixedTime(new Date('2026-12-02T10:00:00+03:00')); await p.reload(); await bek(p, 2400);
    await kapat(p); await p.clock.setFixedTime(new Date('2026-12-03T10:00:00+03:00')); await p.reload(); await bek(p, 2600);
    const y5 = await p.evaluate(() => ({view, ay: document.querySelectorAll('.ay61').length, sheet: (document.querySelector('.v-ov') || {}).innerText || '', cerceve: Object.keys(V61.Yolculuk.rec().sahip.cerceve), gun: (V61.Yolculuk.rec().gunler || []).concat(V61.Yolculuk.rec().bekleyen || [])}));
    await shot(p, 'y5-altin-ucuncu-gun-odul-kutlamasi');
    await kapat(p); await goE(p, 'profil46'); await bek(p, 1000);
    const y6 = await p.evaluate(() => ({kol: !!document.getElementById('kol61'), metin: (document.getElementById('kol61') || {}).innerText || ''}));
    ok('Y1 Altın Yolculuk kartı (.ay61) Elmas ana sayfasında, Altın ana sayfasında ve koridorda YOK; ödül sistemi çalışıyor: 1. gün “İlk Adım” rozeti kutlamayla gösterilir, 3. gün “İnce Altın” çerçevesi kutlamayla gösterilir (sessiz değil); kazanılanlar Profilim › Koleksiyon’da duruyor',
      y1.view === 'home' && y1.ay === 0 && /İlk Adım/.test(y1.sheet) && y1.rozet.includes('ilk-adim') && y2 === 0 && y3.view === 'pdunya' && y3.ay === 0 && y5.ay === 0 && /İnce Altın/.test(y5.sheet) && y5.cerceve.includes('altin') && y6.kol,
      {y1: {ay: y1.ay, sheet: y1.sheet.slice(0, 50)}, y3, y5: {view: y5.view, ay: y5.ay, sheet: y5.sheet.slice(0, 60), gun: y5.gun}, y6: {kol: y6.kol}});
    await ctx.close();
  }

  /* ================= G: günlük soru seçimi (web kuralı; Android kuralıyla eşliği tests/v62_7/kural.js) ================= */
  {
    const gunAc = async (iso) => { const {p, ctx} = await cihaz({koken: WEB, saat: iso}); const r = await p.evaluate(() => { const q = V62.Merak.bugunku(); return {id: q && q.id, kayit: JSON.parse(localStorage.getItem('dk-merak627') || 'null'), boy: V62.Merak.yayin().length, kart: (document.querySelector('.mk627-ev .mk627-s, #mk610-ev .mk627-s') || {}).textContent || ''}; }); return {p, ctx, r}; };
    let {p, ctx, r} = await gunAc('2026-12-10T09:00:00+03:00');
    const g1 = r; const LS = await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)]))));
    await p.reload(); await bek(p, 2200);
    const g1b = await p.evaluate(() => V62.Merak.bugunku().id);
    await p.clock.setFixedTime(new Date('2026-12-10T22:30:00+03:00')); await p.reload(); await bek(p, 2200);
    const g1c = await p.evaluate(() => V62.Merak.bugunku().id);
    await p.clock.setFixedTime(new Date('2026-12-11T07:00:00+03:00')); await p.reload(); await bek(p, 2200);
    const g2 = await p.evaluate(() => { const L = V62.Merak.yayin().map((q) => q.id); return {id: V62.Merak.bugunku().id, L}; });
    const ilerle = [];
    for (let d = 12; d <= 16; d++) { await p.clock.setFixedTime(new Date(`2026-12-${d}T12:00:00+03:00`)); await p.reload(); await bek(p, 1800); ilerle.push(await p.evaluate(() => V62.Merak.bugunku().id)); }
    const i0 = g2.L.indexOf(g1.id), siraDogru = g2.L.indexOf(g2.id) === (i0 + 1) % g2.L.length && ilerle.every((id, j) => g2.L.indexOf(id) === (i0 + 2 + j) % g2.L.length);
    await shot(p, 'g1-web-merak-karti');
    ok('G1 Günlük soru: havuz ' + g1.boy + ' yayındaki soru; aynı gün yeniden açılış (sabah, gece) aynı soru; ertesi gün sıradaki soru; art arda 7 günde her gün bir sonraki, tekrar yok',
      g1.boy >= 227 && g1.id && g1b === g1.id && g1c === g1.id && siraDogru && new Set([g1.id, g2.id, ...ilerle]).size === 7, {g1: g1.id, g1b, g1c, g2: g2.id, ilerle});
    await ctx.close();
  }

  /* ================= N: Merak bildirimine dokunma (APK benzetimi) ================= */
  const durum = () => ({uye: !!document.getElementById('uye39'), tn: document.documentElement.classList.contains('tn629-acik'), gir: !!document.getElementById('gir523'), altin: !!V39.on, view,
    ev: (document.querySelector('#mk610-ev .mk627-s') || {}).textContent || '', cevap: (document.querySelector('#mk610-ev .mk610-c') || {}).textContent || '', dd: [...document.querySelectorAll('#mk610-ev .mk610-dd button')].map((x) => x.textContent),
    evTop: document.getElementById('mk610-ev') ? Math.round(document.getElementById('mk610-ev').getBoundingClientRect().top) : null, hist: V30.hist.length, son: JSON.parse(localStorage.getItem('dk-deneyim39') || '{}')});
  const HEDEF = yeni.find((q) => q.t && q.sl === '9. Sınıf') || yeni[0];
  {
    // N1 soğuk açılış, seçim ekranı açık olacakken (hatırla yok), son mod Altın
    const {p, ctx} = await cihaz({altin: true, ls: {'dk-deneyim39': JSON.stringify({son: 'premium', hatirla: false})}, merak: {id: HEDEF.id, hedef: HEDEF.id}});
    await bek(p, 2500);
    const n1 = await p.evaluate(durum); await shot(p, 'n1-bildirim-soguk-acilis-elmas-kart');
    // geri tuşu: uygulama içi geçmişte seçim ekranına dönen kayıt kalmamalı (kök kayıt = ana sayfa)
    const n1g = await p.evaluate(() => ({hist: V30.hist.length, st: history.state, uye: !!document.getElementById('uye39')}));
    ok('N1 Bildirime dokunma, uygulama KAPALIYKEN (soğuk açılış, seçim ekranı açılacakken, son mod Altın): giriş/seçim ekranı yok, misafir profili, Elmas ana sayfa, Merak kartı bildirimdeki soruyla (' + HEDEF.id + ') AYNI, cevap ve “Ayrıntısını konuda oku” hazır; uygulama içi geri geçmişinde seçim ekranı kaydı yok (kök = ana sayfa)',
      !n1.uye && !n1.tn && !n1.gir && !n1.altin && n1.view === 'home' && n1.ev === HEDEF.s && n1.cevap.length > 10 && /Ayrıntı/.test(n1.dd.join()) && !n1g.uye && n1g.hist === 0 && !(n1g.st && n1g.st.u42), {n1g, n1: Object.assign({}, n1, {cevap: n1.cevap.slice(0, 40)}), n1g});
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz({altin: true, merak: {id: HEDEF.id, hedef: HEDEF.id}});
    await bek(p, 2500);
    const n2 = await p.evaluate(durum);
    ok('N2 Soğuk açılış, “hatırla” açık ve Altın: Elmas’a geçer, ana sayfada aynı soru açık', !n2.uye && !n2.altin && n2.view === 'home' && n2.ev === HEDEF.s, n2);
    await ctx.close();
  }
  {
    // N3 uygulama AÇIKKEN (onNewIntent → V62.Merak.ac(id,'bildirim')), Altın konu ekranında; sonra “Ayrıntısını konuda oku”
    const {p, ctx} = await cihaz({altin: true}); await kapat(p);
    await goE(p, 'pders', {pt: 'TPC-10-4-04', ptab: 'anlat'}); await bek(p, 900);
    await p.evaluate((id) => V62.Merak.ac(id, 'bildirim'), HEDEF.id); await bek(p, 1600);
    const n3 = await p.evaluate(durum); await shot(p, 'n3-bildirim-uygulama-acikken-elmas-kart');
    await p.click('#mk610-ev .mk627-b1'); await bek(p, 1600);
    const n3b = await p.evaluate(() => { const K = V62.Konum.kenar(), a = document.querySelector('#tb article.mk627-blk'); if (!a) return {view, yok: 1}; const hh = a.querySelector('h3,h4'), mk = [...a.querySelectorAll('mark')].map((m) => m.getBoundingClientRect()); return {view, t: G.t, ust: K.ust, alt: K.alt, h3: Math.round(hh.getBoundingClientRect().top), mUst: Math.round(Math.min(...mk.map((r) => r.top))), mAlt: Math.round(Math.max(...mk.map((r) => r.bottom))), n: mk.length}; });
    await shot(p, 'n4-ayrintisini-konuda-oku-elmas');
    ok('N3 Bildirime dokunma, uygulama AÇIKKEN (Altın konu ekranında): Elmas ana sayfa + aynı soru; “Ayrıntısını konuda oku” → konu ' + HEDEF.t + ', başlık üst çubukların altında, cevap parçaları alt menünün üstünde (görünür alanda)',
      !n3.altin && n3.view === 'home' && n3.ev === HEDEF.s && n3b.view === 'topic' && n3b.t === HEDEF.t && n3b.n >= 1 && n3b.h3 >= n3b.ust && n3b.mUst >= n3b.ust && n3b.mAlt <= n3b.alt, {n3: {view: n3.view, altin: n3.altin}, n3b});
    await ctx.close();
  }
  {
    // N4 ilk kurulum: tanışma ekranı açıkken bildirim → bekler; tanışma bitince kart açılır
    const {p, ctx} = await cihaz({ls: {'dk-profil53': null, 'dk-deneyim39': null}, merak: {id: HEDEF.id, hedef: HEDEF.id}});
    await p.waitForSelector('#tn629', {state: 'visible', timeout: 15000});
    const n4a = await p.evaluate(durum);
    await p.fill('#tn629-t', 'Deneme'); await p.click('.tn629-s[data-g="9"]'); await p.click('#tn629-b', {force: true}); await bek(p, 2500);
    const n4b = await p.evaluate(durum); await shot(p, 'n5-tanisma-sonrasi-bildirim-sorusu');
    ok('N4 İlk kurulumda (tanışma ekranı açık) bildirime dokunma: tanışma bitene kadar bekler (giriş ekranı yok); takma ad + sınıf seçilince seçim ekranı atlanır, Elmas ana sayfada aynı soru açılır',
      n4a.tn && !n4a.ev && !n4b.tn && !n4b.uye && !n4b.gir && n4b.view === 'home' && !n4b.altin && n4b.ev === HEDEF.s, {n4a: {tn: n4a.tn, ev: n4a.ev}, n4b: {view: n4b.view, uye: n4b.uye, altin: n4b.altin, ev: n4b.ev.slice(0, 50)}});
    await ctx.close();
  }

  /* ================= K: “Ayrıntısını konuda oku” konumu (iki mod, iki telefon boyu) ================= */
  for (const [w, h] of [[390, 844], [360, 640]]) for (const altin of [false, true]) {
    const {p, ctx} = await cihaz({w, h, altin, merak: {id: 'MK-072'}}); await kapat(p);
    const r = await p.evaluate(async () => { V62.Merak.ayrinti('MK-072'); await new Promise((r) => setTimeout(r, 1600)); const K = V62.Konum.kenar(), a = document.querySelector('#tb article.mk627-blk'); if (!a) return {view, yok: 1}; const mk = [...a.querySelectorAll('mark')].map((m) => m.getBoundingClientRect()); return {view, ust: K.ust, alt: K.alt, h: Math.round(a.querySelector('h3,h4').getBoundingClientRect().top), m0: Math.round(mk[0].top), m0b: Math.round(mk[0].bottom), mAlt: Math.round(Math.max(...mk.map((x) => x.bottom))), n: mk.length}; });
    const sigar = r.mAlt <= r.alt;
    await shot(p, `k-ayrinti-${altin ? 'altin' : 'elmas'}-${w}x${h}`);
    ok(`K ${altin ? 'Altın' : 'Elmas'} ${w}×${h}: “Ayrıntısını konuda oku” → bölüm başlığı ve ilk cevap parçası üst çubukların altında, alt menünün üstünde${sigar ? '; bütün parçalar görünür' : ' (bölüm ekrana sığmıyor: başlık ve ilk cevap parçası öncelikli, ikincisi kaydırınca)'}`,
      !r.yok && r.h >= r.ust && r.m0 >= r.ust && r.m0b <= r.alt, r);
    await ctx.close();
  }

  const sonuc = {tarih: new Date().toISOString(), surum: 'V62.10', gecen: S.filter((x) => x.ok).length, toplam: S.length, kontroller: S, sayfaHatalari: [...new Set(HATA)], disIstek: [...new Set(DIS)].length,
    not: 'Tarayıcı otomasyonu gerçek telefon değildir; Android bildirimi sahte köprüyle benzetildi.'};
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify(sonuc, null, 1));
  console.log(`\n${sonuc.gecen}/${sonuc.toplam} geçti · sayfa hataları: ${sonuc.sayfaHatalari.length} ${JSON.stringify(sonuc.sayfaHatalari).slice(0, 400)}`);
  await b.close();
  process.exit(sonuc.gecen === sonuc.toplam ? 0 : 1);
})();
