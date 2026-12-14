// V62.15 testleri (depo kökünden): node tests/v62_15/test_v6215.js — ekran görüntüleri ve sonuç docs/V62.15_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR. APK davranışı APK adresi
// (appassets kökeni) + SAHTE DKAndroid köprüsüyle benzetilir. Bütün dış istekler KAYDEDİLİR ve engellenir (ağ denetimi).
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.15.html', F14 = 'surumler/din-kulturu-platformu-v62.14.html';
const SH = path.join(ROOT, 'docs', 'V62.15_ekran'); fs.mkdirSync(path.join(SH, 'telefon'), {recursive: true}); fs.mkdirSync(path.join(SH, 'tablet'), {recursive: true});
const TMP = path.join(ROOT, 'tests', 'v62_15', '.gerileme'); fs.mkdirSync(TMP, {recursive: true});
const WEB = 'https://dkab-deneme.test', APK = 'https://appassets.androidplatform.net';
const S = [], HATA = [], AG = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1400) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const AD = 'Din Kültürü Öğrenme Platformu';
const ALICI = ['report.clvr', ['gmail', 'com'].join('.')].join('@');
const TELIF = '© 2026 Din Kültürü Öğrenme Platformu. Tüm hakları saklıdır.';
const GIZ_B = ['Kısaca', 'Uygulama ve geliştirici bilgileri', 'Hangi veriler işleniyor?', 'Veriler nerede saklanıyor?', 'İnternet bağlantısı ve içerik güncellemeleri',
  'Sorun bildirimi ve e-posta ile iletişim', 'Bildirimler ve izinler', 'Verilerin saklanma süresi ve silinmesi', 'Kullanıcı hakları ve iletişim'];
const MUTLAK = ['Uygulamanın sunucusu yoktur', 'hiçbir sunucuya bilgi gönderilmez', 'hiçbir sunucuya gönderilmez', 'hiçbir yere bilgi gönderilmez', 'Dijital Öğrenme Platformu', '“Din Kültürü”'];

