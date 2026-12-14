// V62.13 testleri (depo kökünden): node tests/v62_13/test_v6213.js — ekran görüntüleri ve sonuç docs/V62.13_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR. APK davranışı APK adresi
// (appassets kökeni) + SAHTE DKAndroid köprüsüyle benzetilir: e-posta uygulamasının gerçekten açıldığı ve öğretmenin
// telefonundaki dosya seçicinin davranışı bu testte DOĞRULANMAZ (dosya, sayfadaki <input type=file>'a doğrudan verilir).
// Bütün dış istekler engellenir (gizlilik politikası çevrimdışı açılmalı).
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.13.html', F12 = 'surumler/din-kulturu-platformu-v62.12.html';
const SH = path.join(ROOT, 'docs', 'V62.13_ekran'); fs.mkdirSync(path.join(SH, 'telefon'), {recursive: true}); fs.mkdirSync(path.join(SH, 'tablet'), {recursive: true});
const WEB = 'https://dkab-deneme.test', APK = 'https://appassets.androidplatform.net';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1200) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const ALICI = ['report.clvr', ['gmail', 'com'].join('.')].join('@');
const BASLIKLAR = ['Uygulama ve geliştirici bilgileri', 'Hangi veriler işleniyor?', 'Veriler nerede saklanıyor?', 'İnternet bağlantısı ve içerik güncellemeleri',
  'Sorun bildirimi ve e-posta ile iletişim', 'Bildirimler ve izinler', 'Verilerin saklanma süresi ve silinmesi', 'Kullanıcı hakları ve iletişim'];
const YP = path.join(ROOT, 'kaynaklar', 'yillik-plan-2026-2027');

