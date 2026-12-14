// V62.12 testleri (depo kökünden): node tests/v62_12/test_v6212.js — ekran görüntüleri ve sonuç docs/V62.12_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR. APK davranışı, APK adresi
// (appassets kökeni) + SAHTE DKAndroid köprüsüyle benzetilir: e-posta uygulamasının gerçekten açıldığı, ekran görüntüsünün
// gerçekten alındığı bu testte DOĞRULANMAZ (yalnız sayfanın köprüye ne gönderdiği ve yanıtı nasıl gösterdiği denetlenir).
// Bütün dış istekler engellenir.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.12.html', F11 = 'surumler/din-kulturu-platformu-v62.11.html';
const SH = path.join(ROOT, 'docs', 'V62.12_ekran'); fs.mkdirSync(path.join(SH, 'telefon'), {recursive: true}); fs.mkdirSync(path.join(SH, 'tablet'), {recursive: true});
const WEB = 'https://dkab-deneme.test', APK = 'https://appassets.androidplatform.net';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1200) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const ALICI = ['report.clvr', ['gmail', 'com'].join('.')].join('@');

(async () => {
  const h12 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h11 = AC(fs.readFileSync(path.join(ROOT, F11), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s12 = seeds(h12), s11 = seeds(h11); const fark = Object.keys(s11).filter((k) => s11[k] !== s12[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.12/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  ok('A1 sürüm V62.12, index.html aynı; bütün veri blokları V62.11 ile bayt bayt aynı (içerik/oyun kimlikleri değişmedi); eski sürüm dosyaları/APK\'lar değişmedi; HTML\'de PIN, açık gmail adresi, özel anahtar yok; alıcı adresi parçalardan kurulur',
    /V31\.VER="V62\.12"/.test(h12) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.length === 0
      && Object.keys(s12).length === Object.keys(s11).length && degisen.length === 0 && !!PIN && !h12.includes(PIN) && !/@gmail\.com/.test(h12) && !/PRIVATE KEY/.test(h12)
      && h12.includes("['report.clvr', ['gmail', 'com'].join('.')].join('@')"), {blok: Object.keys(s12).length, fark, degisen});
  const giz = ['gizlilik.html', 'hesap-silme.html', 'yayin/gizlilik-sitesi/index.html', 'yayin/gizlilik-sitesi/hesap-silme.html'].map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8'));
  ok('A2 gizlilik metni (uygulama içi + kök sayfalar + politika sitesi) e-postayla sorun bildirmeyi anlatır; ekran görüntüsü yalnız işaretlenince; gmail adresi, kullanıcı adı, GitHub yok',
    /Sorun bildirme \(e-posta\)/.test(giz[0]) && /ekran görüntüsü/i.test(giz[0]) && /Sorun bildirme \(e-posta\)/.test(giz[2]) && /sorun bildirimi taslak/i.test(giz[1])
      && giz.every((g) => !/@gmail|thrclvr|github/i.test(g)) && /Sorun bildirme \(e-posta\)/.test(h12));
  const man = fs.readFileSync(path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  const perm = [...man.matchAll(/uses-permission android:name="([^"]+)"/g)].map((m) => m[1]);
  ok('A3 Android: yeni izin yok (INTERNET, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED); e-posta için yalnız mailto sorgusu; ekran görüntüsü paylaşımı dışa kapalı sağlayıcıyla (exported=false, grantUriPermissions)',
    perm.sort().join() === ['android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED'].sort().join()
      && /<queries>\s*<intent>\s*<action android:name="android.intent.action.SENDTO" \/>\s*<data android:scheme="mailto" \/>/.test(man)
      && /android:name="\.EkranSaglayici"[\s\S]*?android:exported="false"[\s\S]*?android:grantUriPermissions="true"/.test(man), perm);

  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F));
  const PR = (sinif, takma) => JSON.stringify({v: 1, h: {misafir: {takma: takma || 'Deneme', sinif, t: '2026-12-01T10:00:00.000Z'}}});
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, altin: false, sinif: 5, koken: WEB, eposta: {ok: true}, ekran: {ok: true}, ek: {}}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    const URLX = o.koken + (o.koken === APK ? '/assets/index.html' : '/index.html');
    await ctx.route(() => true, (r) => { const u = r.request().url(); if (u === URLX) return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY}); DIS.push(u.slice(0, 100)); return r.abort('internetdisconnected'); });
    const ls = Object.assign({'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-ptema43': 'gece', 'dk-theme': 'dark',
      'dk-deneyim39': JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: true}), 'dk-profil53': PR(o.sinif)}, o.ek);
    await ctx.addInitScript(([ls, apk, Y]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); }
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
      if (!apk) return;
      const dl = []; window.__giden = []; const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      window.DKAndroid = {postMessage(m) { const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (/^merak-(durum|ayar|izin)$/.test(x.tur)) yan({tur: 'merak-durum', acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-14', izin: true, sdk: 34});
        if (x.tur === 'cihaz') yan({tur: 'cihaz', ok: true, android: '14', sdk: 34, model: 'Deneme Telefon X1', paket: '62.12 (6212)'});
        if (x.tur === 'eposta') yan(Object.assign({tur: 'eposta'}, Y.eposta));
        if (x.tur === 'ekran-al') yan(Object.assign({tur: 'ekran-al', onizleme: 'data:image/gif;base64,R0lGODlhAQABAAAAACw='}, Y.ekran));
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [ls, o.koken === APK, {eposta: o.eposta, ekran: o.ekran}]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(URLX);
    await p.waitForFunction(() => window.V62 && V62.Sorun && typeof draw === 'function' && !document.getElementById('boot36'), null, {timeout: 60000});
    await p.waitForTimeout(900); await kapat(p);
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const ev = (p, f, a) => p.evaluate(f, a);
  const OLC = () => {
    const d = document.documentElement, L = [...document.querySelectorAll('.ao55-l')].find((x) => x.children.length > 1);
    const k = L ? [...L.children].slice(0, 4).map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; }) : [];
    const al = document.querySelector('.os611-al'), cips = al ? [...al.querySelectorAll('.os611-k')].filter((x) => x.offsetParent) : [];
    const ac = document.querySelector('.os612-ac');
    const tasan = [...document.querySelectorAll('#app *')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1).length;
    return {sw: d.scrollWidth, cw: d.clientWidth, tasan, kolon: L ? getComputedStyle(L).gridTemplateColumns.split(' ').length : 0, k, cip: cips.length,
      cipDikey: cips.length > 1 ? cips[1].getBoundingClientRect().top > cips[0].getBoundingClientRect().bottom - 1 : null,
      acGor: !!(ac && ac.offsetParent), on: cips.filter((x) => x.classList.contains('on')).map((x) => x.textContent.trim()),
      onRenk: cips[0] ? getComputedStyle(cips.find((x) => x.classList.contains('on')) || cips[0]).boxShadow : ''};
  };

  /* ================= L: Altın Oyun Dünyası telefon/tablet düzeni ================= */
  const LT = {};
  for (const w of [360, 390, 430]) {
    const {p, ctx} = await cihaz({w, altin: true});
    await ev(p, () => go('poyun')); await bek(p, 900);
    LT[w] = await ev(p, OLC);
    await shot(p, 'telefon/altin_oyun_' + w);
    if (w === 390) {
      await ev(p, () => { const a = document.querySelector('.os611-al'); a.scrollIntoView({block: 'start'}); scrollBy(0, -70); }); await bek(p, 200);
      await p.tap('.os612-ac'); await bek(p, 300);
      LT.acik = await ev(p, () => ({n: [...document.querySelectorAll('.os611-al .os611-k')].filter((x) => x.offsetParent).length, exp: document.querySelector('.os612-ac').getAttribute('aria-expanded'), sw: document.documentElement.scrollWidth,
        ad: [...document.querySelectorAll('.os611-al .os611-k')].map((x) => x.textContent.replace(/\s+/g, ' ').trim())}));
      await shot(p, 'telefon/altin_sinif_secici_acik_390');
      await ev(p, () => [...document.querySelectorAll('.os611-al .os611-k')].find((x) => /^9\. sınıf/.test(x.textContent.trim())).click()); await bek(p, 700);
      LT.dokuz = await ev(p, () => ({sec: V62.Oyun11.secim(), kapali: !document.querySelector('.os611-al').classList.contains('os612-acik'), sw: document.documentElement.scrollWidth,
        et: [...new Set([...document.querySelectorAll('.os611-et')].map((x) => x.textContent.trim()))]}));
      await ev(p, () => { document.querySelector('.ao55-l').scrollIntoView({block: 'start'}); scrollBy(0, -80); }); await bek(p, 300);
      await shot(p, 'telefon/altin_oyun_kartlari_9sinif_390');
      await ev(p, async () => { for (let i = 0; i < 8; i++) { scrollTo(0, 1e6); await new Promise((r) => setTimeout(r, 200)); } }); await bek(p, 300);
      LT.alt = await ev(p, () => { const a = document.querySelector('.sb612-alt').getBoundingClientRect(), n = document.getElementById('bn50').getBoundingClientRect(); return {altSon: Math.round(a.bottom), menu: Math.round(n.top)}; });
      await shot(p, 'telefon/altin_oyun_sayfa_sonu_390');
    }
    await ctx.close();
  }
  const telOk = (m) => m.sw === m.cw && m.tasan === 0 && m.kolon === 1 && m.k.length >= 2 && m.k.every((x) => x[0] === m.k[0][0]) && m.k[1][1] > m.k[0][1] && m.cip === 1 && m.acGor;
  ok('L1 telefon 360/390/430 (Altın): yatay taşma yok; oyun kartları TEK sütun, tam genişlik, alt alta; sınıf seçici dikey ve kapalı (yalnız seçili satır + “Başka sınıf seç”)',
    [360, 390, 430].every((w) => telOk(LT[w]) && LT[w].k[0][2] >= w - 30), {360: LT[360], 390: LT[390], 430: LT[430]});
  ok('L2 seçici açılınca 11 seçenek alt alta (Sınıfım, Tüm sınıflar, 4–12; program etiketiyle); seçili satır altın vurgulu; 9. sınıf seçilince liste kapanır, kartlar 9. sınıf, taşma yok; sayfa sonundaki satır alt menünün üstünde',
    LT.acik.n === 11 && LT.acik.exp === 'true' && LT.acik.sw === 390 && /^Sınıfım/.test(LT.acik.ad[0]) && /^Tüm sınıflar/.test(LT.acik.ad[1]) && /^4\. sınıf.*2018/.test(LT.acik.ad[2]) && /^12\. sınıf/.test(LT.acik.ad[10])
      && /rgb/.test(LT[390].onRenk) && LT.dokuz.sec.g === 9 && LT.dokuz.kapali && LT.dokuz.sw === 390 && LT.dokuz.et.filter((x) => /sınıf/.test(x)).join() === '9. sınıf' && LT.alt.altSon <= LT.alt.menu, {acik: LT.acik, dokuz: LT.dokuz, alt: LT.alt});

  const TB = {};
  for (const [w, h] of [[768, 1024], [1024, 1366], [1280, 900]]) {
    const {p, ctx} = await cihaz({w, h, altin: true});
    await ev(p, () => go('poyun')); await bek(p, 900);
    TB[w] = await ev(p, OLC); await shot(p, 'tablet/altin_oyun_' + w);
    await ctx.close();
  }
  ok('L3 tablet 768: iki sütun, sınıf seçici yatay (11 seçenek görünür, “Başka sınıf seç” yok); 1024/1280: V62.11 düzeni (≥3 sütun); hiçbirinde yatay taşma yok',
    TB[768].kolon === 2 && TB[768].cip === 11 && !TB[768].acGor && TB[768].cipDikey === false && TB[1024].kolon >= 3 && TB[1280].kolon >= 3 && [768, 1024, 1280].every((w) => TB[w].sw === TB[w].cw && TB[w].tasan === 0), TB);

  const EL = {};
  for (const [w, h] of [[360, 780], [390, 844], [430, 932], [768, 1024]]) {
    const {p, ctx} = await cihaz({w, h, altin: false});
    await ev(p, () => go('games')); await bek(p, 900);
    EL[w] = await ev(p, () => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, tasan: [...document.querySelectorAll('#app *')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1).length,
      prem: document.body.hasAttribute('data-prem39'), altinRenk: /212, 169, 78|d4a94e/i.test(getComputedStyle(document.querySelector('.sb612-ab')).borderColor)}));
    await shot(p, (w < 700 ? 'telefon' : 'tablet') + '/elmas_oyunlar_' + w);
    await ctx.close();
  }
  ok('L4 Elmas Oyunlar 360/390/430/768: yatay taşma yok, Elmas (mavi-gümüş) teması — Altın renkleri kullanılmaz', Object.values(EL).every((m) => m.sw === m.cw && m.tasan === 0 && !m.prem && !m.altinRenk), EL);

  /* ================= S: ortak sorun bildirme (APK benzetimi) ================= */
  {
    const {p, ctx} = await cihaz({koken: APK, altin: true});
    await ev(p, () => go('pders', {pt: 'TPC-5-1-01'})); await bek(p, 900);
    const g0 = await ev(p, () => ({ic: !!document.querySelector('.b48-ic button'), alt: document.querySelectorAll('.sb612-alt').length}));
    await ev(p, () => document.querySelector('.b48-ic button').click()); await bek(p, 600);
    const f = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); return {n: document.querySelectorAll('.v-ov').length, b: o.querySelector('h2').textContent, kat: [...o.querySelectorAll('.b48-kat button')].map((x) => x.textContent), ek: !!o.querySelector('.sb612-ek input'), oz: o.querySelector('#sb612-oz') && o.querySelector('#sb612-oz').textContent}; });
    await p.tap('.b48-kat button >> nth=5'); await p.fill('.sb612 textarea', 'İkinci paragrafta yazım hatası var.'); await bek(p, 500);
    await p.tap('.sb612-ek input'); await bek(p, 700);
    const oniz = await ev(p, () => !!document.querySelector('img.sb612-oz'));
    await shot(p, 'telefon/sorun_formu_altin_390');
    await p.tap('.v-sf button.p'); await bek(p, 900);
    const r = await ev(p, () => ({giden: window.__giden.filter((x) => /^(eposta|ekran-al|cihaz)$/.test(x.tur)), son: [...document.querySelectorAll('.v-ov')].pop().innerText,
      kayit: (JSON.parse(localStorage.getItem('dk-bildirim48') || '{"liste":[]}').liste || [])[0], taslak: JSON.parse(localStorage.getItem('dk-sorun612') || '{}')}));
    await shot(p, 'telefon/sorun_eposta_acildi_390');
    const ep = r.giden.find((x) => x.tur === 'eposta') || {};
    ok('S1 konu sonu “İçerik hatası bildir” (Altın) ortak formu açar (tek pencere; tür, açıklama, isteğe bağlı ekran görüntüsü, eklenecek bilgiler); konu sonundaki giriş varken alt satır tekrar etmez',
      g0.ic && g0.alt === 0 && f.n === 1 && f.b === 'İçerik hatası bildir' && f.kat.length >= 5 && f.ek && /report\.clvr/.test(f.oz) && oniz, {g0, f: Object.assign({}, f, {oz: (f.oz || '').slice(0, 300)}), oniz});
    ok('S2 “E-postayla gönder” köprüye alıcı + konu + metin + ek bayrağı gönderir: [DKAB] Öğrenci (Altın Mod) – Ders İçeriği; metinde açıklama, modül, rol, mod, sınıf/program, ünite, konu, kimlik, sürüm, Android, model; takma ad YOK',
      ep.alici === ALICI && ep.konu === '[DKAB] Öğrenci (Altın Mod) – Ders İçeriği' && ep.ekran === true && /^İkinci paragrafta yazım hatası var\./.test(ep.metin)
        && ['Bildirim türü: Yazım hatası', 'Bölüm (modül): Ders İçeriği', 'Rol: Öğrenci', 'Mod: Altın Mod', 'Sınıf: 5. sınıf', 'Konu kimliği: TPC-5-1-01', 'Uygulama: Din Kültürü V62.12', 'Android: 14 (API 34)', 'Cihaz: Deneme Telefon X1', 'Ekran görüntüsü: Ekte'].every((x) => ep.metin.includes(x))
        && !/Deneme\b(?! Telefon)/.test(ep.metin) && r.giden.filter((x) => x.tur === 'ekran-al').length === 1 && r.giden.filter((x) => x.tur === 'cihaz').length === 1, ep);
    ok('S3 sonuç ekranı “gönderildi” DEMEZ (“henüz gönderilmedi … Gönder’e dokun”); kayıt durumu “eposta”; taslak saklı; “Gönderdim, taslağı sil” taslağı siler',
      /henüz gönderilmedi/.test(r.son) && !/Gönderildi|başarıyla gönderildi/i.test(r.son) && r.kayit && r.kayit.durum === 'eposta' && Object.keys(r.taslak.t || {}).length === 1, {son: r.son.slice(0, 300), kayit: r.kayit && r.kayit.durum});
    await p.tap('.v-sf button.p'); await bek(p, 500);
    const sil = await ev(p, () => Object.keys((JSON.parse(localStorage.getItem('dk-sorun612') || '{}').t) || {}).length);
    ok('S3b “Gönderdim, taslağı sil” sonrası taslak yok', sil === 0, sil);

    // her ekranda alt satır + gözlemci döngüsü yok
    const tara = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms)); const o = [];
      for (const [r, a] of [['pdunya'], ['psinif', {pg: 5}], ['pders', {pt: 'TPC-5-1-01'}], ['poyun'], ['games'], ['links'], ['merak627'], ['profil46'], ['ayar47'], ['atlas57'], ['sd'], ['pek'], ['dene'], ['search'], ['cark56']]) {
        go(r, a || {}); await sl(600); let m = 0; const mo = new MutationObserver((l) => { m += l.length; }); mo.observe(document.getElementById('app'), {childList: true, subtree: true}); await sl(500); mo.disconnect();
        o.push([r, view, document.querySelectorAll('.sb612-alt').length, document.querySelectorAll('.b48-ic').length, m]);
      }
      return o;
    });
    ok('S4 Altın: her ekranda TEK “Sorun bildir” girişi (koridor tam sahne hariç; ders ekranında konu sonu girişi); çizimden sonra gözlemci döngüsü yok (0 değişiklik)',
      tara.every(([r, v, n, ic, m]) => m === 0 && (r === 'pdunya' ? n === 0 : (r === 'pders' ? n + ic === 1 : n === 1))), tara);
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz({koken: APK, altin: false, eposta: {ok: false, hata: 'uygulama-yok'}});
    await ev(p, () => go('games')); await bek(p, 700);
    await ev(p, () => document.querySelector('.sb612-ab').click()); await bek(p, 500);
    await p.tap('.v-sf button.p'); await bek(p, 200);
    const h1 = await p.textContent('#sb612-h');
    await p.tap('.b48-kat button >> nth=0'); await p.fill('.sb612 textarea', 'Oyun açılırken takıldı.'); await p.tap('.v-sf button.p'); await bek(p, 900);
    const r = await ev(p, () => ({son: [...document.querySelectorAll('.v-ov')].pop().innerText, ep: window.__giden.filter((x) => x.tur === 'eposta').map((x) => x.konu), kayit: (JSON.parse(localStorage.getItem('dk-bildirim48') || '{"liste":[]}').liste || []).length}));
    await shot(p, 'telefon/sorun_eposta_uygulamasi_yok_390');
    await p.tap('.v-sf button.p'); await bek(p, 300); await kapat(p); await bek(p, 400);
    await ev(p, () => document.querySelector('.sb612-ab').click()); await bek(p, 500);
    const geri = await ev(p, () => ({not: /taslak geri getirildi/.test([...document.querySelectorAll('.v-ov')].pop().innerText), v: document.querySelector('.sb612 textarea').value, kat: (document.querySelector('.b48-kat button.on') || {}).textContent}));
    ok('S5 e-posta uygulaması yoksa açık hata (“bulunamadı … gönderilmedi”), adres/metin kopyalama; kayıt “gönderildi” yazılmaz; yazılanlar taslak olarak kalır ve form yeniden açılınca geri gelir; boş form doğrulanır',
      /bir bildirim türü seç/.test(h1) && /E-posta uygulaması bulunamadı/.test(r.son) && /gönderilmedi/.test(r.son) && /Adresi kopyala/.test(r.son) && r.kayit === 0
        && r.ep[0] === '[DKAB] Öğrenci (Elmas Mod) – Oyun Hatası' && geri.not && geri.v === 'Oyun açılırken takıldı.' && geri.kat === 'Oyun açılmıyor / takılıyor', {h1, r: Object.assign({}, r, {son: r.son.slice(0, 200)}), geri});
    await kapat(p);
    // tara (Elmas)
    const tara = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms)); const o = [];
      for (const [r, a] of [['home'], ['classes'], ['grade', {g: 5}], ['topic', {t: 'TPC-5-1-01'}], ['games'], ['merak627'], ['profil46'], ['ayar47'], ['atlas57'], ['sd'], ['pek'], ['dene'], ['search'], ['cark56']]) {
        go(r, a || {}); await sl(600); let m = 0; const mo = new MutationObserver((l) => { m += l.length; }); mo.observe(document.getElementById('app'), {childList: true, subtree: true}); await sl(500); mo.disconnect();
        o.push([r, view, document.querySelectorAll('.sb612-alt').length, document.querySelectorAll('.b48-ic').length, m]);
      }
      return o;
    });
    ok('S6 Elmas: her ekranda tek “Sorun bildir” girişi; gözlemci döngüsü yok', tara.every(([r, v, n, ic, m]) => m === 0 && (r === 'topic' ? n + ic === 1 : n === 1)), tara);
    // soru bildir (ortak form, tür soru)
    await ev(p, () => V48.Bildir.ac('soru', 'TPC-5-1-01', 'Q-DKAB-5-0008', 'test')); await bek(p, 500);
    const sq = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); return {b: o.querySelector('h2').textContent, oz: o.querySelector('#sb612-oz').textContent}; });
    ok('S7 “Soruyu bildir” (V48 girişi) ortak forma bağlı: başlık “Soruyu bildir”, konu “[DKAB] Öğrenci (Elmas Mod) – Soru Hatası”, soru kimliği eklenir', sq.b === 'Soruyu bildir' && /Soru Hatası/.test(sq.oz) && /Q-DKAB-5-0008/.test(sq.oz), sq);
    await kapat(p); await ctx.close();
  }
  {
    // öğretmen › Araçlar › Sorun Bildir (menü ve form aynen; e-postayı hazırlar)
    const {p, ctx} = await cihaz({koken: APK, altin: false});
    await ev(p, async () => { V36.ss(V36.SK, '1'); OGRT.d = OGRT.load(); OGRT.d.classes = [{g: 5, py: '2026'}, {g: 8, py: '2018'}]; OGRT.d.active = OGRT.ck(5, '2026'); OGRT.save(); go('ogretmen'); await new Promise((r) => setTimeout(r, 400)); });
    const sek = await ev(p, async () => { const o = {}; for (const t of ['hafta', 'sinif']) { OGRT.S().tab = t; OGRT.render(); await new Promise((r) => setTimeout(r, 400)); o[t] = [document.querySelectorAll('.sb612-alt').length, (document.querySelector('.sb612-ab') || {}).getAttribute ? document.querySelector('.sb612-ab').getAttribute('onclick') : '']; }
      OGRT.S().tab = 'diger'; OGRT.render(); await new Promise((r) => setTimeout(r, 400));
      return {o, menu: [...document.querySelectorAll('.og-main button')].map((x) => x.textContent.trim()), sub: OGRT.SUB.map((x) => x[1]), alan: [...document.querySelectorAll('.sb51-f select, .sb51-f textarea')].map((x) => x.name), dug: (document.querySelector('.sb51-f button[type=submit]') || {}).textContent, alt: document.querySelectorAll('.sb612-alt').length,
        editor: [...document.querySelectorAll('button')].filter((x) => /Editör|Yönetici|PIN/.test(x.textContent)).length, ap51: !!document.querySelector('.og-top .ap51')}; });
    await p.tap('.sb51-f button[type=submit]'); await bek(p, 150); const h1 = await p.textContent('.sb51-h');
    await p.selectOption('.sb51-f select[name=bolum]', 'Haftalık plan'); await p.selectOption('.sb51-f select[name=sinif]', '5'); await bek(p, 250);
    await ev(p, () => { const s = document.querySelector('.sb51-f select[name=konu]'); s.value = 'TPC-5-1-01'; s.dispatchEvent(new Event('change')); });
    await p.fill('.sb51-f textarea[name=ack]', '3. haftadaki kazanım iki kez görünüyor.'); await p.fill('.sb51-f textarea[name=not]', 'Tablette fark ettim.'); await bek(p, 300);
    const taslak = await ev(p, () => (JSON.parse(localStorage.getItem('dk-sorun612') || '{}').t || {})['ogretmen|araclar']);
    await shot(p, 'telefon/ogretmen_araclar_sorun_bildir_390', {fullPage: true});
    await p.tap('.sb51-f button[type=submit]'); await bek(p, 900);
    const r = await ev(p, () => ({ep: window.__giden.filter((x) => x.tur === 'eposta')[0], son: [...document.querySelectorAll('.v-ov')].pop().innerText}));
    await p.tap('.v-sf button.p'); await bek(p, 500);
    const sonra = await ev(p, () => ({t: (JSON.parse(localStorage.getItem('dk-sorun612') || '{}').t || {})['ogretmen|araclar'] || null, l: (document.querySelector('.sb51-l') || {}).innerText || ''}));
    ok('S8 Öğretmen › Araçlar › Sorun Bildir: menü (Haftalık · Sınıflarım · Araçlar) ve form alanları aynen; doğrulama aynı; alanlar taslak olarak saklanır; editör/PIN düğmesi yok',
      sek.menu.join('|') === 'Haftalık|Sınıflarım|Araçlar' && sek.sub.join() === 'Sorun Bildir' && sek.alan.join() === 'bolum,sinif,konu,ack,not' && sek.dug === 'E-postayla gönder' && sek.alt === 0 && sek.editor === 0 && !sek.ap51
        && /bölüm/.test(h1) && taslak && taslak.f.bolum === 'Haftalık plan' && taslak.f.not === 'Tablette fark ettim.', {sek, h1, taslak});
    ok('S9 öğretmen e-postası: konu “[DKAB] Öğretmen – Araçlar Sorunu (Haftalık plan)”, metinde açıklama + ek not, tür = bölüm, rol Öğretmen, sınıf/konu; gönderdim → taslak silinir, listede “E-posta uygulamasında açıldı”; diğer sekmelerde alt satır “Öğretmen – … Sorunu”',
      r.ep && r.ep.alici === ALICI && r.ep.konu === '[DKAB] Öğretmen – Araçlar Sorunu (Haftalık plan)' && /^3\. haftadaki kazanım iki kez görünüyor\.\n\nEk not: Tablette fark ettim\./.test(r.ep.metin)
        && /Bildirim türü: Haftalık plan/.test(r.ep.metin) && /Rol: Öğretmen/.test(r.ep.metin) && /Konu kimliği: TPC-5-1-01/.test(r.ep.metin) && /henüz gönderilmedi/.test(r.son)
        && !sonra.t && /E-posta uygulamasında açıldı/.test(sonra.l) && sek.o.hafta[0] === 1 && sek.o.sinif[0] === 1, {ep: r.ep && r.ep.konu, sonra, sek: sek.o});
    await ctx.close();
  }
  {
    // web sürümü: mailto; Merak kartı; Profilim
    const {p, ctx} = await cihaz({koken: WEB, altin: false});
    const r = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms)); let href = '';
      const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (/^mailto:/.test(this.href)) { href = this.href; return; } return oc.call(this); };
      V62.Merak.ac('MK-091'); await sl(1200);
      const b = document.querySelector('.mk612-b'); if (!b) return {b: false};
      b.click(); await sl(500); const o = () => [...document.querySelectorAll('.v-ov')].pop();
      const ek = !!o().querySelector('.sb612-ek input'), web = /otomatik eklenemez|eklenemez/.test(o().innerText);
      o().querySelector('.b48-kat button').click(); const ta = o().querySelector('textarea'); ta.value = 'Cevap metni eksik görünüyor.'; ta.dispatchEvent(new Event('input'));
      o().querySelector('.v-sf button.p').click(); await sl(700);
      const son = o().innerText; UI.close(); await sl(400);
      go('profil46'); await sl(800);
      return {b: true, ek, web, href: decodeURIComponent(href), son, prof: [...document.querySelectorAll('.sb612-gir')].length, profT: (document.querySelector('.sb612-gir') || {}).textContent};
    });
    await shot(p, 'telefon/profil_sorun_bildir_elmas_390');
    ok('S10 web: Merak kartındaki “Sorun bildir” → mailto (alıcı, konu “[DKAB] Öğrenci (Elmas Mod) – Merak Köşesi”, metin, Merak kimliği); web’de ekran görüntüsü kutusu yok; kopyalama seçenekleri; Profilim’de “Sorun bildir” kartı',
      r.b && !r.ek && r.href.startsWith('mailto:' + ALICI + '?subject=[DKAB] Öğrenci (Elmas Mod) – Merak Köşesi&body=Cevap metni eksik görünüyor.') && /Merak sorusu kimliği: MK-091/.test(r.href) && /Ortam: Web sürümü/.test(r.href)
        && /Adresi kopyala/.test(r.son) && r.prof === 1, Object.assign({}, r, {href: r.href.slice(0, 300), son: (r.son || '').slice(0, 160)}));
    await ctx.close();
  }

  /* ================= D: denetim ================= */
  {
    const {p, ctx} = await cihaz({koken: APK, altin: false});
    const d = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms));
      const RX = /Google|Editör|Yönetici|\bPIN\b|Giriş yap|Şifre|Oturum aç|Hesap değiştir|Çıkış yap/i, o = {}, link = [];
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      for (const alt of [false, true]) {
        try { V42.gec(alt ? 'premium' : 'normal'); } catch (e) {} await sl(500);
        for (const [r, a] of [['home'], ['classes'], ['grade', {g: 5}], ['topic', {t: 'TPC-5-1-01'}], ['pek'], ['dene'], ['games'], ['profil46'], ['ayar47'], ['atlas57'], ['sd'], ['merak627'], ['search'], ['links'], ['poyun'], ['editor'], ['bildirim48'], ['icerik54']]) {
          go(r, a || {}); await sl(400);
          const h = [...document.querySelectorAll('button,a,[role=button],h1,h2,h3,label')].filter(vis).map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter((t) => RX.test(t));
          o[(alt ? 'A:' : 'E:') + r] = view + (h.length ? ' :: ' + h.join(' | ') : '');
          [...document.querySelectorAll('[onclick]')].filter((e) => vis(e) && /go\(['"](admin|book|editor|bildirim48|icerik54)['"]|edPinView|V44\.giris/.test(e.getAttribute('onclick'))).forEach((e) => link.push(view + ': ' + e.getAttribute('onclick').slice(0, 50)));
        }
      }
      return {o, link, edOk: V38.edOk()};
    });
    const bulgu = Object.entries(d.o).filter(([k, v]) => /::/.test(v));
    ok('D1 giriş/editör/Google/PIN ekranı ve düğmesi hiçbir öğrenci ekranında yok (iki mod); editör rotaları ana sayfaya döner; editöre/yönetime giden görünür bağlantı yok',
      bulgu.length === 0 && d.link.length === 0 && !d.edOk && /^(home|pdunya)$/.test(d.o['E:editor'].split(' ')[0]) && /^(home|pdunya)$/.test(d.o['A:bildirim48'].split(' ')[0]), {bulgu, link: d.link});
    const c = await ev(p, () => {
      const g = Store.all('games').find((x) => x.id === 'GM-DKAB-8-0001');
      const st = {}; for (const k of ['topics', 'questions', 'flashcards', 'games', 'concepts', 'entities', 'outcomeLinks', 'units', 'outcomes']) { const s = {}; (Store.all(k) || []).forEach((x) => { const a = x.status || '-'; s[a] = (s[a] || 0) + 1; }); st[k] = s; }
      return {g: g && {status: g.status, grade: g.grade, py: g.programYear, kd: V45.KD.kayit('games', g).kat, gor: V62.Oyun11.gorunur(g)},
        gor8: V62.Oyun11.sec('tum') || true, listede: (() => { const L = gList(); return L.some((x) => x.id === 'GM-DKAB-8-0001'); })(), st, rapor: V62.Oyun11.rapor().sinif};
    });
    ok('D2 GM-DKAB-8-0001 (8. sınıf, programYear 2026 ≠ 8. sınıfın 2018 programı, kaynak doğrulaması C/kaynaksız) yayınlanmadı: taslak, oyun listesinde yok', c.g && c.g.status === 'draft' && c.g.kd === 'C' && c.g.gor === false && !c.listede, c.g);
    fs.writeFileSync(path.join(SH, 'icerik_durumu.json'), JSON.stringify({durum: c.st, oyun: c.rapor}, null, 1));
    const yok = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms));
      const RX = /DATA_PENDING|\breview\b|incelemede|İnceleme bekliyor|kaynak-bekleniyor|\bdraft\b|Taslak içerik|Editör incelemesi|Kaynak doğrulaması bekliyor/i; const h = []; let n = 0;
      for (const g of [4, 5, 6, 7, 8, 9, 10, 11, 12]) { for (const t of Store.all('topics').filter((t) => t.grade === g && !t.parentId && PM(pvOf(g), t.programYear))) { go('topic', {t: t.id}); await sl(60); n++; const m = document.getElementById('app').innerText.match(RX); if (m) h.push(t.id + ': ' + m[0]); } }
      return {n, h};
    });
    ok('D3 öğrenci konu ekranlarında (bütün sınıfların görünür konuları) DATA_PENDING / review / incelemede / taslak / kaynak bekleniyor ifadesi yok', yok.n > 150 && yok.h.length === 0, yok);
    await ctx.close();
  }
  {
    // kişisel yedek: A cihazında veri → dışa aktar → B cihazına geri yükle → yeniden açılış
    const A = await cihaz({koken: WEB, altin: true, sinif: 7, ek: {'dk-profil53': PR(7, 'Ayşe'), 'dk-theme': 'light', 'dk-ptema43': 'gunduz'}});
    const yed = await ev(A.p, async () => {
      Store.ov.prog = Object.assign(Store.ov.prog || {}, {'Q-DKAB-7-0001': {n: 3, c: 2, t: 1765700000000}});
      Store.ov.tests = (Store.ov.tests || []).concat([{id: 'deneme-test', puan: 80, t: 1765700000000}]);
      Store.ov.gscore = Object.assign(Store.ov.gscore || {}, {'GM-DKAB-7-0001': {best: 9, t: 1765700000000}});
      Store.save();
      const o = JSON.parse(localStorage.getItem('dk-odul61') || '{"v":1,"h":{}}'); const h = o.h.misafir = o.h.misafir || {}; h.gunler = Array.from(new Set((h.gunler || []).concat(['2026-11-01', '2026-11-02', '2026-11-03']))).sort();
      h.sahip = Object.assign(h.sahip || {}, {avatar: Object.assign((h.sahip || {}).avatar || {}, {kristal: '2026-11-03'})}); h.secili = Object.assign(h.secili || {}, {avatar: 'kristal'}); localStorage.setItem('dk-odul61', JSON.stringify(o));
      localStorage.setItem('dk-oyun41', JSON.stringify({v: 1, oyunlar: {kutuphane: {'5-2026-U01': {v: 1, yildiz: 3, bitti: true}}}, ayar: {kalite: 'orta'}}));
      localStorage.setItem('dk-sorun612', JSON.stringify({v: 1, t: {'x': {kat: 'Diğer', ack: 'taslak', t: '2026-12-01T00:00:00Z'}}}));
      const p = V62.Yerel.topla(); return JSON.stringify(p);
    });
    const ozA = await ev(A.p, () => ({prog: JSON.parse(localStorage.getItem('dk2')).prog, tests: JSON.parse(localStorage.getItem('dk2')).tests, gscore: JSON.parse(localStorage.getItem('dk2')).gscore}));
    await A.ctx.close();
    const B = await cihaz({koken: WEB, altin: false, sinif: 4, ek: {'dk-profil53': PR(4, 'Başka')}});
    await ev(B.p, (j) => { V62.Yerel._bekleyen = V62.Yerel.coz(j); V62.Yerel.geriYukle(true); }, yed);
    await bek(B.p, 2500);
    await B.p.waitForFunction(() => window.V62 && V62.Sorun && typeof draw === 'function' && !document.getElementById('boot36'), null, {timeout: 60000}); await bek(B.p, 1200);
    const ozB = await ev(B.p, () => { const d = JSON.parse(localStorage.getItem('dk2') || '{}'), od = JSON.parse(localStorage.getItem('dk-odul61') || '{}'), m = (od.h || {}).misafir || {};
      return {sinif: V53.Hesap.sinif(), takma: ((JSON.parse(localStorage.getItem('dk-profil53')).h || {}).misafir || {}).takma, prog: d.prog, tests: d.tests, gscore: d.gscore, gunler: m.gunler || [], avatar: (m.secili || {}).avatar,
        kristal: !!((m.sahip || {}).avatar || {}).kristal, tema: localStorage.getItem('dk-theme'), pt: localStorage.getItem('dk-ptema43'), oyun41: JSON.parse(localStorage.getItem('dk-oyun41') || '{}'), sorun: !!localStorage.getItem('dk-sorun612'), son: (JSON.parse(localStorage.getItem('dk-deneyim39') || '{}')).son}; });
    ok('D4 kişisel yedek → başka cihaza geri yükleme → yeniden açılış: sınıf (7), takma ad, ilerleme, test sonucu, oyun puanı, Altın Yolculuk günleri, koleksiyon (avatar) ve seçimi, tercihler (tema, Altın gündüz, son mod), 3B oyun kaydı, sorun taslağı geri gelir',
      ozB.sinif === 7 && ozB.takma === 'Ayşe' && JSON.stringify(ozB.prog['Q-DKAB-7-0001']) === JSON.stringify(ozA.prog['Q-DKAB-7-0001']) && ozB.tests.some((x) => x.id === 'deneme-test')
        && ozB.gscore['GM-DKAB-7-0001'] && ozB.gscore['GM-DKAB-7-0001'].best === 9 && ['2026-11-01', '2026-11-02', '2026-11-03'].every((g) => ozB.gunler.includes(g)) && ozB.kristal && ozB.avatar === 'kristal'
        && ozB.tema === 'light' && ozB.pt === 'gunduz' && ozB.son === 'premium' && ozB.oyun41.oyunlar.kutuphane['5-2026-U01'].yildiz === 3 && ozB.sorun,
      Object.assign({}, ozB, {prog: ozB.prog && ozB.prog['Q-DKAB-7-0001'], tests: (ozB.tests || []).length, gscore: ozB.gscore && ozB.gscore['GM-DKAB-7-0001']}));
    await B.ctx.close();
  }

  const ICERIK = /\/icerik\/manifest\.json$/, DIS2 = DIS.filter((u) => !ICERIK.test(u) && !/^mailto:/.test(u));
  ok('Z1 sayfa hatası yok; içerik güncelleme denetimi (imzalı manifest — testte engellendi) dışında hiçbir dış istek yok', HATA.length === 0 && DIS2.length === 0, {HATA: HATA.slice(0, 5), DIS: DIS2.slice(0, 5), icerikDenetimi: DIS.length - DIS2.length});
  await b.close();
  const n = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n, toplam: S.length, S}, null, 1));
  console.log(`\n${n}/${S.length} kontrol geçti`);
  process.exit(n === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
