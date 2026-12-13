// V62.7 testleri (depo kökünden): node tests/v62_7/test_v627.js — ekran görüntüleri ve sonuç docs/V62.7_ekran/.
// DKAB Merak Köşesi. Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
// APK adresi (appassets kökeni) + SAHTE DKAndroid köprüsü: “uygulama” burada yalnız köprü yanıtlarını taklit eder (günün sorusunun
// kimliği, izin, açık/kapalı). Bildirimin kendisi, kanal, alarm ve yeniden başlatma burada SINANMAZ (bkz. tests/v62_7/kural.js ve rapor).
// Editör hesabı testte DENEME hesabıdır (V62.6 testleriyle aynı yöntem); gerçek editör e-postası ve şifresi bu dosyada YOKTUR.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.7.html', F0 = 'surumler/din-kulturu-platformu-v62.6.html';
const SH = path.join(ROOT, 'docs', 'V62.7_ekran'); fs.mkdirSync(SH, {recursive: true});
const APK = 'https://appassets.androidplatform.net';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 700) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const ED_EP = 'editor.deneme@example.com', ED_SIFRE = '482916';
const SALT = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';
const KAYIT_SIFRE = JSON.stringify({v: 2, salt: SALT, h: sha('dkab38-editor|' + SALT + '|' + ED_SIFRE), surum: 3, kaynak: 'yonetici', at: '2026-11-01T09:00:00.000Z'});
const PUAN = /\bpuan|\bseri\b|görev|tamamla|rozet|ilerleme|\d+\s*\/\s*\d+|%\s*\d|\d\s*%/i;

