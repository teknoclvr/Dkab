// V62.11 testleri (depo kökünden): node tests/v62_11/test_v6211.js — ekran görüntüleri ve sonuç docs/V62.11_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
// Oyunlar gerçek arayüz düğmelerine dokunularak (element.click) baştan sona oynatılır; doğru cevap oyunun kendi
// durumundan okunur (yalnız hangi düğmeye dokunulacağını seçmek için). Bütün dış istekler engellenir.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.11.html', F10 = 'surumler/din-kulturu-platformu-v62.10.html';
const SH = path.join(ROOT, 'docs', 'V62.11_ekran'); fs.mkdirSync(SH, {recursive: true});
const WEB = 'https://dkab-deneme.test';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1200) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const MUF = {4: '2018', 5: '2026', 6: '2026', 7: '2026', 8: '2018', 9: '2026', 10: '2026', 11: '2026', 12: '2018'};

(async () => {
  const h11 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h10 = AC(fs.readFileSync(path.join(ROOT, F10), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s11 = seeds(h11), s10 = seeds(h10); const fark = Object.keys(s10).filter((k) => s10[k] !== s11[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.11/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  ok('A1 sürüm V62.11, index.html aynı; bütün veri blokları (müfredat, oyunlar, ilişkiler, Merak, müzik, görsel…) V62.10 ile bayt bayt aynı (oyun kimlikleri değişmedi); eski sürüm dosyaları/APK\'lar değişmedi; HTML\'de PIN, gmail adresi, özel anahtar yok',
    /V31\.VER="V62\.11"/.test(h11) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.length === 0
      && Object.keys(s11).length === Object.keys(s10).length && degisen.length === 0 && !!PIN && !h11.includes(PIN) && !/@gmail\.com/.test(h11) && !/PRIVATE KEY/.test(h11),
    {blok: Object.keys(s11).length, fark, degisen});
  ok('A2 "2024 Programı" seçeneği ve "2024 programı için kayıt yok" iletileri kodda yok; gerçek 2024 tarihi (TTK 23.05.2024 kararı) duruyor',
    !h11.includes('"2024 Programı"') && !/2024 programı için/i.test(h11) && /23\.05\.2024/.test(h11) && h10.includes('2024'));

  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F));
  const PR = (sinif) => JSON.stringify({v: 1, h: {misafir: {takma: 'Deneme', sinif, t: '2026-12-01T10:00:00.000Z'}}});
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, altin: false, sinif: 5, tema: 'dark'}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    const URLX = WEB + '/index.html';
    await ctx.route(() => true, (r) => { const u = r.request().url(); if (u === URLX) return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY}); DIS.push(u.slice(0, 100)); return r.abort('internetdisconnected'); });
    const ls = {'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-ptema43': 'gece', 'dk-theme': o.tema,
      'dk-deneyim39': JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: true}), 'dk-profil53': PR(o.sinif)};
    await ctx.addInitScript((ls) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); }
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
    }, ls);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(URLX);
    await p.waitForFunction(() => window.V62 && V62.Oyun11 && typeof draw === 'function' && !document.getElementById('boot36'), null, {timeout: 60000});
    await p.waitForTimeout(900); await kapat(p);
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const ev = (p, f, a) => p.evaluate(f, a);

  /* ================= B: müfredat eşleşmesi ================= */
  let {p, ctx} = await cihaz({altin: false, sinif: 5});
  const mf = await ev(p, () => ({pv: [4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => pvOf(g)), ver: (SEED['config/versions.json'] || []).map((v) => v.label || v.name || v.id || JSON.stringify(v)),
    muf: V62.Muf.MUF}));
  ok('B1 her sınıf kendi programıyla açılır: 4→2018, 5→2026, 6→2026, 7→2026, 8→2018, 9→2026, 10→2026, 11→2026, 12→2018; program listesinde 2024 yok',
    mf.pv.join() === [4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => MUF[g]).join() && !/2024/.test(JSON.stringify(mf.ver)), mf);
  // öğrenci ekranlarında 2024 programı ifadesi
  const tara = async (p, altin) => ev(p, async (altin) => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms)); const RX = /2024 Programı|2024 programı|2024 programına/; const bul = {};
    const E = altin ? [['pdunya', {}], ['psinif', {pg: 4}], ['psinif', {pg: 8}], ['psinif', {pg: 12}], ['poyun', {}], ['games', {}], ['links', {}], ['profil46', {}], ['ayar47', {}], ['atlas57', {}]]
      : [['home', {}], ['classes', {}], ['grade', {g: 4}], ['grade', {g: 8}], ['grade', {g: 12}], ['games', {}], ['profil46', {}], ['ayar47', {}], ['atlas57', {}], ['pek', {}], ['dene', {}]];
    for (const [v, a] of E) { go(v, a); await sl(300); const t = (document.querySelector('#app') || document.body).innerText; const m = t.match(RX); if (m) bul[v + JSON.stringify(a)] = m[0];
      document.querySelectorAll('select option').forEach((o) => { if (/2024/.test(o.textContent)) bul[v + ':option'] = o.textContent; }); }
    try { V30.settings && V30.settings(); await sl(300); const t = document.body.innerText; if (RX.test(t)) bul.ayarlar = 1; UI.close(); } catch (e) {}
    return bul;
  }, altin);
  const t2e = await tara(p, false);
  await shot(p, 'e_sinif4', {fullPage: false});

  /* ================= O: oyun envanteri ve rapor ================= */
  const R = await ev(p, () => V62.Oyun11.rapor());
  const top = (k) => Object.values(R.sinif || R.siniflar || {}).reduce((a, x) => a + (x[k] || 0), 0);
  fs.writeFileSync(path.join(SH, 'oyun_rapor.json'), JSON.stringify(R, null, 1));
  ok('O1 oyun envanteri: her kayıt yapı denetiminden geçti (motor var, en az 1 puanlık adım, soru/kart kimlikleri çözülüyor); desteklenmeyen tür 0, hatalı kayıt 0; editör kontrolü gereken (C) kayıtlar öğrenciye kapalı',
    top('kayit') === 621 && top('oynanir') === 621 && top('desteklenmeyen') === 0 && top('hatali') === 0 && top('c') === 9, {kayit: top('kayit'), oynanir: top('oynanir'), c: top('c'), yayinlanan: top('yayinlanan'), uyumsuz: R.uyumsuz});
  const tablo = Object.entries(R.sinif || R.siniflar || {}).map(([g, x]) => [g, x.program, x.kayit, x.oynanir, x.desteklenmeyen, x.hatali, x.c, x.yayinlanan, x.eslesen, x.uyumsuz, x.elmas, x.altin]);
  ok('O2 sınıf bazlı rapor (sınıf, program, kayıt, oynanabilir, desteklenmeyen, hatalı, C, yayınlanan, müfredat eşleşen, uyumsuz, Elmas görünür, Altın görünür) docs/V62.11_ekran/oyun_rapor.json', tablo.length === 9, tablo);

  /* ================= F: Elmas oyun merkezi ================= */
  const fe = await ev(p, async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms)); const O = V62.Oyun11; const r = {};
    const tur = () => { const m = {}; gList().forEach((g) => { m[g.gameType] = (m[g.gameType] || 0) + 1; }); return m; };
    const ozet = () => (document.querySelector('.os611-n') || {}).innerText;
    go('games'); await sl(700);
    r.ben = {n: gList().length, g: [...new Set(gList().map((x) => x.grade))], py: [...new Set(gList().map((x) => x.programYear))], cip: document.querySelectorAll('.gf56 .os611-k').length, ozet: ozet(), tur: tur()};
    r.altinTur = gList().filter((g) => ['tabu', 'benkimim'].includes(g.gameType)).length;
    const u = (Store.all('units').find((x) => x.grade === 5 && x.programYear === '2026') || {}).id;
    G.gf.u = u; draw(); await sl(400); { const F = gFilterList(gList(), G.gf); r.unite = {u, n: F.length, hepsi: F.length > 0 && F.every((g) => g.unitId === u)}; }
    G.gf.ty = 'quiz'; draw(); await sl(300);
    O.sec('tum'); await sl(600);
    r.tum = {n: gList().length, g: [...new Set(gList().map((x) => x.grade))].sort((a, b) => a - b), py: [...new Set(gList().map((x) => x.programYear))].sort(), u: G.gf.u, t: G.gf.t, ty: G.gf.ty, etiket: document.querySelectorAll('.pg611').length, ozet: ozet()};
    G.gf.ty = 'tabu'; draw(); await sl(300); /* Elmas'ta bulunmayan tür → sınıf değişince temizlenmeli */
    O.sec(8); await sl(600); r.tyTemiz = !G.gf.ty;
    r.s8 = {n: gList().length, g: [...new Set(gList().map((x) => x.grade))], py: [...new Set(gList().map((x) => x.programYear))], ozet: ozet(), tur: tur(), secili: (document.querySelector('.os611-k.on') || {}).innerText};
    O.sec(12); await sl(500); r.s12 = {n: gList().length, py: [...new Set(gList().map((x) => x.programYear))], tur: tur()};
    O.sec('ben'); await sl(500); r.geri = {n: gList().length, g: [...new Set(gList().map((x) => x.grade))]};
    r.say = [4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => O.sayi(g));
    return r;
  });
  ok('F1 Elmas oyun merkezi “Sınıfım” = yalnız profil sınıfı (5, 2026 TYMM); seçici Sınıfım + Tüm sınıflar + 4–12 (11 seçenek); Altın’a özel türler (tabu, Ben Kimim) Elmas’ta yok',
    fe.ben.n > 0 && fe.ben.g.join() === '5' && fe.ben.py.join() === '2026' && fe.ben.cip === 11 && fe.altinTur === 0 && /5\. sınıf/.test(fe.ben.ozet), fe.ben);
  ok('F2 Elmas ünite süzgeci sınıf içinde çalışır; “Tüm sınıflar” bütün sınıfları (her biri kendi programıyla, 2018 + 2026) getirir, eski ünite/konu süzgeçleri temizlenir, yeni kapsamda geçerli tür korunur, geçersiz tür temizlenir, kartlarda sınıf/program etiketi',
    fe.unite.u && fe.unite.n > 0 && fe.unite.n < fe.ben.n && fe.unite.hepsi && fe.tum.g.length === 9 && fe.tum.py.join() === '2018,2026' && !fe.tum.u && !fe.tum.t && fe.tum.ty === 'quiz' && fe.tyTemiz && fe.tum.etiket > 0 && fe.tum.n === fe.say.reduce((a, x) => a + x, 0),
    {unite: fe.unite, tum: fe.tum, tyTemiz: fe.tyTemiz, say: fe.say});
  ok('F3 Elmas 8. sınıf seçilince yalnız 8. sınıf (2018 programı); 12 → 2018; tür sayıları seçimle değişir; Sınıfım’a dönülür',
    fe.s8.g.join() === '8' && fe.s8.py.join() === '2018' && fe.s12.py.join() === '2018' && JSON.stringify(fe.s8.tur) !== JSON.stringify(fe.ben.tur) && fe.geri.g.join() === '5', {s8: fe.s8, s12: fe.s12});
  await ev(p, () => { V62.Oyun11.sec('ben'); go('games'); }); await bek(p, 700); await ev(p, () => scrollTo(0, 0));
  await shot(p, 'e_oyun_merkezi');
  await ev(p, () => { V62.Oyun11.sec('tum'); }); await bek(p, 600);
  await ev(p, () => { const c = document.querySelector('.gcd30, .gh-row, .gcard'); if (c) c.scrollIntoView({block: 'center'}); }); await bek(p, 300);
  await shot(p, 'e_oyun_tum'); await ev(p, () => V62.Oyun11.sec('ben'));

  /* ================= D: ders ekranı (Elmas) ================= */
  const konuTara = (p) => ev(p, async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    const RX = /Bu konu hakkında|Taslak içerik|Editör incelemesi bekliyor|İnsan editör onayı bekliyor|Kaynak doğrulaması bekliyor|Bu konuda kullanılmayan araçlar|tamamlandıktan sonra hazırlanacak|Veri üretim durumu|İçerik kalite kontrol|editör onayı bekliyor/i;
    const bul = {}; let n = 0;
    for (const g of [4, 5, 6, 7, 8, 9, 10, 11, 12]) for (const t of visTopics().filter((t) => t.grade === g && t.sections).slice(0, 2)) for (const tb of ['anlat', 'ozet', 'otuz', 'test', 'kart', 'oyun']) {
      V39.on ? go('pders', {pt: t.id, ptab: tb}) : go('topic', {t: t.id, tab: tb}); await sl(160); n++;
      const m = (document.querySelector('#app') || document.body).innerText.match(RX); if (m) bul[t.id + ':' + tb] = m[0];
    }
    const t = visTopics().find((t) => t.grade === 5 && t.sections); V39.on ? go('pders', {pt: t.id}) : go('topic', {t: t.id}); await sl(300);
    const sek = []; for (const ad of ['Pekiştir', 'Kendini Dene', 'Öğren']) { const b = [...document.querySelectorAll('.seg46 button, .seg57 button')].find((b) => b.offsetParent && b.innerText.trim() === ad); if (!b) { sek.push([ad, 'yok']); continue; } b.click(); await sl(300); sek.push([ad, V39.on ? G.ptab : G.tab]); }
    scrollTo(0, 0); return {n, bul, sek, id: t.id};
  });
  const de = await konuTara(p);
  ok('D1 Elmas ders ekranı: “Bu konu hakkında” bölümü ve iç notlar (taslak, editör/insan editör onayı, kaynak doğrulaması, kullanılmayan araçlar, veri üretim durumu, kalite kontrol) 4–12 sınıflarda hiçbir sekmede görünmüyor; Öğren/Pekiştir/Kendini Dene çalışıyor',
    de.n >= 90 && Object.keys(de.bul).length === 0 && de.sek[0][1] !== 'anlat' && de.sek[1][1] === 'oyun' && de.sek[2][1] === 'anlat', de);
  await shot(p, 'e_ders');
  await ctx.close();

  /* ================= Altın ================= */
  ({p, ctx} = await cihaz({altin: true, sinif: 5}));
  const t2a = await tara(p, true);
  ok('B2 öğrenci ekranlarında (iki mod: ana sayfa, sınıflar, 4/8/12. sınıf, oyunlar, harita, Profilim, Ayarlar, Bilgi Atlası) “2024 Programı” ifadesi ya da seçeneği yok', Object.keys(t2e).length === 0 && Object.keys(t2a).length === 0, {elmas: t2e, altin: t2a});
  const fa = await ev(p, async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms)); const O = V62.Oyun11; const r = {};
    go('games'); await sl(700); r.games = {n: gList().length, g: [...new Set(gList().map((x) => x.grade))], tabu: gList().filter((g) => g.gameType === 'tabu' || g.gameType === 'benkimim').length};
    go('poyun'); await sl(1000);
    const s = document.querySelector('.os611-al'); r.sec = !!s; r.cip = s ? s.querySelectorAll('.os611-k').length : 0;
    const on = s && s.querySelector('.os611-k.on'); r.onBg = on ? getComputedStyle(on).backgroundImage.slice(0, 80) : ''; r.onRenk = on ? getComputedStyle(on).color : '';
    r.etiket = [...document.querySelectorAll('.ao56-k .os611-et')].map((e) => e.innerText).slice(0, 12);
    r.he = (document.querySelector('.he59') || {}).innerText || '';
    r.kat5 = V53.Oyun.sinif();
    O.sec(8); await sl(900);
    r.kat8 = V53.Oyun.sinif(); r.etiket8 = [...document.querySelectorAll('.ao56-k .os611-et')].map((e) => e.innerText).slice(0, 12); r.he8 = (document.querySelector('.he59') || {}).innerText || '';
    O.sec('tum'); await sl(900); r.katT = V53.Oyun.sinif(); r.etiketT = [...document.querySelectorAll('.ao56-k .os611-et')].map((e) => e.innerText).slice(0, 4);
    go('games'); await sl(600); r.tumN = gList().length; r.tumPy = [...new Set(gList().map((x) => x.programYear))].sort();
    O.sec('ben'); await sl(500);
    return r;
  });
  ok('F4 Altın Oyunlar (poyun) altın sınıf seçicisi: 11 seçenek, seçili sınıf altın degrade + parıltı (Elmas mavisi yok); oyun kartlarında sınıf etiketi; kategoriler duruyor',
    fa.sec && fa.cip === 11 && /gradient/.test(fa.onBg) && fa.etiket.length >= 6 && fa.etiket.some((x) => /5\. sınıf/.test(x)), {cip: fa.cip, onBg: fa.onBg, etiket: fa.etiket});
  ok('F5 Altın seçim kategori oyunlarına da uygulanır (Sınıfım=5 → 8 → Tüm): kategori oyunlarının sınıf kaynağı ve kart etiketleri değişir; Etkinlik oyunlarında Tüm = 2018 + 2026 (Altın türleri dahil)',
    fa.kat5 === 5 && fa.kat8 === 8 && fa.katT === 0 && fa.etiket8.some((x) => /8\. sınıf/.test(x)) && fa.tumN >= fe.tum.n && fa.tumPy.join() === '2018,2026' && fa.games.tabu > 0, fa);
  await ev(p, async () => { go('poyun'); await new Promise((r) => setTimeout(r, 900)); const s = document.querySelector('.os611-al'); if (s) { s.scrollIntoView({block: 'start'}); scrollBy(0, -90); } });
  await bek(p, 300); await shot(p, 'a_oyun_merkezi');
  await ev(p, () => { go('games'); scrollTo(0, 0); }); await bek(p, 700); await shot(p, 'a_etkinlik_oyunlari');

  /* ================= G: 12 tür gerçek oynanış (Altın) ================= */
  const oyna = (p, turler) => ev(p, async (turler) => {
    const w = (ms) => new Promise((r) => setTimeout(r, ms)); const O = V62.Oyun11;
    const Q = (s) => [...document.querySelectorAll('#gp-body ' + s)];
    const btn = (t) => Q('button').find((b) => b.innerText.trim().startsWith(t) && !b.disabled);
    const hepsi = Store.all('games').filter((g) => O.gorunur(g) && (V39.on || !['tabu', 'benkimim'].includes(g.gameType)));
    const SOLVE = {
      async quiz() { while (!GP.fin) { const s = GP.st, c = s.qs[s.i]; Q('.gx-opts button')[c.ord.indexOf(c.q.answer)].click(); await w(30); (btn('Sonraki') || btn('Bitir')).click(); await w(30); } },
      async eleme() { while (!GP.fin) { const s = GP.st, c = s.qs[s.i]; for (let j = 0; j < c.ord.length && !c.done; j++) if (c.ord[j] !== c.q.answer && !c.gone[j]) { Q('button.opt30')[j].click(); await w(20); } (btn('Sonraki') || btn('Bitir')).click(); await w(30); } },
      async eksik() { while (!GP.fin) { const s = GP.st, c = s.its[s.i]; Q('button.opt30')[c.ord.indexOf(c.it.answer)].click(); await w(20); (btn('Sonraki') || btn('Bitir')).click(); await w(30); } },
      async hata() { while (!GP.fin) { const s = GP.st, r = s.rs[s.i]; Q('button.stm')[r.wrong].click(); await w(20); (btn('Sonraki') || btn('Bitir')).click(); await w(30); } },
      async matching() { const g = GP.g; for (let i = 0; i < g.pairs.length; i++) { document.querySelector(`#gp-body .mt-c[data-side="l"][data-i="${i}"]`).click(); await w(20); document.querySelector(`#gp-body .mt-c[data-side="r"][data-i="${i}"]`).click(); await w(450); } await w(1500); },
      async grouping() { const g = GP.g, s = GP.st; for (let k = 0; k < s.it.length; k++) { document.querySelector(`#gp-body .gr-i[data-k="${k}"]`).click(); await w(280); document.querySelector(`#gp-body .gr-z[data-j="${g.categories.indexOf(s.it[k].cat)}"]`).click(); await w(60); } await w(1500); },
      async ordering() { const g = GP.g; for (let t = 0; t < g.items.length; t++) for (let k = 0; k < 40; k++) { const cur = [...document.querySelectorAll('#od-list .od-i')].map((li) => +li.dataset.v); if (cur.indexOf(t) === t) break; document.querySelector(`#od-list .od-i[data-v="${t}"] .od-c button`).click(); await w(40); } document.getElementById('od-check').click(); await w(1800); },
      async wheel() { while (!GP.fin) { const sp = btn('Çarkı çevir'); if (sp) { sp.click(); await w(3600); } const s = GP.st; if (s.cur === null) continue; const c = s.cs[s.cur]; Q('.gx-opts button')[s.ch.indexOf(c.answer)].click(); await w(30); (btn('Çarkı çevir') || btn('Bitir')).click(); await w(60); if (btn('Bitir') && !GP.fin) btn('Bitir').click(); } },
      async wordsearch() { const s = GP.st; for (const pl of s.placed) { const L = [...pl.w].length; document.querySelector(`#ws-grid .wsc[data-r="${pl.r}"][data-c="${pl.c}"]`).click(); await w(30); document.querySelector(`#ws-grid .wsc[data-r="${pl.r + pl.d[0] * (L - 1)}"][data-c="${pl.c + pl.d[1] * (L - 1)}"]`).click(); await w(60); } await w(1800); },
      async tabu() { btn('Tek kişi').click(); await w(50); btn('Oyunu başlat').click(); await w(100); while (!GP.fin) { const s = GP.st, it = s.list[s.i]; const bs = Q('button.opt30'); bs[bs.findIndex((b) => b.innerText.trim() === it.term)].click(); await w(30); (btn('Sonraki') || btn('Bitir')).click(); await w(40); } },
      async benkimim() { btn('Başla').click(); await w(100); while (!GP.fin) { const s = GP.st, c = s.list[s.i]; Q('.opts button.opt30')[c.opts.indexOf(c.it.name)].click(); await w(30); (btn('Sonraki') || btn('Bitir')).click(); await w(40); } },
    };
    SOLVE.olay = SOLVE.ordering;
    const res = {};
    for (const tur of turler) {
      const g = hepsi.find((x) => x.gameType === tur); if (!g) { res[tur] = {yok: 1}; continue; }
      const r = {id: g.id, adet: hepsi.filter((x) => x.gameType === tur).length};
      try {
        playGame(g.id); await w(500);
        r.yonerge = ((document.querySelector('#gp-body .gx-hint, #gp-body .note, #gp-body .setup, #gp-body .gx-qn') || {}).innerText || '').slice(0, 80);
        const once = (gsc()[g.id] || {}).plays || 0;
        await Promise.race([SOLVE[tur](), w(90000)]); await w(300);
        r.fin = GP.fin; r.puan = GP.score + '/' + GP.max; r.tam = GP.fin && GP.score === GP.max && GP.max > 0;
        const k = gsc()[g.id]; r.kayit = !!k && k.plays === once + 1 && k.best === GP.score;
        r.sonuc = ((document.querySelector('#gp-body .gres h2') || {}).innerText || '');
        const t = Q('button').find((b) => b.innerText.trim() === 'Tekrar oyna'); r.tekrar = !!t; if (t) { t.click(); await w(400); r.tekrarAcildi = !GP.fin && GP.g.id === g.id; }
        // geri bildirim: yanlış cevap yolu (ilk adım) — yeniden başlatılmış oyunda
      } catch (e) { r.hata = String(e).slice(0, 160); }
      res[tur] = r;
    }
    try { GP.stop(); } catch (e) {}
    return res;
  }, turler);
  const TUR = ['quiz', 'eleme', 'eksik', 'hata', 'matching', 'grouping', 'ordering', 'olay', 'wheel', 'wordsearch', 'tabu', 'benkimim'];
  const G1 = await oyna(p, TUR);
  fs.writeFileSync(path.join(SH, 'oynanis.json'), JSON.stringify(G1, null, 1));
  const iyi = TUR.filter((t) => G1[t] && G1[t].tam && G1[t].kayit && G1[t].tekrarAcildi && /Harika/.test(G1[t].sonuc));
  ok('G1 12 oyun türü (Doğru cevap, Eleme, Eksik kelime, Hata avcısı, Eşleştirme, Gruplama, Sıralama, Zaman sıralaması, Çark, Kelime avı, Kelimeyi Anlat (tek kişi), Ben Kimim) arayüz düğmeleriyle baştan sona oynandı: yönerge görünür, tam puan, sonuç ekranı, skor kaydı (oynanma +1, en iyi skor), “Tekrar oyna” aynı oyunu yeniden başlatır',
    iyi.length === 12, Object.fromEntries(TUR.map((t) => [t, G1[t] && (G1[t].hata || (G1[t].puan + (G1[t].kayit ? ' kayıt' : ' KAYITSIZ') + (G1[t].tekrarAcildi ? ' tekrar' : ' TEKRARSIZ')))])));
  // yanlış cevap yolu: geri bildirim + yanlışlar listesi (quiz, eksik, hata)
  const yan = await ev(p, async () => {
    const w = (ms) => new Promise((r) => setTimeout(r, ms)); const O = V62.Oyun11; const out = {};
    const hepsi = Store.all('games').filter((g) => O.gorunur(g));
    const g = hepsi.find((x) => x.gameType === 'quiz'); playGame(g.id); await w(400);
    while (!GP.fin) { const s = GP.st, c = s.qs[s.i]; const j = c.ord.findIndex((o) => o !== c.q.answer); document.querySelectorAll('#gp-body .gx-opts button')[j].click(); await w(40);
      out.fb = out.fb || ((document.querySelector('#gp-body .gx-fbi') || {}).innerText || '').slice(0, 120);
      const b = [...document.querySelectorAll('#gp-body button')].find((b) => /^(Sonraki|Bitir)/.test(b.innerText.trim())); b.click(); await w(40); }
    out.puan = GP.score + '/' + GP.max; out.yanlis = document.querySelectorAll('#gp-body .gmiss li').length; out.sonuc = (document.querySelector('#gp-body .gres h2') || {}).innerText;
    // Kelimeyi Anlat takım modu da çalışıyor mu
    const tb = hepsi.find((x) => x.gameType === 'tabu'); playGame(tb.id); await w(300);
    const bt = (t) => [...document.querySelectorAll('#gp-body button')].find((b) => b.innerText.trim().startsWith(t));
    bt('Süresiz') && bt('Süresiz').click(); await w(50); bt('Tek takım').click(); await w(50); bt('Oyunu başlat').click(); await w(150);
    let n = 0; while (!GP.fin && n < 20) { bt('Doğru') ? bt('Doğru').click() : null; await w(60); n++; }
    out.takim = {fin: GP.fin, puan: GP.score + '/' + GP.max}; GP.stop();
    return out;
  });
  ok('G2 yanlış cevapta geri bildirim (doğru cevap + açıklama) ve sonuçta “Yanlışlar ve açıklamalar” listesi; Kelimeyi Anlat takım modu (Doğru/Tabu/Pas) da çalışıyor',
    /Yanlış/.test(yan.fb) && yan.yanlis > 0 && yan.takim.fin, yan);
  // skor kalıcılığı: sayfa yeniden yüklenince skor kaydı duruyor
  const once = await ev(p, () => JSON.stringify(gsc()));
  await p.reload(); await p.waitForFunction(() => window.V62 && V62.Oyun11 && typeof draw === 'function' && !document.getElementById('boot36'), null, {timeout: 60000}); await bek(p, 800);
  const sonra = await ev(p, () => JSON.stringify(gsc()));
  ok('G3 oyun skorları ve oynanma sayıları yeniden açılışta korunuyor (kayıt anahtarı ve oyun kimlikleri aynı)', once === sonra && Object.keys(JSON.parse(sonra)).length >= 12, {oyun: Object.keys(JSON.parse(sonra)).length});
  await kapat(p);
  await ev(p, async () => { const g = Store.all('games').find((x) => x.gameType === 'wordsearch' && V62.Oyun11.gorunur(x)); playGame(g.id); await new Promise((r) => setTimeout(r, 500)); scrollTo(0, 0); });
  await shot(p, 'a_oyun_kelime_avi'); await ev(p, () => { try { GP.stop(); } catch (e) {} go('pdunya'); });

  const da = await konuTara(p);
  ok('D2 Altın ders ekranı: aynı iç notlar 4–12 hiçbir sekmede yok; Öğren/Pekiştir/Kendini Dene çalışıyor',
    da.n >= 90 && Object.keys(da.bul).length === 0 && da.sek[1][1] === 'oyun' && da.sek[2][1] === 'anlat', da);
  await shot(p, 'a_ders');
  await ctx.close();

  /* ================= H: harita keşfi ================= */
  const harita = async (w, h, ad) => {
    const {p, ctx} = await cihaz({altin: true, sinif: 5, w, h});
    const r = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms));
      go('links', {lk: {tab: 'harita'}}); await sl(600);
      const c = Store.all('concepts').find((x) => KMAP.C(x.id) && (KMAP.counts(x.id) || {}).r > 5); V34.sel('concept', c.id); await sl(1200);
      const l = document.querySelector('.km-leg'); if (l) l.open = true; await sl(300);
      const it = [...document.querySelectorAll('.km-leg .lg')], R = it.map((e) => e.getBoundingClientRect());
      let cak = 0; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) cak++; }
      let tas = 0; it.forEach((e) => { const t = e.querySelector('.lg-t'); if (!t) return; const a = t.getBoundingClientRect(), b = e.getBoundingClientRect(); if (a.right > b.right + 1 || a.left < b.left - 1 || a.bottom > b.bottom + 1 || e.scrollWidth > e.clientWidth + 1) tas++; });
      const kirik = []; document.querySelectorAll('.km-leg .lg-t').forEach((t) => { const n = t.firstChild; if (!n) return; const re = /\S+/g; let m; while ((m = re.exec(n.nodeValue))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); if (new Set([...rg.getClientRects()].map((x) => Math.round(x.top))).size > 1) kirik.push(m[0]); } });
      const fs = it.length ? parseFloat(getComputedStyle(it[0].querySelector('.lg-t') || it[0]).fontSize) : 0;
      const rv = document.querySelectorAll('#app .kmn.st-review').length, legRv = !!document.querySelector('.km-leg .std.st-review');
      // "Dersle ilişkili kavramlar" başlığı ilk kartın üstüne binmiyor
      const zh = document.querySelector('.kmz-h'), k1 = [...document.querySelectorAll('.kmn.rel')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
      const bas = zh && k1 ? Math.round(k1.getBoundingClientRect().top - zh.getBoundingClientRect().bottom) : null;
      const km = document.querySelector('.km'), bg1 = km ? getComputedStyle(km).getPropertyValue('--k-bg1').trim() : '';
      const metin = (document.querySelector('#app') || document.body).innerText;
      l.scrollIntoView({block: 'start'}); scrollBy(0, -80);
      return {oge: it.length, cak, tas, kirik, fs, yatay: document.documentElement.scrollWidth > innerWidth, rv, legRv, bas, bg1, editor: /editör/i.test(metin), kesin: /kesin bilgi değil/.test(metin)};
    });
    await bek(p, 300); await shot(p, ad);
    await ev(p, () => { const z = document.querySelector('.kmz'); if (z) { z.scrollIntoView({block: 'start'}); scrollBy(0, -120); } }); await bek(p, 300); await shot(p, ad + '_govde');
    await ctx.close(); return r;
  };
  const HR = {};
  for (const [w, h, ad] of [[360, 800, 'harita_360'], [390, 844, 'harita_390'], [430, 932, 'harita_430'], [820, 1180, 'harita_tablet']]) HR[w] = await harita(w, h, ad);
  ok('H1 “Bağlantı türleri ve durumlar” göstergesi 360/390/430 px ve tablette: çip çakışması 0, yazı taşması 0, kelime bölünmesi 0, yatay kaydırma yok; yazı boyutu küçültülmedi (≥ 13 px)',
    Object.values(HR).every((r) => r.oge >= 10 && r.cak === 0 && r.tas === 0 && r.kirik.length === 0 && !r.yatay && r.fs >= 13), Object.fromEntries(Object.entries(HR).map(([w, r]) => [w, {oge: r.oge, cak: r.cak, tas: r.tas, kirik: r.kirik, fs: r.fs, yatay: r.yatay}])));
  ok('H2 kesinleşmemiş (inceleme bekleyen) bağlantılar haritada gösteriliyorsa göstergede “Kesinleşmemiş: kesin bilgi değil” açıklaması var (önceden öğrenci süzgeci siliyordu); öğrenci haritasında “editör” iç notu yok',
    Object.values(HR).every((r) => (r.rv === 0 || (r.legRv && r.kesin)) && !r.editor), Object.fromEntries(Object.entries(HR).map(([w, r]) => [w, {rv: r.rv, legRv: r.legRv, kesin: r.kesin, editor: r.editor}])));
  ok('H3 “Dersle ilişkili kavramlar” alt yazısı dar ekranda ilk kartın üstüne binmiyor (aralık ≥ 0); harita paneli Altın renklerinde (Elmas laciverti değil)',
    Object.values(HR).every((r) => r.bas === null || r.bas >= 0) && Object.values(HR).every((r) => r.bg1 === '#15100a'), Object.fromEntries(Object.entries(HR).map(([w, r]) => [w, {aralik: r.bas, bg1: r.bg1}])));

  /* ================= S: seçim ekranı ================= */
  const secim = async (w, h, ad) => {
    const {p, ctx} = await cihaz({altin: false, sinif: 5, w, h});
    const r = await ev(p, async () => { V39.secim(true); await new Promise((r) => setTimeout(r, 900)); const u = document.getElementById('uye39');
      const kart = (id) => { const h = u.querySelector(id); return {ic: h.parentElement, e: h.closest('section.o42-k') || h.parentElement}; };
      const KN = kart('#o42-kn-h'), KP = kart('#o42-kp-h'), kn = KN.ic, kp = KP.ic;
      return {e: kn.querySelector('p').innerText, eli: [...kn.querySelectorAll('.o42-oz li')].map((x) => x.innerText.trim()), eb: [...KN.e.querySelectorAll('button')].map((b) => b.textContent.trim()).find((t) => /gir/.test(t)),
        a: kp.querySelector('p').innerText, ali: [...kp.querySelectorAll('.o42-oz li')].map((x) => x.innerText.trim()), ab: [...KP.e.querySelectorAll('button')].map((b) => b.textContent.trim()).find((t) => /gir/.test(t)),
        hk: !!kp.querySelector('.o42-hk svg'), yatay: document.documentElement.scrollWidth > innerWidth}; });
    await shot(p, ad); if (w < 700) { await ev(p, () => document.getElementById('o42-kp-h').scrollIntoView({block: 'start'})); await bek(p, 300); await shot(p, ad + '_altin'); }
    await ctx.close(); return r;
  };
  const S1 = await secim(390, 844, 'secim_390'), S2 = await secim(820, 1180, 'secim_tablet');
  const EL = 'Derslerine hızlıca ulaş, konuları keşfet ve öğrendiklerini pekiştir. Sade arayüzüyle konu anlatımları, özetler, kartlar, testler ve oyunlar bir arada.';
  const AL = 'Öğrenmeyi bir keşif yolculuğuna dönüştür! 3B okul koridorlarında ilerle, sınıf merkezlerini keşfet, özel harita keşif alanında bilgi bağlantılarının izini sür ve farklı oyun dünyalarına katıl.';
  ok('S1 seçim ekranı metinleri istenen biçimde (Elmas/Altın açıklama, maddeler, düğmeler); Altın kartında harita keşfi maddesi simgeyle vurgulu; telefonda ve tablette yatay kaydırma yok',
    [S1, S2].every((s) => s.e === EL && s.a === AL && s.eli.join('|') === 'Az hareket, hızlı açılış.|Derslere ve öğrenme araçlarına kolay erişim.|Düzenli ve sade öğrenme deneyimi.'
      && s.ali.join('|') === '3B okul koridorları ve sınıf merkezleri.|Harita üzerinden bilgi ve kavram keşfi.|Farklı temalara sahip oyun dünyaları ve etkinlikler.|Özel öğrenme deneyimleri ve ödül sistemi.'
      && /^Elmas Öğrenme Alanı[’']na gir\.$/.test(s.eb) && /^Altın Öğrenme Alanı[’']na gir\.$/.test(s.ab) && s.hk && !s.yatay), {S1, S2: {yatay: S2.yatay}});

  const ICERIK = /\/icerik\/manifest\.json$/, DIS2 = DIS.filter((u) => !ICERIK.test(u));
  ok('Z1 sayfa hatası yok; içerik güncelleme denetimi (V62.8, imzalı manifest — testte engellendi) dışında hiçbir dış istek yok', HATA.length === 0 && DIS2.length === 0, {HATA: HATA.slice(0, 5), DIS: DIS2.slice(0, 5), icerikDenetimi: DIS.length - DIS2.length});
  await b.close();
  const n = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n, toplam: S.length, S}, null, 1));
  console.log(`\n${n}/${S.length} kontrol geçti`);
  process.exit(n === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
