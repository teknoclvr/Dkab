// V62.14 testleri (depo kökünden): node tests/v62_14/test_v6214.js — ekran görüntüleri ve sonuç docs/V62.14_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR. APK davranışı APK adresi
// (appassets kökeni) + SAHTE DKAndroid köprüsüyle benzetilir. Bütün dış istekler engellenir (uygulama çevrimdışı çalışmalı).
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.14.html', F13 = 'surumler/din-kulturu-platformu-v62.13.html';
const SH = path.join(ROOT, 'docs', 'V62.14_ekran'); fs.mkdirSync(path.join(SH, 'telefon'), {recursive: true}); fs.mkdirSync(path.join(SH, 'tablet'), {recursive: true});
const WEB = 'https://dkab-deneme.test', APK = 'https://appassets.androidplatform.net';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1200) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const ALICI = ['report.clvr', ['gmail', 'com'].join('.')].join('@');
const TELIF = '© 2026 Din Kültürü Öğrenme Platformu. Tüm hakları saklıdır.';
const GIZ_B = ['Uygulama ve geliştirici bilgileri', 'Hangi veriler işleniyor?', 'Veriler nerede saklanıyor?', 'İnternet bağlantısı ve içerik güncellemeleri',
  'Sorun bildirimi ve e-posta ile iletişim', 'Bildirimler ve izinler', 'Verilerin saklanma süresi ve silinmesi', 'Kullanıcı hakları ve iletişim'];
const KK_B = ['Kapsam ve kabul', 'Kullanım izni', 'İzin verilmeyen kullanımlar', 'Kullanıcının sorumlulukları', 'Uygulamaya ait haklar', 'Korumanın sınırları',
  'Üçüncü taraflara ait içerikler', 'İzin talepleri ve hak ihlali bildirimleri', 'Sorumluluğun sınırları', 'Koşullarda değişiklik', 'Uygulanacak hukuk ve iletişim'];
// istenen korunan unsurlar ve yasaklanan davranışlar metinde açıkça geçmeli
const KK_UNSUR = ['ders anlatımları', 'özetler', 'testler', 'soru havuzları', 'oyun', 'veri yapıları', 'Elmas', 'Altın', '3B', 'harita', 'görseller', 'simgeler', 'animasyonlar', 'logolar', 'kaynak kod', 'veri tabanı', 'öğretmen araçları'];
const KK_DAV = ['toplu', 'başka uygulamalara', 'soru havuz', 'arayüz', 'kaynak kod', 'parçası', 'yeniden dağıt', 'ticari'];