(async () => {
  const h7 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h6 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s7 = seeds(h7), s6 = seeds(h6); const mb = s7['seed-merak627']; delete s7['seed-merak627'];
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.7/.test(x));
  const yon = (s) => (s.match(/YONETICI: \[([^\]]*)\]/) || [])[1];
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  ok('A1 sürüm V62.7, index.html aynı; ders/müfredat/müzik/görsel/yayın blokları V62.6 ile bayt bayt aynı (yalnız seed-merak627 eklendi); editör hesabı özeti ve ilk şifre özeti değişmedi; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok',
    /V31\.VER="V62\.7"/.test(h7) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(s6) === JSON.stringify(s7) && !!mb
      && yon(h7) === yon(h6) && !!yon(h6) && (h7.match(/P5\.ILK = \{[^}]*\}/) || [])[0] === (h6.match(/P5\.ILK = \{[^}]*\}/) || [])[0] && degisen.length === 0 && !!PIN && !h7.includes(PIN) && !/@gmail\.com/.test(h7),
    {seed: Object.keys(s7).length, degisen});
  const HV = JSON.parse(h7.match(/<script type="application\/json" id="seed-merak627">([\s\S]*?)<\/script>/)[1]);
  const Y = HV.liste.filter((q) => q.y === 1), B = HV.liste.filter((q) => q.y !== 1);
  const tekrar40 = Y.some((q, i) => Y.slice(Math.max(0, i - 40), i).some((x) => x.g === q.g));
  const sinif = new Set(Y.map((q) => q.sl)), alan = new Set(Y.map((q) => q.a));
  ok('A2 soru havuzu: yayındakilerin hepsi kaynak sınıfı A (kitap paragrafı “g” ya da Sureler ve Dualar meali PDF ile aynı), sorunsuz; beklemedekiler gerekçeli; 4–12. sınıfların hepsi + Genel Bilgi; ≥10 alan; aynı konu 40 gün içinde tekrar etmez; soru metinleri kısa (≤ 140 karakter)',
    Y.length >= 100 && Y.every((q) => q.k && q.k.kd === 'A' && !q.sorun) && B.every((q) => (q.sorun || []).length) && ['4', '5', '6', '7', '8', '9', '10', '11', '12'].every((g) => sinif.has(g + '. Sınıf')) && sinif.has('Genel Bilgi')
      && alan.size >= 10 && !tekrar40 && Y.every((q) => q.s.length <= 140) && Y.every((q) => q.sn ? q.sl === q.sn + '. Sınıf' : q.sl === 'Genel Bilgi'),
    {toplam: HV.liste.length, yayinda: Y.length, beklemede: B.map((q) => q.id), sinif: [...sinif], alan: alan.size, enUzun: Math.max(...Y.map((q) => q.s.length))});
  const gz = fs.readFileSync(path.join(ROOT, 'gizlilik.html'), 'utf8'), gzs = fs.readFileSync(path.join(ROOT, 'yayin/gizlilik-sitesi/index.html'), 'utf8');
  ok('A3 gizlilik sayfaları V62.7: Merak Köşesi (yerel, sunucusuz, devam eden bildirim, kapatılabilir) ve kaydı tabloda; kullanıcı adı/GitHub/kişisel e-posta yok',
    gz === gzs && /Uygulama sürümü 62\.7/.test(gz) && /DKAB Merak Köşesi/.test(gz) && /Merak Köşesi tercihi/.test(gz) && !/thrclvr|github|@gmail/i.test(gz));

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const KOK = 'http://127.0.0.1:' + st.address().port;
  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F));
  // yerli: sahte uygulama durumu (merak); her bağlam kendi “telefonu”
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, alan: 'normal', ls: {}, apk: true, giris: true, merak: {}, saat: null}, o || {});
    const ctx = o.ctx || await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    if (!o.ctx) {
      await ctx.route((u) => !String(u).startsWith(KOK) && !String(u).startsWith(APK + '/assets/index.html'), (r) => { DIS.push(r.request().url().slice(0, 90)); r.abort(); });
      if (o.apk) await ctx.route(APK + '/assets/index.html', (r) => r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY}));
      await ctx.addInitScript(([o, edOzet, kayit]) => {
        if (!localStorage.getItem('__s')) {
          localStorage.setItem('__s', '1');
          const L = Object.assign({'dk-lite': '0', 'dk-deneyim39': JSON.stringify({son: o.alan, hatirla: true}), 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 5}}}), 'dk-ptema43': 'gece', 'dk-editor-pin38': kayit},
            o.giris ? {'dk-giris523': JSON.stringify({v: 1, tur: 'misafir'})} : {}, o.ls);
          for (const k in L) localStorage.setItem(k, L[k]);
        }
        const iv = setInterval(() => { if (window.V61 && V61.Odul && V61.Erisim) { V61.Odul.kutla = () => {}; V61.Erisim.durum = () => ({izin: true, neden: 'test'}); clearInterval(iv); } }, 5);
        const iv2 = setInterval(() => { if (window.V52 && V52.Tek) { V52.Tek.YONETICI = [edOzet]; clearInterval(iv2); } }, 2);
        if (!o.apk) return;
        // sahte uygulama: Merak durumu sessionStorage'da değil window.__mk'de (testten değiştirilir)
        const M = window.__mk = Object.assign({acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-13', izin: true, sorulamaz: false, kanalKapali: false, kaldirildi: false, sdk: 34}, o.merak || {});
        const dl = []; window.__giden = [];
        const yan = (y, ms) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), ms || 40);
        window.__mkYanit = (ek) => yan(Object.assign({tur: 'merak-durum'}, window.__mk, ek || {}));
        window.DKAndroid = {postMessage(m) {
          const x = JSON.parse(m); window.__giden.push(x);
          if (x.tur === 'yedek-oku') yan({tur: 'yedek-oku', ok: false});
          if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
          if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
          if (x.tur === 'merak-ayar') { ['acik', 'saat', 'dakika', 'gizli'].forEach((k) => { if (k in x) M[k] = x[k]; }); }
          if (x.tur === 'merak-izin') M.izin = true;
          if (/^merak-(durum|ayar|izin)$/.test(x.tur)) { const h = M.hedef; delete M.hedef; window.__mkYanit(h ? {hedef: h} : {}); }
        }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
      }, [o, sha('dkab521|' + ED_EP), KAYIT_SIFRE]);
    }
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    if (o.saat) await p.clock.setFixedTime(new Date(o.saat));
    await p.goto(o.apk ? APK + '/assets/index.html' : KOK + '/' + F); await p.waitForTimeout(2600);
    await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady, null, {timeout: 30000});
    return {p, ctx};
  };
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518, #sn53').forEach((x) => x.remove()); try { V39.secim(false); } catch (e) {} });
  const ev = (p) => p.evaluate(() => { const e = document.querySelector('#app .mk627-ev'); return e ? {k: e.dataset.k, s: (e.querySelector('.mk627-s') || {}).textContent, et: [...e.querySelectorAll('.mk627-et')].map((x) => x.textContent), metin: e.innerText} : null; });
  const konuDurum = (p) => p.evaluate(() => {
    const k = document.querySelector('#tb .mk627'), m = [...document.querySelectorAll('#tb .mk627-blk mark.km-hl')].map((x) => x.textContent).join(' ');
    return {view, t: G.t || '', pt: G.pt || '', kart: !!k, s: k ? k.querySelector('.mk627-s').textContent : '', c: k ? k.querySelector('.mk627-c').textContent : '', et: k ? [...k.querySelectorAll('.mk627-et')].map((x) => x.textContent) : [],
      h3: ((document.querySelector('#tb .mk627-blk h3') || {}).textContent || '').trim(), mark: m.replace(/\s+/g, ' '), metin: k ? k.innerText : ''};
  });

  /* ================= S1–S3. ilk kurulum, aynı gün yeniden açılış, yeni gün (APK) ================= */
  {
    const {p, ctx} = await cihaz({merak: {}});
    await bek(p, 1200);
    const g1 = await p.evaluate(() => window.__giden.filter((x) => /^merak-/.test(x.tur)));
    const e1 = await ev(p);
    await shot(p, 's1-ana-sayfa-merak');
    ok('S1 ilk açılış (APK): sayfa uygulamaya merak-ayar gönderir, uygulamanın seçtiği günün sorusu (MK-091) ana sayfada Keşif bölümünde tek kart olarak görünür; etiketler “4. Sınıf” + “İslam Tarihi”; puan/seri/sayaç yok',
      g1.some((x) => x.tur === 'merak-ayar') && e1 && e1.k.startsWith('MK-091|') && e1.s === Y.find((q) => q.id === 'MK-091').s && JSON.stringify(e1.et) === '["4. Sınıf","İslam Tarihi"]' && !PUAN.test(e1.metin)
        && (await p.evaluate(() => document.querySelectorAll('#app .mk627-ev').length)) === 1, {g1, e1});
    // aynı gün: sayfa yeniden yüklenir (uygulama kapatılıp açılmış gibi), uygulama aynı soruyu bildirir
    await p.reload(); await bek(p, 3600);
    const e2 = await ev(p);
    ok('S2 aynı gün yeniden açılış: aynı soru (kimlik uygulamanın kaydından; sayfa kendi seçim yapmaz, localStorage dk-merak627 APK’da yazılmaz)',
      e2 && e2.k.startsWith('MK-091|') && !(await p.evaluate(() => localStorage.getItem('dk-merak627'))), e2);
    // yeni gün: uygulama yeni soruyu seçti → uygulama öne gelince durum yeniden sorulur
    await p.evaluate(() => { window.__mk.id = 'MK-072'; window.__mk.gun = '2026-12-14'; document.dispatchEvent(new Event('visibilitychange')); });
    await bek(p, 1900);
    const e3 = await ev(p);
    ok('S3 yeni gün (uygulama yeni soruyu seçti): uygulama öne gelince kart yeni soruya geçer; etiket “10. Sınıf” + “Dinî Kavramlar”',
      e3 && e3.k.startsWith('MK-072|') && JSON.stringify(e3.et) === '["10. Sınıf","Dinî Kavramlar"]', e3);
    await ctx.close();
  }

  /* ================= S4. bildirime dokunma: soğuk açılış (hedef) ve açıkken (V62.Merak.ac) ================= */
  {
    const {p, ctx} = await cihaz({merak: {hedef: 'MK-091'}});
    await bek(p, 1800);
    const k1 = await konuDurum(p);
    await shot(p, 's4-bildirimden-konu');
    const q = Y.find((x) => x.id === 'MK-091');
    ok('S4a bildirime dokunarak soğuk açılış (uygulama hedef=MK-091 iletir): doğrudan konu ekranı (TPC18-4-4-01, Anlatım) açılır; üstte Merak kartı (soru, cevap, kaynak); cevabın alındığı bölüm işaretli ve işaretli metin cevapla birebir',
      k1.view === 'topic' && k1.t === q.t && k1.kart && k1.s === q.s && k1.c === q.c.join(' ') && k1.h3 === q.h && q.c.every((f) => k1.mark.replace(/\s/g, '').includes(f.replace(/\s/g, ''))) && /Kaynak:/.test(k1.metin) && !PUAN.test(k1.metin), k1);
    await p.click('#tb .mk627-b1'); await bek(p, 900);
    const gor = await p.evaluate(() => { const m = document.querySelector('#tb .mk627-blk mark.km-hl'); if (!m) return null; const r = m.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; });
    await shot(p, 's4-bolume-git');
    ok('S4b “Ayrıntısını konuda oku” işaretli paragrafa kaydırır (konunun tamamı okunabilir)', gor === true);
    // uygulama açıkken bildirime dokunma: MainActivity.onNewIntent → V62.Merak.ac('MK-G06','bildirim')
    const r = await p.evaluate(() => V62.Merak.ac('MK-G06', 'bildirim')); await bek(p, 1300);
    const k2 = await p.evaluate(() => ({view, h1: (document.querySelector('#app h1') || {}).textContent, ay: [...document.querySelectorAll('.mk627-ay p')].map((x) => x.textContent), et: [...document.querySelectorAll('#app .mk627-ust .mk627-et')].map((x) => x.textContent), metin: document.querySelector('#app .mk627').innerText}));
    await shot(p, 's4-genel-bilgi-kesif', {fullPage: true});
    const g6 = Y.find((x) => x.id === 'MK-G06');
    ok('S4c uygulama açıkken dokunma (Genel Bilgi, Fil suresi): konu ekranı olmadığından keşif ekranı açılır: soru, cevap ayetleri (meal metniyle birebir, künyesiyle), surenin tamamı, kaynak, “Başka bir merak”; etiket “Genel Bilgi”',
      r === true && k2.view === 'merak627' && k2.h1 === g6.s && k2.ay.length === g6.ay.length && g6.c.every((c, j) => k2.ay[j].endsWith(c)) && JSON.stringify(k2.et) === '["Genel Bilgi","Kur\'an-ı Kerim"]' && /Fil Suresi, 3–5\. ayetler/.test(k2.metin) && /Başka bir merak/.test(k2.metin) && !PUAN.test(k2.metin), k2);
    await ctx.close();
  }

  /* ================= S5. BÜTÜN yayındaki sorular: dokununca açılan içerik soruyla birebir eşleşiyor mu (Elmas) ================= */
  {
    const {p, ctx} = await cihaz({apk: false});
    const sonuc = await p.evaluate(async (Y) => {
      const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
      const kotu = [];
      for (const q of Y) {
        V62.Merak.ac(q.id, 'test'); await bekle(q.sd ? 260 : 520);
        if (q.sd || !V62.Merak.konuAcik(q)) {
          const h1 = (document.querySelector('#app .mk627-sy h1') || {}).textContent, c = (document.querySelector('#app .mk627-sy') || {}).innerText || '';
          if (view !== 'merak627' || h1 !== q.s || !q.c.every((f) => c.replace(/\s+/g, ' ').includes(f.replace(/\s+/g, ' ')))) kotu.push([q.id, 'kesif', view]);
          continue;
        }
        const k = document.querySelector('#tb .mk627'), blk = document.querySelector('#tb .mk627-blk');
        const m = [...document.querySelectorAll('#tb .mk627-blk mark.km-hl')].map((x) => x.textContent).join('').replace(/\s/g, '');
        if (view !== 'topic' || G.t !== q.t || !k || k.querySelector('.mk627-s').textContent !== q.s || !blk || (blk.querySelector('h3') || {}).textContent.trim() !== q.h || !q.c.every((f) => m.includes(f.replace(/\s/g, '')))) kotu.push([q.id, view, G.t, !!k, !!blk]);
      }
      return kotu;
    }, Y);
    ok('S5 yayındaki ' + Y.length + ' sorunun HEPSİ: konu sorusunda doğru konu açılır, kart soruyu gösterir, cevabın alındığı bölüm (başlığıyla) işaretlenir ve işaretli metin cevap parçalarının hepsini içerir; Genel Bilgi sorularında keşif ekranı soruyu ve cevabı gösterir', sonuc.length === 0, sonuc.slice(0, 8));
    // Altın modunda örnek
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz({apk: false, alan: 'premium'});
    await bek(p, 600);
    const eA = await ev(p);
    await p.evaluate(() => { const e = document.querySelector('#app .mk627-ev'); if (e) e.scrollIntoView({block: 'center'}); });
    await shot(p, 's5-altin-ana-sayfa');
    const ornek = Y.filter((q) => q.t).filter((q, i) => i % 12 === 0).slice(0, 8);
    const sA = await p.evaluate(async (L) => {
      const kotu = [];
      for (const q of L) {
        V62.Merak.ac(q.id, 'test'); await new Promise((r) => setTimeout(r, 900));
        const k = document.querySelector('#tb .mk627'), m = [...document.querySelectorAll('#tb .mk627-blk mark.km-hl')].map((x) => x.textContent).join('').replace(/\s/g, '');
        if (view !== 'pders' || G.pt !== q.t || !k || !q.c.every((f) => m.includes(f.replace(/\s/g, '')))) kotu.push([q.id, view, G.pt, !!k, m.slice(0, 40)]);
      }
      return kotu;
    }, ornek);
    await shot(p, 's5-altin-konu');
    ok('S5b Altın modunda: ana sayfa Keşif bölümünde aynı kart; ' + ornek.length + ' örnek soruda Altın ders ekranı (pders) açılır, kart ve işaretli bölüm doğru', !!eA && sA.length === 0, {eA: eA && eA.k, sA});
    await ctx.close();
  }

  /* ================= S6–S7. web: aynı gün aynı soru, yeni gün yeni soru; etiketler ================= */
  {
    const {p, ctx} = await cihaz({apk: false, saat: '2026-12-13T10:00:00+03:00'});
    const w1 = await ev(p);
    await p.reload(); await bek(p, 3000);
    const w2 = await ev(p);
    await p.clock.setFixedTime(new Date('2026-12-13T23:59:00+03:00')); await p.reload(); await bek(p, 3000);
    const w3 = await ev(p);
    await p.clock.setFixedTime(new Date('2026-12-14T00:01:00+03:00')); await p.reload(); await bek(p, 3000);
    const w4 = await ev(p);
    await p.clock.setFixedTime(new Date('2026-12-14T18:00:00+03:00')); await p.reload(); await bek(p, 3000);
    const w5 = await ev(p);
    const ls = await p.evaluate(() => localStorage.getItem('dk-merak627'));
    ok('S6 web (tarayıcı): ilk açılışta sıradaki ilk soru; aynı gün yeniden açılışlarda (10:00, 23:59) aynı; ertesi gün yeni soru ve gün boyu aynı (kayıt localStorage dk-merak627 — yalnız gün, kimlik, sıra)',
      w1 && w2 && w3 && w4 && w5 && w1.k === w2.k && w2.k === w3.k && w4.k !== w3.k && w4.k === w5.k && w1.k.startsWith(Y[0].id) && w4.k.startsWith(Y[1].id) && /^\{"v":1,"gun":"2026-12-14","id":"[^"]+","n":1\}$/.test(ls), {w1: w1 && w1.k, w3: w3 && w3.k, w4: w4 && w4.k, ls});
    const et = await p.evaluate((Y) => Y.map((q) => { const h = document.createElement('div'); h.innerHTML = V62.Merak.etiketler(q); return [q.id, [...h.children].map((x) => x.textContent)]; }), Y);
    const kotu = et.filter(([id, e]) => { const q = Y.find((x) => x.id === id); return e[0] !== (q.sn ? q.sn + '. Sınıf' : 'Genel Bilgi') || e[1] !== q.a; });
    ok('S7 etiketler: müfredat sorularında “N. Sınıf” + alan; müfredat dışı (Sureler ve Dualar) sorularda sınıf yerine “Genel Bilgi” (' + Y.filter((q) => !q.sn).length + ' soru)', kotu.length === 0 && Y.some((q) => !q.sn), kotu.slice(0, 5));
    await ctx.close();
  }

  /* ================= S8. internetsiz: hiçbir dış istek yok ================= */
  ok('S8 internet olmadan: bütün testler boyunca sayfa hiçbir dış adrese istek göndermedi (soru havuzu HTML içinde; Android’de assets/merak627.json)', DIS.length === 0, DIS.slice(0, 5));

  /* ================= S9. kullanıcı kontrolü: kapat/aç, saat, izin, kanal ================= */
  {
    const {p, ctx} = await cihaz({merak: {izin: false}});
    await bek(p, 800);
    const iz = await ev(p);
    await p.evaluate(() => { G.at = 'bildirim'; go('ayar47'); }); await bek(p, 700);
    const a0 = await p.evaluate(() => ({m: !!document.querySelector('.mk627-anh'), on: (document.querySelector('.mk627-anh') || {}).ariaChecked, h: !!document.querySelector('.b624-saat:not(.mk627-saat)'), t: document.getElementById('a47b').innerText}));
    await shot(p, 's9-ayarlar-izin-yok', {fullPage: true});
    await p.evaluate(() => window.__giden.length = 0);
    await p.click('.mk627-anh'); await bek(p, 500);
    const kapali = await p.evaluate(() => ({g: window.__giden.filter((x) => /^merak/.test(x.tur)), on: document.querySelector('.mk627-anh').getAttribute('aria-checked'), dis: document.querySelector('.mk627-saat').disabled, ev: null}));
    await p.evaluate(() => go('home')); await bek(p, 500);
    const evKapali = await ev(p);
    await p.evaluate(() => { G.at = 'bildirim'; go('ayar47'); }); await bek(p, 500);
    await p.evaluate(() => window.__giden.length = 0);
    await p.click('.mk627-anh'); await bek(p, 700);
    const acildi = await p.evaluate(() => ({g: window.__giden.filter((x) => /^merak/.test(x.tur)).map((x) => x.tur + (('acik' in x) ? ':' + x.acik : '')), on: document.querySelector('.mk627-anh').getAttribute('aria-checked')}));
    await p.evaluate(() => window.__giden.length = 0);
    await p.fill('.mk627-saat', '21:15'); await p.dispatchEvent('.mk627-saat', 'change'); await bek(p, 400);
    await p.click('text=Merak Köşesi bildirim kanalı ayarları'); await bek(p, 200);
    const saat = await p.evaluate(() => window.__giden.filter((x) => /^merak/.test(x.tur)));
    await shot(p, 's9-ayarlar', {fullPage: true});
    ok('S9a Ayarlar › Bildirimler: Günlük hatırlatma (V62.4) yerinde + ayrı “DKAB Merak Köşesi” bölümü; izin yokken ana sayfa kartının altında izin düğmesi ve ayarlarda uyarı',
      a0.m && a0.on === 'true' && a0.h && /Günlük hatırlatma/.test(a0.t) && /DKAB Merak Köşesi/.test(a0.t) && /Bildirim izni kapalı/.test(a0.t) && iz && iz.k.endsWith('|1'), {a0: a0.t.slice(0, 300), iz: iz && iz.k});
    ok('S9b kapat → uygulamaya merak-ayar acik:false gider, anahtar kapanır, saat devre dışı; ana sayfadaki soru kartı durur (bildirim kapatmak uygulama içi özelliği etkilemez); aç → önce acik:true sonra izin istenir (merak-izin); saat 21:15 → merak-ayar saat/dakika; kanal düğmesi → merak-kanal',
      kapali.g.some((x) => x.tur === 'merak-ayar' && x.acik === false) && kapali.on === 'false' && kapali.dis && !!evKapali
        && acildi.g.join(',').includes('merak-ayar:true') && acildi.g.includes('merak-izin') && acildi.on === 'true'
        && saat.some((x) => x.tur === 'merak-ayar' && x.saat === 21 && x.dakika === 15) && saat.some((x) => x.tur === 'merak-kanal'), {kapali: kapali.g, acildi, saat});
    // web: bildirim yalnız Android'de denir
    await ctx.close();
  }

  /* ================= S10. diğer özellikler: hatırlatma köprüsü, silme listesi, editör verisi ================= */
  {
    const {p, ctx} = await cihaz({});
    await bek(p, 800);
    const d = await p.evaluate(() => ({bil: window.__giden.filter((x) => /^bildirim-/.test(x.tur)).map((x) => x.tur), sil: V62.Ayar4.SILINIR.find((x) => x[0] === 'Bildirimler')[1], kor: V62.EdVeri.korunur('dk-merak627-ed'), korOgr: V62.EdVeri.korunur('dk-merak627')}));
    ok('S10 V62.4 günlük hatırlatma köprüsü aynı (bildirim-durum/ayar gönderiliyor, ayrı kanal/kimlik Android’de); “Bütün verilerimi sil” listesi Merak Köşesi’ni anıyor; editör kararları (dk-merak627-ed) kullanıcı silmesinde korunuyor, öğrencinin günlük kaydı korunmuyor',
      d.bil.includes('bildirim-durum') && d.bil.includes('bildirim-ayar') && /Merak Köşesi/.test(d.sil) && d.kor && !d.korOgr, d);
    await ctx.close();
  }

  /* ================= E. editör denetimi (deneme editör hesabı) ================= */
  {
    const {p, ctx} = await cihaz({merak: {}});
    await bek(p, 600); await kapat(p);
    const ogr = await p.evaluate(() => { go('editor'); return true; }); await bek(p, 600);
    await p.fill('#e626-ep', ED_EP); await p.fill('#e626-s', ED_SIFRE); await p.click('.e626 .e626-f button[type=submit]'); await bek(p, 700);
    const home = await p.evaluate(() => ({ok: V38.edOk(), b: !!document.querySelector('.mk627-edb')}));
    await p.click('.mk627-edb'); await bek(p, 700);
    const l1 = await p.evaluate(() => ({n: document.querySelectorAll('.mk627-ek').length, t: document.querySelector('.mk627-edu').innerText, ilk: document.querySelector('.mk627-ek').innerText}));
    await shot(p, 'e1-editor-merak', {fullPage: false});
    await p.evaluate(() => { V62.Merak.edFiltre = 'bek'; draw(); }); await bek(p, 400);
    const l2 = await p.evaluate(() => [...document.querySelectorAll('.mk627-ek')].map((x) => x.innerText.replace(/\s+/g, ' ')));
    await shot(p, 'e2-editor-beklemede', {fullPage: false});
    await p.evaluate(() => { window.__giden.length = 0; V62.Merak.edKarar('MK-091', 'red'); }); await bek(p, 300);
    const r = await p.evaluate(() => ({yay: V62.Merak.yayin().some((q) => q.id === 'MK-091'), g: window.__giden.filter((x) => x.tur === 'merak-ayar').map((x) => x.gizli), ed: localStorage.getItem('dk-merak627-ed')}));
    let indir = null;
    p.once('download', async (dl) => { indir = dl.suggestedFilename(); });
    await p.evaluate(() => { window.__dosya = null; const o = URL.createObjectURL; URL.createObjectURL = (bl) => { bl.text().then((t) => (window.__dosya = t)); return o(bl); }; V62.Merak.edDisa(); }); await bek(p, 500);
    const dosya = await p.evaluate(() => window.__dosya);
    ok('E1 editör (e-posta + şifre) Editör alanında “DKAB Merak Köşesi”: bütün sorular kaynak (kitap/ünite/konu/sayfa ya da sure/ayet), kaynak sınıfı, uygulamadaki metinle eşleşme, sorunlar ve sıra ile listelenir',
      home.ok && home.b && l1.n === HV.liste.length && /Toplam 127/.test(l1.t.replace(/\s+/g, ' ')) && /Kaynak denetimi: A · kaynakla doğrulandı/.test(l1.ilk) && /birebir eşleşiyor/.test(l1.ilk), {home, n: l1.n, t: l1.t.slice(0, 260)});
    ok('E2 beklemedeki 3 soru gerekçesiyle görünür (bildirime çıkmaz); “Reddet” → soru bu cihazda yayından çıkar ve uygulamaya gizli listesiyle iletilir; “Kararları dışa aktar” derleme dosyası biçiminde JSON verir',
      l2.length === B.length && l2.every((x) => /Sorunlar:/.test(x)) && !r.yay && r.g.some((x) => String(x).split(',').includes('MK-091')) && /"MK-091":\{"d":"red"/.test(r.ed) && dosya && JSON.parse(dosya).k['MK-091'].d === 'red', {l2: l2.map((x) => x.slice(0, 120)), r, dosya: (dosya || '').slice(0, 120)});
    await p.evaluate(() => V62.Merak.edKarar('MK-091', '')); await bek(p, 200);
    await ctx.close();
  }

  ok('Z sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close(); st.close();
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), not: 'Başsız Chromium + sahte DKAndroid köprüsü; gerçek telefon değil', sonuc: S}, null, 1));
  const k = S.filter((x) => !x.ok).length;
  console.log(`\n${S.length - k} geçti, ${k} kaldı`);
  process.exit(k ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
