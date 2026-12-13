// V62.9 testleri (depo kökünden): node tests/v62_9/test_v629.js — ekran görüntüleri ve sonuç docs/V62.9_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
// APK adresi (appassets kökeni) + SAHTE DKAndroid köprüsü (bildirim/Merak/zaman yanıtları). Bütün dış istekler engellenir ve sayılır
// (internetsiz çalışma). Güncelleme testi (S15) aynı kökende önce V62.8'i, sonra V62.9'u açar.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.9.html', F8 = 'surumler/din-kulturu-platformu-v62.8.html';
const SH = path.join(ROOT, 'docs', 'V62.9_ekran'); fs.mkdirSync(SH, {recursive: true});
const APK = 'https://appassets.androidplatform.net', ICERIK = 'https://thrclvr1.github.io/Thrclvr/icerik/';
const S = [], HATA = [], DIS = [], ICER = [];   // ICER: salt okunur merkezi içerik denetimi (yalnız eğitim içeriği; internet yok sayılır)
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 900) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');

(async () => {
  const h9 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h8 = AC(fs.readFileSync(path.join(ROOT, F8), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.9/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  ok('A1 sürüm V62.9, index.html aynı; bütün veri blokları (müfredat, ilişkiler, sureler-dualar, yıllık plan, oyun, Merak, merkezi içerik, müzik, görsel) V62.8 ile bayt bayt aynı; eski sürüm dosyaları değişmedi; HTML\'de PIN/şifre, gmail adresi, özel anahtar yok',
    /V31\.VER="V62\.9"/.test(h9) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(seeds(h9)) === JSON.stringify(seeds(h8))
      && degisen.length === 0 && !!PIN && !h9.includes(PIN) && !/@gmail\.com/.test(h9) && !/PRIVATE KEY/.test(h9), {blok: Object.keys(seeds(h9)).length, degisen});

  const b = await chromium.launch();
  const BODY = {9: fs.readFileSync(path.join(ROOT, F)), 8: fs.readFileSync(path.join(ROOT, F8))};
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, ls: null, renk: 'dark', surum: 9, kutla: false}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: o.renk, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', acceptDownloads: true});
    ctx.__surum = o.surum;
    await ctx.route(() => true, (r) => {
      const u = r.request().url();
      if (u === APK + '/assets/index.html') return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY[ctx.__surum]});
      if (u.startsWith(ICERIK)) { ICER.push(u); return r.abort('internetdisconnected'); }
      DIS.push(u.slice(0, 100)); return r.abort('internetdisconnected');
    });
    await ctx.addInitScript(([o]) => {
      if (o.ls && !localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in o.ls) localStorage.setItem(k, o.ls[k]); }
      if (!o.kutla) { const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5); }
      const dl = []; window.__giden = [];
      const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      window.DKAndroid = {postMessage(m) {
        const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (/^merak-/.test(x.tur)) yan({tur: 'merak-durum', acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-13', izin: true, sdk: 34});
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(APK + '/assets/index.html'); await p.waitForTimeout(2400);
    await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady, null, {timeout: 30000});
    return {p, ctx};
  };
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #sn53, #gg54, #rh517-m').forEach((x) => x.remove()); document.documentElement.classList.remove('sn53-acik'); try { V39.secim(false); } catch (e) {} });
  const lsHepsi = (p) => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
  const PR = (takma, sinif) => JSON.stringify({v: 1, h: {misafir: {takma, sinif, t: '2026-12-01T10:00:00.000Z'}}});
  const TEMEL = (x) => Object.assign({'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-ptema43': 'gece', 'dk-theme': 'dark',
    'dk-deneyim39': JSON.stringify({son: 'normal', hatirla: true}), 'dk-profil53': PR('Kitapsever', 6)}, x || {});
  const gorunurMetin = (p) => p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden').map((e) => e.textContent.trim()).filter(Boolean).join(' | '));

  /* ================= S1–S4: ilk açılış (takma ad + sınıf), kalıcılık, Profilim'den değiştirme, misafir ================= */
  {
    DIS.length = 0;
    const {p, ctx} = await cihaz({ls: {'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-lite': '0'}});
    await p.waitForSelector('#tn629', {state: 'visible', timeout: 15000});
    const t0 = await p.evaluate(() => {
      const d = document.getElementById('tn629'), r = d.getBoundingClientRect();
      return {gorunur: getComputedStyle(d).visibility === 'visible' && r.height > 500, metin: d.innerText, kart: [...d.querySelectorAll('.tn629-s')].map((x) => +x.dataset.g),
        renk: [...d.querySelectorAll('.tn629-s')].map((x) => getComputedStyle(x).backgroundImage), eposta: !!d.querySelector('input[type=email],input[type=password]'),
        google: /google/i.test(d.innerText), uye: getComputedStyle(document.getElementById('uye39') || document.body).visibility};
    });
    await shot(p, 's1-ilk-acilis-tanisma');
    const dene = async (v) => { await p.fill('#tn629-t', v); await p.click('#tn629-b', {force: true}); await bek(p, 150); return p.evaluate(() => ({d: document.getElementById('tn629-d').textContent, acik: !!document.getElementById('tn629')})); };
    const gecersiz = {};
    for (const v of ['', 'A', 'ali@ornek.com', '05321234567', 'www.ornek.com', '<b>x</b>', '12345', 'Bu ad yirmi karakterden uzun']) gecersiz[v || '(boş)'] = await dene(v);
    await p.fill('#tn629-t', 'Yıldız_7'); await p.click('#tn629-b', {force: true}); await bek(p, 150);
    const sinifsiz = await p.evaluate(() => ({d: document.getElementById('tn629-d').textContent, acik: !!document.getElementById('tn629')}));
    await p.click('.tn629-s[data-g="6"]'); await bek(p, 200);
    const sec = await p.evaluate(() => { const x = document.querySelector('.tn629-s.on'); return {g: x && x.dataset.g, golge: x && getComputedStyle(x).boxShadow.length > 20, kenar: x && getComputedStyle(x).borderTopWidth, hazir: document.getElementById('tn629-b').classList.contains('hazir')}; });
    await shot(p, 's1-ilk-acilis-secili');
    await p.click('#tn629-b', {force: true}); await bek(p, 700);
    const s1 = await p.evaluate(() => ({acik: !!document.getElementById('tn629'), prof: JSON.parse(localStorage.getItem('dk-profil53') || 'null'), secim: !!document.getElementById('uye39'), id: V53.Hesap.id(), ad: V53.Hesap.gorunenAd()}));
    await shot(p, 's1-sonra-mod-secimi');
    ok('S1 ilk açılış: tanışma ekranı (takma ad + 4–12 sınıf kartları, renkli); e-posta/şifre/Google YOK; geçersiz takma adlar (boş, tek harf, e-posta, telefon, adres, HTML, yalnız rakam, 20+ karakter) ve sınıfsız başlama reddedilir; geçerli ad + 6. sınıf misafir profiline kaydedilir, sonra mod seçimi gelir',
      t0.gorunur && t0.kart.join() === '4,5,6,7,8,9,10,11,12' && new Set(t0.renk).size === 9 && !t0.eposta && !t0.google && t0.uye === 'hidden'
        && Object.values(gecersiz).every((x) => x.acik && x.d.length > 3) && sinifsiz.acik && /sınıf/i.test(sinifsiz.d) && sec.g === '6' && sec.golge && sec.kenar === '2px' && sec.hazir
        && !s1.acik && s1.prof.h.misafir.takma === 'Yıldız_7' && s1.prof.h.misafir.sinif === 6 && s1.secim && s1.id === 'misafir' && s1.ad === 'Yıldız_7',
      {t0: Object.assign({}, t0, {metin: t0.metin.slice(0, 80)}), gecersiz: Object.fromEntries(Object.entries(gecersiz).map(([k, v]) => [k, v.d])), sinifsiz: sinifsiz.d, sec, s1: {prof: s1.prof.h.misafir, secim: s1.secim}});
    await p.evaluate(() => V42.gec('normal')); await bek(p, 900);
    // S2: yeniden aç
    await p.reload(); await bek(p, 3000);
    const s2 = await p.evaluate(() => ({tn: !!document.getElementById('tn629'), sn: !!document.getElementById('sn53'), ad: V53.Hesap.gorunenAd(), s: V53.Hesap.sinif(), view: view}));
    ok('S2 yeniden açılış: takma ad ve sınıf soruları tekrar sorulmaz (tanışma ve sınıf penceresi yok), profil korunur', !s2.tn && !s2.sn && s2.ad === 'Yıldız_7' && s2.s === 6, s2);
    // S3: Profilim'den değiştir
    await kapat(p); await p.evaluate(() => go('profil46')); await bek(p, 900);
    const pk = await p.evaluate(() => { const k = document.querySelector('#app .pr53'); return k ? k.innerText : ''; });
    await shot(p, 's3-profilim', {fullPage: true});
    await p.evaluate(() => V53.Hesap.takmaAc()); await bek(p, 400);
    await p.fill('#pr53-t', 'ali@ornek.com'); await p.evaluate(() => V53.Hesap.takmaKaydet()); await bek(p, 200);
    const red = await p.evaluate(() => ({d: (document.getElementById('pr53-d') || {}).textContent, ad: V53.Hesap.gorunenAd()}));
    await p.fill('#pr53-t', '  Kitap  Kurdu '); await p.evaluate(() => V53.Hesap.takmaKaydet()); await bek(p, 700);
    await p.evaluate(() => V53.Hesap.sinifAc(true)); await bek(p, 500);
    const snAcik = await p.evaluate(() => !!document.querySelector('#sn53 .sn53-s'));
    await p.evaluate(() => V53.Hesap.sinifSec(8)); await bek(p, 700);
    const s3 = await p.evaluate(() => ({ad: V53.Hesap.gorunenAd(), s: V53.Hesap.sinif(), prof: JSON.parse(localStorage.getItem('dk-profil53')).h.misafir}));
    await p.reload(); await bek(p, 2800);
    const s3b = await p.evaluate(() => ({ad: V53.Hesap.gorunenAd(), s: V53.Hesap.sinif(), tn: !!document.getElementById('tn629')}));
    ok('S3 Profilim › Profil bilgilerim: takma ad (aynı denetim; e-posta reddedilir, boşluklar düzeltilir) ve sınıf değiştirilir; yeniden açılışta korunur',
      /Misafir/.test(pk) && /Yıldız_7/.test(pk) && /6\. sınıf/.test(pk) && red.ad === 'Yıldız_7' && red.d.length > 3 && snAcik && s3.ad === 'Kitap Kurdu' && s3.s === 8 && s3b.ad === 'Kitap Kurdu' && s3b.s === 8 && !s3b.tn, {pk: pk.slice(0, 200), red, s3, s3b});
    const s4 = await p.evaluate(async () => ({id: V53.Hesap.id(), h46: JSON.parse(localStorage.getItem('dk-hesap46') || 'null'), google: V53.Hesap.google(), istek: await V46.Hesap.istek('/api/ben').then(() => 'gitti', (e) => e.message)}));
    const giden = await p.evaluate(() => window.__giden.map((x) => x.tur));
    ok('S4 misafir kullanım: hesap yok (kimlik “misafir”), Google yok, sunucu isteği yapılamaz; hiçbir dış adrese istek gitmedi; köprüye yalnız bildirim/Merak/zaman mesajları',
      s4.id === 'misafir' && !s4.google && /sunucu yok/i.test(s4.istek) && DIS.length === 0 && giden.every((t) => /^(bildirim-|merak-|zaman)/.test(t)), {s4, dis: DIS.slice(0, 5), icerikDenetimi: ICER.length, giden: [...new Set(giden)]});
    await ctx.close();
  }

  /* ================= S5–S6: Google ve editör ekranları kaldırıldı ================= */
  {
    const {p, ctx} = await cihaz({ls: TEMEL()});
    const ekranlar = {};
    for (const [ad, fn] of [['ana', () => go('home')], ['profil', () => go('profil46')], ['ayarlar', () => go('ayar47')], ['veri', () => go('ayar47', {at: 'veri'})], ['mod', () => V50.Mod.ac()], ['secim', () => V39.secim(true)], ['ogretmen', () => go('ogretmen')]]) {
      await kapat(p); await p.evaluate(fn); await bek(p, 700); ekranlar[ad] = await gorunurMetin(p);
      if (ad === 'mod') await shot(p, 's5-mod-paneli');
    }
    await kapat(p);
    const google = Object.entries(ekranlar).filter(([, t]) => /google ile|google hesab|google girişi/i.test(t)).map(([k]) => k);
    const editor = Object.entries(ekranlar).filter(([, t]) => /editör girişi|yönetici girişi|editör onay|e-posta adresi/i.test(t)).map(([k]) => k);
    const js = await p.evaluate(() => ({V52: typeof window.V52, Ed: !!(window.V62 && V62.Editor), GoogleG: !!(window.V62 && V62.GoogleG), EdPin: !!(window.V51 && V51.EdPin), Yon: !!(window.V51 && V51.Yonetici), Gir: !!(window.V62 && V62.Giris8)}));
    const andr = {
      kimlik: fs.existsSync(path.join(ROOT, 'android/app/src/main/java/tr/dkab/platform/GoogleKimlik.java')),
      ma: fs.readFileSync(path.join(ROOT, 'android/app/src/main/java/tr/dkab/platform/MainActivity.java'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''),
      gr: fs.readFileSync(path.join(ROOT, 'android/app/build.gradle.kts'), 'utf8').replace(/\/\/.*$/gm, ''),
      mf: fs.readFileSync(path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'), 'utf8')};
    ok('S5 Google girişi kaldırıldı: ana sayfa, Profilim, Ayarlar, Verilerim, Mod paneli, seçim ekranı ve öğretmen ekranında Google yazısı yok; Google/giriş modülleri yüklenmiyor; Android: GoogleKimlik yok, Credential Manager bağımlılığı ve köprüsü yok, bulut yedeği kapalı (allowBackup=false)',
      !google.length && js.V52 === 'undefined' && !js.GoogleG && !js.Gir && !andr.kimlik && !/credentials|googleid|GetSignInWithGoogleOption|hesap-sec|yedek-yaz/.test(andr.ma) && !/androidx\.credentials|googleid/.test(andr.gr) && /allowBackup="false"/.test(andr.mf),
      {google, js});
    const ed = [];
    for (const r of ['editor', 'bildirim48', 'icerik54']) { await p.evaluate((r) => go(r), r); await bek(p, 500); ed.push(await p.evaluate(() => view)); }
    const edDurum = await p.evaluate(() => ({edOk: V38.edOk(), pin: (V38.edPinView(), 1), dugme: [...document.querySelectorAll('.ed51-giris,.o44-ed,.ap51,.yn519-l,.g626-ed,[onclick*="go(\'editor\')"]')].filter((e) => e.offsetParent !== null).length}));
    await bek(p, 300);
    ok('S6 editör ekranları kaldırıldı: editör/bildirim/içerik rotaları ana sayfaya döner, editör oturumu açılamaz, hiçbir ekranda editör/yönetici girişi düğmesi ya da metni yok; editör modülleri (PIN, e-posta girişi, toplu işlem, Altın Mod Yönetimi) yüklenmiyor',
      ed.every((v) => v === 'home') && !edDurum.edOk && edDurum.dugme === 0 && !editor.length && !js.Ed && !js.EdPin && !js.Yon && !/V61\.Editor = |altin61|V51\.Toplu = /.test(h9), {ed, edDurum, editor});
    await ctx.close();
  }

  /* ================= S7–S8: ilerleme yerelde, internetsiz dersler ve oyunlar ================= */
  {
    DIS.length = 0; const h0 = HATA.length;
    const {p, ctx} = await cihaz({ls: TEMEL()});
    await kapat(p);
    const q = await p.evaluate(() => { const q = Store.all('questions').find((x) => x.topicId === 'TPC-6-1-01' && (x.outcomeIds || []).length) || Store.all('questions').find((x) => (x.outcomeIds || []).length); return {id: q.id, o: q.outcomeIds}; });
    await p.evaluate(([qid]) => { const q = Store.get('questions', qid); Prog.rec(q.outcomeIds, true); Store.ov.wrong = Store.ov.wrong || {}; Store.ov.tests = Store.ov.tests || []; Store.ov.tests.push({id: 'T-v629', at: new Date().toISOString(), score: 4, total: 5}); Store.save(); }, [q.id]);
    await p.evaluate(() => { const o = V39.ilr(); o.fav = o.fav || {s: [], k: []}; o.fav.k.push('TPC-6-1-01'); V39.ilrSave(o); go('topic', {t: 'TPC-6-1-02', tab: 'anlat'}); }); await bek(p, 900);
    await p.reload(); await bek(p, 3000);
    const s7 = await p.evaluate(([o]) => { const d = JSON.parse(localStorage.getItem('dk2') || '{}'); return {bellek: !!Store.ov.prog[o[0]], disk: !!(d.prog || {})[o[0]], test: (d.tests || []).some((t) => t.id === 'T-v629'), fav: (V39.ilr().fav || {}).k || [], son: (Store.ov.last || {}).t || JSON.stringify(Store.ov.last || '')}; }, [q.o]);
    ok('S7 ilerleme cihazda: kazanım ilerlemesi, test sonucu, favori ve son konu yerel kayda yazılır ve yeniden açılışta okunur (V62.2 dondurması kaldırıldı)', s7.bellek && s7.disk && s7.test && s7.fav.includes('TPC-6-1-01') && /TPC-6-1-02/.test(s7.son), s7);
    const yol = [['home', {}], ['classes', {}], ['grade', {g: 6}], ['topic', {t: 'TPC-6-1-01', tab: 'anlat'}], ['pek', {}], ['dene', {}], ['games', {}], ['sd', {}], ['atlas57', {}], ['merak627', {}], ['profil46', {}], ['ayar47', {}]];
    const say = {};
    for (const [r, a] of yol) { await p.evaluate(([r, a]) => go(r, a), [r, a]); await bek(p, 450); say[r] = await p.evaluate(() => [view, document.getElementById('app').innerText.length]); }
    const oyun = await p.evaluate(() => { const g = Store.all('games').find((x) => x.grade == 6 && vis(x)) || Store.all('games').find((x) => vis(x)); try { playGame(g.id); } catch (e) { return {hata: e.message}; } return {id: g.id, tip: g.type}; });
    await bek(p, 900);
    const oyunEkran = await p.evaluate(() => ({ov: !!document.querySelector('.v-ov'), metin: (document.querySelector('.v-ov') || document.getElementById('app')).innerText.length}));
    await shot(p, 's8-internetsiz-oyun');
    await kapat(p);
    ok('S8 internetsiz: ana sayfa, sınıflar, sınıf, konu anlatımı, Pekiştir, Kendini Dene, etkinlik oyunları, Sureler, Bilgi Atlası, Merak, Profilim, Ayarlar açılır ve bir oyun oynanır; sayfa hatası yok',
      Object.entries(say).every(([r, [v, n]]) => n > 80) && oyun.id && oyunEkran.metin > 30 && HATA.length === h0, {say, oyun, oyunEkran, dis: DIS.length, hata: HATA.slice(h0)});
    await ctx.close();
  }

  /* ================= S9–S10: Elmas açılır, sınıf kartları renkli ================= */
  {
    const h0 = HATA.length;
    for (const renk of ['dark', 'light']) {
      const {p, ctx} = await cihaz({renk, ls: TEMEL({'dk-theme': renk})});
      await kapat(p); await p.evaluate(() => V42.gec('normal')); await bek(p, 600); await kapat(p);
      await p.evaluate(() => go('home')); await bek(p, 700);
      const s9 = await p.evaluate(() => ({on: V39.on, prem: document.body.hasAttribute('data-prem39'), alan: document.documentElement.getAttribute('data-alan49'), n: document.getElementById('app').innerText.length}));
      if (renk === 'dark') { await shot(p, 's9-elmas-ana-sayfa'); ok('S9 Elmas Sınıfı açılır (Altın kapalı, Elmas alanı, ana sayfa dolu)', !s9.on && !s9.prem && s9.alan === 'elmas' && s9.n > 200, s9); }
      await p.evaluate(() => go('classes')); await bek(p, 1000); await kapat(p);
      const k = await p.evaluate(() => [...document.querySelectorAll('#app .g30-grid .gc3')].map((e) => {
        const cs = getComputedStyle(e), m = cs.backgroundImage.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)|rgba?\((\d+), (\d+), (\d+)/);
        let rgb = m ? (m[1] ? [m[1], m[2], m[3]].map((x) => +x * 255) : [m[4], m[5], m[6]].map(Number)) : [0, 0, 0];
        const [r, g, bb] = rgb.map((x) => x / 255), mx = Math.max(r, g, bb), mn = Math.min(r, g, bb), d = mx - mn;
        let hue = 0; if (d) hue = mx === r ? 60 * (((g - bb) / d) % 6) : mx === g ? 60 * ((bb - r) / d + 2) : 60 * ((r - g) / d + 4); if (hue < 0) hue += 360;
        return {g: +(e.getAttribute('data-g') || (e.textContent.match(/\d+/) || [])[0]), hue: Math.round(hue), doy: +(d / (mx || 1)).toFixed(2), ben: e.classList.contains('sn54-ben'), golge: cs.boxShadow, kenar: cs.borderTopColor + ' ' + cs.borderTopWidth,
          metin: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 60), cubuk: !!e.querySelector('[class*="bar"], [class*="pb"], progress, .prog, .pbar')};
      }));
      await shot(p, 's10-elmas-siniflar-' + (renk === 'dark' ? 'koyu' : 'acik'), {fullPage: true});
      const H = Object.fromEntries(k.map((x) => [x.g, x.hue]));
      const ara = (h, a, z) => a <= z ? h >= a && h <= z : h >= a || h <= z;
      const renkOk = ara(H[4], 170, 200) && ara(H[5], 140, 175) && ara(H[6], 245, 280) && ara(H[7], 20, 45) && ara(H[8], 330, 355) && ara(H[9], 205, 235) && k.length === 9 && k.every((x) => x.doy > 0.3);
      const ben = k.find((x) => x.ben), digeri = k.find((x) => !x.ben);
      ok(`S10 Elmas Sınıflar kartları (${renk === 'dark' ? 'koyu' : 'açık'} tema): her sınıf kendi rengi (4 turkuaz, 5 yeşil, 6 mor, 7 turuncu, 8 pembe-kırmızı, 9 mavi, 10–12 mevcut renkler); büyük sayı, “sınıf”, içerik sayısı; seçili sınıf (6) belirgin kenar + yumuşak ışık`,
        renkOk && k.every((x) => /\d/.test(x.metin) && /sınıf/i.test(x.metin)) && ben && ben.g === 6 && ben.golge !== digeri.golge && ben.kenar !== digeri.kenar,
        {hue: H, ben: ben && {g: ben.g, kenar: ben.kenar, golge: ben.golge.slice(0, 80)}, ornek: k[0].metin});
      await ctx.close();
    }
    ok('S9-S10 sayfa hatası yok', HATA.length === h0, HATA.slice(h0));
  }

  /* ================= S11–S12: Altın açılır, bütün Altın sayfaları ve rotaları ================= */
  {
    const h0 = HATA.length;
    const {p, ctx} = await cihaz({ls: TEMEL({'dk-deneyim39': JSON.stringify({son: 'premium', hatirla: true})})});
    await kapat(p);
    await p.evaluate(() => V50.Mod.gec('altin')); await bek(p, 1500); await kapat(p);
    const s11 = await p.evaluate(() => ({on: V39.on, view: view, erisim: V61.Erisim.durum(), yk: !!document.getElementById('yk518'), acik: V51.Altin.acikMi(), prem: document.body.hasAttribute('data-prem39')}));
    await shot(p, 's11-altin-koridor');
    ok('S11 Altın Mod açılır: “Çok yakında” ekranı yok, Altın erişimi herkese açık (gömülü politika genel=açık), koridor (pdunya) çizilir',
      s11.on && s11.prem && s11.view === 'pdunya' && s11.erisim.izin && !s11.yk && s11.acik, s11);
    const ilk = await p.evaluate(() => { const g = 6, py = V39.pv(g), U = V39.units(g, py), u = U[0], T = V39.tops(u.id).filter((t) => !t.parentId); return {u: u.id, t: T[0].id, g}; });
    const R = [['pdunya', {}], ['psinif', {pg: 6}], ['punite', {pg: 6, pu: ilk.u}], ['pders', {pt: ilk.t, ptab: 'anlat'}], ['pders', {pt: ilk.t, ptab: 'ozet'}], ['pders', {pt: ilk.t, ptab: 'test'}], ['pozet', {pg: 6}], ['pfav', {}],
      ['poyun', {}], ['poyna', {oyn: 'kutuphane', obol: '5-2026-U01'}], ['aoyun53', {}], ['games', {}], ['cark56', {}], ['atlas57', {}], ['links', {}], ['pek', {}], ['dene', {}], ['sd', {}], ['merak627', {}], ['profil46', {}], ['ayar47', {}], ['pilerleme', {}], ['acalis53', {}]];
    const sonuc = [];
    for (const [r, a] of R) {
      const hh = HATA.length;
      await kapat(p); await p.evaluate(([r, a]) => go(r, a), [r, a]); await bek(p, r === 'poyna' ? 1800 : 700);
      const d = await p.evaluate(() => ({view: view, on: V39.on, n: (document.getElementById('app').innerText || '').length + ((document.querySelector('#o41') || {}).innerText || '').length, yk: !!document.getElementById('yk518')}));
      d.r = r; d.hata = HATA.length - hh; sonuc.push(d);
      if (['psinif', 'punite', 'pders', 'poyun', 'atlas57', 'aoyun53'].includes(r) && !sonuc.some((x) => x.r === r && x.foto)) { d.foto = 1; await shot(p, 's12-altin-' + r); }
    }
    try { await p.evaluate(() => V41.temizle && V41.temizle()); } catch (e) {}
    const altOyun = [];
    for (const k of ['arena', 'gizli', 'anlat']) { await kapat(p); await p.evaluate((k) => V54.Oyun.git(k), k); await bek(p, 900); altOyun.push(await p.evaluate(() => ({view, on: V39.on, n: document.getElementById('app').innerText.length, h1: ((document.querySelector('#app .ao53 h1') || {}).textContent || '')}))); }
    await shot(p, 's12-altin-oyun-ici');
    try { await p.evaluate(() => V54.Oyun.cik()); } catch (e) {}
    const KALDIRILAN = ['pilerleme', 'acalis53'];   // V62.2'de kaldırılan rotalar (Altın'da ana sayfaya/koridora döner)
    const YON = {aoyun53: 'poyun'};   // V54'ten beri Altın oyunları Oyun Dünyası (poyun) ekranının başında
    const kotu = sonuc.filter((d) => !KALDIRILAN.includes(d.r) && (d.view !== (YON[d.r] || d.r) || !d.on || d.n < 60 || d.yk || d.hata));
    ok('S12 Altın’ın bütün rotaları açılır ve Altın’da kalır (koridor, sınıf merkezi, ünite, ders anlatım/özet/test, özet, favoriler, 3B Oyun Dünyası + Kütüphane bölümü, Altın oyunları, etkinlik oyunları, Çark, Bilgi Atlası, Bağlantılar, Pekiştir, Kendini Dene, Sureler, Merak, Profilim, Ayarlar); kilit ekranı yok, sayfa hatası yok. V62.2’de kaldırılan Sınıf sınıf ilerleme / Çalışma Masam koridora döner',
      kotu.length === 0 && altOyun.every((d) => d.view === 'aoyun53' && d.on && d.n > 60 && d.h1) && sonuc.filter((d) => KALDIRILAN.includes(d.r)).every((d) => d.on && d.view === 'pdunya') && HATA.length === h0,
      {kotu, altOyun, rotalar: sonuc.map((d) => d.r + '→' + d.view + (d.on ? '' : '(Elmas!)') + ':' + d.n), hata: HATA.slice(h0)});
    // Altın arama + mod geçişi geri
    await kapat(p); await p.evaluate(() => go('pdunya')); await bek(p, 600);
    await p.evaluate(() => V39.ara && V39.ara()); await bek(p, 500);
    const ara = await p.evaluate(() => !!document.querySelector('.v-ov .ara61, .v-ov input'));
    await kapat(p); await p.evaluate(() => V50.Mod.gec('elmas')); await bek(p, 900);
    const geri = await p.evaluate(() => ({on: V39.on, view: view}));
    ok('S12b Altın arama penceresi açılır; Elmas’a geri geçiş çalışır', ara && !geri.on, {ara, geri});
    await ctx.close();
  }

  /* ================= S13: içerik yayımlandı ================= */
  {
    const {p, ctx} = await cihaz({ls: TEMEL()});
    await kapat(p);
    const y = await p.evaluate(() => {
      const say = (c) => { const o = {}; Store.all(c).forEach((r) => { o[r.status || '(yok)'] = (o[r.status || '(yok)'] || 0) + 1; }); return o; };
      const bos = window.V629Y.bos.slice(0, 5).map((id) => { const t = Store.get('topics', id); return {id, baslik: t && t.title, status: t && t.status, ogrenci: t ? V45.yayinaUygun(t) : null}; });
      return {Y: window.V629Y, topics: say('topics'), questions: say('questions'), flashcards: say('flashcards'), outcomeLinks: say('outcomeLinks'), bos, siki: V51.Yayin.siki()};
    });
    const metinler = [];
    for (const [r, a] of [['topic', {t: 'TPC-6-1-01', tab: 'anlat'}], ['topic', {t: 'TPC-6-1-01', tab: 'test'}], ['grade', {g: 6}]]) { await p.evaluate(([r, a]) => go(r, a), [r, a]); await bek(p, 600); metinler.push(await p.evaluate(() => document.getElementById('app').innerText)); }
    await shot(p, 's13-ogrenci-konu');
    const onayYazisi = metinler.filter((t) => /onay bekl|inceleme bekl|editör onayı|taslak/i.test(t)).length;
    // öğretmen görünümü (içeriği aç)
    await p.evaluate(() => go('ogretmen')); await bek(p, 900);
    await p.evaluate(() => { try { V51.Gorunum.ac('TPC-6-1-01'); } catch (e) {} }); await bek(p, 900);
    const ogr = await p.evaluate(() => ({kip: V51.Gorunum.kip(), metin: document.getElementById('app').innerText}));
    ok('S13 içerik yayımlandı: tamamlanmış 190 konu, 723 soru, 672 kart “yayında”; boş anlatımlı 56 konu sessizce yayımlanmadı (durumu aynı, raporda ayrı); öğrenci ve öğretmen ekranında “onay bekliyor/taslak” yazısı yok; kazanım eşleşmeleri (223) değişmedi',
      y.Y.konu.y === 190 && y.Y.konu.b === 56 && y.Y.soru.y === 723 && y.Y.kart.y === 672 && y.topics.published === 190 && y.questions.published === 723 && y.flashcards.published === 672
        && y.outcomeLinks.incelemede === 223 && onayYazisi === 0 && !/onay bekl|inceleme bekl|editör onayı/i.test(ogr.metin) && !y.siki, {Y: {konu: y.Y.konu, soru: y.Y.soru, kart: y.Y.kart}, durum: {topics: y.topics, questions: y.questions, flashcards: y.flashcards, outcomeLinks: y.outcomeLinks}, bos: y.bos, ogrKip: ogr.kip});
    // boş konu öğrencide nasıl görünüyor
    const bid = y.Y.bos[0];
    await p.evaluate((t) => go('topic', {t, tab: 'anlat'}), bid); await bek(p, 700);
    const bm = await p.evaluate(() => document.getElementById('app').innerText.slice(0, 600));
    await shot(p, 's13-bos-konu');
    ok('S13b boş anlatımlı konu (yayımlanmamış, eskisi gibi görünür) öğrencide boş sayfa değil, açık ifade gösterir', /veri bulunmuyor|henüz|bulunmuyor|yok/i.test(bm), {id: bid, metin: bm.slice(0, 300)});
    await ctx.close();
  }

  /* ================= S14: öğretmen özellikleri korunur ================= */
  {
    const h0 = HATA.length;
    const {p, ctx} = await cihaz({ls: TEMEL()});
    await kapat(p); await p.evaluate(() => go('ogretmen')); await bek(p, 1200);
    const o = await p.evaluate(() => ({view: view, ok: V36.ok(), metin: document.getElementById('app').innerText, sekme: [...document.querySelectorAll('#app .og-tabs button, #app [role=tab]')].map((x) => x.textContent.trim()).slice(0, 8)}));
    await shot(p, 's14-ogretmen-paneli');
    const ara = await p.evaluate(() => { go('ogara'); return 1; }); await bek(p, 800);
    const oa = await p.evaluate(() => ({view: view, n: document.getElementById('app').innerText.length}));
    await p.evaluate(() => go('ogretmen')); await bek(p, 700);
    ok('S14 öğretmen paneli açılır (Haftalık · Sınıflarım · Araçlar, yıllık plan haftaları, Sorun Bildir), Öğretmen Arama Merkezi çalışır; editör bölümü yok; sayfa hatası yok',
      o.view === 'ogretmen' && o.ok && /Haftalık/.test(o.metin) && /Sınıflarım/.test(o.metin) && /Araçlar/.test(o.metin) && /hafta/i.test(o.metin) && !/Editör/i.test(o.metin) && oa.view === 'ogara' && oa.n > 100 && HATA.length === h0,
      {sekme: o.sekme, metin: o.metin.slice(0, 300), oa, hata: HATA.slice(h0)});
    await ctx.close();
  }

  /* ================= S15: güncelleme — eski ilerleme kaybolmaz (A: V62.8 açılıp sonra V62.9; B: doğrudan V62.9, eski hesap etkin) ================= */
  for (const tur of ['A', 'B']) {
    const h0 = HATA.length;
    // eski durum: telefondaki Google hesabıyla girilmiş ('g:eski'; V62.1–V62.4 hesap seçicisi), daha önce misafir olarak da kullanılmış (kasada);
    // V62.2'den kalan dondurulmuş ilerleme diskte
    const dk2 = {prog: {'DKAB-5-1-1': {userId: 'local', outcomeId: 'DKAB-5-1-1', mastery: 0.75, correct: 3, wrong: 1}}, tests: [{id: 'T-eski', score: 7, total: 10}], wrong: {'Q-DKAB-5-0008': {t: 'TPC-5-1-01'}}, cards: {}, gscore: {'GM-x': 90}};
    const misPaket = {'dk2': {prog: {'DKAB-4-1-1': {userId: 'local', outcomeId: 'DKAB-4-1-1', mastery: 1, correct: 2, wrong: 0}}}, 'dk-ilerleme39': {fav: {s: [4], k: ['TPC-4-2-01']}}, 'dk-oyun41': {v: 1, oyunlar: {}}, 'dk-calis45': {v: 1, hedef: 20, gun: {}}};
    const L = TEMEL({
      'dk-hesap46': JSON.stringify({mod: 'google', yerel: 1, cihaz: 1, kullanici: {ad: 'Ö', eposta: 'x', o: 'eski'}}),
      'dk-giris523': JSON.stringify({v: 1, tur: 'google', t: 1}),
      'dk-profil53': JSON.stringify({v: 1, h: {'g:eski': {takma: 'EskiAd', sinif: 7, t: '2026-12-10T10:00:00.000Z'}, misafir: {sinif: 5, t: '2026-11-01T10:00:00.000Z'}}}),
      'dk-kasa53': JSON.stringify({v: 1, aktif: 'g:eski', h: {misafir: misPaket}}),
      'dk2': JSON.stringify(dk2),
      'dk-ilerleme39': JSON.stringify({fav: {s: [7], k: ['TPC-7-1-01']}, son: 'TPC-7-1-01', sonSinif: 7}),
      'dk-odul61': JSON.stringify({v: 1, aktif: 'g:eski', h: {'g:eski': {gunler: ['2026-12-01', '2026-12-02', '2026-12-03'], sahip: {avatar: {kristal: '2026-12-03'}}, secili: {avatar: 'kristal'}}, misafir: {gunler: ['2026-11-20']}}}),
      'dk-oyun41': JSON.stringify({v: 1, oyunlar: {kutuphane: {'5-2026-U01': {v: 1, yildiz: 3, bitti: true}}}}),
      'dk-merak627': JSON.stringify({v: 1, acik: true})});
    const {p, ctx} = await cihaz({surum: tur === 'A' ? 8 : 9, ls: L});
    let ara = null;
    if (tur === 'A') {
      await bek(p, 1500); ara = await p.evaluate(() => ({aktif: JSON.parse(localStorage.getItem('dk-kasa53') || '{}').aktif, h46: (JSON.parse(localStorage.getItem('dk-hesap46') || '{}')).mod}));
      ctx.__surum = 9; await p.reload(); await bek(p, 3500);
    } else await bek(p, 1500);
    const once = L;
    const s = await p.evaluate(() => {
      const J = (k) => JSON.parse(localStorage.getItem(k) || 'null');
      return {gecis: J('dk-gecis629'), id: V53.Hesap.id(), prof: V53.Hesap.profil(), tn: !!document.getElementById('tn629'), prog: Object.keys(Store.ov.prog || {}).sort(), tests: (Store.ov.tests || []).map((t) => t.id),
        wrong: Object.keys(Store.ov.wrong || {}), odul: J('dk-odul61'), ilr: V39.ilr(), oyun: J('dk-oyun41'), giris: localStorage.getItem('dk-giris523'), kasa: J('dk-kasa53')};
    });
    const sonra = await lsHepsi(p);
    if (tur === 'A') { await kapat(p); await p.evaluate(() => go('profil46')); await bek(p, 900); await shot(p, 's15-guncelleme-sonrasi-profil', {fullPage: true}); }
    const om = s.odul && s.odul.h.misafir;
    const kayip = Object.keys(once).filter((k) => !['dk-giris523', 'dk-giris625'].includes(k) && !(k in sonra));
    const beklenenSinif = tur === 'A' ? 5 : 7;   // A: V62.8 doğrulanmamış Google girişini kapatıp misafire geçirmişti (son kullanılan profil misafir); B: son kullanılan hesap g:eski
    const kasadaEski = tur === 'A' ? !!s.kasa.h['g:eski'] : !!s.kasa.h['misafir@629'];
    ok(`S15${tur} ${tur === 'A' ? 'V62.8 → V62.9 güncellemesi' : 'eski sürümden (V62.4 ve öncesi, hesap etkin) doğrudan V62.9'}: Google hesabının ve önceki misafir kullanımının ilerlemesi misafir profilinde BİRLEŞİR (üzerine yazılmaz); takma ad/sınıf korunur (tanışma sorulmaz); dondurulmuş ilerleme, test sonuçları ve yanlışlar yeniden okunur; Altın Yolculuk günleri ve avatar misafire geçer (eski kayıt da durur); oyun kayıtları aynen; eski paket kasada saklı; geri alma kaydı var; hiçbir anahtar silinmedi (yalnız eski giriş işareti)`,
      s.gecis && s.gecis.tamam && s.gecis.once && s.id === 'misafir' && s.prof.takma === 'EskiAd' && s.prof.sinif === beklenenSinif && !s.tn
        && s.prog.includes('DKAB-5-1-1') && s.prog.includes('DKAB-4-1-1') && s.tests.includes('T-eski') && s.wrong.includes('Q-DKAB-5-0008')
        && om && ['2026-11-20', '2026-12-01', '2026-12-02', '2026-12-03'].every((g) => (om.gunler || []).includes(g)) && om.sahip && om.sahip.avatar && om.sahip.avatar.kristal && s.odul.h['g:eski']
        && s.oyun.oyunlar.kutuphane['5-2026-U01'].yildiz === 3 && (s.ilr.fav.k || []).includes('TPC-7-1-01') && (s.ilr.fav.k || []).includes('TPC-4-2-01') && !s.giris && s.kasa.aktif === 'misafir' && kasadaEski && kayip.length === 0 && HATA.length === h0,
      {ara, gecis: s.gecis && {tamam: s.gecis.tamam, eskiId: s.gecis.eskiId, birlesen: s.gecis.birlesen, odul: s.gecis.odul}, prof: s.prof, prog: s.prog, tests: s.tests, gunler: om && om.gunler, fav: s.ilr.fav, kasa: Object.keys(s.kasa.h), kayip, hata: HATA.slice(h0)});
    if (tur === 'B') {
      // geri alma: özgün kayıtlar aynen geri yazılabilir (yalnız elle; burada denetim)
      const g = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('dk-gecis629')); return {var: !!d.once, anahtar: Object.keys(d.once), paket: !!d.oncePaket}; });
      ok('S15C geri alma kaydı: geçişten önceki hesap, kasa, profil ve ödül kayıtları ile canlı ilerleme paketi dk-gecis629 içinde aynen saklı (V62.Gecis.geriAl)', g.var && ['dk-hesap46', 'dk-kasa53', 'dk-profil53', 'dk-odul61'].every((k) => g.anahtar.includes(k)) && g.paket, g);
    }
    await ctx.close();
  }

  /* ================= S16: yedekle ve geri yükle ================= */
  {
    const {p, ctx} = await cihaz({ls: TEMEL({'dk-odul61': JSON.stringify({v: 1, aktif: 'misafir', h: {misafir: {gunler: ['2026-12-01', '2026-12-02']}}})})});
    await kapat(p);
    await p.evaluate(() => { Prog.rec(['DKAB-6-1-1'], true); Store.save(); go('profil46'); }); await bek(p, 900);
    const kart = await p.evaluate(() => { const k = document.querySelector('#app .yd629'); return k ? k.innerText : ''; });
    await p.evaluate(() => document.querySelector('#app .yd629').scrollIntoView()); await shot(p, 's16-profilim-verilerim');
    const [d] = await Promise.all([p.waitForEvent('download', {timeout: 8000}), p.click('#app .yd629 button.p')]);
    const f = path.join(SH, '..', '..', 'tests', 'v62_9', '.yedek.json'); fs.mkdirSync(path.dirname(f), {recursive: true}); await d.saveAs(f);
    const yd = JSON.parse(fs.readFileSync(f, 'utf8')); fs.unlinkSync(f);
    const anahtar = Object.keys(yd.veri.ls);
    // değiştir: takma ad, ilerleme, ödül
    await p.evaluate(() => { V53.Hesap.kaydet({takma: 'Degisti', sinif: 9}); Prog.rec(['DKAB-9-1-1'], false); Store.save(); localStorage.setItem('dk-odul61', JSON.stringify({v: 1, aktif: 'misafir', h: {misafir: {gunler: []}}})); });
    // bozuk dosya reddedilir
    const bozuk = JSON.parse(JSON.stringify(yd)); bozuk.veri.ls['dk-profil53'] = bozuk.veri.ls['dk-profil53'].replace('Kitapsever', 'Hileli');
    await p.evaluate((m) => V62.Yerel.onayAc(m), JSON.stringify(bozuk)); await bek(p, 400);
    const red = await p.evaluate(() => ({m: (document.querySelector('.v-ov') || {}).innerText || '', ad: V53.Hesap.gorunenAd()}));
    await kapat(p);
    await p.evaluate((m) => V62.Yerel.onayAc(m), JSON.stringify(yd)); await bek(p, 400);
    await shot(p, 's16-geri-yukleme-onayi');
    await p.evaluate(() => V62.Yerel.geriYukle()); await bek(p, 300);
    const onaysiz = await p.evaluate(() => ({ad: JSON.parse(localStorage.getItem('dk-profil53')).h.misafir.takma, acik: !!document.querySelector('.v-ov #y628-c')}));
    await p.check('#y628-c'); await p.evaluate(() => V62.Yerel.geriYukle()); await bek(p, 3800);
    const son = await p.evaluate(() => ({ad: V53.Hesap.gorunenAd(), s: V53.Hesap.sinif(), prog: Object.keys(Store.ov.prog), gun: JSON.parse(localStorage.getItem('dk-odul61')).h.misafir.gunler}));
    ok('S16 Profilim › Verilerim: açıklama + “Verileri yedekle” dosya indirir (takma ad, sınıf, ilerleme, ödüller; hesap/giriş/içerik önbelleği yok); bozuk dosya reddedilir (hiçbir şey değişmez); geri yükleme onay kutusu ister, onaylanınca yedekteki hâl geri gelir',
      /Verileri yedekle/.test(kart) && /Yedekten geri yükle/.test(kart) && yd.tur === 'dkab-kisisel-yedek' && anahtar.includes('dk-profil53') && anahtar.includes('dk2') && anahtar.includes('dk-odul61')
        && !anahtar.some((k) => /dk-hesap46|dk-giris|dk-kasa53|dk-gecis629|dk-icerik628|dk-editor/.test(k)) && JSON.parse(yd.veri.ls.dk2).prog['DKAB-6-1-1']
        && /bozul|özet/i.test(red.m) && red.ad === 'Degisti' && onaysiz.ad === 'Degisti' && onaysiz.acik
        && son.ad === 'Kitapsever' && son.s === 6 && son.prog.includes('DKAB-6-1-1') && !son.prog.includes('DKAB-9-1-1') && son.gun.length === 2,
      {anahtar, red: red.m.slice(0, 120), onaysiz, son});
    await ctx.close();
  }

  await b.close();
  ok('Z1 bütün senaryolarda sayfa hatası yok', HATA.length === 0, HATA.slice(0, 8));
  const n = S.filter((x) => x.ok).length;
  console.log(`\n${n}/${S.length} kontrol geçti`);
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n, toplam: S.length, kontroller: S}, null, 1));
  process.exit(n === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