(async () => {
  /* ================= A: dosya denetimleri ================= */
  const h14 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h13 = AC(fs.readFileSync(path.join(ROOT, F13), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s14 = seeds(h14), s13 = seeds(h13); const fark = Object.keys(s13).filter((k) => s13[k] !== s14[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.14/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  ok('A1 sürüm V62.14, index.html aynı; bütün veri blokları (ders içeriği, oyunlar, yıllık plan, Merak) V62.13 ile bayt bayt aynı; eski sürüm dosyaları/APK\'lar değişmedi; HTML\'de PIN, açık gmail adresi, özel anahtar yok',
    /V31\.VER="V62\.14"/.test(h14) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.length === 0
      && Object.keys(s14).length === Object.keys(s13).length && Object.keys(s14).length >= 15 && degisen.length === 0 && !!PIN && !h14.includes(PIN) && !/@gmail\.com/.test(h14) && !/PRIVATE KEY/.test(h14),
    {blok: Object.keys(s14).length, fark, degisen});
  const metin = (h, ad) => { const m = h.match(new RegExp(ad + ' = \\{TARIH: [^}]*?METIN: ("(?:[^"\\\\]|\\\\.)*")')); return m ? JSON.parse(m[1]) : null; };
  const giz13 = (h13.match(/METIN: ("(?:[^"\\]|\\.)*")/) || [])[1], giz14 = (h14.match(/METIN: ("(?:[^"\\]|\\.)*")/) || [])[1];
  const kk = metin(h14, 'V62\\.Kosullar') || '';
  const gizM = giz14 ? JSON.parse(giz14) : '';
  ok('A2 gizlilik politikası metni V62.13 ile AYNEN aynı (silinmedi, değişmedi); Kullanım Koşulları ve Fikrî Mülkiyet ayrı belge (11 başlık), iki belge birbirinin başlıklarını içermez',
    !!giz13 && giz13 === giz14 && GIZ_B.every((b) => gizM.includes(b)) && KK_B.every((b) => kk.includes(b)) && !GIZ_B.some((b) => kk.includes('>' + b + '<')) && !KK_B.some((b) => gizM.includes('>' + b + '<')),
    {kkEksik: KK_B.filter((b) => !kk.includes(b))});
  const kkd = kk.toLocaleLowerCase('tr-TR');
  ok('A3 koşullar: korunan unsurların hepsi (ders, özet, test, soru havuzu, oyun, veri yapıları, Elmas/Altın arayüzleri, 3B koridor, harita, görsel/simge/animasyon/logo, kaynak kod, veri tabanı, öğretmen araçları) ve yasaklanan davranışların hepsi (toplu kopyalama, başka uygulamaya aktarma, soru havuzu, arayüz taklidi, kaynak kod, başka ürünün parçası, yeniden dağıtım, ticari kullanım) yazılı; üçüncü taraf hakları ayrıca belirtilmiş; oyun fikirlerine münhasır hak iddiası yok (sınır bölümü var)',
    KK_UNSUR.every((x) => kkd.includes(x.toLocaleLowerCase('tr-TR'))) && KK_DAV.every((x) => kkd.includes(x)) && /üçüncü taraf/i.test(kk) && /fikir/.test(kkd) && /Korumanın sınırları/.test(kk) && !/münhasır hak(kı)? (bize|uygulamaya) aittir/i.test(kk),
    {unsur: KK_UNSUR.filter((x) => !kkd.includes(x.toLocaleLowerCase('tr-TR'))), dav: KK_DAV.filter((x) => !kkd.includes(x))});
  const js = fs.readFileSync(path.join(ROOT, 'tools/v62_14/v6214.js'), 'utf8');
  const yilYer = (js.match(/\b20\d\d\b/g) || []).length;
  ok('A4 telif yılı TEK YERDE (V62.Genel.YIL; derleme web sayfaları için de buradan okur); HTML\'de telif satırı; açık kaynak lisans metinleri (Inter/Literata OFL 1.1, pako MIT + Zlib) telif bildirimleriyle gömülü',
    /V62\.Genel = \{YIL: 2026,/.test(js) && yilYer === 1 && ['SIL OPEN FONT LICENSE Version 1.1', 'The Inter Project Authors', 'The Literata Project Authors', 'Permission is hereby granted, free of charge', 'This notice may not be removed or altered'].every((x) => h14.includes(x)) && h14.includes('© 2026 Din Kültürü Öğrenme Platformu. Tüm hakları saklıdır.') && /\{\{YIL\}\}/.test(fs.readFileSync(path.join(ROOT, 'tools/v62_14/kosullar/govde.html'), 'utf8')), {yilYer});
  const WEBS = ['gizlilik.html', 'hesap-silme.html', 'kullanim-kosullari.html', 'yayin/gizlilik-sitesi/index.html', 'yayin/gizlilik-sitesi/hesap-silme.html', 'yayin/gizlilik-sitesi/kullanim-kosullari.html'];
  const wv = WEBS.map((f) => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '');
  const mails = wv.map((w) => [...new Set(w.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || [])]);
  ok('A5 web sayfaları: gizlilik politikası aynı adreste duruyor (8 başlık); yeni kullanim-kosullari.html (kök + politika sitesi) 11 başlık; her sayfada üç belgeye bağlantı; yalnız report.clvr adresi; kullanıcı adı/GitHub yok',
    wv.every((w) => w.length > 2000 && /href="(\.\/)?(index|gizlilik)\.html"|href="\.\/"/.test(w) && /kullanim-kosullari\.html/.test(w) && /hesap-silme\.html/.test(w) && !/thrclvr|github/i.test(w))
      && GIZ_B.every((b) => wv[0].includes(b) && wv[3].includes(b)) && KK_B.every((b) => wv[2].includes(b) && wv[5].includes(b)) && wv[2].includes(TELIF)
      && mails.every((m) => m.every((x) => x === ALICI)), {mails, uzunluk: wv.map((w) => w.length)});
  const AND = path.join(ROOT, 'android/app');
  const yorumsuz = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
  const man = yorumsuz(fs.readFileSync(path.join(AND, 'src/main/AndroidManifest.xml'), 'utf8')), gr = yorumsuz(fs.readFileSync(path.join(AND, 'build.gradle.kts'), 'utf8'));
  const perm = [...man.matchAll(/uses-permission android:name="([^"]+)"/g)].map((m) => m[1]);
  const bag = [...gr.matchAll(/implementation\("([^"]+)"\)/g)].map((m) => m[1]);
  ok('A6 Android: izinler aynı üç izin (INTERNET, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED); tek bağımlılık androidx.webkit (reklam/analiz/ödeme SDK\'sı yok); hedef API 36; yedekleme kapalı',
    perm.sort().join() === ['android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED'].sort().join()
      && bag.length === 1 && /^androidx\.webkit:webkit:/.test(bag[0]) && /targetSdk = 36/.test(gr) && /allowBackup="false"/.test(man), {perm, bag});

  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F));
  const PR = (sinif, takma) => JSON.stringify({v: 1, h: {misafir: {takma: takma || 'Deneme', sinif, t: '2026-12-01T10:00:00.000Z'}}});
  const kapat = (p) => p.evaluate(() => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const ev = (p, f, a) => p.evaluate(f, a);
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, altin: false, secim: true, sinif: 5, koken: WEB, ek: {}}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    const URLX = o.koken + (o.koken === APK ? '/assets/index.html' : '/index.html');
    await ctx.route(() => true, (r) => { const u = r.request().url(); if (u === URLX) return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY}); DIS.push(u.slice(0, 100)); return r.abort('internetdisconnected'); });
    const ls = Object.assign({'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-ptema43': 'gece', 'dk-theme': 'dark',
      'dk-deneyim39': JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: !o.secim}), 'dk-profil53': PR(o.sinif)}, o.ek);
    await ctx.addInitScript(([ls, apk]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); }
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
      if (!apk) return;
      const dl = []; window.__giden = []; const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      window.DKAndroid = {postMessage(m) { const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (/^merak-(durum|ayar|izin)$/.test(x.tur)) yan({tur: 'merak-durum', acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-14', izin: true, sdk: 34});
        if (x.tur === 'cihaz') yan({tur: 'cihaz', ok: true, android: '14', sdk: 34, model: 'Deneme Telefon X1', paket: '62.14 (6214)'});
        if (x.tur === 'eposta') yan({tur: 'eposta', ok: true});
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [ls, o.koken === APK]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(URLX);
    await p.waitForFunction(() => window.V62 && V62.Genel && typeof draw === 'function' && !document.getElementById('boot36'), null, {timeout: 60000});
    await p.waitForTimeout(900);
    if (!o.secim) await kapat(p);
    return {p, ctx};
  };
  // seçim ekranı ölçümü: dişli, öğretmen girişi, geri düğmesi, telif satırı (alta kaydırarak)
  const olc = (p) => ev(p, async () => {
    const o = document.getElementById('uye39'); if (!o) return {yok: 1};
    const r = (e) => { if (!e) return null; const x = e.getBoundingClientRect(); return {x: Math.round(x.left), y: Math.round(x.top), r: Math.round(x.right), b: Math.round(x.bottom), w: Math.round(x.width), h: Math.round(x.height)}; };
    const kes = (a, c) => a && c && a.x < c.r && c.x < a.r && a.y < c.b && c.y < a.b;
    const d = o.querySelector('.ga614-d'), og = o.querySelector('.o42-ogr'), ge = o.querySelector('.o42-geri');
    const rd = r(d), ro = r(og), rg = r(ge);
    o.scrollTop = o.scrollHeight; await new Promise((s) => setTimeout(s, 250));
    const tl = o.querySelector('.tl614'), rt = r(tl), cs = tl && getComputedStyle(tl);
    const komsu = [...o.querySelectorAll('.o42-alt > *:not(.tl614), .o42-kart, .uye39-b, label, .o44-ed')].filter((e) => e.offsetParent).map(r);
    const vw = document.documentElement.clientWidth;
    const ustte = tl && (() => { const e = document.elementFromPoint((rt.x + rt.r) / 2, (rt.y + rt.b) / 2); return !!(e && tl.contains(e)); })();
    const son = o.querySelector('.uye39-in, .o42-ic') || o; const sonEl = [...o.querySelectorAll('*')].filter((e) => e.offsetParent && e.getBoundingClientRect().height > 0).pop();
    o.scrollTop = 0;
    return {dis: d && d.getAttribute('aria-label'), dilk: d && d.parentElement.firstElementChild === d, rd, ro, rg, solda: rd && rd.x < vw / 2, sagda: ro && ro.r > vw / 2, cakisma: kes(rd, ro) || kes(rd, rg) || kes(rg, ro),
      tl: tl && tl.textContent, rt, ortada: rt && Math.abs((rt.x + rt.r) / 2 - vw / 2) <= 4, fs: cs && parseFloat(cs.fontSize), renk: cs && cs.color, ustte, tlKomsu: komsu.some((k) => kes(k, rt)),
      enAlt: rt && komsu.every((k) => k.b <= rt.y + 1), sonMu: !!(tl && sonEl && (tl === sonEl || tl.contains(sonEl))), sw: document.documentElement.scrollWidth, cw: vw, osw: o.scrollWidth, ocw: o.clientWidth};
  });
  const secimTamam = (m) => !m.yok && m.dis === 'Genel Ayarlar' && m.dilk && m.solda && m.sagda && !m.cakisma && m.rd.w >= 44 && m.rd.h >= 44 && m.tl === TELIF && m.ortada && m.fs >= 11 && m.fs <= 14
    && m.ustte && !m.tlKomsu && m.enAlt && m.sonMu && m.sw === m.cw && m.osw <= m.ocw + 1;

  /* ================= B: açılış seçim ekranı, bütün boyutlar ================= */
  const BOY = [[320, 640, 'telefon', '320'], [360, 780, 'telefon', '360'], [390, 844, 'telefon', '390'], [430, 932, 'telefon', '430'], [844, 390, 'telefon', 'yatay_844'],
    [768, 1024, 'tablet', '768'], [820, 1180, 'tablet', '820'], [1024, 1366, 'tablet', '1024'], [1366, 1024, 'tablet', 'yatay_1366']];
  const boyR = [];
  for (const [w, h, kl, ad] of BOY) {
    const {p, ctx} = await cihaz({w, h});
    const m = await olc(p); boyR.push([ad, secimTamam(m), m]);
    if (['320', '390', '820', '1024'].includes(ad)) {
      await shot(p, `${kl}/secim_ust_${ad}`);
      await ev(p, () => { const o = document.getElementById('uye39'); o.scrollTop = o.scrollHeight; }); await bek(p, 300);
      await shot(p, `${kl}/secim_alt_telif_${ad}`);
    }
    await ctx.close();
  }
  ok('B1 açılış seçim ekranı 320/360/390/430/yatay telefon ve 768/820/1024/yatay tablet: dişli sol üstte (≥44 px, “Genel Ayarlar” etiketli), Öğretmen girişi sağ üstte, çakışma yok; telif satırı en altta, ortalı, 11–14 px, hiçbir öğeyle çakışmıyor, metin aynen; yatay taşma yok',
    boyR.every((x) => x[1]), boyR.filter((x) => !x[1]).map((x) => [x[0], x[2]]));
  const r390 = boyR.find((x) => x[0] === '390')[2];
  console.log('   telif yazı boyu ' + r390.fs + ' px, renk ' + r390.renk);

  /* ================= G: Genel Ayarlar (Elmas bağlamında açılış) ================= */
  const DIGER = {'dk2': JSON.stringify({v: 1, prog: {'Q-DKAB-5-0008': {n: 2, c: 1, t: 1765700000000}}, tests: [{id: 't1', puan: 70}], gscore: {'GM-DKAB-5-0001': {best: 7}}, fav: ['TPC-5-1-01']}),
    'dk-odul61': JSON.stringify({v: 1, aktif: 'misafir', h: {misafir: {gunler: ['2026-11-01', '2026-11-02'], sahip: {avatar: {kristal: '2026-11-02'}}, secili: {avatar: 'kristal'}}}}),
    'dk-oyun41': JSON.stringify({v: 1, oyunlar: {kutuphane: {'5-2026-U01': {v: 1, yildiz: 3}}}}),
    'dk-ogyp613': JSON.stringify({v: 1, planlar: {}, aktif: {}, onceki: {}}),
    'dk-merak627': JSON.stringify({v: 1, gun: '2026-12-14', n: 3, id: 'MK-004'})};
  {
    const {p, ctx} = await cihaz({ek: DIGER});
    const ls0 = await ev(p, () => Object.assign({}, localStorage));
    await p.tap('.ga614-d'); await bek(p, 500);
    const hub = await ev(p, () => {
      const o = document.getElementById('ga614'), r = o.getBoundingClientRect(), e = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      return {h: o.querySelector('h1').textContent, gr: [...o.querySelectorAll('.ga614-gr h2')].map((x) => x.textContent), s: [...o.querySelectorAll('.ga614-s')].map((x) => x.dataset.b),
        ad: [...o.querySelectorAll('.ga614-s b')].map((x) => x.textContent), uye: !!document.getElementById('uye39'), ustte: !!(e && o.contains(e)), tam: r.width >= innerWidth - 1 && r.height >= innerHeight - 1,
        tl: (o.querySelector('.ga614-tl') || {}).textContent, st: history.state, mod: V39.on, rol: o.getAttribute('role'), sw: document.documentElement.scrollWidth, cw: innerWidth};
    });
    await shot(p, 'telefon/genel_ayarlar_390');
    ok('G1 dişli → Genel Ayarlar (mod seçmeden, seçim ekranının üstünde tam ekran, iletişim kutusu rolü): 3 grup, 9 bölüm sırasıyla (Genel ayarlar · Görünüm ve tema · Ses ve bildirimler · Gizlilik politikası · Kullanım koşulları · Fikrî mülkiyet ve telif hakları · Uygulama hakkında · Sürüm bilgisi · Sorun bildir); seçim ekranı arkada açık; mod seçilmedi',
      hub.h === 'Genel Ayarlar' && hub.gr.join() === 'Ayarlar,Belgeler,Uygulama' && hub.s.join() === 'genel,tema,ses,gizlilik,kosullar,telif,hakkinda,surum,sorun'
        && hub.ad.join('|') === 'Genel ayarlar|Görünüm ve tema|Ses ve bildirimler|Gizlilik politikası|Kullanım koşulları|Fikrî mülkiyet ve telif hakları|Uygulama hakkında|Sürüm bilgisi|Sorun bildir'
        && hub.uye && hub.ustte && hub.tam && hub.tl === TELIF && hub.st && hub.st.ga614 === 1 && hub.mod === false && hub.rol === 'dialog' && hub.sw === hub.cw, hub);
    // bölümler: her birini aç, içerik denetle, geri tuşuyla listeye dön
    const sonuc = {};
    for (const k of ['genel', 'tema', 'ses', 'gizlilik', 'kosullar', 'telif', 'hakkinda', 'surum']) {
      await p.tap(`.ga614-s[data-b="${k}"]`); await bek(p, 450);
      const r = await ev(p, () => { const o = document.getElementById('ga614'), b = o.querySelector('.ga614-bol'), fm = document.getElementById('fikri-mulkiyet');
        return {k: V62.Genel._k, h: o.querySelector('h1').textContent, t: b ? b.innerText : '', st: history.state, fm: fm ? Math.round(fm.getBoundingClientRect().top) : null, sw: document.documentElement.scrollWidth, cw: innerWidth, osw: o.scrollWidth, ocw: o.clientWidth}; });
      await shot(p, `telefon/ga_${k}_390`);
      if (k === 'hakkinda') { await ev(p, () => { const d = document.querySelector('#ga614 .ga614-lis'); d.open = true; d.scrollIntoView({block: 'start'}); }); await bek(p, 250); r.lis = await ev(p, () => document.querySelector('#ga614 .ga614-lis pre').innerText.length); await shot(p, 'telefon/ga_hakkinda_lisanslar_390'); }
      await p.goBack(); await bek(p, 350);
      r.geri = await ev(p, () => ({ga: !!document.getElementById('ga614'), k: V62.Genel._k, uye: !!document.getElementById('uye39'), h: document.querySelector('#ga614 h1') && document.querySelector('#ga614 h1').textContent}));
      sonuc[k] = r;
    }
    const s = sonuc, tamGeri = Object.values(s).every((r) => r.geri.ga && !r.geri.k && r.geri.uye && r.geri.h === 'Genel Ayarlar' && r.st && r.st.ga614 === 2 && r.sw === r.cw && r.osw <= r.ocw + 1);
    ok('G2 her bölüm açılır (geçmişe {ga614:2}), yatay taşma yok; Android geri tuşu bölümden Genel Ayarlar listesine döner, seçim ekranı açık kalır', tamGeri,
      Object.fromEntries(Object.entries(s).map(([k, r]) => [k, {h: r.h, st: r.st, geri: r.geri, sw: r.sw, osw: r.osw}])));
    ok('G3 Genel ayarlar: takma ad (Deneme) ve sınıf (5. sınıf) mevcut profilden; “Açılışta mod seçim ekranını göster” anahtarı; hareket ve performans ayarları (mevcut Ayarlar bileşeni)',
      /Deneme/.test(s.genel.t) && /5\. sınıf/.test(s.genel.t) && /Açılışta mod seçim ekranını göster/.test(s.genel.t) && /Hareket ve performans/.test(s.genel.t), s.genel.t.slice(0, 500));
    ok('G4 Görünüm ve tema: Elmas Açık/Koyu/Otomatik, Altın Gündüz/Gece/Otomatik, Altın temaları düğmesi', /Elmas Öğrenme Alanı/.test(s.tema.t) && /Açık\s*Koyu\s*Otomatik/.test(s.tema.t) && /Gündüz\s*Gece\s*Otomatik/.test(s.tema.t) && /Altın temalarını/.test(s.tema.t), s.tema.t.slice(0, 400));
    ok('G5 Ses ve bildirimler: mevcut ses paneli (Ses ve müzik) + bildirim/hatırlatma ve Merak Köşesi ayarları', /Ses ve müzik/.test(s.ses.t) && /Bildirimler/.test(s.ses.t) && /Merak/.test(s.ses.t), s.ses.t.slice(0, 600));
    ok('G6 Gizlilik politikası: uygulamadaki politikanın kendisi (8 başlık) + Verilerim (yedekle / geri yükle / sil); koşullar başlıkları YOK',
      GIZ_B.every((x) => s.gizlilik.t.includes(x)) && /Verileri yedekle/.test(s.gizlilik.t) && /bütün verilerimi sil/.test(s.gizlilik.t) && !/Korumanın sınırları|Kullanım izni/.test(s.gizlilik.t), GIZ_B.filter((x) => !s.gizlilik.t.includes(x)));
    ok('G7 Kullanım koşulları: “Kullanım Koşulları ve Fikrî Mülkiyet Hakları” 11 başlık + iletişim adresi; gizlilik başlıkları YOK; Fikrî mülkiyet girişi aynı belgenin “Fikrî Mülkiyet” bölümüne kaydırır',
      KK_B.every((x) => s.kosullar.t.includes(x)) && s.kosullar.t.includes(ALICI) && !GIZ_B.some((x) => s.kosullar.t.includes(x)) && s.telif.h === 'Fikrî mülkiyet ve telif hakları' && s.telif.fm !== null && s.telif.fm >= 0 && s.telif.fm < 200,
      {fm: s.telif.fm, eksik: KK_B.filter((x) => !s.kosullar.t.includes(x))});
    ok('G8 Uygulama hakkında (açık kaynak bileşenler + açılır lisans metinleri, telif satırı) ve Sürüm bilgisi (62.14, Web sürümü, ders içeriği sürümü, belgelerin yürürlük tarihleri)',
      /Inter/.test(s.hakkinda.t) && /pako/.test(s.hakkinda.t) && s.hakkinda.lis > 5000 && s.hakkinda.t.includes(TELIF) && /62\.14/.test(s.surum.t) && /Web sürümü/.test(s.surum.t) && /Ders içeriği/.test(s.surum.t) && /Kullanım koşulları/.test(s.surum.t), s.surum.t.slice(0, 400));
    // sorun bildir → ortak form, panelin üstünde; kapatınca panel duruyor
    await p.tap('.ga614-s[data-b="sorun"]'); await bek(p, 600);
    const so = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(), e = document.elementFromPoint(innerWidth / 2, innerHeight - 160);
      return {var: !!o, b: o && o.querySelector('h2') && o.querySelector('h2').textContent, ustte: !!(o && e && o.contains(e)), t: o ? o.textContent : '', ga: !!document.getElementById('ga614')}; });
    await shot(p, 'telefon/ga_sorun_390');
    await kapat(p); await bek(p, 400);
    const so2 = await ev(p, () => ({ga: !!document.getElementById('ga614'), uye: !!document.getElementById('uye39'), ov: document.querySelectorAll('.v-ov').length}));
    ok('G9 Sorun bildir: ortak sorun bildirme formu (V62.Sorun) Genel Ayarların üstünde açılır, alıcı report.clvr; kapatınca Genel Ayarlar ve seçim ekranı yerinde',
      so.var && so.ustte && so.t.includes(ALICI) && so.ga && so2.ga && so2.uye && so2.ov === 0, {b: so.b, ustte: so.ustte, so2});
    // açılış anahtarı → mevcut dk-deneyim39.hatirla + seçim ekranındaki kutu; geri al
    await p.tap('.ga614-s[data-b="genel"]'); await bek(p, 400);
    await p.tap('#ga614 button[role=switch][aria-label^="Açılışta"]'); await bek(p, 350);
    const ac1 = await ev(p, () => ({h: JSON.parse(localStorage.getItem('dk-deneyim39')).hatirla, kutu: document.getElementById('uye39-hat').checked, aria: document.querySelector('#ga614 button[role=switch][aria-label^="Açılışta"]').getAttribute('aria-checked')}));
    await p.tap('#ga614 button[role=switch][aria-label^="Açılışta"]'); await bek(p, 350);
    const ac2 = await ev(p, () => ({h: JSON.parse(localStorage.getItem('dk-deneyim39')).hatirla, kutu: document.getElementById('uye39-hat').checked}));
    ok('G10 “Açılışta mod seçim ekranını göster” kapatılınca mevcut “Seçimimi hatırla” kaydı (dk-deneyim39.hatirla) ve seçim ekranındaki kutu birlikte değişir; geri açılınca eski hâline döner (yeni kayıt anahtarı yok)',
      ac1.h === true && ac1.kutu === true && ac1.aria === 'false' && ac2.h === false && ac2.kutu === false, {ac1, ac2});
    // takma ad ve sınıf pencereleri Genel Ayarların üstünde
    await p.tap('#ga614 .ga614-b >> nth=0'); await bek(p, 500);
    const tk = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(), i = o && o.querySelector('input'), r = i && i.getBoundingClientRect(), e = r && document.elementFromPoint(r.left + 5, r.top + 5);
      return {var: !!o, t: o && o.querySelector('h2') && o.querySelector('h2').textContent, ustte: !!(e && o.contains(e))}; });
    await shot(p, 'telefon/ga_takma_ad_390');
    await kapat(p); await bek(p, 300);
    await p.tap('#ga614 .ga614-b >> nth=1'); await bek(p, 600);
    const sn = await ev(p, () => { const o = document.getElementById('sn53'), k = o && o.querySelector('button'), r = k && k.getBoundingClientRect(), e = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return {var: !!o, ustte: !!(e && o.contains(e)), vis: o && getComputedStyle(o).visibility}; });
    await shot(p, 'telefon/ga_sinif_390');
    await ev(p, () => { const o = document.getElementById('sn53'); const x = o && [...o.querySelectorAll('button')].find((b) => /Kapat|Vazgeç|Şimdilik/.test(b.textContent) || b.getAttribute('aria-label') === 'Kapat'); if (x) x.click(); else if (o) o.remove(); }); await bek(p, 300);
    ok('G11 Takma ad penceresi ve sınıf seçimi (mevcut Profilim işlevleri) Genel Ayarların ÜSTÜNDE görünür ve dokunulabilir', tk.var && tk.ustte && sn.var && sn.ustte && sn.vis === 'visible', {tk, sn});
    // tema seçimi (Elmas bağlamı, Altın kapalı): Açık → dk-theme light; Altın Gündüz → dk-ptema43 gunduz; geri al
    await ev(p, () => V62.Genel.bolum('tema')); await bek(p, 300);
    await p.tap('#ga614 .ga614-seg >> nth=0 >> text=Açık'); await bek(p, 300);
    await p.tap('#ga614 .ga614-seg >> nth=1 >> text=Gündüz'); await bek(p, 300);
    const tm = await ev(p, () => ({th: localStorage.getItem('dk-theme'), t47: localStorage.getItem('dk-tema47'), pt: localStorage.getItem('dk-ptema43'), html: document.documentElement.dataset.theme,
      on: [...document.querySelectorAll('#ga614 .ga614-seg button.on')].map((x) => x.textContent), mod: V39.on}));
    await shot(p, 'telefon/ga_tema_secili_390');
    await p.tap('#ga614 .ga614-seg >> nth=0 >> text=Koyu'); await bek(p, 200); await p.tap('#ga614 .ga614-seg >> nth=1 >> text=Gece'); await bek(p, 300);
    const tm2 = await ev(p, () => ({th: localStorage.getItem('dk-theme'), pt: localStorage.getItem('dk-ptema43')}));
    ok('G12 tema seçimleri mevcut kayıtlara yazılır (Elmas Açık → dk-theme light, Altın Gündüz → dk-ptema43 gunduz), seçili düğme işaretlenir, mod değişmez; geri alınabilir',
      tm.th === 'light' && tm.pt === 'gunduz' && tm.on.join() === 'Açık,Gündüz' && tm.mod === false && tm2.th === 'dark' && tm2.pt === 'gece', {tm, tm2});
    // Escape ve görünür Kapat düğmesi
    await p.goBack(); await bek(p, 300);
    await p.keyboard.press('Escape'); await bek(p, 300);
    const es = await ev(p, () => ({ga: !!document.getElementById('ga614'), uye: !!document.getElementById('uye39'), st: history.state}));
    await p.tap('.ga614-d'); await bek(p, 300); await p.tap('#ga614 .ga614-g'); await bek(p, 300);
    const kp = await ev(p, () => ({ga: !!document.getElementById('ga614'), uye: !!document.getElementById('uye39'), st: history.state, fokus: document.activeElement && document.activeElement.className}));
    ok('G13 Esc ve görünür “Kapat” düğmesi Genel Ayarları kapatır, geçmiş kaydı geri alınır, seçim ekranı açık; odak dişliye döner', !es.ga && es.uye && !(es.st && es.st.ga614) && !kp.ga && kp.uye && !(kp.st && kp.st.ga614) && /ga614-d/.test(kp.fokus || ''), {es, kp});
    // seçim ekranından Elmas'a gir: mod seçimi normal çalışıyor
    await p.tap('.ga614-d'); await bek(p, 300); await p.goBack(); await bek(p, 300);
    await ev(p, () => { const b = [...document.querySelectorAll('#uye39 .uye39-b, #uye39 button')].find((x) => /Elmas Öğrenme Alanı.?na gir/.test(x.textContent)); b.click(); }); await bek(p, 900);
    const gir = await ev(p, () => ({uye: !!document.getElementById('uye39'), view, on: V39.on, ga: !!document.getElementById('ga614')}));
    ok('G14 Genel Ayarlar açılıp kapandıktan sonra “Elmas Öğrenme Alanı’na gir” normal çalışır (Elmas ana sayfası)', !gir.uye && gir.view === 'home' && gir.on === false && !gir.ga, gir);
    const ls1 = await ev(p, () => Object.assign({}, localStorage));
    const KORU = ['dk2', 'dk-odul61', 'dk-oyun41', 'dk-ogyp613', 'dk-merak627', 'dk-profil53', 'dk-theme', 'dk-ptema43'];
    const deg = KORU.filter((k) => ls0[k] !== ls1[k]);
    // dk-anon61: V62.13'te de Ayarlar › Bildirimler açılınca oluşan, yalnız cihazda kalan rastgele kimlik (V61 erişim kodu kalıntısı; hiçbir yere gönderilmez)
    const yeni = Object.keys(ls1).filter((k) => !(k in ls0) && !/^__|^dk-(zaman62|son54|mod50|ilerleme39|kol623|ak5|icerik628|anon61)/.test(k));
    ok('G15 Genel Ayarlarda bütün bölümler gezilip ayarlar geri alındıktan sonra ilerleme, test sonuçları, oyun puanları, ödüller/Altın Yolculuk, Kütüphane oyunu, öğretmen yıllık planları, Merak, profil ve tema kayıtları bayt bayt AYNI; yeni kayıt anahtarı yok',
      deg.length === 0 && yeni.length === 0, {deg, yeni});
    await ctx.close();
  }

  /* ================= M: uygulama içinden açılan seçim ekranı (iki mod) ================= */
  for (const [altin, ad] of [[false, 'elmas'], [true, 'altin']]) {
    const {p, ctx} = await cihaz({altin, secim: false});
    await ev(p, (a) => { go(a ? 'pdunya' : 'home'); }, altin); await bek(p, 900);
    const v0 = await ev(p, () => ({view, on: V39.on}));
    await ev(p, () => V39.secim(true)); await bek(p, 600);
    const m = await olc(p);
    await shot(p, `telefon/secim_uygulama_ici_${ad}_390`);
    await p.tap('.ga614-d'); await bek(p, 400);
    await p.tap('.ga614-s[data-b="tema"]'); await bek(p, 300);
    await shot(p, `telefon/ga_tema_${ad}_390`);
    await p.goBack(); await bek(p, 300); await p.goBack(); await bek(p, 400);
    const a1 = await ev(p, () => ({ga: !!document.getElementById('ga614'), uye: !!document.getElementById('uye39'), view, on: V39.on}));
    await p.goBack(); await bek(p, 700);
    const a2 = await ev(p, () => ({ga: !!document.getElementById('ga614'), uye: !!document.getElementById('uye39'), view, on: V39.on}));
    ok(`M-${ad} uygulama içinden açılan seçim ekranı (${altin ? 'Altın' : 'Elmas'}): “Geri dön” + dişli + Öğretmen girişi çakışmadan; telif en altta; Genel Ayarlar bölüm → liste → kapanır (seçim ekranı açık); bir geri daha → seçim ekranı kapanır, ${altin ? 'Altın' : 'Elmas'} ekranına dönülür, mod değişmez`,
      !!m.rg && secimTamam(m) && !a1.ga && a1.uye && !a2.ga && !a2.uye && a2.on === v0.on && a2.view === v0.view, {m: {rd: m.rd, rg: m.rg, ro: m.ro, cak: m.cakisma, tl: m.tl}, v0, a1, a2});
    // Altın bağlamında Elmas tema seçimi Altın görünümünü bozmaz (yalnız kaydedilir)
    if (altin) {
      await ev(p, () => { V62.Genel.ac('tema'); }); await bek(p, 300);
      const once = await ev(p, () => ({th: document.documentElement.dataset.theme, pt: document.documentElement.dataset.pt43}));
      await p.tap('#ga614 .ga614-seg >> nth=0 >> text=Açık'); await bek(p, 300);
      const sonra = await ev(p, () => ({th: document.documentElement.dataset.theme, pt: document.documentElement.dataset.pt43, ls: localStorage.getItem('dk-theme'), on: V39.on}));
      await p.tap('#ga614 .ga614-seg >> nth=0 >> text=Koyu'); await bek(p, 200);
      ok('M-altin2 Altın açıkken Elmas “Açık” seçimi yalnız Elmas tercihine yazılır (dk-theme light); sayfadaki Altın görünümü değişmez',
        sonra.ls === 'light' && sonra.th === once.th && sonra.pt === once.pt && sonra.on === true, {once, sonra});
    }
    await ctx.close();
  }

  /* ================= T: tablet ================= */
  {
    const {p, ctx} = await cihaz({w: 1024, h: 1366});
    await p.tap('.ga614-d'); await bek(p, 400);
    const t = await ev(p, () => { const l = document.querySelector('#ga614 .ga614-gr'), r = l.getBoundingClientRect(), u = document.querySelector('#ga614 .ga614-ust').getBoundingClientRect();
      return {sol: Math.round(r.left), sag: Math.round(innerWidth - r.right), w: Math.round(r.width), usol: Math.round(u.left), sw: document.documentElement.scrollWidth, cw: innerWidth}; });
    await shot(p, 'tablet/genel_ayarlar_1024');
    for (const k of ['kosullar', 'ses', 'surum']) { await p.tap(`.ga614-s[data-b="${k}"]`); await bek(p, 400); await shot(p, `tablet/ga_${k}_1024`); await p.goBack(); await bek(p, 300); }
    ok('T1 tablet 1024: Genel Ayarlar ortalı okunur genişlikte (liste ≤ 760 px, iki yandan eşit boşluk), yatay taşma yok', t.w <= 760 && Math.abs(t.sol - t.sag) <= 2 && t.sw === t.cw, t);
    await ctx.close();
  }

  /* ================= P: APK benzetimi ================= */
  {
    const {p, ctx} = await cihaz({koken: APK});
    await p.tap('.ga614-d'); await bek(p, 300);
    await p.tap('.ga614-s[data-b="surum"]'); await bek(p, 700);
    const sv = await ev(p, () => document.querySelector('#ga614 .ga614-bol').innerText);
    await shot(p, 'telefon/ga_surum_apk_390');
    await p.goBack(); await bek(p, 300);
    await p.tap('.ga614-s[data-b="ses"]'); await bek(p, 700);
    const ss = await ev(p, () => document.querySelector('#ga614 .ga614-bol').innerText);
    await shot(p, 'telefon/ga_ses_apk_390', {fullPage: false});
    await p.goBack(); await bek(p, 300);
    await p.tap('.ga614-s[data-b="sorun"]'); await bek(p, 600);
    await p.tap('.b48-kat button >> nth=0'); await p.fill('.sb612 textarea', 'Genel Ayarlar denemesi.'); await bek(p, 200);
    await p.tap('.v-sf button.p'); await bek(p, 900);
    const ep = await ev(p, () => (window.__giden || []).filter((x) => x.tur === 'eposta').pop() || {});
    ok('P1 APK (sahte köprü): Sürüm bilgisinde Android paketi “62.14 (6214)” ve Android 14 köprüden okunur; Ses ve bildirimlerde Android hatırlatma ve Merak ayarları; Sorun bildir e-postası (ACTION_SENDTO) report.clvr adresine, metinde “Genel Ayarlar” modülü',
      /62\.14 \(6214\)/.test(sv) && /Android uygulaması/.test(sv) && /14/.test(sv) && /Merak/.test(ss) && ep.alici === ALICI && /Genel Ayarlar/.test(ep.metin || ''), {sv: sv.slice(0, 300), konu: ep.konu, metin: (ep.metin || '').slice(0, 300)});
    await ctx.close();
  }

  /* ================= U: uygulama içindeki bağlantılar ================= */
  {
    const {p, ctx} = await cihaz({secim: false});
    await ev(p, () => { go('ayar47'); }); await bek(p, 600);
    await ev(p, () => { const b = [...document.querySelectorAll('[data-v624="veri"], .a47-sek button, button')].find((x) => x.dataset && x.dataset.v624 === 'veri'); if (b) b.click(); else { G.at = 'veri'; draw(); } }); await bek(p, 600);
    const v = await ev(p, () => ({kk: !!document.querySelector('#app a[href="kullanim-kosullari.html"]'), giz: [...document.querySelectorAll('#app a')].some((a) => /Gizlilik politikası/.test(a.textContent))}));
    await shot(p, 'telefon/ayarlar_veri_baglantilar_390', {fullPage: true});
    if (v.kk) { await p.tap('#app a[href="kullanim-kosullari.html"]'); await bek(p, 700); }
    const k = await ev(p, () => ({ga: !!document.getElementById('ga614'), k: V62.Genel._k, url: location.href, view}));
    await p.goBack(); await bek(p, 300); await p.goBack(); await bek(p, 400);
    const k2 = await ev(p, () => ({ga: !!document.getElementById('ga614'), view, url: location.href}));
    ok('U1 Ayarlar › Verilerim: gizlilik politikası bağlantısı duruyor + yeni “Kullanım koşulları” bağlantısı; dokununca uygulama içinde (çevrimdışı) koşullar açılır, sayfa değişmez; geri tuşu Ayarlar ekranına döner',
      v.kk && v.giz && k.ga && k.k === 'kosullar' && /index\.html$/.test(k.url) && !k2.ga && k2.view === 'ayar47', {v, k, k2});
    await ctx.close();
  }

  /* ================= W: web sayfaları (tarayıcıda) ================= */
  {
    const ctx = await b.newContext({viewport: {width: 360, height: 780}, isMobile: true, hasTouch: true, locale: 'tr-TR'});
    await ctx.route(() => true, (r) => { const u = new URL(r.request().url()); if (u.hostname === 'web.test') { const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (fs.existsSync(f)) return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: fs.readFileSync(f)}); } DIS.push(u.href.slice(0, 100)); return r.abort(); });
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push('web: ' + er.message.slice(0, 200)));
    const wr = [];
    for (const f of ['kullanim-kosullari.html', 'gizlilik.html', 'yayin/gizlilik-sitesi/kullanim-kosullari.html']) {
      await p.goto('https://web.test/' + f); await bek(p, 300);
      wr.push(await ev(p, () => ({t: document.title, sw: document.documentElement.scrollWidth, cw: innerWidth, nav: [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')).filter((h) => /\.html$|^\.\/$/.test(h))})));
      await shot(p, 'telefon/web_' + f.replace(/\//g, '_').replace('.html', '') + '_360', {fullPage: false});
    }
    // koşullar sayfasından gizliliğe bağlantı çalışır
    await p.goto('https://web.test/kullanim-kosullari.html'); await p.click('a[href="gizlilik.html"] >> nth=0'); await bek(p, 300);
    const gecis = await ev(p, () => location.pathname);
    ok('W1 web: kullanim-kosullari.html ve gizlilik.html telefonda taşmadan açılır; sayfalar birbirine bağlı (koşullar → gizlilik çalışır)', wr.every((x) => x.sw === x.cw && x.nav.length >= 2) && gecis === '/gizlilik.html', {wr, gecis});
    await ctx.close();
  }

  const ICERIK = /\/icerik\/manifest\.json$/, DIS2 = DIS.filter((u) => !ICERIK.test(u) && !/^mailto:/.test(u) && !/^https:\/\/web\.test\//.test(u));
  ok('Z1 sayfa hatası yok; içerik güncelleme denetimi (imzalı manifest — testte engellendi) dışında hiçbir dış istek yok (Genel Ayarlar ve belgeler çevrimdışı)', HATA.length === 0 && DIS2.length === 0, {HATA: HATA.slice(0, 5), DIS: DIS2.slice(0, 5)});
  await b.close();
  const n = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n, toplam: S.length, S}, null, 1));
  console.log(`\n${n}/${S.length} kontrol geçti`);
  process.exit(n === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