(async () => {
  /* ================= A: dosya denetimleri ================= */
  const h13 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h12 = AC(fs.readFileSync(path.join(ROOT, F12), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s13 = seeds(h13), s12 = seeds(h12); const fark = Object.keys(s12).filter((k) => s12[k] !== s13[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.13/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  ok('A1 sürüm V62.13, index.html aynı; bütün veri blokları (seed-yp hazır yıllık plan dahil) V62.12 ile bayt bayt aynı; eski sürüm dosyaları/APK\'lar değişmedi; HTML\'de PIN, açık gmail adresi, özel anahtar yok; alıcı adresi parçalardan kurulur',
    /V31\.VER="V62\.13"/.test(h13) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.length === 0 && !!s13['seed-yp']
      && Object.keys(s13).length === Object.keys(s12).length && degisen.length === 0 && !!PIN && !h13.includes(PIN) && !/@gmail\.com/.test(h13) && !/PRIVATE KEY/.test(h13)
      && h13.includes("['report.clvr', ['gmail', 'com'].join('.')].join('@')"), {blok: Object.keys(s13).length, fark, degisen});
  const yasak = ["tur: 'ekran-al'", "tur: 'ekran-sil'", 'S.ekranAl', 'sb612-cek', 'Ekran görüntüsü ekle', 'Çevrimiçi sürümü aç', '<summary>Önceki bildirimlerim', 'Ekran görüntüsü: Ekte'];
  ok('A2 HTML\'de etkin ekran görüntüsü kodu (köprü iletileri ekran-al/ekran-sil, önizleme, onay kutusu) ve “Çevrimiçi sürümü aç” bağlantısı yok; bilgilendirme cümlesi var',
    yasak.every((x) => !h13.includes(x)) && h13.includes('Ekran görüntüsü paylaşmak isterseniz e-posta uygulaması açıldıktan sonra görselinizi oradan kendiniz ekleyebilirsiniz.'), yasak.filter((x) => h13.includes(x)));
  const AND = path.join(ROOT, 'android/app/src/main');
  const yorumsuz = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
  const man = yorumsuz(fs.readFileSync(path.join(AND, 'AndroidManifest.xml'), 'utf8')), ma = yorumsuz(fs.readFileSync(path.join(AND, 'java/tr/dkab/platform/MainActivity.java'), 'utf8')), sb = yorumsuz(fs.readFileSync(path.join(AND, 'java/tr/dkab/platform/SorunBildir.java'), 'utf8'));
  const perm = [...man.matchAll(/uses-permission android:name="([^"]+)"/g)].map((m) => m[1]);
  ok('A3 Android: EkranSaglayici (dosya sağlayıcı) silindi, manifest\'te <provider> yok; köprüde ekran-al/ekran-sil yok; SorunBildir yalnız ACTION_SENDTO mailto (ACTION_SEND/ek/Bitmap yok); izinler aynı üç izin; mailto sorgusu duruyor',
    !fs.existsSync(path.join(AND, 'java/tr/dkab/platform/EkranSaglayici.java')) && !/<provider/.test(man) && !/EkranSaglayici/.test(man + ma + sb) && !/ekran-al|ekran-sil/.test(ma)
      && /ACTION_SENDTO/.test(sb) && !/ACTION_SEND\b|EXTRA_STREAM|Bitmap|ClipData/.test(sb)
      && perm.sort().join() === ['android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED'].sort().join()
      && /<queries>\s*<intent>\s*<action android:name="android.intent.action.SENDTO" \/>\s*<data android:scheme="mailto" \/>/.test(man), perm);
  const giz = ['gizlilik.html', 'hesap-silme.html', 'yayin/gizlilik-sitesi/index.html', 'yayin/gizlilik-sitesi/hesap-silme.html'].map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8'));
  ok('A4 çevrimiçi politika sayfaları silinmedi, aynı adreslerde; 8 başlık; iletişim report.clvr adresi açıkça yazılı; Google girişi, editör, ekran görüntüsü ekleme, eski sunucu yok; kullanıcı adı/GitHub yok',
    BASLIKLAR.every((b) => giz[0].includes(b) && giz[2].includes(b)) && giz.every((g) => g.includes(ALICI) && !/thrclvr|github/i.test(g) && !/Google ile|[Ee]ditör|Ekran görüntüsü ekle|sunucusuna gönder/.test(g))
      && /14 Aralık 2026/.test(giz[0]), BASLIKLAR.filter((b) => !giz[0].includes(b)));

  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F));
  const PR = (sinif, takma) => JSON.stringify({v: 1, h: {misafir: {takma: takma || 'Deneme', sinif, t: '2026-12-01T10:00:00.000Z'}}});
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, altin: false, sinif: 5, koken: WEB, eposta: {ok: true}, ek: {}}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    if (o.saat) await ctx.addInitScript((t) => { const D = Date, ofs = t - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + ofs); } static now() { return D.now() + ofs; } }; }, o.saat);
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
        if (x.tur === 'cihaz') yan({tur: 'cihaz', ok: true, android: '14', sdk: 34, model: 'Deneme Telefon X1', paket: '62.13 (6213)'});
        if (x.tur === 'eposta') yan(Object.assign({tur: 'eposta'}, Y.eposta));
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [ls, o.koken === APK, {eposta: o.eposta}]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(URLX);
    await p.waitForFunction(() => window.V62 && V62.Sorun && V62.OgYP && typeof draw === 'function' && !document.getElementById('boot36'), null, {timeout: 60000});
    await p.waitForTimeout(900); await kapat(p);
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const ev = (p, f, a) => p.evaluate(f, a);
  const ust = (p) => ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); return o ? o.innerText : ''; });

  /* ================= S: sorun bildirme (geçmiş yok, ekran görüntüsü yok) ================= */
  // eski kayıtlar: gönderilmiş/e-posta uygulamasında açılmış iki kayıt + bir gönderilmemiş taslak + başka veriler
  const ESKI48 = JSON.stringify({v: 1, liste: [
    {id: 'b1', tur: 'icerik', kategori: 'Yazım hatası', aciklama: 'eski bir', tarih: '2026-12-01T10:00:00Z', durum: 'eposta'},
    {id: 'b2', tur: 'genel', kategori: 'Haftalık plan', aciklama: 'eski iki', tarih: '2026-12-02T10:00:00Z', durum: 'gonderildi', sunucuDurum: 'alindi'},
    {id: 'b3', tur: 'oyun', kategori: 'Diğer', aciklama: 'yarım kalan', tarih: '2026-12-03T10:00:00Z', durum: 'taslak'}]});
  const DIGER = {'dk2': JSON.stringify({v: 1, prog: {'Q-DKAB-5-0008': {n: 2, c: 1, t: 1765700000000}}, tests: [{id: 't1', puan: 70}], gscore: {'GM-DKAB-5-0001': {best: 7}}}),
    'dk-odul61': JSON.stringify({v: 1, aktif: 'misafir', h: {misafir: {gunler: ['2026-11-01', '2026-11-02'], sahip: {avatar: {kristal: '2026-11-02'}}, secili: {avatar: 'kristal'}}}}),
    'dk-oyun41': JSON.stringify({v: 1, oyunlar: {kutuphane: {'5-2026-U01': {v: 1, yildiz: 3}}}})};
  {
    const {p, ctx} = await cihaz({koken: APK, altin: true, ek: Object.assign({'dk-bildirim48': ESKI48}, DIGER)});
    const tem = await ev(p, (D) => { const a = (k) => JSON.parse(localStorage.getItem(k) || 'null'), b = (k) => JSON.parse(D[k]); const d2 = a('dk2') || {}, o = (a('dk-odul61') || {h: {}}).h.misafir || {};
      return {b48: a('dk-bildirim48'), sayi: V62.Sorun.temizlenen, dk2: ['prog', 'tests', 'gscore'].filter((k) => JSON.stringify(d2[k]) !== JSON.stringify(b('dk2')[k])),
        odul: ['2026-11-01', '2026-11-02'].every((g) => (o.gunler || []).includes(g)) && !!((o.sahip || {}).avatar || {}).kristal && (o.secili || {}).avatar === 'kristal', oyun: localStorage.getItem('dk-oyun41') === D['dk-oyun41']}; }, DIGER);
    ok('S1 eski bildirim geçmişi güvenle temizlendi: e-posta uygulamasında açılmış/gönderilmiş 2 kayıt silindi, gönderilmemiş taslak durur (gösterilmez); ilerleme, test, puan, ödül, sorun taslağı ve oyun kayıtları değişmedi',
      tem.b48 && tem.b48.liste.length === 1 && tem.b48.liste[0].id === 'b3' && tem.b48.liste[0].durum === 'taslak' && tem.dk2.length === 0 && tem.odul && tem.oyun && tem.sayi === 2, tem);
    await ev(p, () => go('pders', {pt: 'TPC-5-1-01'})); await bek(p, 900);
    await ev(p, () => document.querySelector('.b48-ic button').click()); await bek(p, 600);
    const f = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); return {n: document.querySelectorAll('.v-ov').length, b: o.querySelector('h2').textContent, ek: !!o.querySelector('.sb612-ek, input[type=checkbox]'), img: !!o.querySelector('img'),
      not: (o.querySelector('.sb613-gor') || {}).textContent || '', oz: (o.querySelector('#sb612-oz') || {}).textContent || '', ta: (o.querySelector('textarea') || {}).value}; });
    await p.tap('.b48-kat button >> nth=5'); await p.fill('.sb612 textarea', 'İkinci paragrafta yazım hatası var.'); await bek(p, 300);
    await shot(p, 'telefon/sorun_formu_altin_390');
    await p.tap('.v-sf button.p'); await bek(p, 900);
    const r = await ev(p, () => ({giden: window.__giden.filter((x) => /^(eposta|cihaz)$/.test(x.tur) || /ekran/.test(x.tur)), son: [...document.querySelectorAll('.v-ov')].pop().innerText,
      b48: JSON.parse(localStorage.getItem('dk-bildirim48') || 'null'), taslak: JSON.parse(localStorage.getItem('dk-sorun612') || '{}')}));
    await shot(p, 'telefon/sorun_eposta_acildi_390');
    const ep = r.giden.find((x) => x.tur === 'eposta') || {};
    ok('S2 konu sonu “İçerik hatası bildir” (Altın): ortak form; ekran görüntüsü kutusu/önizlemesi YOK; bilgilendirme cümlesi var; alıcı report.clvr',
      f.n === 1 && f.b === 'İçerik hatası bildir' && !f.ek && !f.img && f.not === 'Ekran görüntüsü paylaşmak isterseniz e-posta uygulaması açıldıktan sonra görselinizi oradan kendiniz ekleyebilirsiniz.' && f.oz.includes(ALICI), f);
    ok('S3 köprüye yalnız e-posta (ACTION_SENDTO) isteği: alıcı + konu + metin; “ekran” alanı yok, ekran-al/ekran-sil iletisi yok; metinde modül, rol, mod, sınıf, konu, sürüm, Android, model; takma ad ve “Ekran görüntüsü” satırı yok',
      ep.alici === ALICI && ep.konu === '[DKAB] Öğrenci (Altın Mod) – Ders İçeriği' && !('ekran' in ep) && !r.giden.some((x) => /ekran/.test(x.tur)) && /^İkinci paragrafta yazım hatası var\./.test(ep.metin)
        && ['Bildirim türü: Yazım hatası', 'Bölüm (modül): Ders İçeriği', 'Rol: Öğrenci', 'Mod: Altın Mod', 'Sınıf: 5. sınıf', 'Konu kimliği: TPC-5-1-01', 'Uygulama: Din Kültürü V62.13', 'Android: 14 (API 34)', 'Cihaz: Deneme Telefon X1'].every((x) => ep.metin.includes(x))
        && !/Ekran görüntüsü/.test(ep.metin) && !/\bDeneme\b(?! Telefon)/.test(ep.metin), ep);
    ok('S4 sonuç “gönderildi” DEMEZ (“henüz gönderilmedi”); geçmiş kaydı yazılmaz (dk-bildirim48’e yeni kayıt eklenmez); taslak “Gönderdim, taslağı sil”e kadar saklı',
      /henüz gönderilmedi/.test(r.son) && !/Gönderildi|başarıyla gönderildi|kayıt no/i.test(r.son) && r.b48 && r.b48.liste.length === 1 && r.b48.liste[0].id === 'b3' && Object.keys(r.taslak.t || {}).length === 1, {son: r.son.slice(0, 300), b48: r.b48});
    await p.tap('.v-sf button.p'); await bek(p, 500);
    const sil = await ev(p, () => Object.keys((JSON.parse(localStorage.getItem('dk-sorun612') || '{}').t) || {}).length);
    ok('S4b “Gönderdim, taslağı sil” sonrası taslak yok', sil === 0, sil);
    // Altın Profilim
    await ev(p, () => go('profil46')); await bek(p, 900);
    const pa = await ev(p, () => ({t: document.getElementById('app').innerText, pl: document.querySelectorAll('.b48-pl, .b48-p').length, gir: document.querySelectorAll('.sb612-alt').length}));
    await shot(p, 'telefon/profil_altin_390', {fullPage: true});
    ok('S5 Altın Profilim: “Bildirimlerim”/“Önceki bildirimlerim” listesi, “E-posta uygulamasında açıldı”, kayıt no, sayaç YOK; tek “Sorun bildir” girişi (ekranın altındaki ortak satır)',
      !/Önceki bildirimlerim|Bildirimlerim|E-posta uygulamasında açıldı|kayıt no/i.test(pa.t) && pa.pl === 0 && pa.gir === 1, {pl: pa.pl, gir: pa.gir, m: (pa.t.match(/.{0,40}(Bildirimlerim|açıldı|kayıt no).{0,40}/i) || [])[0]});
    // her ekranda tek giriş, gözlemci döngüsü yok
    const tara = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms)); const o = [];
      for (const [r, a] of [['pdunya'], ['psinif', {pg: 5}], ['pders', {pt: 'TPC-5-1-01'}], ['poyun'], ['games'], ['merak627'], ['profil46'], ['ayar47'], ['atlas57'], ['sd'], ['pek'], ['dene']]) {
        go(r, a || {}); await sl(600); let m = 0; const mo = new MutationObserver((l) => { m += l.length; }); mo.observe(document.getElementById('app'), {childList: true, subtree: true}); await sl(500); mo.disconnect();
        o.push([r, view, document.querySelectorAll('.sb612-alt').length, document.querySelectorAll('.b48-ic').length, m]);
      }
      return o;
    });
    ok('S6 Altın: her ekranda TEK “Sorun bildir” girişi (koridor tam sahne hariç; ders ekranında konu sonu girişi); gözlemci döngüsü yok',
      tara.every(([r, v, n, ic, m]) => m === 0 && (r === 'pdunya' ? n === 0 : (r === 'pders' ? n + ic === 1 : n === 1))), tara);
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz({koken: APK, altin: false, ek: {'dk-bildirim48': ESKI48}});
    await ev(p, () => go('profil46')); await bek(p, 900);
    const pe = await ev(p, () => ({t: document.getElementById('app').innerText, pl: document.querySelectorAll('.b48-pl, .b48-p').length, gir: document.querySelectorAll('.sb612-alt').length}));
    await shot(p, 'telefon/profil_elmas_390', {fullPage: true});
    ok('S7 Elmas Profilim: bildirim geçmişi, “E-posta uygulamasında açıldı”, kayıt no, sayaç YOK; tek “Sorun bildir” girişi (ekranın altındaki ortak satır)', !/Önceki bildirimlerim|Bildirimlerim|E-posta uygulamasında açıldı|kayıt no/i.test(pe.t) && pe.pl === 0 && pe.gir === 1, {pl: pe.pl, gir: pe.gir});
    await ev(p, () => { go('ayar47'); }); await bek(p, 500);
    const ay = await ev(p, async () => { const d = document.querySelector('[data-v624="veri"]'); if (d) d.click(); await new Promise((r) => setTimeout(r, 500)); return document.getElementById('app').innerText; });
    await shot(p, 'telefon/ayarlar_verilerim_390', {fullPage: true});
    ok('S8 Ayarlar › Verilerim: “önceki bildirim listen” ifadesi yok; silinecekler arasında yalnız gönderilmemiş sorun taslakları; öğretmen kayıtlarında eklenen yıllık plan dosyaları',
      !/bildirim listen/.test(ay) && /göndermediğin sorun bildirimi taslakları/.test(ay) && /eklediğin yıllık plan dosyaları/.test(ay), (ay.match(/.{0,80}(bildirim|yıllık plan dosya).{0,80}/g) || []).slice(0, 4));
    // oyun ekranı girişi + e-posta uygulaması yok
    await ev(p, () => go('games')); await bek(p, 700);
    await ev(p, () => document.querySelector('.sb612-ab').click()); await bek(p, 500);
    const og = await ev(p, () => ({b: [...document.querySelectorAll('.v-ov')].pop().querySelector('h2').textContent, ek: !!document.querySelector('.v-ov input[type=checkbox]'), not: !!document.querySelector('.v-ov .sb613-gor')}));
    await p.tap('.b48-kat button >> nth=0'); await p.fill('.sb612 textarea', 'Oyun açılırken takıldı.'); await p.tap('.v-sf button.p'); await bek(p, 900);
    const o2 = await ev(p, () => ({son: [...document.querySelectorAll('.v-ov')].pop().innerText, ep: window.__giden.filter((x) => x.tur === 'eposta').pop()}));
    ok('S9 Oyunlar ekranındaki “Sorun bildir” ortak formu açar (ekran görüntüsü kutusu yok, bilgilendirme var); konu “[DKAB] Öğrenci (Elmas Mod) – Oyun Hatası”',
      og.not && !og.ek && o2.ep && o2.ep.konu === '[DKAB] Öğrenci (Elmas Mod) – Oyun Hatası' && !('ekran' in o2.ep), {og, konu: o2.ep && o2.ep.konu});
    await kapat(p);
    // test/soru girişi
    await ev(p, () => V48.Bildir.ac('soru', 'TPC-5-1-01', 'Q-DKAB-5-0008', 'test')); await bek(p, 500);
    const sq = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); return {b: o.querySelector('h2').textContent, oz: o.querySelector('#sb612-oz').textContent, ek: !!o.querySelector('input[type=checkbox]')}; });
    ok('S10 test/soru “Soruyu bildir” ortak forma bağlı (Soru Hatası, soru kimliği; ekran görüntüsü kutusu yok)', sq.b === 'Soruyu bildir' && /Soru Hatası/.test(sq.oz) && /Q-DKAB-5-0008/.test(sq.oz) && !sq.ek, sq);
    await kapat(p);
    // Elmas konu sonu
    await ev(p, () => go('topic', {t: 'TPC-5-1-01'})); await bek(p, 900);
    const tk = await ev(p, async () => { const b = document.querySelector('.b48-ic button'); if (!b) return null; b.click(); await new Promise((r) => setTimeout(r, 500)); const o = [...document.querySelectorAll('.v-ov')].pop(); return {b: o.querySelector('h2').textContent, ek: !!o.querySelector('input[type=checkbox]')}; });
    ok('S11 Elmas ders ekranı konu sonu girişi ortak formu açar (ekran görüntüsü kutusu yok)', tk && /bildir/i.test(tk.b) && !tk.ek, tk);
    await kapat(p);
    await ctx.close();
  }
  {
    // öğretmen › Araçlar › Sorun Bildir: liste yok
    const {p, ctx} = await cihaz({koken: APK, altin: false, ek: {'dk-bildirim48': ESKI48}});
    await ev(p, async () => { V36.ss(V36.SK, '1'); OGRT.d = OGRT.load(); OGRT.d.classes = [{g: 5, py: '2026'}, {g: 8, py: '2018'}]; OGRT.d.active = OGRT.ck(5, '2026'); OGRT.save(); go('ogretmen'); await new Promise((r) => setTimeout(r, 400)); });
    const sek = await ev(p, async () => { OGRT.S().tab = 'diger'; OGRT.render(); await new Promise((r) => setTimeout(r, 400));
      return {menu: [...document.querySelectorAll('.og-main button')].map((x) => x.textContent.trim()), alan: [...document.querySelectorAll('.sb51-f select, .sb51-f textarea')].map((x) => x.name), dug: (document.querySelector('.sb51-f button[type=submit]') || {}).textContent,
        liste: document.querySelectorAll('.sb51-l, .sb51-lh').length, t: document.getElementById('app').innerText, not: !!document.querySelector('.sb51-f .sb613-gor'), ek: !!document.querySelector('.sb51-f input[type=checkbox]')}; });
    await p.selectOption('.sb51-f select[name=bolum]', 'Haftalık plan'); await p.selectOption('.sb51-f select[name=sinif]', '5'); await bek(p, 250);
    await p.fill('.sb51-f textarea[name=ack]', '3. haftadaki kazanım iki kez görünüyor.'); await bek(p, 300);
    await shot(p, 'telefon/ogretmen_araclar_sorun_bildir_390', {fullPage: true});
    await p.tap('.sb51-f button[type=submit]'); await bek(p, 900);
    const r = await ev(p, () => ({ep: window.__giden.filter((x) => x.tur === 'eposta')[0], son: [...document.querySelectorAll('.v-ov')].pop().innerText}));
    await p.tap('.v-sf button.p'); await bek(p, 500);
    const sonra = await ev(p, () => ({liste: document.querySelectorAll('.sb51-l, .sb51-lh').length, t: document.getElementById('app').innerText}));
    ok('S12 Öğretmen › Araçlar › Sorun Bildir: menü ve form alanları aynen; “Bildirimlerim” listesi, “E-posta uygulamasında açıldı”, kayıt no YOK (önce ve sonra); bilgilendirme cümlesi var, ekran görüntüsü kutusu yok',
      sek.menu.join('|') === 'Haftalık|Sınıflarım|Araçlar' && sek.alan.join() === 'bolum,sinif,konu,ack,not' && sek.dug === 'E-postayla gönder' && sek.liste === 0 && sek.not && !sek.ek
        && !/Bildirimlerim|E-posta uygulamasında açıldı|kayıt no/i.test(sek.t + sonra.t) && sonra.liste === 0, {liste: sek.liste, sonra: sonra.liste, not: sek.not});
    ok('S13 öğretmen e-postası: alıcı, konu “[DKAB] Öğretmen – Araçlar Sorunu (Haftalık plan)”, rol Öğretmen; ekran alanı yok; “henüz gönderilmedi”',
      r.ep && r.ep.alici === ALICI && r.ep.konu === '[DKAB] Öğretmen – Araçlar Sorunu (Haftalık plan)' && /Rol: Öğretmen/.test(r.ep.metin) && !('ekran' in r.ep) && /henüz gönderilmedi/.test(r.son), r.ep && r.ep.konu);
    await ctx.close();
  }
  {
    // web: mailto (Merak kartı)
    const {p, ctx} = await cihaz({koken: WEB, altin: false});
    const r = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms)); let href = '';
      const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (/^mailto:/.test(this.href)) { href = this.href; return; } return oc.call(this); };
      V62.Merak.ac('MK-091'); await sl(1200);
      const b = document.querySelector('.mk612-b'); if (!b) return {b: false};
      b.click(); await sl(500); const o = () => [...document.querySelectorAll('.v-ov')].pop();
      const not = !!o().querySelector('.sb613-gor');
      o().querySelector('.b48-kat button').click(); const ta = o().querySelector('textarea'); ta.value = 'Cevap metni eksik görünüyor.'; ta.dispatchEvent(new Event('input'));
      o().querySelector('.v-sf button.p').click(); await sl(700);
      return {b: true, not, href: decodeURIComponent(href), son: o().innerText};
    });
    ok('S14 web: Merak kartı “Sorun bildir” → mailto (alıcı, konu “[DKAB] Öğrenci (Elmas Mod) – Merak Köşesi”, Merak kimliği); bilgilendirme cümlesi; “henüz gönderilmedi”',
      r.b && r.not && r.href.startsWith('mailto:' + ALICI + '?subject=[DKAB] Öğrenci (Elmas Mod) – Merak Köşesi&body=Cevap metni eksik görünüyor.') && /Merak sorusu kimliği: MK-091/.test(r.href) && !/Ekran görüntüsü/.test(r.href) && /henüz gönderilmedi/.test(r.son),
      Object.assign({}, r, {href: (r.href || '').slice(0, 200), son: (r.son || '').slice(0, 120)}));
    await ctx.close();
  }

  /* ================= G: gizlilik politikası (uygulama içi, çevrimdışı) ================= */
  for (const [w, h, kl] of [[390, 844, 'telefon'], [768, 1024, 'tablet']]) {
    const {p, ctx} = await cihaz({koken: APK, w, h, altin: false});
    const d0 = DIS.length;
    const g = await ev(p, async () => {
      go('ayar47'); await new Promise((r) => setTimeout(r, 400));
      const v = document.querySelector('[data-v624="veri"]'); if (v) v.click(); await new Promise((r) => setTimeout(r, 400));
      const a = [...document.querySelectorAll('a,button')].find((x) => /Gizlilik politikası/i.test(x.textContent)); if (!a) return {a: false};
      a.click(); await new Promise((r) => setTimeout(r, 600));
      const o = [...document.querySelectorAll('.v-ov')].pop();
      return {a: true, h: [...o.querySelectorAll('h2,h3')].map((x) => x.textContent.trim()), t: o.innerText, link: [...o.querySelectorAll('a')].map((x) => x.getAttribute('href')), konum: location.href};
    });
    await shot(p, kl + '/gizlilik_' + w);
    ok(`G${w === 390 ? 1 : 2} (${kl}) Ayarlar › Verilerim › Gizlilik politikası uygulama İÇİNDE açılır (internet kapalı, dış istek yok); 8 başlık sırayla; iletişim report.clvr; “Çevrimiçi sürümü aç” yok; Google girişi/editör/ekran görüntüsü/eski sunucu ve kod terimleri yok`,
      g.a && JSON.stringify(g.h.map((y) => y.replace(/^\d+\.\s*/, '')).filter((y) => BASLIKLAR.includes(y))) === JSON.stringify(BASLIKLAR) && BASLIKLAR.every((x, i) => g.h.includes((i + 1) + '. ' + x)) && g.t.includes(ALICI) && !/Çevrimiçi sürüm/.test(g.t) && !/Google ile|[Ee]ditör|Ekran görüntüsü ekle|localStorage|sessionStorage|IndexedDB|sunucusuna gönder/.test(g.t)
        && /Gönder/.test(g.t) && /youtube/i.test(g.t) && DIS.length === d0 && /index\.html$/.test(g.konum) && g.link.every((x) => !/^https?:/.test(x || '') || /youtube|diyanet|meb/.test(x)),
      {h: g.h, link: g.link, dis: DIS.slice(d0)});
    await ctx.close();
  }

  /* ================= Y: öğretmen yıllık plan dosyaları ================= */
  const dosya = (ad, buf, tur) => ({name: ad, mimeType: tur || 'application/octet-stream', buffer: buf});
  const X5 = fs.readFileSync(path.join(YP, '2026-2027dkab5_TYMM.xlsx')), X8 = fs.readFileSync(path.join(YP, '2026-2027dkab8.xlsx'));
  {
    const {p, ctx} = await cihaz({koken: APK, altin: false, saat: Date.parse('2026-10-05T10:00:00+03:00')});
    const DOKUNMA = ['dk2', 'dk-odul61', 'dk-profil53', 'dk-oyun41', 'dk-ogretmen-v1'];
    await ev(p, async () => {
      V36.ss(V36.SK, '1'); OGRT.d = OGRT.load(); OGRT.d.classes = [{g: 5, py: '2026'}, {g: 8, py: '2018'}]; OGRT.d.active = OGRT.ck(5, '2026');
      OGRT.d.status = Object.assign(OGRT.d.status || {}, {'deneme-durum': {s: 'islendi', t: '2026-10-01'}}); OGRT.save();
      go('ogretmen'); await new Promise((r) => setTimeout(r, 300)); OGRT.S().tab = 'hafta'; OGRT.render(); await new Promise((r) => setTimeout(r, 500));
      const {c, s, w} = OGRT.W.ctx(); const k = OGRT.W.nk(c, s.sy, w.n); OGRT.W.d.notes[k] = [{id: 'not1', text: 'Bu hafta veli toplantısı var.', t: '2026-10-05T10:00:00Z'}]; OGRT.W.save(); OGRT.W.render(true);
    });
    const ilk = await ev(p, (K) => { const {c, s} = OGRT.W.ctx(); const o = {}; K.forEach((k) => { o[k] = localStorage.getItem(k); });
      return {c: [c.g, c.py, s.sy], weeks: JSON.stringify(OGRT.W.d.weeks[OGRT.ck(c.g, c.py)][s.sy]), w8: JSON.stringify(OGRT.W.d.weeks[OGRT.ck(8, '2018')] || null), notes: JSON.stringify(OGRT.W.d.notes), status: JSON.stringify(OGRT.d.status), ls: o,
        hazir: JSON.stringify(V62.OgYP.hazir(c.g, c.py, s.sy).weeks.map((x) => [x.start, x.oids])), dug: [...document.querySelectorAll('button[onclick="OGRT.W.regenSheet()"]')].map((x) => x.textContent.trim())}; }, DOKUNMA);
    const durum = () => ev(p, () => { const {c, s} = OGRT.W.ctx(); return {weeks: JSON.stringify(OGRT.W.d.weeks[OGRT.ck(c.g, c.py)][s.sy]), w8: JSON.stringify(OGRT.W.d.weeks[OGRT.ck(8, '2018')] || null), notes: JSON.stringify(OGRT.W.d.notes), status: JSON.stringify(OGRT.d.status),
      o: JSON.parse(localStorage.getItem('dk-ogyp613') || 'null'), a: OGRT.W.ar(c.g, c.py, s.sy)}; });
    await shot(p, 'telefon/ogretmen_haftalik_390');
    await p.tap('button[onclick="OGRT.W.regenSheet()"] >> nth=0'); await bek(p, 500);
    const ana = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); return {h: o.querySelector('h2').textContent, k: [...o.querySelectorAll('.yp613-sec b')].map((x) => x.textContent), t: o.innerText,
      kucuk: [...o.querySelectorAll('button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 44).map((x) => x.textContent.trim().slice(0, 20))}; });
    await shot(p, 'telefon/yillik_plan_ana_390');
    ok('Y1 haftalık planda “Evet, yıllık plana göre kur” yerine “Yıllık plan” penceresi: Hazır yıllık planı kullan · Kendi yıllık planımı ekle · Eklediğim planları yönet; dokunma alanları ≥ 44 px',
      ilk.c.join() === '5,2026,2026-2027' && ana.h === 'Yıllık plan' && ana.k.join('|') === 'Hazır yıllık planı kullan|Kendi yıllık planımı ekle|Eklediğim planları yönet' && !/Evet, yıllık plana göre kur/.test(ana.t) && ana.kucuk.length === 0,
      {c: ilk.c, dug: ilk.dug, k: ana.k, kucuk: ana.kucuk});

    // 1) resmî 5. sınıf .xlsx dosyası
    await p.tap('.yp613-sec >> nth=1'); await bek(p, 300);
    await shot(p, 'telefon/yillik_plan_ekle_390');
    await p.setInputFiles('.yp613-yukle input[type=file]', dosya('2026-2027dkab5_TYMM.xlsx', X5, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')); await bek(p, 1500);
    const on1 = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(), v = V62.OgYP._v; return {ekran: v.ekran, t: o.innerText, hf: o.querySelectorAll('.yp613-w:not(.tt)').length, ok: !!o.querySelector('.yp613-ok'),
      bilgi: (o.querySelector('.yp613-bilgi') || {}).innerText || '', ad: (o.querySelector('.yp613-ad input') || {}).value, ilk: (o.querySelector('.yp613-w') || {}).innerText || ''}; });
    const s1 = await durum();
    await shot(p, 'telefon/yillik_plan_onizleme_390');
    ok('Y2 .xlsx (resmî 5. sınıf TYMM dosyası) doğru okunur ve önce ÖNİZLENİR: dosya adı, 5. sınıf, 2026 (TYMM), 2026-2027; 37 hafta, tarihler takvim haftalarıyla eşleşti, bütün kazanım kodları bulundu; ilk hafta kazanımı dosyadaki metinle',
      on1.ekran === 'onizle' && on1.hf === 37 && on1.ok && /2026-2027dkab5_TYMM\.xlsx/.test(on1.bilgi) && /5\. sınıf/.test(on1.bilgi) && /2026 \(TYMM\)/.test(on1.bilgi) && /2026-2027/.test(on1.bilgi)
        && /1\. hafta/.test(on1.ilk) && /14 Eylül/.test(on1.ilk) && /5\.1\.1/.test(on1.ilk) && /Evrendeki Mükemmel Düzen/.test(on1.ilk) && !/takvimde yok/.test(on1.t), {bilgi: on1.bilgi, ilk: on1.ilk.slice(0, 200), hf: on1.hf});
    ok('Y3 önizleme haftalık planı ve kayıtları DEĞİŞTİRMEZ (dosya henüz kaydedilmedi)', s1.weeks === ilk.weeks && s1.notes === ilk.notes && s1.status === ilk.status && !s1.o, {o: !!s1.o});
    await p.fill('.yp613-ad input', 'Resmî plan 5'); await p.tap('.v-sf button:has-text("Planı kaydet")'); await bek(p, 500);
    const s2 = await durum();
    const yon1 = await ust(p);
    ok('Y4 “Planı kaydet”: plan kitaplığa eklenir (ad, dosya, sınıf, program, yıl, eklenme tarihi görünür); haftalık plan, notlar ve durumlar DEĞİŞMEZ',
      s2.o && Object.keys(s2.o.planlar).length === 1 && Object.values(s2.o.planlar)[0].ad === 'Resmî plan 5' && Object.values(s2.o.planlar)[0].plan.weeks.length === 37 && Object.keys(s2.o.aktif).length === 0
        && /Resmî plan 5/.test(yon1) && /2026-2027dkab5_TYMM\.xlsx/.test(yon1) && /eklendi/i.test(yon1) && s2.weeks === ilk.weeks && s2.notes === ilk.notes && s2.status === ilk.status, yon1.slice(0, 300));

    // 2) CSV: resmî tablodan üretilir; 1. ve 5. haftanın kazanımları yer değiştirir, bir açıklama satırı ve bilinmeyen kod eklenir
    const csv = await ev(p, async (b64) => {
      const buf = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer; const T = (await V62.OgYP.tabloOku(buf, 'x.xlsx')).T;
      const rows = []; for (let r = 1; r <= T.maxR; r++) { const a = []; for (let c = 1; c <= T.maxC; c++) a.push(T.hucre(r, c)); rows.push(a); }
      const hi = rows.findIndex((r) => r.includes('HAFTA')), kc = rows[hi].findIndex((x) => /ÖĞRENME ÇIKTILARI/.test(x));
      const w1 = rows.findIndex((r) => /^1\. Hafta/.test(r[1])), w5 = rows.findIndex((r) => /^5\. Hafta/.test(r[1]));
      const t = rows[w1][kc]; rows[w1][kc] = rows[w5][kc]; rows[w5][kc] = t;
      rows.splice(w5 + 1, 0, rows[0].map((x, i) => (i === 3 ? 'Okul gezisi notu (hafta bilgisi yok)' : '')));
      const w7 = rows.findIndex((r) => /^7\. Hafta/.test(r[1])); rows[w7][kc] = 'DKAB.5.9.9. Kaynakta olmayan deneme kodu';
      const q = (x) => (/[;"\n\r]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x);
      return rows.map((r) => r.map(q).join(';')).join('\r\n');
    }, X5.toString('base64'));
    await p.tap('.v-sf button.p:has-text("Yeni plan ekle")'); await bek(p, 300);
    await p.setInputFiles('.yp613-yukle input[type=file]', dosya('benim_planim_5.csv', Buffer.from(csv, 'utf8'), 'text/csv')); await bek(p, 1200);
    const on2 = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(), v = V62.OgYP._v; return {ekran: v.ekran, t: o.innerText, tur: v.tur, ok: v.s && v.s.okunamayan, es: v.s && v.s.eslesmeyen, kutu: !!o.querySelector('.yp613-onay input')}; });
    await shot(p, 'telefon/yillik_plan_csv_sorunlar_390', {fullPage: true});
    ok('Y5 CSV (ayraç “;”, tırnaklı çok satırlı hücreler) okunur; okunamayan satır (hafta bilgisi yok) ve uygulamada karşılığı olmayan kod (DKAB.5.9.9) önizlemede satır numarasıyla LİSTELENİR, sessizce atlanmaz; onay kutusu istenir',
      on2.ekran === 'onizle' && on2.tur === 'csv' && on2.ok.length === 1 && /Okul gezisi notu/.test(on2.ok[0].metin) && on2.ok[0].r > 3 && /^DKAB\.5\.9\.9\.?$/.test(on2.es.join()) && on2.kutu && /Okul gezisi notu/.test(on2.t) && /DKAB\.5\.9\.9/.test(on2.t),
      {ok: on2.ok, es: on2.es});
    await p.tap('.v-sf button:has-text("Planı kaydet")'); await bek(p, 300);
    const red = await ev(p, () => ({h: ([...document.querySelectorAll('.v-ov')].pop().querySelector('.yp613-hata') || {}).textContent, n: Object.keys((JSON.parse(localStorage.getItem('dk-ogyp613')).planlar)).length}));
    ok('Y6 sorunlar işaretlenmeden kayıt yapılmaz (açık uyarı; kitaplık değişmez)', /kutusunu işaretle/.test(red.h || '') && red.n === 1, red);
    await p.check('.yp613-onay input'); await p.fill('.yp613-ad input', 'Benim planım'); await p.tap('.v-sf button.p:has-text("Kaydet ve uygula")'); await bek(p, 500);
    const uy = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); return {ekran: V62.OgYP._v.ekran, t: o.innerText, d: V62.OgYP._v.F.degisen, onay: [...o.querySelectorAll('.v-sf button')].map((x) => x.textContent)}; });
    const s3 = await durum();
    await shot(p, 'telefon/yillik_plan_uygula_onizleme_390', {fullPage: true});
    ok('Y7 “Kaydet ve uygula…” önce DEĞİŞECEK HAFTALARI gösterir (1. ve 5. hafta yer değiştirdi, 7. hafta kodu yok) ve onay ister; onaydan önce haftalık plan değişmez',
      uy.ekran === 'uygula' && uy.d.length >= 2 && uy.onay.includes('Evet, haftalık planı bu plana göre kur') && uy.onay.includes('Vazgeç') && /haftada yerleşim değişecek/.test(uy.t) && /silinmez/.test(uy.t)
        && s3.weeks === ilk.weeks && Object.keys(s3.o.planlar).length === 2 && Object.keys(s3.o.aktif).length === 0, {d: uy.d, onay: uy.onay});
    await p.tap('.v-sf button:has-text("Vazgeç")'); await bek(p, 300);
    const s4 = await durum();
    ok('Y8 “Vazgeç” → hiçbir şey değişmez', s4.weeks === ilk.weeks && Object.keys(s4.o.aktif).length === 0 && !Object.keys(s4.o.onceki).length);
    // yönet ekranından uygula
    const kimlik = await ev(p, () => V62.OgYP.liste().find((x) => x.ad === 'Benim planım').id);
    await ev(p, (id) => V62.OgYP.uygulaHazirla({tur: 'ogretmen', id}, 'yonet'), kimlik); await bek(p, 300);
    await p.tap('.v-sf button.p:has-text("Evet, haftalık planı bu plana göre kur")'); await bek(p, 700);
    const s5 = await durum();
    const pn = await ev(p, () => (document.querySelector('.ogw-auto') || {}).innerText || '');
    await shot(p, 'telefon/ogretmen_haftalik_kendi_plan_390');
    const H = await ev(p, () => { const {c, s} = OGRT.W.ctx(); const W = OGRT.W, M = W.d.weeks[OGRT.ck(c.g, c.py)][s.sy], P = V62.OgYP.aktif(c.g, c.py, s.sy).plan;
      const w1 = W.weekOf(P.weeks[0].start).n, w5 = W.weekOf(P.weeks[4].start).n, w7 = W.weekOf(P.weeks[6].start).n; return {w1: M[w1], w5: M[w5], w7: M[w7], p1: P.weeks[0].oids, p5: P.weeks[4].oids, src: W.src(c.g, c.py, s.sy).file}; });
    const H0 = JSON.parse(ilk.hazir);
    ok('Y9 onaydan sonra haftalık plan öğretmenin planına göre kurulur (1. hafta ↔ 5. hafta kazanımları yer değiştirdi); notlar, kazanım durumları ve diğer sınıfın planı DEĞİŞMEZ; plan notu “Kendi yıllık planına göre … “Benim planım””',
      s5.weeks !== ilk.weeks && JSON.stringify(H.w1) === JSON.stringify(H0[4][1]) && JSON.stringify(H.w5) === JSON.stringify(H0[0][1]) && s5.notes === ilk.notes && s5.status === ilk.status && s5.w8 === ilk.w8
        && /Kendi yıllık planına göre/.test(pn) && /Benim planım/.test(pn) && s5.a.ogyp613 === kimlik && H.src === 'benim_planim_5.csv', {H, pn: pn.slice(0, 160)});

    // 3) hazır plana dönüş + geri alma
    await p.tap('button[onclick="OGRT.W.regenSheet()"] >> nth=0'); await bek(p, 400);
    await p.tap('.yp613-sec >> nth=0'); await bek(p, 300);
    await p.tap('.v-sf button.p:has-text("Evet, haftalık planı hazır plana göre kur")'); await bek(p, 700);
    const s6 = await durum(), src6 = await ev(p, () => { const {c, s} = OGRT.W.ctx(); return !!V62.OgYP.aktif(c.g, c.py, s.sy) || OGRT.W.src(c.g, c.py, s.sy).file; });
    ok('Y10 planlar arasında geçiş: “Hazır yıllık planı kullan” (onaylı) → haftalık plan ilk hâline (gömülü plan) birebir döner; eklenen planlar kitaplıkta durur; notlar aynen',
      s6.weeks === ilk.weeks && Object.keys(s6.o.planlar).length === 2 && !s6.o.aktif['5|2026|2026-2027'] && s6.notes === ilk.notes && typeof src6 === 'string', {src6});
    await p.tap('button[onclick="OGRT.W.regenSheet()"] >> nth=0'); await bek(p, 400);
    await p.tap('.v-ov button:has-text("Önceki yerleşime dön")'); await bek(p, 300);
    await p.tap('.v-sf button.p:has-text("Evet, önceki yerleşime dön")'); await bek(p, 700);
    const s7 = await durum();
    ok('Y11 “Önceki yerleşime dön” son uygulamayı geri alır (öğretmen planının yerleşimi ve etkin plan geri gelir); notlar aynen', s7.weeks === s5.weeks && s7.o.aktif['5|2026|2026-2027'].id === kimlik && s7.notes === ilk.notes, {aktif: s7.o.aktif['5|2026|2026-2027'] && s7.o.aktif['5|2026|2026-2027'].ad});

    // 4) yönet: yeniden adlandır, yeni dosyayla değiştir, sil (kullanılan plan) — haftalık plan değişmez
    await p.tap('button[onclick="OGRT.W.regenSheet()"] >> nth=0'); await bek(p, 400);
    await p.tap('.yp613-sec >> nth=2'); await bek(p, 300);
    const yon = await ust(p);
    await shot(p, 'telefon/yillik_plan_yonet_390', {fullPage: true});
    ok('Y12 “Eklediğim planları yönet”: iki plan; her birinde ad, dosya adı, sınıf, program, yıl, eklenme tarihi; kullanılan plan işaretli; Önizle / Uygula / Yeniden adlandır / Yeni dosyayla değiştir / Sil',
      /Resmî plan 5/.test(yon) && /Benim planım/.test(yon) && /benim_planim_5\.csv/.test(yon) && /Haftalık planda kullanılıyor/.test(yon) && /Yeniden adlandır/.test(yon) && /Yeni dosyayla değiştir/.test(yon) && /\bSil\b/.test(yon) && /eklendi/i.test(yon), yon.slice(0, 400));
    await ev(p, (id) => V62.OgYP.git('adlandir', {adId: id}), kimlik); await bek(p, 200);
    await p.fill('#yp613-ad', 'Benim planım (Ekim)'); await p.tap('.v-sf button.p:has-text("Kaydet")'); await bek(p, 300);
    await ev(p, (id) => V62.OgYP.git('ekle', {degistir: id}), kimlik); await bek(p, 200);
    await p.setInputFiles('.yp613-yukle input[type=file]', dosya('2026-2027dkab5_TYMM.xlsx', X5, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')); await bek(p, 1500);
    await p.tap('.v-sf button:has-text("Planı değiştir")'); await bek(p, 400);
    const s8 = await durum();
    const pl8 = s8.o.planlar[kimlik];
    ok('Y13 yeniden adlandırma ve “Yeni dosyayla değiştir”: aynı plan kimliği yeni dosyayı taşır (ad korunur); haftalık plan son UYGULANAN hâliyle kalır (yeniden uygulanana kadar değişmez)',
      pl8 && pl8.ad === 'Benim planım (Ekim)' && pl8.dosya === '2026-2027dkab5_TYMM.xlsx' && s8.weeks === s5.weeks && s8.o.aktif['5|2026|2026-2027'].dosya === 'benim_planim_5.csv' && Object.keys(s8.o.planlar).length === 2, {ad: pl8 && pl8.ad, dosya: pl8 && pl8.dosya});
    await ev(p, (id) => V62.OgYP.git('sil', {silId: id}), kimlik); await bek(p, 200);
    const silT = await ust(p);
    await p.tap('.v-sf button:has-text("Planı kitaplıktan sil")'); await bek(p, 400);
    const s9 = await durum();
    ok('Y14 kullanılan planı silmek: önce açık uyarı (haftalık plan değişmez); silince yalnız kitaplıktan gider, haftalık plan/notlar/durumlar ve uygulanan kopya durur; hazır plan silinmez',
      /haftalık planında kullanılıyor/.test(silT) && !s9.o.planlar[kimlik] && Object.keys(s9.o.planlar).length === 1 && s9.weeks === s5.weeks && s9.notes === ilk.notes && s9.status === ilk.status && s9.o.aktif['5|2026|2026-2027'].id === kimlik
        && await ev(p, (h) => { const {c, s} = OGRT.W.ctx(); return JSON.stringify(V62.OgYP.hazir(c.g, c.py, s.sy).weeks.map((x) => [x.start, x.oids])) === h; }, ilk.hazir), silT.slice(0, 200));

    // 5) 8. sınıf (2018) dosyası 5. sınıf açıkken
    await ev(p, () => V62.OgYP.git('ekle', {degistir: ''})); await bek(p, 200);
    await p.setInputFiles('.yp613-yukle input[type=file]', dosya('2026-2027dkab8.xlsx', X8, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')); await bek(p, 1500);
    const on8 = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(), v = V62.OgYP._v; return {t: o.innerText, R: [v.s.R.g, v.s.R.py, v.s.R.sy], ok: v.s.okunamayan.map((x) => x.metin.slice(0, 40)), hf: o.querySelectorAll('.yp613-w:not(.tt)').length}; });
    await p.check('.yp613-onay input'); await p.tap('.v-sf button:has-text("Planı kaydet")'); await bek(p, 400);
    const yon8 = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); const li = [...o.querySelectorAll('.yp613-pl li')].find((x) => /dkab8/.test(x.innerText)); return li ? {t: li.innerText, dis: [...li.querySelectorAll('button')].filter((b) => b.disabled).map((b) => b.textContent)} : null; });
    ok('Y15 8. sınıf 2018 dosyası (5. sınıf açıkken): doğru sınıf/program/yıl okunur (8 · 2018 · 2026-2027, 37 hafta); dosyanın sonundaki açıklama notu “okunamayan satır” olarak gösterilir; sınıf uyuşmazlığı uyarısı; kaydedilir ama bu sınıfa uygulanamaz',
      on8.R.join() === '8,2018,2026-2027' && on8.hf === 37 && on8.ok.length === 1 && /Bu çerçeve yıllık plan/.test(on8.ok[0]) && /Şu an açık sınıf 5\. sınıf/.test(on8.t) && yon8 && yon8.dis.includes('Başka sınıf/yıl'), {on8: Object.assign({}, on8, {t: undefined}), yon8});

    // 6) hatalı dosyalar
    const hatalar = {};
    const XLS = Buffer.concat([Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]), Buffer.alloc(600, 1)]);
    const BOZUK = Buffer.concat([X5.subarray(0, 1200), Buffer.alloc(400, 7)]);
    for (const [ad, buf, tur] of [['eski_plan.xls', XLS, 'application/vnd.ms-excel'], ['bozuk.xlsx', BOZUK, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], ['rastgele.xlsx', crypto.randomBytes(3000), 'application/octet-stream'],
      ['plan.pdf', Buffer.from('%PDF-1.4\n%deneme\n'), 'application/pdf'], ['bos.csv', Buffer.from(''), 'text/csv'], ['resim.png', Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), 'image/png'], ['buyuk.xlsx', Buffer.alloc(5 * 1024 * 1024 + 10, 0), 'application/octet-stream']]) {
      await ev(p, () => V62.OgYP.git('ekle', {degistir: ''})); await bek(p, 150);
      await p.setInputFiles('.yp613-yukle input[type=file]', dosya(ad, buf, tur)); await bek(p, 700);
      hatalar[ad] = await ev(p, () => ({ekran: V62.OgYP._v.ekran, h: ([...document.querySelectorAll('.v-ov')].pop().querySelector('.yp613-hata') || {}).textContent || '', n: Object.keys(JSON.parse(localStorage.getItem('dk-ogyp613')).planlar).length}));
      if (ad === 'eski_plan.xls') await shot(p, 'telefon/yillik_plan_xls_hatasi_390');
    }
    const s10 = await durum();
    ok('Y16 hatalı dosyalar açık hata iletisiyle reddedilir, kitaplık ve haftalık plan değişmez: .xls (Excel 97-2003 → “.xlsx olarak kaydet”), bozuk/rastgele .xlsx, PDF, boş CSV, resim, 5 MB üstü',
      Object.values(hatalar).every((x) => x.ekran === 'ekle' && x.h.length > 10 && x.n === 2) && /\.xlsx/.test(hatalar['eski_plan.xls'].h) && /97|eski/i.test(hatalar['eski_plan.xls'].h) && /PDF/i.test(hatalar['plan.pdf'].h) && /5 MB/.test(hatalar['buyuk.xlsx'].h)
        && s10.weeks === s5.weeks && s10.notes === ilk.notes, hatalar);

    // 7) sütun eşleştirme (başlıkları tanınmayan CSV)
    const CSV2 = ['Okulum — Din Kültürü planı', 'Hafta No,Başlangıç,Bitiş,Ünite Adı,Konu Başlığı,Kazanım Kodu ve Metni',
      '1,14.09.2026,18.09.2026,1. ALLAH İNANCI,Evrendeki Mükemmel Düzen,DKAB.5.1.1. Evrendeki mükemmel düzenden hareketle Allah\'ın varlığını ve birliğini fark eder.',
      '2,21.09.2026,25.09.2026,1. ALLAH İNANCI,Evrendeki Mükemmel Düzen,DKAB.5.1.1. Evrendeki mükemmel düzenden hareketle Allah\'ın varlığını ve birliğini fark eder.',
      '3,28.09.2026,02.10.2026,1. ALLAH İNANCI,Allah\'ın İsimleri,DKAB.5.1.2. Allah\'ın isimlerinden hareketle O\'nun sıfatlarını yorumlar.',
      'Not: bu satırda hafta yok,,,,,'].join('\n');
    await ev(p, () => V62.OgYP.git('ekle', {degistir: ''})); await bek(p, 150);
    await p.setInputFiles('.yp613-yukle input[type=file]', dosya('okul_plani.csv', Buffer.from(CSV2, 'utf8'), 'text/csv')); await bek(p, 900);
    const es = await ev(p, () => { const v = V62.OgYP._v, o = [...document.querySelectorAll('.v-ov')].pop(); return {ekran: v.ekran, k: Object.assign({}, v.k), oto: (v.oto || []).length, sel: [...o.querySelectorAll('.yp613-esle select')].map((x) => x.dataset.k)}; });
    await shot(p, 'telefon/yillik_plan_sutun_eslestir_390', {fullPage: true});
    await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); const set = (k, v) => { const s = o.querySelector(`.yp613-esle select[data-k="${k}"]`); s.value = String(v); s.dispatchEvent(new Event('change')); };
      set('bas', 2); set('hafta', 1); set('tarih', 2); set('unite', 4); set('konu', 5); set('kaz', 6); set('g', 5); set('py', '2026'); set('sy', '2026-2027'); });
    await p.tap('.v-sf button.p:has-text("Önizlemeyi güncelle")'); await bek(p, 600);
    const es2 = await ev(p, () => { const v = V62.OgYP._v; return {ekran: v.ekran, hata: v.hata, w: v.s && v.s.R.plan ? v.s.R.plan.weeks.map((w) => [w.no, w.start, w.oids.length]) : null, ok: v.s && v.s.okunamayan.map((x) => [x.r, x.metin.slice(0, 30)]), es: v.s && v.s.eslesmeyen}; });
    ok('Y17 başlıkları tanınmayan dosya → sütun eşleştirme ekranı (dosyanın ilk satırları + başlık satırı, hafta, tarih, ünite, konu, kazanım, sınıf, program, yıl seçimi); eşleştirince 3 hafta tarihleriyle okunur, kodlar bulunur, haftasız satır KAYNAK satır numarasıyla bildirilir',
      es.ekran === 'esle' && es.oto > 0 && ['bas', 'hafta', 'tarih', 'saat', 'unite', 'konu', 'kaz', 'ac', 'g', 'py', 'sy'].every((k) => es.sel.includes(k)) && es2.ekran === 'onizle'
        && JSON.stringify(es2.w) === JSON.stringify([[1, '2026-09-14', 1], [2, '2026-09-21', 1], [3, '2026-09-28', 1]]) && es2.es.length === 0 && es2.ok.length === 1 && es2.ok[0][0] === 6, {es, es2});

    // 8) kişisel yedek + kalıcılık
    const yed = await ev(p, () => { const y = V62.Yerel.topla(); return {var: !!(y.veri.ls['dk-ogyp613']), plan: Object.keys(JSON.parse(y.veri.ls['dk-ogyp613']).planlar).length}; });
    await p.reload(); await p.waitForFunction(() => window.V62 && V62.OgYP && !document.getElementById('boot36'), null, {timeout: 60000}); await bek(p, 800);
    const son = await ev(p, (K) => { V36.ss(V36.SK, '1'); const o = {}; K.forEach((k) => { o[k] = localStorage.getItem(k); }); const W = OGRT.W; W.d = W.load ? W.load() : W.d;
      return {ls: o, n: V62.OgYP.liste().length, src: W.src(5, '2026', '2026-2027').file, notes: JSON.stringify(W.d.notes)}; }, DOKUNMA);
    const degisenAnahtar = DOKUNMA.filter((k) => k !== 'dk-ogretmen-v1' && son.ls[k] !== ilk.ls[k]);
    const og0 = JSON.parse(ilk.ls['dk-ogretmen-v1']), og1 = JSON.parse(son.ls['dk-ogretmen-v1']);
    ok('Y18 eklenen planlar kişisel yedeğe girer; yeniden açılışta planlar, etkin plan (benim_planim_5.csv) ve notlar durur; öğrenci ilerlemesi, ödüller, profil, oyun kayıtları ve öğretmen kayıtları (sınıflar, durumlar, ders planları) DEĞİŞMEDİ',
      yed.var && yed.plan === 2 && son.n === 2 && son.src === 'benim_planim_5.csv' && son.notes === ilk.notes && degisenAnahtar.length === 0
        && JSON.stringify(og0.classes) === JSON.stringify(og1.classes) && JSON.stringify(og0.status) === JSON.stringify(og1.status) && JSON.stringify(og0.plans) === JSON.stringify(og1.plans), {yed, son: {n: son.n, src: son.src}, degisenAnahtar});
    await ctx.close();
  }
  {
    // tablet görünümü (önizleme)
    const {p, ctx} = await cihaz({koken: APK, w: 1024, h: 1366, altin: false, saat: Date.parse('2026-10-05T10:00:00+03:00')});
    await ev(p, async () => { V36.ss(V36.SK, '1'); OGRT.d = OGRT.load(); OGRT.d.classes = [{g: 5, py: '2026'}]; OGRT.d.active = OGRT.ck(5, '2026'); OGRT.save(); go('ogretmen'); await new Promise((r) => setTimeout(r, 300)); OGRT.S().tab = 'hafta'; OGRT.render(); await new Promise((r) => setTimeout(r, 400)); OGRT.W.regenSheet(); });
    await bek(p, 400); await shot(p, 'tablet/yillik_plan_ana_1024');
    await ev(p, () => V62.OgYP.git('ekle', {degistir: ''})); await bek(p, 200);
    await p.setInputFiles('.yp613-yukle input[type=file]', dosya('2026-2027dkab5_TYMM.xlsx', X5)); await bek(p, 1500);
    const t = await ev(p, () => ({ekran: V62.OgYP._v.ekran, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth}));
    await shot(p, 'tablet/yillik_plan_onizleme_1024');
    ok('Y19 tablet 1024: pencere ve önizleme yatay taşmadan çizilir', t.ekran === 'onizle' && t.sw === t.cw, t);
    await ctx.close();
  }

  const ICERIK = /\/icerik\/manifest\.json$/, DIS2 = DIS.filter((u) => !ICERIK.test(u) && !/^mailto:/.test(u));
  ok('Z1 sayfa hatası yok; içerik güncelleme denetimi (imzalı manifest — testte engellendi) dışında hiçbir dış istek yok', HATA.length === 0 && DIS2.length === 0, {HATA: HATA.slice(0, 5), DIS: DIS2.slice(0, 5), icerikDenetimi: DIS.length - DIS2.length});
  await b.close();
  const n = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n, toplam: S.length, S}, null, 1));
  console.log(`\n${n}/${S.length} kontrol geçti`);
  process.exit(n === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
