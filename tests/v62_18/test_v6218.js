// V62.18 testleri (depo kökünden): node tests/v62_18/test_v6218.js — ekran görüntüleri ve sonuç docs/V62.18_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.18.html', F17 = 'surumler/din-kulturu-platformu-v62.17.html';
const SH = path.join(ROOT, 'docs', 'V62.18_ekran'); fs.mkdirSync(SH, {recursive: true});
const WEB = 'https://dkab-deneme.test';
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1200) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
// ekranda OLMAMASI gereken kaynak / üretim izleri
const YASAK = /PDF|künye|Kitap s\.|ISBN|okunamay|okunamad|okunabilen|tahminle doldur|[Ee]ditör|Kaynak notu|^Kaynak:|Kaynak PDF|Kitabın okunamayan/m;

(async () => {
  const h18 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h17 = AC(fs.readFileSync(path.join(ROOT, F17), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s18 = seeds(h18), s17 = seeds(h17); const fark = Object.keys(s17).filter((k) => s17[k] !== s18[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/ kaynaklar/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.18/.test(x));
  ok('A1 sürüm V62.18, index.html aynı; bütün veri blokları (ders içeriği, kaynak bilgileri, sureler/dualar, oyunlar, Merak, müzik, görsel) V62.17 ile bayt bayt aynı; eski sürüm dosyaları/APK\'lar değişmedi',
    /V31\.VER="V62\.18"/.test(h18) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.length === 0
      && Object.keys(s18).length === Object.keys(s17).length && degisen.length === 0 && /"publisher":"Başlıkta: T\.C\. Diyanet/.test(h18), {blok: Object.keys(s18).length, fark, degisen});

  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F));
  const ev = (p, f, a) => p.evaluate(f, a);
  const bek = (p, ms) => p.waitForTimeout(ms);
  const cihaz = async (o) => {
    o = Object.assign({altin: false}, o || {});
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, colorScheme: 'light', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    await ctx.route(() => true, (r) => { const u = r.request().url(); if (u === WEB + '/index.html') return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY}); if (u.startsWith(WEB)) return r.fulfill({status: 204, body: ''}); return r.abort('internetdisconnected'); });
    const ls = {'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-theme': 'light', 'dk-ptema43': 'gece',
      'dk-deneyim39': JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: !o.secim}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {takma: 'Deneme', sinif: 5, t: '2026-12-01T10:00:00.000Z'}}})};
    await ctx.addInitScript((ls) => { if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); } window.open = () => null;
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5); }, ls);
    const p = await ctx.newPage(); p.on('pageerror', (e) => HATA.push(e.message.slice(0, 200)));
    await p.goto(WEB + '/index.html'); await p.waitForFunction(() => window.V62 && V62.Genel && !document.getElementById('boot36'), null, {timeout: 90000}); await bek(p, 1200);
    return {p, ctx};
  };
  const metin = (p) => ev(p, () => [document.getElementById('app'), ...document.querySelectorAll('body > .v-ov')].filter(Boolean).map((e) => e.innerText).join('\n'));

  /* ---------- S: Sureler ve Dualar (iki modda) ---------- */
  for (const altin of [false, true]) {
    const {p, ctx} = await cihaz({altin});
    const ids = await ev(p, () => SD.ld().items.map((i) => i.id));
    const kalan = [];
    for (const t of ['sure', 'dua', 'dinle']) { await ev(p, (t) => { go('sd', {sdId: ''}); SD.tab(t); }, t); await bek(p, 300); const m = await metin(p); if (YASAK.test(m) || /Kaynak/.test(m)) kalan.push(t + ': ' + (m.match(/.*(PDF|Kaynak|künye).*/) || [''])[0].slice(0, 120)); }
    if (!altin) { await ev(p, () => { go('sd', {sdId: ''}); SD.tab('sure'); }); await bek(p, 400); await p.screenshot({path: path.join(SH, 'sureler_liste_390.png')}); }
    const bolum = {};
    for (const id of ids) {
      await ev(p, (id) => go('sd', {sdId: id}), id); await bek(p, 150);
      const r = await ev(p, () => ({t: document.getElementById('app').innerText, h2: [...document.querySelectorAll('#app .sd-det h2')].map((x) => x.textContent.trim()), img: !!document.querySelector('#app .sd-ar img'), alt: (document.querySelector('#app .sd-ar img') || {}).alt || ''}));
      bolum[id] = r.h2.join('|');
      if (YASAK.test(r.t) || /Kaynak|aktarıldı|birebir|Dosya:/.test(r.t) || !r.img || /PDF/.test(r.alt) || r.h2.includes('Kaynak') || !r.h2.includes('Türkçe okunuş')) kalan.push(id + ': ' + JSON.stringify(r.h2));
    }
    ok(`S${altin ? 2 : 1} ${altin ? 'Altın' : 'Elmas'}: Sureler ve Dualar — ${ids.length} sure/dua ekranının hiçbirinde “PDF’den görüntü olarak aktarıldı”, “Kaynak” bölümü, kaynak notu, PDF sayfası, dosya adı yok; liste, Dualar ve Dinleme Merkezi’nde “Kaynak:” satırı ve PDF kategori notu yok; Arapça metin görseli, okunuş, anlam/meal ve Dinle bölümleri duruyor`,
      kalan.length === 0 && ids.length === 20, {kalan, ornek: bolum[ids[0]]});
    if (!altin) {
      await ev(p, () => go('sd', {sdId: 'SD-DUA-subhaneke'})); await bek(p, 500); await p.screenshot({path: path.join(SH, 'subhaneke_ust_390.png')});
      await ev(p, () => { const e = document.querySelector('.sd-pn'); if (e) e.scrollIntoView({block: 'end'}); }); await bek(p, 300); await p.screenshot({path: path.join(SH, 'subhaneke_alt_390.png')});
    }
    await ctx.close();
  }

  /* ---------- K: ders ekranları — kaynak / üretim notları ---------- */
  for (const altin of [false, true]) {
    const {p, ctx} = await cihaz({altin});
    const r = await ev(p, async (altin) => {
      const YAS = /PDF|künye|Kitap s\.|ISBN|okunamay|okunamad|okunabilen|tahminle doldur|[Ee]ditör|Kitabın okunamayan/;
      const T = Store.all('topics').filter((t) => vis(t)).map((t) => t.id), TABS = ['anlat', 'ozet', 'otuz', 'kod', 'hik', 'tab', 'kar', 'kart'];
      const kalan = [], say = {}; let n = 0;
      for (const id of T) for (const tb of TABS) {
        if (altin) go('pders', {pt: id, ptab: tb === 'anlat' ? '' : tb}); else go('topic', {t: id, tab: tb});
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const t = document.getElementById('app').innerText; n++;
        if (YAS.test(t)) kalan.push(id + ':' + tb + ' … ' + (t.match(/[^\n]*(PDF|künye|Kitap s\.|okunamay|okunamad|okunabilen|tahminle|[Ee]ditör)[^\n]*/) || [''])[0].slice(0, 160));
      }
      return {T: T.length, n, kalan};
    }, altin);
    ok(`K${altin ? 2 : 1} ${altin ? 'Altın' : 'Elmas'}: ${r.T} konu × 8 sekme (${r.n} ekran) — hiçbirinde “Kitabın okunamayan kısmı”, “editör … tamamlamalıdır”, “(… künyesi editörde)”, “(kitapta … künyesiyle verilir)”, PDF/ISBN/“Kitap s.” izi yok`, r.kalan.length === 0, r.kalan.slice(0, 8));
    if (!altin) {
      // içerik korunuyor: temizlenen konuda öteki anlatım blokları ve bağlantılar duruyor; veri değişmedi
      const c = await ev(p, async () => {
        const T0 = Store.get('topics', 'TPC18-12-4-03'); const veri = JSON.stringify(T0).includes('Kitabın okunamayan kısmı');
        go('topic', {t: 'TPC18-12-4-03', tab: 'anlat'}); await new Promise((r) => setTimeout(r, 600));
        const bl = [...document.querySelectorAll('#app article.blk')].map((a) => (a.querySelector('h3') || {}).textContent || '');
        go('topic', {t: 'TPC-5-3-03c', tab: 'anlat'}); await new Promise((r) => setTimeout(r, 600));
        const t2 = document.getElementById('app').innerText;
        go('topic', {t: 'TPC18-12-4-04', tab: 'anlat'}); await new Promise((r) => setTimeout(r, 600));
        const t3 = document.getElementById('app').innerText;
        go('topic', {t: 'TPC18-8-2-05', tab: 'anlat'}); await new Promise((r) => setTimeout(r, 600));
        const t4 = document.getElementById('app').innerText;
        return {veri, bl, yetim: /en hayırlı evi saydığı da aktarılır\./.test(t4), ahlak: /ahlakının Kur'an olduğu söylenir\./.test(t2), otopsi: /Otopsi, bir ceset üzerinde yapılan tıbbi incelemedir/.test(t3), link: document.querySelectorAll('#app a.xl').length};
      });
      ok('K3 içerik korunuyor: veride “Kitabın okunamayan kısmı” notu aynen duruyor (yalnız ekranda yok); TPC18-12-4-03’te öteki anlatım blokları ve kavram bağlantıları yerinde; “(kitapta Ebû Dâvûd … künyesiyle verilir)” çıkınca cümle noktayla bitiyor; “… saydığı da kitapta İbn Mâce, Edeb 6 künyesiyle aktarılır.” → “… saydığı da aktarılır.” (yalnız kaynak parçası çıkar, cümle kalır)',
        c.veri && c.bl.length >= 4 && !c.bl.includes('Kitabın okunamayan kısmı') && c.ahlak && c.yetim && c.otopsi && c.link > 0, c);
      await ev(p, () => { const a = [...document.querySelectorAll('#app article.blk')].pop(); if (a) a.scrollIntoView({block: 'center'}); }); await bek(p, 300);
      await p.screenshot({path: path.join(SH, 'konu_12_4_04_390.png')});
    }
    await ctx.close();
  }

  /* ---------- B: kavram / kişi pencereleri, kartlar, Bilgi Atlası ---------- */
  {
    const {p, ctx} = await cihaz();
    const r = await ev(p, async () => {
      const YAS = /PDF|künye|Kitap s\.|ISBN|okunamay|okunamad|tahminle doldur|[Ee]ditör|^Kaynak:/m; const kalan = []; let n = 0;
      for (const [c, L] of [['concepts', Store.all('concepts')], ['entities', Store.all('entities')]]) for (const x of L) {
        try { V30.rec(c, x.id); } catch (e) { continue; }
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const o = [...document.querySelectorAll('body > .v-ov')].pop(); if (!o) continue; n++;
        if (YAS.test(o.innerText)) kalan.push(x.id + ' … ' + (o.innerText.match(/[^\n]*(PDF|künye|Kitap s\.|okunama|tahminle|[Ee]ditör|Kaynak:)[^\n]*/) || [''])[0].slice(0, 140));
        try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {}
        document.querySelectorAll('body > .v-ov').forEach((e) => e.remove());
      }
      return {n, kalan};
    });
    ok(`B1 Elmas: ${r.n} kavram / kişi / eser ayrıntı penceresinin hiçbirinde “Kitap s.”, “Kaynak:”, künye/editör notu, PDF izi yok`, r.n > 100 && r.kalan.length === 0, r.kalan.slice(0, 8));
    const k = await ev(p, async () => {
      const YAS = /künye|[Ee]ditör|PDF|okunama/; const kalan = [];
      Store.all('flashcards').filter((x) => vis(x)).forEach((x) => { const d = document.createElement('div'); d.innerHTML = `<p>${esc(x.answer || '')}</p><p>${esc(x.question || '')}</p>`; V62.Kaynak.blok(d.firstChild); V62.Kaynak.blok(d.lastChild); if (YAS.test(d.textContent)) kalan.push(x.id); });
      go('topic', {t: 'TPC-5-2-01', tab: 'kart'}); await new Promise((r) => setTimeout(r, 500));
      return {kalan, temiz: V62.Kaynak.araliklar('Kulun Allah\'a en yakın olduğu andır (hadis; künye editörde).').length};
    });
    ok('B2 bilgi kartlarının cevaplarında “(hadis; künye editörde)” türü notlar süzgeçten geçince kalmıyor (bütün yayındaki kartlar)', k.kalan.length === 0 && k.temiz === 1, k);
    await ctx.close();
  }

  /* ---------- G: Genel Ayarlar — Sürüm bilgisi yok ---------- */
  {
    const {p, ctx} = await cihaz({secim: true});
    await p.tap('.ga614-d'); await bek(p, 600);
    const g = await ev(p, () => ({t: document.getElementById('ga614').innerText, b: [...document.querySelectorAll('#ga614 .ga614-s')].map((x) => x.dataset.b)}));
    await p.screenshot({path: path.join(SH, 'genel_ayarlar_390.png')});
    await ev(p, () => V62.Genel.bolum('surum')); await bek(p, 500);
    const s = await ev(p, () => document.querySelector('#ga614 .ga614-bol') ? document.querySelector('#ga614 .ga614-bol').innerText : '');
    ok('G1 Genel Ayarlar: “Sürüm bilgisi” bölümü ve “Sürüm 62.x” satırı yok; kalan bölümler Genel ayarlar · Görünüm · Ses · Verilerim · Uygulama hakkında · Sorun bildir; eski bolum(\'surum\') çağrısı Uygulama hakkında’yı açar',
      !/Sürüm bilgisi|Sürüm 62/.test(g.t) && JSON.stringify(g.b) === JSON.stringify(['genel', 'tema', 'ses', 'veri', 'hakkinda', 'sorun']) && /Gizlilik politikası/.test(s) && !/Sürüm 62/.test(s), {b: g.b, s: s.slice(0, 200)});
    await ctx.close();
  }

  ok('Z1 sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close();
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({surum: 'V62.18', tarih: new Date().toISOString(), sonuc: S}, null, 1));
  const g = S.filter((x) => x.ok).length; console.log(`${g}/${S.length} kontrol geçti`);
  process.exit(g === S.length ? 0 : 1);
})();