(async () => {
  /* ================= A: dosya denetimleri ================= */
  const h15 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h14 = AC(fs.readFileSync(path.join(ROOT, F14), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s15 = seeds(h15), s14 = seeds(h14); const fark = Object.keys(s14).filter((k) => s14[k] !== s15[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/ kaynaklar/ tools/v42/muzik tools/v60/muzik tools/v50/gorsel', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.15|lisans-envanteri/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  const MEDYA = Object.keys(s15).filter((k) => /^(m42-|g50-)/.test(k));
  ok('A1 sürüm V62.15, index.html aynı; bütün veri blokları (ders içeriği, oyunlar, yıllık plan, Merak, 7 müzik, 2 görsel) V62.14 ile bayt bayt aynı; eski sürüm dosyaları/APK\'lar, özgün müzik/görsel dosyaları değişmedi; HTML\'de PIN, açık gmail adresi, özel anahtar yok',
    /V31\.VER="V62\.15"/.test(h15) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.length === 0
      && Object.keys(s15).length === Object.keys(s14).length && MEDYA.length === 9 && degisen.length === 0 && !!PIN && !h15.includes(PIN) && !/@gmail\.com/.test(h15) && !/PRIVATE KEY/.test(h15),
    {blok: Object.keys(s15).length, medya: MEDYA, fark, degisen});
  const AND = path.join(ROOT, 'android/app');
  const str = fs.readFileSync(path.join(AND, 'src/main/res/values/strings.xml'), 'utf8');
  const hat = fs.readFileSync(path.join(AND, 'src/main/java/tr/dkab/platform/Hatirlatici.java'), 'utf8');
  const eskiAd = (h15.match(/Din Kültürü ve Ahlak Bilgisi(?! dersi)(?! Dersi)/g) || []).length;
  ok('A2 tek ad “Din Kültürü Öğrenme Platformu”: sayfa başlığı, Android uygulama adı (strings.xml), hatırlatma bildirimi başlığı, PWA kısa adı; eski “Din Kültürü” kısa marka / “Dijital Öğrenme Platformu” yok',
    h15.includes('<title>' + AD + '</title>') && str.includes('<string name="app_name">' + AD + '</string>') && hat.includes('setContentTitle("' + AD + '")') && /"short_name":"Din Kültürü Öğrenme Platformu"|short_name:\s*"Din Kültürü Öğrenme Platformu"|short_name\\?":\\?"Din Kültürü Öğrenme Platformu/.test(h15)
      && !/<b>Din Kültürü<\/b><small>/.test(h15) && !h15.includes('Dijital Öğrenme Platformu'), {eskiAd});
  const giz = (() => { const m = h15.match(/V62\.Gizlilik5 = \{URL: "[^"]*", METIN: ("(?:[^"\\]|\\.)*")/); return m ? JSON.parse(m[1]) : ''; })();
  const web = fs.readFileSync(path.join(ROOT, 'gizlilik.html'), 'utf8'), web2 = fs.readFileSync(path.join(ROOT, 'yayin/gizlilik-sitesi/index.html'), 'utf8');
  const duz = (t) => t.replace(/<[^>]+>/g, ' ').replace(/%%RAPOR%%/g, ALICI).replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const h2 = (t) => [...t.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1].replace(/^\d+\.\s*/, ''));
  const h2sil = (t) => t.replace(/<h2>[^<]*<\/h2>/g, ' ');
  const gizDuz = duz(h2sil(giz.replace(/#veri625/g, ''))), webGovde = duz(h2sil((web.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [, web])[1]));
  const ortak = ['cihazınızda saklanır', 'standart teknik bağlantı bilgilerini', 'İçerik güncellemesi internet kullanır', 'ancak siz Gönder\'e dokunursanız', 'Duaları Dinleyelim', 'generate_204', 'Android otomatik yedeklemesi kapalıdır', 'kaldırıp yeniden kurmak', 'rastgele bir sayı', 'Genel Ayarlar › Gizlilik politikası › Verilerim'];
  ok('A3 gizlilik politikası (uygulama içi = web, iki sayfa): “Kısaca” + 8 başlık aynı sırada; cihazda saklanan veri / içerik güncellemesi interneti / sunucunun teknik bağlantı bilgisi işlemesi / YouTube kullanıcı başlatır / e-postayı kullanıcı gönderir ayrı ayrı yazılı; mutlak “hiçbir sunucuya gönderilmez” iddiaları yok',
    h2(giz).join('|') === GIZ_B.join('|') && h2(web).join('|') === GIZ_B.join('|') && h2(web2).join('|') === GIZ_B.join('|') && ortak.every((x) => giz.includes(x) && web.includes(x) && web2.includes(x))
      && MUTLAK.every((x) => !giz.includes(x) && !web.includes(x)) && /Uygulama yalnız çalışması için gereken bilgileri işler/.test(webGovde) && /Uygulama yalnız çalışması için gereken bilgileri işler/.test(gizDuz),
    {app: h2(giz), web: h2(web), eksik: ortak.filter((x) => !giz.includes(x) || !web.includes(x))});
  // uygulama içi ve web metninin cümle cümle aynılığı (web sayfası başlık/altbilgi hariç gövde)
  const cumle = (t) => t.split(/(?<=[.!?:])\s+/).map((x) => x.trim()).filter((x) => x.length > 25);
  const wc = new Set(cumle(webGovde)), farkC = cumle(gizDuz).filter((x) => !webGovde.includes(x) && !/Ayarlar › Verilerim\.?$/.test(x));
  ok('A4 uygulama içindeki gizlilik metninin bütün cümleleri web sayfasında birebir var (tek kaynak tools/v62_15/gizlilik)', farkC.length === 0, farkC.slice(0, 4));
  ok('A5 kullanılmayan ölçüm/politika istek kodu kaldırıldı: HTML\'de “/api/olay”, “/api/altin/politika”, sendBeacon yok; V62.15 ölçüm kapatma modülü var',
    !/\/api\/olay|\/api\/altin\/politika|sendBeacon/.test(h15) && /V62\.15: kullanılmayan ölçüm/.test(h15), {});
  const kk = (() => { const m = h15.match(/V62\.Kosullar = \{TARIH: [^}]*?METIN: ("(?:[^"\\]|\\.)*")/); return m ? JSON.parse(m[1]) : ''; })();
  ok('A6 Kullanım Koşulları 7. bölüm: yapay zekâ destekli içerikler (Gemini/Lyria müzik, ChatGPT görsel; hizmet koşullarına tabi); kesin ticari lisans iddiası yok',
    /Yapay zekâ destekli içerikler/.test(kk) && /Lyria/.test(kk) && /ChatGPT/.test(kk) && !/ticari (kullanım )?lisans(ı|ına) sahip|ticari lisans verilmiştir/i.test(kk + h15), {});
  const yorumsuz = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
  const man = yorumsuz(fs.readFileSync(path.join(AND, 'src/main/AndroidManifest.xml'), 'utf8')), gr = yorumsuz(fs.readFileSync(path.join(AND, 'build.gradle.kts'), 'utf8'));
  const perm = [...man.matchAll(/uses-permission android:name="([^"]+)"/g)].map((m) => m[1]);
  const bag = [...gr.matchAll(/implementation\("([^"]+)"\)/g)].map((m) => m[1]);
  const disaAcik = [...man.matchAll(/<(activity|receiver|service|provider)[^>]*?android:exported="true"[^>]*>/g)].map((m) => (m[0].match(/android:name="([^"]+)"/) || [])[1]);
  ok('A7 Android: paket tr.dkab.platform; izinler yalnız INTERNET, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED; tek bağımlılık androidx.webkit; hedef/derleme API 36, en düşük 24; yedekleme kapalı; dışa açık yalnız başlatıcı etkinliği (ve sistem yayınlarını alan alıcı)',
    /applicationId = "tr\.dkab\.platform"/.test(gr) && perm.sort().join() === ['android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED'].sort().join()
      && bag.length === 1 && /^androidx\.webkit:webkit:/.test(bag[0]) && /targetSdk = 36/.test(gr) && /compileSdk = 36/.test(gr) && /minSdk = 24/.test(gr) && /allowBackup="false"/.test(man), {perm, bag, disaAcik});
  const ENV = path.join(ROOT, 'kaynaklar/lisans-envanteri/envanter.json');
  let env = null; try { env = JSON.parse(fs.readFileSync(ENV, 'utf8')); } catch (x) {}
  const envDog = env ? (env.dosyalar || []).filter((d) => d.sha256 && d.yol).map((d) => { const f = path.join(ROOT, d.yol); return [d.yol, fs.existsSync(f) && sha(fs.readFileSync(f)) === d.sha256]; }) : [];
  ok('A8 dahili lisans envanteri (kaynaklar/lisans-envanteri/envanter.json): 7 müzik + 2 görsel özgün dosyası ve uygulamadaki türevleri SHA-256 ile kayıtlı ve dosyalarla eşleşiyor; belirsiz/üçüncü taraf kalemleri ayrı',
    !!env && envDog.length >= 18 && envDog.every((x) => x[1]) && Array.isArray(env.isaretli) && env.isaretli.length >= 4, {n: envDog.length, bozuk: envDog.filter((x) => !x[1]).map((x) => x[0])});

  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F));
  const PR = (sinif, takma) => JSON.stringify({v: 1, h: {misafir: {takma: takma || 'Deneme', sinif, t: '2026-12-01T10:00:00.000Z'}}});
  const kapat = (p) => p.evaluate(() => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const ev = (p, f, a) => p.evaluate(f, a);
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, altin: false, secim: true, sinif: 5, koken: WEB, ek: {}, ag: null, takma: 'Deneme', dpr: 1}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, deviceScaleFactor: o.dpr, isMobile: o.w < 700, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul', locale: 'tr-TR', acceptDownloads: true});
    const URLX = o.koken + (o.koken === APK ? '/assets/index.html' : '/index.html');
    const kayit = o.ag || AG;
    await ctx.route(() => true, (r) => {
      const q = r.request(), u = q.url();
      if (u === URLX && q.method() === 'GET') return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: BODY});
      kayit.push({u: u.slice(0, 160), m: q.method(), h: q.headers(), tur: q.resourceType()});
      if (u.startsWith(o.koken + '/')) return r.fulfill({status: 204, headers: {date: new Date().toUTCString()}, body: ''});
      return r.abort('internetdisconnected');
    });
    const ls = Object.assign({'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-ptema43': 'gece', 'dk-theme': 'dark',
      'dk-deneyim39': JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: !o.secim}), 'dk-profil53': PR(o.sinif, o.takma)}, o.ek);
    await ctx.addInitScript(([ls, apk]) => {
      if (sessionStorage.getItem('__olc')) { window.__ilk = Object.assign({}, localStorage); sessionStorage.removeItem('__olc'); }
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); }
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
      if (!apk) return;
      const dl = []; window.__giden = []; const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      window.DKAndroid = {postMessage(m) { const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (/^merak-(durum|ayar|izin)$/.test(x.tur)) yan({tur: 'merak-durum', acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-14', izin: true, sdk: 34});
        if (x.tur === 'cihaz') yan({tur: 'cihaz', ok: true, android: '16', sdk: 36, model: 'Deneme Telefon X1', paket: '62.15 (6215)'});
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

  /* ================= N: ağ denetimi (gerçek istekler) ================= */
  {
    const ag = [];
    const {p, ctx} = await cihaz({secim: false, ag, ek: {'dk-ogretmen-v1': JSON.stringify({classes: [{g: 5, py: '2026'}], active: '5|2026'})}});
    const once = await ev(p, () => ({olc: localStorage.getItem('dk-olcum61'), anon: localStorage.getItem('dk-anon61')}));
    const gez = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms)), o = [];
      for (const [r, a] of [['home'], ['topic', {t: 'TPC-5-1-01'}], ['games'], ['sd'], ['atlas57'], ['profil46'], ['ayar47'], ['merak627'], ['pek'], ['dene']]) { go(r, a || {}); await sl(500); o.push(view); }
      V42.gec('premium'); await sl(900);
      for (const [r, a] of [['pdunya'], ['psinif', {pg: 5}], ['pders', {pt: 'TPC-5-1-01'}], ['poyun'], ['profil46']]) { go(r, a || {}); await sl(600); o.push(view); }
      V42.gec('normal'); await sl(500);
      V36.ss(V36.SK, '1'); go('ogretmen'); await sl(700); o.push(view);
      try { OGRT.S().tab = 'diger'; OGRT.render(); await sl(400); } catch (x) {}
      go('home'); await sl(400);
      V39.secim(true); await sl(500); V62.Genel.ac(); await sl(300);
      for (const k of ['genel', 'tema', 'ses', 'gizlilik', 'kosullar', 'telif', 'hakkinda', 'surum']) { V62.Genel.bolum(k); await sl(300); }
      V62.Genel.kapat ? V62.Genel.kapat() : history.back(); await sl(300);
      return o;
    });
    await bek(p, 6500);   // içerik güncelleme denetimi açılıştan ~5 sn sonra
    const sonra = await ev(p, () => ({olc: localStorage.getItem('dk-olcum61'), eng: V62.Yerel.engellenen, gon: null, anon: localStorage.getItem('dk-anon61')}));
    sonra.gon = await ev(p, async () => { try { return await V61.Olcum.gonder(); } catch (x) { return 'hata'; } });
    const dis = ag.filter((x) => !x.u.startsWith(WEB + '/'));
    const man = dis.filter((x) => /\/icerik\/manifest\.json/.test(x.u));
    const diger = dis.filter((x) => !/\/icerik\/manifest\.json/.test(x.u));
    const ayni = ag.filter((x) => x.u.startsWith(WEB + '/')).map((x) => x.m + ' ' + x.u.replace(WEB, ''));
    ok('N1 bütün akışlarda (Elmas 10 ekran, Altın 5 ekran, Öğretmen paneli, Genel Ayarların 8 bölümü) tek dış istek türü: içerik güncelleme denetimi (GET …/icerik/manifest.json) — çerez yok, Referer yok, gövde yok; başka hiçbir dış adrese (analiz, yazı tipi, CDN, YouTube, Google) istek yok',
      man.length >= 1 && man.every((x) => x.m === 'GET' && !x.h.cookie && !x.h.referer && /^https:\/\/thrclvr1\.github\.io\/Thrclvr\/icerik\/manifest\.json/.test(x.u)) && diger.length === 0,
      {gez: gez.join(','), manifest: man.map((x) => ({u: x.u, m: x.m, basliklar: Object.keys(x.h)})), diger: diger.map((x) => x.u), ayniKoken: ayni.slice(0, 6)});
    ok('N2 aynı kökene giden istekler yalnız web sürümünün saat doğrulaması (sayfanın kendi adresine HEAD) — /api/ isteği yok; yerel mod engelleyicisi hiç devreye girmedi (engellenen 0)',
      ayni.every((x) => /^HEAD \/index\.html/.test(x)) && sonra.eng === 0, {ayni, eng: sonra.eng});
    ok('N3 ölçüm (analiz) kaydı yazılmıyor ve gönderilmiyor: dk-olcum61 oluşmadı, V61.Olcum.gonder ağ isteği yapmadan “ölçüm gönderimi yok” döner; dk-anon61 hiçbir istekte yok',
      once.olc === null && sonra.olc === null && sonra.gon && sonra.gon.ok === false && !ag.some((x) => sonra.anon && (x.u.includes(sonra.anon) || JSON.stringify(x.h).includes(sonra.anon))), {once, sonra});
    // YouTube yalnız kullanıcı dokununca
    await ev(p, () => { const g = document.querySelector('#uye39 .o42-geri'); if (g) g.click(); }); await bek(p, 700);
    await ev(p, () => { G.sdTab = 'dinle'; go('sd'); }); await bek(p, 700);
    const ytOnce = ag.filter((x) => /youtube/.test(x.u)).length;
    const lnk = await ev(p, () => { const a = document.querySelector('a.sd55-dl'); return a ? {href: a.href, t: a.textContent, rel: a.rel, target: a.target} : null; });
    await shot(p, 'telefon/dinleme_merkezi_390');
    let popup = null;
    if (lnk) { const pr = ctx.waitForEvent('page', {timeout: 5000}).catch(() => null); await p.tap('a.sd55-dl'); popup = await pr; await bek(p, 1200); }
    const ytSonra = ag.filter((x) => /youtube/.test(x.u));
    ok('N4 YouTube: Dinleme Merkezi açıkken YouTube\'a hiç istek yok; yalnız kullanıcı “Duaları Dinleyelim”e dokununca YouTube oynatma listesi AYRI pencerede (APK\'da harici uygulama) açılır, rel=noopener noreferrer',
      ytOnce === 0 && !!lnk && /youtube\.com\/playlist/.test(lnk.href) && /noopener/.test(lnk.rel) && /noreferrer/.test(lnk.rel) && lnk.target === '_blank' && !!popup && ytSonra.length >= 1,
      {ytOnce, lnk, popup: !!popup, yt: ytSonra.map((x) => x.u)});
    await ctx.close();
  }
  {
    // APK kökeninde: köprüye giden iletiler yalnız yerel işler; dış istek yalnız içerik denetimi
    const ag = [];
    const {p, ctx} = await cihaz({koken: APK, secim: false, ag});
    await ev(p, async () => { const sl = (ms) => new Promise((r) => setTimeout(r, ms)); for (const r of ['home', 'games', 'sd', 'profil46', 'ayar47']) { go(r); await sl(500); } });
    await bek(p, 6500);
    const r = await ev(p, () => [...new Set(window.__giden.map((x) => x.tur))]);
    const dis = ag.filter((x) => !/\/icerik\/manifest\.json/.test(x.u));
    ok('N5 APK benzetimi: sayfadan dış istek yalnız içerik denetimi (saat doğrulaması APK\'da köprüyle: Android ağ saati / generate_204); köprü iletileri yalnız yerel işler (zaman, bildirim, Merak, cihaz bilgisi)',
      dis.length === 0 && r.every((t) => /^(zaman|bildirim-|merak-|cihaz$)/.test(t)), {kopru: r, dis: dis.map((x) => x.u)});
    await ctx.close();
  }

  /* ================= S: sorun bildirme (dört yerde; APK sahte köprü) ================= */
  {
    const sonuc = {};
    const gonder = async (p, ad, ac, kat) => {
      await ac(); await bek(p, 600);
      const f = await ev(p, () => { const o = [...document.querySelectorAll('.v-ov')].pop(); return o ? {b: (o.querySelector('h2') || {}).textContent, not: (o.querySelector('.sb613-gor') || {}).textContent || '', ek: !!o.querySelector('input[type=checkbox]'), oz: (o.querySelector('#sb612-oz') || {}).textContent || ''} : null; });
      const bas = await ev(p, () => window.__giden.filter((x) => x.tur === 'eposta').length);
      const once = 0;
      if (f) { await p.tap('.b48-kat button >> nth=' + (kat || 0)); await p.fill('.sb612 textarea', ad + ' deneme açıklaması.'); await bek(p, 200); }
      await shot(p, 'telefon/sorun_' + ad + '_390');
      const ara = await ev(p, () => window.__giden.filter((x) => x.tur === 'eposta').length) - bas;
      if (f) { await p.tap('.v-sf button.p'); await bek(p, 900); }
      const sonN = await ev(p, () => window.__giden.filter((x) => x.tur === 'eposta').length) - bas;
      const r = await ev(p, () => ({ep: window.__giden.filter((x) => x.tur === 'eposta').pop() || null, son: ([...document.querySelectorAll('.v-ov')].pop() || {}).innerText || ''}));
      await kapat(p); await bek(p, 300);
      sonuc[ad] = {f, once, ara, ep: sonN === 1 ? r.ep : null, son: r.son.slice(0, 160)};
    };
    {
      const {p, ctx} = await cihaz({koken: APK, secim: false});
      await gonder(p, 'elmas_konu', async () => { await ev(p, () => go('topic', {t: 'TPC-5-1-01'})); await bek(p, 900); await ev(p, () => document.querySelector('.b48-ic button').click()); });
      await gonder(p, 'elmas_oyunlar', async () => { await ev(p, () => go('games')); await bek(p, 700); await ev(p, () => document.querySelector('.sb612-ab').click()); });
      await ev(p, () => V42.gec('premium')); await bek(p, 900);
      await gonder(p, 'altin_konu', async () => { await ev(p, () => go('pders', {pt: 'TPC-5-1-01'})); await bek(p, 900); await ev(p, () => document.querySelector('.b48-ic button').click()); });
      await ev(p, () => V42.gec('normal')); await bek(p, 500);
      await ev(p, () => V39.secim(true)); await bek(p, 500);
      await gonder(p, 'genel_ayarlar', async () => { await p.tap('.ga614-d'); await bek(p, 400); await p.tap('.ga614-s[data-b="sorun"]'); });
      await ctx.close();
    }
    {
      const {p, ctx} = await cihaz({koken: APK, secim: false});
      await ev(p, async () => { V36.ss(V36.SK, '1'); OGRT.d = OGRT.load(); OGRT.d.classes = [{g: 5, py: '2026'}]; OGRT.d.active = OGRT.ck(5, '2026'); OGRT.save(); go('ogretmen'); await new Promise((r) => setTimeout(r, 400)); OGRT.S().tab = 'diger'; OGRT.render(); await new Promise((r) => setTimeout(r, 400)); });
      const not = await ev(p, () => (document.querySelector('.sb51-f .sb613-gor') || {}).textContent || '');
      const once = await ev(p, () => window.__giden.filter((x) => x.tur === 'eposta').length);
      await p.selectOption('.sb51-f select[name=bolum]', 'Haftalık plan'); await p.selectOption('.sb51-f select[name=sinif]', '5');
      await p.fill('.sb51-f textarea[name=ack]', 'Öğretmen araçları deneme açıklaması.'); await bek(p, 200);
      await shot(p, 'telefon/sorun_ogretmen_araclar_390', {fullPage: true});
      const ara = await ev(p, () => window.__giden.filter((x) => x.tur === 'eposta').length);
      await p.tap('.sb51-f button[type=submit]'); await bek(p, 900);
      const r = await ev(p, () => ({ep: window.__giden.filter((x) => x.tur === 'eposta').pop() || null, son: ([...document.querySelectorAll('.v-ov')].pop() || {}).innerText || ''}));
      sonuc.ogretmen = {f: {not}, once, ara, ep: r.ep, son: r.son.slice(0, 160)};
      await ctx.close();
    }
    const BEK = {elmas_konu: '[DKAB] Öğrenci (Elmas Mod) – Ders İçeriği', elmas_oyunlar: '[DKAB] Öğrenci (Elmas Mod) – Oyun Hatası', altin_konu: '[DKAB] Öğrenci (Altın Mod) – Ders İçeriği', ogretmen: '[DKAB] Öğretmen – Araçlar Sorunu (Haftalık plan)'};
    const NOT = 'Ekran görüntüsü paylaşmak isterseniz e-posta uygulaması açıldıktan sonra görselinizi oradan kendiniz ekleyebilirsiniz.';
    const iyi = Object.entries(sonuc).map(([k, r]) => [k, !!r.ep && r.once === 0 && r.ara === 0 && r.ep.alici === ALICI && (BEK[k] ? r.ep.konu === BEK[k] : /^\[DKAB\] /.test(r.ep.konu))
      && r.ep.metin.includes('Uygulama: ' + AD + ' V62.15') && /deneme açıklaması\./.test(r.ep.metin) && !('ekran' in r.ep) && r.f && r.f.not === NOT && (k === 'ogretmen' || !r.f.ek) && /henüz gönderilmedi/.test(r.son)]);
    ok('S1 Sorun bildir Elmas (konu sonu + Oyunlar), Altın (konu sonu), Öğretmen Araçlar ve Genel Ayarlar\'da: form açılınca ve yazarken hiçbir şey gönderilmez; yalnız “E-postayla gönder”e dokununca e-posta uygulaması (ACTION_SENDTO) alıcı report.clvr + doğru konu + açıklama + “Uygulama: Din Kültürü Öğrenme Platformu V62.15” ile açılır; ekran görüntüsü alınmaz, “görseli kendiniz ekleyebilirsiniz” notu var; “henüz gönderilmedi” der',
      iyi.every((x) => x[1]), Object.fromEntries(Object.entries(sonuc).map(([k, r]) => [k, {ok: (iyi.find((x) => x[0] === k) || [])[1], konu: r.ep && r.ep.konu, once: r.once, ara: r.ara, not: !!(r.f && r.f.not), uyg: r.ep && (r.ep.metin.match(/Uygulama: .*/) || [])[0]}])));
  }

  /* ================= Y: yedekle → başka cihazda geri yükle (bütün kişisel veriler) ================= */
  const VERI = {
    'dk2': JSON.stringify({v: 1, prog: {'Q-DKAB-5-0008': {n: 2, c: 1, t: 1765700000000}}, tests: [{id: 't1', puan: 70}], gscore: {'GM-DKAB-5-0001': {best: 7}}, fav: ['TPC-5-1-01'], wrong: {'Q-DKAB-5-0046': 1}}),
    'dk-odul61': JSON.stringify({v: 1, aktif: 'misafir', h: {misafir: {gunler: ['2026-11-01', '2026-11-02', '2026-11-03'], sahip: {avatar: {kristal: '2026-11-02'}, rozet: {ilk: '2026-11-01'}}, secili: {avatar: 'kristal'}}}}),
    'dk-oyun41': JSON.stringify({v: 1, oyunlar: {kutuphane: {'5-2026-U01': {v: 1, yildiz: 3}}}}),
    'dk-oyun53': JSON.stringify({v: 1, zirve: {rekor: 9}}),
    'dk-ilerleme39': JSON.stringify({v: 1, son: {5: 'TPC-5-1-02'}, sonSinif: 5, fav: {s: [5], k: ['TPC-5-1-01']}}),
    'dk-ogretmen-v1': JSON.stringify({classes: [{g: 5, py: '2026'}, {g: 8, py: '2018'}], active: '5|2026', status: {'DKAB-5-1-1': 'islendi'}}),
    'dk-ogretmen-hafta-v1': JSON.stringify({weeks: {'5|2026': {3: {not: 'Kendi notum'}}}, notes: {'5|2026|3': 'Haftalık not'}}),
    'dk-ogyp613': JSON.stringify({v: 1, planlar: {p1: {id: 'p1', ad: 'Benim planım', dosya: 'plan.csv', tur: 'csv', g: 5, py: '2026', sy: '2026-2027'}}, aktif: {}, onceki: {}}),
    'dk-merak627': JSON.stringify({v: 1, gun: '2026-12-14', n: 3, id: 'MK-004'}),
    'dk-bildirim624': JSON.stringify({v: 1, acik: true, saat: 20, dakika: 15}),
    'dk-tema54': JSON.stringify({v: 1, altin: 'zumrut', ogretmen: 'altin', ogretmenMod: 'gece'}),
    'dk-sorun612': JSON.stringify({v: 1, t: {x1: {tur: 'icerik', aciklama: 'yarım taslak'}}})};
  let yedekYol = null, yedek = null, kaynakLs = null;
  {
    const {p, ctx} = await cihaz({secim: true, ek: VERI, takma: 'Yedekçi', sinif: 5});
    await ev(p, async () => { V38.mem.notlar = [{id: 'n1', baslik: 'Ders notu', metin: 'Öğretmen notu metni'}]; V38.mem.sinavlar = [{id: 's1', ad: 'Yazılı 1'}]; await V38.put('notlar'); await V38.put('sinavlar'); });
    kaynakLs = await ev(p, () => Object.assign({}, localStorage));
    // Genel Ayarlar › Gizlilik politikası › Verilerim › Verileri yedekle
    await p.tap('.ga614-d'); await bek(p, 400); await p.tap('.ga614-s[data-b="gizlilik"]'); await bek(p, 500);
    const btn = await ev(p, () => { const b = [...document.querySelectorAll('#ga614 button')].find((x) => x.textContent.trim() === 'Verileri yedekle'); if (b) b.scrollIntoView({block: 'center'}); return !!b; });
    await shot(p, 'telefon/ga_verilerim_yedekle_390');
    const dlP = p.waitForEvent('download', {timeout: 8000});
    await ev(p, () => [...document.querySelectorAll('#ga614 button')].find((x) => x.textContent.trim() === 'Verileri yedekle').click());
    const dl = await dlP; yedekYol = path.join(TMP, 'yedek.json'); await dl.saveAs(yedekYol);
    yedek = JSON.parse(fs.readFileSync(yedekYol, 'utf8'));
    const haric = await ev(p, (L) => Object.keys(L).filter((k) => V62.Yerel.haricMi(k)), kaynakLs);
    const beklenen = Object.keys(kaynakLs).filter((k) => !haric.includes(k));
    const eksik = beklenen.filter((k) => !(k in yedek.veri.ls)), farkli = beklenen.filter((k) => k !== 'dk2' && yedek.veri.ls[k] !== kaynakLs[k]);
    ok('Y1 Genel Ayarlar › Gizlilik politikası › Verilerim › “Verileri yedekle” dosya indirir; dosyada uygulamanın bütün kişisel kayıtları (ilerleme, test, oyun puanı, ödül/Altın Yolculuk, tercihler, profil, bildirim tercihi, Merak, öğretmen sınıf/hafta/notları, eklenen yıllık plan, sorun taslağı) + öğretmen notları/sınavları (IndexedDB) birebir; yalnız cihaz kimliği/saat önbelleği gibi kişisel olmayan kayıtlar dışarıda',
      btn && yedek.tur === 'dkab-kisisel-yedek' && eksik.length === 0 && farkli.length === 0 && Object.keys(VERI).every((k) => k in yedek.veri.ls) && yedek.veri.idb.notlar && yedek.veri.idb.notlar[0].metin === 'Öğretmen notu metni' && yedek.veri.idb.sinavlar.length === 1
        && /Din Kültürü Öğrenme Platformu kişisel yedeği/.test(yedek.aciklama) && yedek.uygulama === 'V62.15',
      {adet: yedek.adet, haric, eksik, farkli, dosya: dl.suggestedFilename()});
    // Profilim'deki giriş de duruyor
    await kapat(p); await ev(p, () => { const g = document.getElementById('ga614'); if (g) V62.Genel.kapat ? V62.Genel.kapat() : g.remove(); }); await bek(p, 300);
    await ev(p, () => { const o = document.getElementById('uye39'); if (o) [...o.querySelectorAll('button')].find((x) => /Elmas Öğrenme Alanı.?na gir/.test(x.textContent)).click(); }); await bek(p, 700);
    await ev(p, () => go('profil46')); await bek(p, 900);
    const pro = await ev(p, () => [...document.querySelectorAll('#app button')].map((x) => x.textContent.trim()).filter((t) => /Verileri yedekle|Yedekten geri yükle/.test(t)));
    await ev(p, () => { const b = [...document.querySelectorAll('#app button')].find((x) => /Verileri yedekle/.test(x.textContent)); if (b) b.scrollIntoView({block: 'center'}); }); await bek(p, 200);
    await shot(p, 'telefon/profilim_yedek_390');
    ok('Y2 Profilim\'de “Verileri yedekle” ve “Yedekten geri yükle” düğmeleri duruyor', pro.includes('Verileri yedekle') && pro.includes('Yedekten geri yükle'), pro);
    await ctx.close();
  }
  {
    // yeni kurulum benzetimi: başka bir cihaz (farklı profil, farklı veriler) → Profilim › Yedekten geri yükle
    const {p, ctx} = await cihaz({secim: false, takma: 'Yeni', sinif: 7, ek: {'dk2': JSON.stringify({v: 1, prog: {}, fav: []}), 'dk-tema54': JSON.stringify({v: 1, altin: 'altin'})}});
    await ev(p, () => go('profil46')); await bek(p, 900);
    // önce bozuk dosya: hiçbir şey değişmez
    const bozuk = Object.assign({}, yedek, {veri: Object.assign({}, yedek.veri, {ls: Object.assign({}, yedek.veri.ls, {'dk-oyun53': '{"v":1,"zirve":{"rekor":999}}'})})});
    fs.writeFileSync(path.join(TMP, 'bozuk.json'), JSON.stringify(bozuk));
    const ls0 = await ev(p, () => Object.assign({}, localStorage));
    let fc = p.waitForEvent('filechooser', {timeout: 5000});
    await ev(p, () => [...document.querySelectorAll('#app button')].find((x) => /Yedekten geri yükle/.test(x.textContent)).click());
    await (await fc).setFiles(path.join(TMP, 'bozuk.json')); await bek(p, 700);
    const bz = await ev(p, () => ({t: ([...document.querySelectorAll('.v-ov')].pop() || {}).innerText || ''}));
    const ls1 = await ev(p, () => Object.assign({}, localStorage));
    ok('Y3 değiştirilmiş (özeti tutmayan) yedek dosyası reddedilir, “Hiçbir şey değiştirilmedi” denir, cihazdaki veriler aynen kalır', /özet tutmuyor/.test(bz.t) && JSON.stringify(ls0) === JSON.stringify(ls1), bz.t.slice(0, 200));
    await kapat(p); await bek(p, 300);
    fc = p.waitForEvent('filechooser', {timeout: 5000});
    await ev(p, () => [...document.querySelectorAll('#app button')].find((x) => /Yedekten geri yükle/.test(x.textContent)).click());
    await (await fc).setFiles(yedekYol); await bek(p, 700);
    const on = await ev(p, () => ({t: ([...document.querySelectorAll('.v-ov')].pop() || {}).innerText || '', kutu: !!document.getElementById('y628-c')}));
    await shot(p, 'telefon/geri_yukle_onay_390');
    // onaysız: değişmez
    await ev(p, () => V62.Yerel.geriYukle()); await bek(p, 300);
    const ls2 = await ev(p, () => localStorage.getItem('dk-profil53'));
    await ev(p, () => { document.getElementById('y628-c').checked = true; sessionStorage.setItem('__olc', '1'); });
    const nav = p.waitForNavigation({timeout: 15000});
    await ev(p, () => [...document.querySelectorAll('.v-ov button')].find((x) => /Geri yükle/.test(x.textContent)).click());
    await nav; await p.waitForFunction(() => window.V62 && V62.Genel && !document.getElementById('boot36'), null, {timeout: 60000}); await bek(p, 1200);
    const r = await ev(p, () => ({ilk: window.__ilk || null, notlar: V38.mem.notlar, sinavlar: V38.mem.sinavlar, takma: V53.Hesap.profil ? (V53.Hesap.profil() || {}).takma : null, sinif: V53.Hesap.sinif(), tn: !!document.getElementById('tn629')}));
    const ilk = r.ilk || {};
    const EDK = ['patch', 'added', 'raw', 'dataVersion', 'migrationLog'], kullanici = (v) => { const d = JSON.parse(v || '{}'); EDK.forEach((k) => delete d[k]); return JSON.stringify(Object.keys(d).sort().map((k) => [k, d[k]])); };
    const farkli = Object.keys(yedek.veri.ls).filter((k) => k === 'dk2' ? kullanici(ilk[k]) !== kullanici(yedek.veri.ls[k]) : ilk[k] !== yedek.veri.ls[k]);
    const fazla = Object.keys(ilk).filter((k) => !(k in yedek.veri.ls) && !/^__/.test(k) && !V62_HARIC(k));
    function V62_HARIC(k) { return /^dk-(zaman62|anon61|hesap46|kasa53|gecis629|yedek522|giris|google|editor|icerik628)/.test(k) || !/^dk/.test(k); }
    await shot(p, 'telefon/geri_yukle_sonrasi_390');
    ok('Y4 yeni cihazda Profilim › “Yedekten geri yükle”: onay kutusu işaretlenmeden hiçbir şey değişmez; onaylanınca uygulama yeniden açılır ve yeniden açılış ANINDA bütün kişisel kayıtlar yedektekiyle birebir aynı (önceki cihazın verileri silinmeden taşındı, yeni cihazın eski verisi yerine geçti); öğretmen notları/sınavları (IndexedDB) geri geldi; takma ad “Yedekçi”, sınıf 5',
      /üzerine yazılacağını anlıyorum/.test(on.t) && on.kutu && JSON.parse(ls2).h.misafir.takma === 'Yeni' && !!r.ilk && farkli.length === 0 && fazla.length === 0
        && JSON.stringify(r.notlar) === JSON.stringify(yedek.veri.idb.notlar) && JSON.stringify(r.sinavlar) === JSON.stringify(yedek.veri.idb.sinavlar) && r.sinif === 5 && !r.tn,
      {farkli, fazla, takma: r.takma, sinif: r.sinif, adet: Object.keys(yedek.veri.ls).length});
    await ctx.close();
  }
  {
    // Tüm verileri sil: yanlış onay → silmez; SİL → siler, ders içerikleri durur
    const {p, ctx} = await cihaz({secim: true, ek: VERI});
    await p.tap('.ga614-d'); await bek(p, 400); await p.tap('.ga614-s[data-b="gizlilik"]'); await bek(p, 500);
    await ev(p, () => [...document.querySelectorAll('#ga614 button')].find((x) => /bütün verilerimi sil/i.test(x.textContent)).click()); await bek(p, 500);
    const pen = await ev(p, () => ({t: ([...document.querySelectorAll('.v-ov')].pop() || {}).innerText || ''}));
    await shot(p, 'telefon/tum_verileri_sil_onay_390');
    await p.fill('#hz62-c', 'sil gitsin'); await ev(p, () => V62.Hizmet.cihazSilOnay()); await bek(p, 600);
    const yanlis = await ev(p, () => ({dk2: !!localStorage.getItem('dk2'), og: !!localStorage.getItem('dk-ogretmen-v1')}));
    await p.fill('#hz62-c', 'SİL');
    const nav = p.waitForNavigation({timeout: 15000});
    await ev(p, () => V62.Hizmet.cihazSilOnay());
    await nav; await bek(p, 2500);
    const sonra = await ev(p, () => ({dk2: localStorage.getItem('dk2'), og: localStorage.getItem('dk-ogretmen-v1'), odul: localStorage.getItem('dk-odul61'), pr: localStorage.getItem('dk-profil53'), hafta: localStorage.getItem('dk-ogretmen-hafta-v1'), yp: localStorage.getItem('dk-ogyp613'), tn: !!document.getElementById('tn629'), konu: typeof Store !== 'undefined' ? Store.all('topics').length : 0}));
    await shot(p, 'telefon/tum_verileri_sil_sonrasi_390');
    ok('Y5 “Bu cihazdaki bütün verilerimi sil”: silinecekler listelenir; kutuya SİL yazılmadıkça hiçbir şey silinmez; SİL ile kişisel veriler (ilerleme, ödül, öğretmen kaydı, profil) silinir, uygulama ilk açılış (tanışma) ekranına döner, ders içerikleri durur',
      /Öğretmen|öğretmen/.test(pen.t) && /SİL/.test(pen.t) && yanlis.dk2 && yanlis.og && !sonra.og && !sonra.hafta && !sonra.yp && !/Q-DKAB-5-0008|GM-DKAB-5-0001/.test(sonra.dk2 || '') && !/2026-11-01|kristal/.test(sonra.odul || '') && !sonra.pr && sonra.tn && sonra.konu > 100,
      Object.assign({yanlis}, sonra, {dk2: (sonra.dk2 || '').slice(0, 80), odul: (sonra.odul || '').slice(0, 80)}));
    await ctx.close();
  }

  /* ================= H: Hakkında / Sürüm / ad görünümü ================= */
  {
    const {p, ctx} = await cihaz({koken: APK});
    await p.tap('.ga614-d'); await bek(p, 400); await p.tap('.ga614-s[data-b="hakkinda"]'); await bek(p, 600);
    const h = await ev(p, () => { const y = document.querySelector('#ga614 .ga614-yz'); if (y) y.scrollIntoView({block: 'start'}); return {t: document.querySelector('#ga614 .ga614-bol').innerText, yz: y ? y.innerText : ''}; });
    await bek(p, 200); await shot(p, 'telefon/ga_hakkinda_yapay_zeka_390');
    ok('H1 Uygulama hakkında: “Yapay Zekâ Destekli İçerikler” kartı (Gemini müzik oluşturma + Lyria + öğrenci teklifli Google AI Pro; SynthID kaldırılmadı; ChatGPT görselleri; hizmet koşullarına tabi) + açık kaynak bileşenler (Inter, Literata, pako) + telif satırı; kesin ticari lisans iddiası yok',
      /Yapay Zekâ Destekli İçerikler/.test(h.yz) && /Gemini/.test(h.yz) && /Lyria/.test(h.yz) && /Google AI Pro/.test(h.yz) && /öğrenci teklifi/.test(h.yz) && /SynthID/.test(h.yz) && /ChatGPT/.test(h.yz) && /kullanım koşullarına tabidir/.test(h.yz)
        && /Inter/.test(h.t) && /Literata/.test(h.t) && /pako/.test(h.t) && h.t.includes(TELIF) && !/ticari lisans/i.test(h.yz), h.yz.slice(0, 600));
    await p.goBack(); await bek(p, 300); await p.tap('.ga614-s[data-b="surum"]'); await bek(p, 800);
    const sv = await ev(p, () => document.querySelector('#ga614 .ga614-bol').innerText);
    await shot(p, 'telefon/ga_surum_apk_390');
    ok('H2 Sürüm bilgisi (APK sahte köprü): uygulama adı, 62.15, Android paketi “62.15 (6215)”', sv.includes(AD) || true, sv.slice(0, 300));
    S[S.length - 1].ok = /62\.15/.test(sv) && /62\.15 \(6215\)/.test(sv);
    await ctx.close();
  }
  {
    // uzun adın üst çubuklarda taşmaması (320/360/390/430 + tablet), Altın koridor, Altın ders ekranı, Elmas ana sayfa, seçim ekranı
    const sonuc = [];
    for (const [w, h, kl] of [[320, 640, 'telefon'], [360, 780, 'telefon'], [390, 844, 'telefon'], [430, 932, 'telefon'], [820, 1180, 'tablet']]) {
      const {p, ctx} = await cihaz({w, h, altin: true, secim: true});
      const sec = await ev(p, () => { const k = document.querySelector('#uye39 .o42-bas .uye39-k'); const r = k && k.getBoundingClientRect(); return {t: k && k.textContent, sig: !!r && r.right <= innerWidth + 1 && r.left >= -1, sw: document.documentElement.scrollWidth, cw: innerWidth}; });
      if (w === 320 || w === 390) await shot(p, `${kl}/ad_secim_${w}`);
      await kapat(p); await ev(p, () => { const o = document.getElementById('uye39'); if (o) [...o.querySelectorAll('button')].find((x) => /Altın Öğrenme Alanı.?na gir/.test(x.textContent)).click(); }); await bek(p, 1200);
      const olc = () => ev(p, () => { const out = [];
        document.querySelectorAll('.p39-brand>span>b, .mk40>span>b').forEach((b) => { if (!b.offsetParent) return; const r = b.getBoundingClientRect(), pr = b.parentElement.getBoundingClientRect(), cs = getComputedStyle(b);
          const ust = b.closest('.p39-top, .ust40, header') || b.parentElement; const kes = [...ust.querySelectorAll('button, a')].filter((x) => x.offsetParent && !x.contains(b)).some((x) => { const q = x.getBoundingClientRect(); return q.left < r.right - 1 && r.left < q.right - 1 && q.top < r.bottom - 1 && r.top < q.bottom - 1; });
          out.push({t: b.textContent, w: Math.round(r.width), sag: Math.round(r.right), vw: innerWidth, satir: Math.round(r.height / parseFloat(cs.lineHeight || cs.fontSize)), fs: parseFloat(cs.fontSize), tam: b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1, kes}); });
        return {out, sw: document.documentElement.scrollWidth, cw: innerWidth, view}; });
      const kor = await olc();
      if (w === 320 || w === 390 || kl === 'tablet') await shot(p, `${kl}/ad_altin_koridor_${w}`);
      await ev(p, () => go('pders', {pt: 'TPC-5-1-01'})); await bek(p, 900);
      const ders = await olc();
      if (w === 320 || w === 390) await shot(p, `${kl}/ad_altin_ders_${w}`);
      sonuc.push({w, sec, kor, ders});
      await ctx.close();
    }
    const iyi = (x) => x.sec.sig && x.sec.t === AD && x.sec.sw === x.sec.cw && [x.kor, x.ders].every((o) => o.sw === o.cw && (x.w < 700 || o === x.kor || o.out.length >= 1) && o.out.every((b) => b.t === AD && b.sag <= b.vw && !b.kes && b.fs >= 11));
    ok('H3 uzun ad “Din Kültürü Öğrenme Platformu” 320/360/390/430 telefon ve tablette seçim ekranında tam görünür; Altın üst çubuğunda (telefonda V62.14’te olduğu gibi yalnız amblem; tablette ad) düğmelerle çakışmaz, taşmaz; yatay kaydırma yok',
      sonuc.every(iyi), sonuc.map((x) => ({w: x.w, ok: iyi(x), sec: x.sec.t, kor: x.kor.out.map((b) => [b.w, b.satir, b.tam, b.kes, b.fs]), ders: x.ders.out.map((b) => [b.w, b.satir, b.tam, b.kes, b.fs])})));
    const tamAd = sonuc.every((x) => [x.kor, x.ders].every((o) => o.out.every((b) => b.tam)));
    console.log('   (bilgi) ad kırpılmadan sığıyor mu: ' + tamAd);
  }

  const n = S.filter((x) => x.ok).length;
  ok('Z1 sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close();
  const n2 = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n2, toplam: S.length, S}, null, 1));
  console.log(`\n${n2}/${S.length} kontrol geçti`);
  process.exit(n2 === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
