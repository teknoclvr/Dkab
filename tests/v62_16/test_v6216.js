// V62.16 testleri (depo kökünden): node tests/v62_16/test_v6216.js — ekran görüntüleri ve sonuç docs/V62.16_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR. APK davranışı APK adresi
// (appassets kökeni) + SAHTE DKAndroid köprüsüyle benzetilir: köprü sayfanın gönderdiği {tur:'reklam', goster} iletilerini kaydeder.
// Gerçek AdMob reklamı (SDK, ağ, görünüm) burada ÇALIŞMAZ ve denenmez; yalnız sayfanın reklam alanı kararını ve Android
// kaynak/yapılandırma dosyalarını denetler. Bütün dış istekler kaydedilir ve engellenir.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.16.html', F15 = 'surumler/din-kulturu-platformu-v62.15.html';
const SH = path.join(ROOT, 'docs', 'V62.16_ekran'); fs.mkdirSync(SH, {recursive: true});
const WEB = 'https://dkab-deneme.test', APK = 'https://appassets.androidplatform.net';
const S = [], HATA = [], AG = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 1400) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');
const AD = 'Din Kültürü Öğrenme Platformu';
const ALICI = ['report.clvr', ['gmail', 'com'].join('.')].join('@');
const REKLAM_ALAN = /googlesyndication|doubleclick|googleadservices|admob|adservice\.google|pagead|ca-app-pub/i;
const GIZ_B = ['Kısaca', 'Uygulama ve geliştirici bilgileri', 'Hangi veriler işleniyor?', 'Veriler nerede saklanıyor?', 'İnternet bağlantısı ve içerik güncellemeleri',
  'Reklamlar (yalnız Android uygulaması)', 'Sorun bildirimi ve e-posta ile iletişim', 'Bildirimler ve izinler', 'Verilerin saklanma süresi ve silinmesi', 'Kullanıcı hakları ve iletişim'];

(async () => {
  /* ================= A: dosya denetimleri ================= */
  const h16 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h15 = AC(fs.readFileSync(path.join(ROOT, F15), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s16 = seeds(h16), s15 = seeds(h15); const fark = Object.keys(s15).filter((k) => s15[k] !== s16[k]);
  const degisen = cp.execSync('git status --porcelain surumler/ apk/ kaynaklar/ tools/v42/muzik tools/v60/muzik tools/v50/gorsel', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.16|lisans-envanteri/.test(x));
  const PIN = (fs.readFileSync(path.join(ROOT, 'tools/v62_6/build626.py'), 'utf8').match(/assert '(\d{6})' not in h/) || [])[1];
  const MEDYA = Object.keys(s16).filter((k) => /^(m42-|g50-)/.test(k));
  ok('A1 sürüm V62.16, index.html aynı; bütün veri blokları (ders içeriği, oyunlar, yıllık plan, Merak, 7 müzik, 2 görsel) V62.15 ile bayt bayt aynı; eski sürüm dosyaları/APK\'lar değişmedi; HTML\'de PIN, açık gmail adresi, özel anahtar, web reklam kodu ve AdMob kimliği yok',
    /V31\.VER="V62\.16"/.test(h16) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && fark.length === 0
      && Object.keys(s16).length === Object.keys(s15).length && MEDYA.length === 9 && degisen.length === 0 && !!PIN && !h16.includes(PIN) && !/@gmail\.com/.test(h16) && !/PRIVATE KEY/.test(h16)
      && !/googlesyndication|adsbygoogle|doubleclick\.net|ca-app-pub-/.test(h16),
    {blok: Object.keys(s16).length, fark, degisen});
  const giz = (() => { const m = h16.match(/V62\.Gizlilik5 = \{URL: "[^"]*", METIN: ("(?:[^"\\]|\\.)*")/); return m ? JSON.parse(m[1]) : ''; })();
  const web = fs.readFileSync(path.join(ROOT, 'gizlilik.html'), 'utf8'), web2 = fs.readFileSync(path.join(ROOT, 'yayin/gizlilik-sitesi/index.html'), 'utf8');
  const duz = (t) => t.replace(/<[^>]+>/g, ' ').replace(/%%RAPOR%%/g, ALICI).replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const h2 = (t) => [...t.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1].replace(/^\d+\.\s*/, ''));
  const h2sil = (t) => t.replace(/<h2>[^<]*<\/h2>/g, ' ');
  const gizDuz = duz(h2sil(giz.replace(/#veri625/g, ''))), webGovde = duz(h2sil((web.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [, web])[1]));
  const cumle = (t) => t.split(/(?<=[.!?:])\s+/).map((x) => x.trim()).filter((x) => x.length > 25);
  const farkC = cumle(gizDuz).filter((x) => !webGovde.includes(x) && !/Ayarlar › Verilerim\.?$/.test(x));
  const REK = ['AdMob', 'Google Mobile Ads SDK', 'çocuklara yönelik', 'rıza yaşının altındaki kullanıcı', '“G” (genel izleyici)', 'IP adresi', 'reklamla etkileşimler', 'tanılama bilgileri',
    'reklam kimliği iznini kaldırmıştır', 'yeniden pazarlama', 'Web sürümünde reklam', 'reklam alanı hiç görünmez', 'Dersler, testler, oyunlar, Kur\'an-ı Kerim, sureler ve dualar'];
  ok('A2 gizlilik politikası (uygulama içi = iki web sayfası): “Kısaca” + 9 başlık, yeni 5. bölüm “Reklamlar (yalnız Android uygulaması)”; AdMob, çocuğa yönelik işaretler, G derecesi, işlenen veri türleri (IP, etkileşim, tanılama, cihaz/uygulama bilgisi), reklam kimliği kaldırıldı, reklamsız bölümler, web reklamsız yazılı; “reklam yoktur” eski ifadeleri yok; uygulama içi cümlelerin hepsi web sayfasında',
    h2(giz).join('|') === GIZ_B.join('|') && h2(web).join('|') === GIZ_B.join('|') && h2(web2).join('|') === GIZ_B.join('|') && REK.every((x) => giz.includes(x) && web.includes(x) && web2.includes(x))
      && !/reklam, satın alma ve ücretli içerik yoktur|reklam ya da izleme hizmeti yoktur/.test(giz + web) && farkC.length === 0,
    {app: h2(giz), eksik: REK.filter((x) => !giz.includes(x) || !web.includes(x)), farkC: farkC.slice(0, 3)});
  const kk = (() => { const m = h16.match(/V62\.Kosullar = \{TARIH: [^}]*?METIN: ("(?:[^"\\]|\\.)*")/); return m ? JSON.parse(m[1]) : ''; })();
  const kkWeb = fs.readFileSync(path.join(ROOT, 'kullanim-kosullari.html'), 'utf8');
  ok('A3 kullanım koşulları (uygulama içi + web): üçüncü taraf reklamları maddesi (AdMob, reklam içeriği reklamverenlere ait, Uygulamanın onayı değil, reklamveren sorumluluğu); Hakkında: “reklam yoktur” cümlesi yok, Reklamlar kartı var',
    [kk, kkWeb].every((t) => /Üçüncü taraf reklamları/.test(t) && /AdMob/.test(t) && /önerildiği ya da onaylandığı anlamına gelmez/.test(t) && /ilgili reklamverenler sorumludur/.test(t))
      && !/Hesap, giriş, reklam ve satın alma yoktur/.test(h16) && /kart\('Reklamlar \(Android uygulaması\)'/.test(h16), {});
  const AND = path.join(ROOT, 'android/app');
  const yorumsuz = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
  const man = fs.readFileSync(path.join(AND, 'src/main/AndroidManifest.xml'), 'utf8'), gr = yorumsuz(fs.readFileSync(path.join(AND, 'build.gradle.kts'), 'utf8'));
  const rj = yorumsuz(fs.readFileSync(path.join(AND, 'src/main/java/tr/dkab/platform/Reklam.java'), 'utf8'));
  const ma = yorumsuz(fs.readFileSync(path.join(AND, 'src/main/java/tr/dkab/platform/MainActivity.java'), 'utf8'));
  const ayar = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/v62_16/reklam.json'), 'utf8'));
  const bag = [...gr.matchAll(/implementation\("([^"]+)"\)/g)].map((m) => m[1]);
  const kaldir = [...man.matchAll(/<uses-permission android:name="([^"]+)" tools:node="remove" \/>/g)].map((m) => m[1]);
  ok('A4 Android yapılandırması: reklam.json yalnız Google TEST kimlikleri (gerçek reklam onayı kapalı); bağımlılık yalnız androidx.webkit + play-services-ads 25.6.0 (aracılık/UMP/başka reklam SDK\'sı yok); derleme gerçek kimliği onaysız reddeder; manifest AD_ID ve Ad Services izinlerini kaldırır; uygulama kimliği yer tutucuyla',
    ayar.uygulamaKimligi === 'ca-app-pub-3940256099942544~3347511713' && ayar.bannerBirimi === 'ca-app-pub-3940256099942544/6300978111' && ayar.gercekReklamOnay === false
      && bag.sort().join() === ['androidx.webkit:webkit:1.12.1', 'com.google.android.gms:play-services-ads:25.6.0'].sort().join() && !/mediation|user-messaging-platform|unity|applovin|facebook|ironsource/i.test(gr)
      && /gercekReklamOnay"\] != true/.test(gr) && /throw GradleException/.test(gr)
      && ['com.google.android.gms.permission.AD_ID', 'android.permission.ACCESS_ADSERVICES_AD_ID', 'android.permission.ACCESS_ADSERVICES_ATTRIBUTION', 'android.permission.ACCESS_ADSERVICES_TOPICS'].every((p) => kaldir.includes(p))
      && /com\.google\.android\.gms\.ads\.APPLICATION_ID"\s*android:value="\$\{admobUygulama\}"/.test(man), {bag, kaldir});
  ok('A5 Reklam.java: istekten önce TFCD=TRUE, TFUA=TRUE, en yüksek içerik derecesi G; yalnız sabit küçük banner (AdSize.BANNER); geçiş/ödüllü/açılış/yerel reklam yok; yüklenmeden alan GONE, hata kullanıcıya gösterilmez; SDK ilk “goster” isteğinde başlatılır; köprü iletisi “reklam”; yaşam döngüsü pause/resume/destroy',
    /setTagForChildDirectedTreatment\(RequestConfiguration\.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE\)/.test(rj) && /setTagForUnderAgeOfConsent\(RequestConfiguration\.TAG_FOR_UNDER_AGE_OF_CONSENT_TRUE\)/.test(rj)
      && /setMaxAdContentRating\(RequestConfiguration\.MAX_AD_CONTENT_RATING_G\)/.test(rj) && rj.indexOf('setRequestConfiguration') < rj.indexOf('MobileAds.initialize')
      && /AdSize\.BANNER/.test(rj) && !/InterstitialAd|RewardedAd|RewardedInterstitialAd|AppOpenAd|NativeAd|AdLoader/.test(rj) && /setVisibility\(View\.GONE\)/.test(rj)
      && /onAdFailedToLoad/.test(rj) && !/Toast|AlertDialog/.test(rj) && /"reklam"\.equals\(tur\)/.test(ma) && /reklam\.durakla\(\)/.test(ma) && /reklam\.surdur\(\)/.test(ma) && /reklam\.bitir\(\)/.test(ma)
      && !/MobileAds\.initialize/.test(ma), {});
  const mm = path.join(AND, 'build/intermediates/merged_manifest/release/processReleaseMainManifest/AndroidManifest.xml');
  if (fs.existsSync(mm)) {
    const m = fs.readFileSync(mm, 'utf8'), perm = [...m.matchAll(/uses-permission android:name="([^"]+)"/g)].map((x) => x[1]);
    ok('A6 birleşik manifest (son derleme): AD_ID / ACCESS_ADSERVICES_* izinleri YOK; tehlikeli izin yok (konum, kamera, mikrofon, rehber, depolama, telefon)',
      !perm.some((p) => /AD_ID|ADSERVICES/.test(p)) && !perm.some((p) => /LOCATION|CAMERA|RECORD_AUDIO|CONTACTS|STORAGE|READ_PHONE|MEDIA_/.test(p)), perm);
  } else ok('A6 birleşik manifest bulunamadı (Android derlemesi yapılmadı)', false);

  /* ================= tarayıcı ================= */
  const b = await chromium.launch();
  const BODY = fs.readFileSync(path.join(ROOT, F)), BODY15 = fs.readFileSync(path.join(ROOT, F15));
  const PR = (sinif) => JSON.stringify({v: 1, h: {misafir: {takma: 'Deneme', sinif, t: '2026-12-01T10:00:00.000Z'}}});
  const bek = (p, ms) => p.waitForTimeout(ms);
  const ev = (p, f, a) => p.evaluate(f, a);
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, altin: false, secim: false, koken: APK, ag: AG, ek: {}, body: BODY}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    const URLX = o.koken + (o.koken === APK ? '/assets/index.html' : '/index.html');
    await ctx.route(() => true, (r) => {
      const q = r.request(), u = q.url();
      if (u === URLX && q.method() === 'GET') return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: o.body});
      o.ag.push({u: u.slice(0, 160), m: q.method()});
      if (u.startsWith(o.koken + '/')) return r.fulfill({status: 204, headers: {date: new Date().toUTCString()}, body: ''});
      return r.abort('internetdisconnected');
    });
    const ls = Object.assign({'dk-lite': '0', 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-ptema43': 'gece', 'dk-theme': 'dark',
      'dk-deneyim39': JSON.stringify({son: o.altin ? 'premium' : 'normal', hatirla: !o.secim}), 'dk-profil53': PR(5),
      'dk-ogretmen-v1': JSON.stringify({classes: [{g: 5, py: '2026'}], active: '5|2026'})}, o.ek);
    await ctx.addInitScript(([ls, apk]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); }
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
      if (!apk) return;
      const dl = []; window.__giden = []; const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      window.DKAndroid = {postMessage(m) { const x = JSON.parse(m); x.__t = performance.now(); window.__giden.push(x);
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: true, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (/^merak-(durum|ayar|izin)$/.test(x.tur)) yan({tur: 'merak-durum', acik: true, saat: 8, dakika: 0, id: 'MK-091', gun: '2026-12-15', izin: true, sdk: 34});
        if (x.tur === 'cihaz') yan({tur: 'cihaz', ok: true, android: '16', sdk: 36, model: 'Deneme Telefon X1', paket: '62.16 (6216)'});
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [ls, o.koken === APK]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(URLX);
    await p.waitForFunction(() => window.V62 && V62.Genel && typeof draw === 'function' && !document.getElementById('boot36'), null, {timeout: 60000});
    await bek(p, 900);
    if (!o.secim) await ev(p, () => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} });
    return {p, ctx};
  };
  const durum = (p) => ev(p, () => { const r = (window.__giden || []).filter((x) => x.tur === 'reklam'); return {son: r.length ? r[r.length - 1].goster : null, n: r.length, view, uygun: V62.Reklam.uygun(), neden: V62.Reklam.neden()}; });
  const adim = async (p, ad, f, a, ms) => { await ev(p, f, a); await bek(p, ms || 700); const d = await durum(p); return Object.assign({ad}, d); };

  /* ================= R: reklam alanı kararı (APK) ================= */
  {
    const {p, ctx} = await cihaz({secim: true});
    const sonuc = [];
    sonuc.push(Object.assign({ad: 'mod seçim ekranı', bek: true}, await durum(p)));
    sonuc.push(Object.assign({bek: false}, await adim(p, 'Genel Ayarlar (seçim ekranı üstünde)', () => V62.Genel.ac())));
    sonuc.push(Object.assign({bek: true}, await adim(p, 'Genel Ayarlar kapandı', () => { V62.Genel.kapat ? V62.Genel.kapat() : history.back(); })));
    sonuc.push(Object.assign({bek: true}, await adim(p, 'Elmas ana sayfa', () => { V39.secim(false); go('home'); }, null, 900)));
    await p.screenshot({path: path.join(SH, 'reklam_elmas_ana.png')});
    sonuc.push(Object.assign({bek: false}, await adim(p, 'ana sayfada arama alanına yazma (klavye)', () => { const i = document.querySelector('#app input[type=search], #app input[type=text], #app input:not([type])'); if (i) i.focus(); else go('search'); })));
    sonuc.push(Object.assign({bek: true}, await adim(p, 'odak bırakıldı', () => { document.activeElement && document.activeElement.blur(); go('home'); }, null, 900)));
    for (const [ad, r, a] of [['konu anlatımı', 'topic', {t: 'TPC-5-1-01'}], ['Kendini Dene (test)', 'dene'], ['Pekiştir', 'pek'], ['oyunlar', 'games'], ['Sureler ve Dualar (Kur\'an)', 'sd'],
      ['Merak Köşesi', 'merak627'], ['Bilgi Atlası', 'atlas57'], ['Profilim', 'profil46'], ['Ayarlar', 'ayar47'], ['Sınıflar', 'classes']]) {
      sonuc.push(Object.assign({bek: false}, await adim(p, ad, (x) => go(x[0], x[1] || {}), [r, a])));
    }
    sonuc.push(Object.assign({bek: true}, await adim(p, 'Elmas ana sayfaya dönüş', () => go('home'))));
    sonuc.push(Object.assign({bek: false}, await adim(p, 'ana sayfada açılan pencere (sorun bildir)', () => V62.Sorun.ac({modul: 'deneme'}))));
    sonuc.push(Object.assign({bek: true}, await adim(p, 'pencere kapandı', () => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} go('home'); }, null, 1100)));
    sonuc.push(Object.assign({bek: false}, await adim(p, 'Öğretmen Modu', () => { V36.ss(V36.SK, '1'); go('ogretmen'); }, null, 1000)));
    sonuc.push(Object.assign({bek: false}, await adim(p, 'Öğretmen Modu › Araçlar', () => { try { OGRT.S().tab = 'diger'; OGRT.render(); } catch (x) {} })));
    sonuc.push(Object.assign({bek: true}, await adim(p, 'öğretmenden Elmas ana sayfaya', () => { V50.Mod.gec('elmas'); go('home'); }, null, 1200)));
    /* Altın'a ilk girişte ödül kutlama penceresi (.v-ov) açılabilir: açıkken reklam alanı KAPALI olmalı, kapatılınca açılmalı */
    { const d = await adim(p, 'Altın ana ekranı ilk giriş (ödül kutlama penceresi açıksa kapalı)', () => { V42.gec('premium'); go('pdunya'); }, null, 1400);
      d.pencere = await ev(p, () => [...document.querySelectorAll('.v-ov')].filter(V62.Reklam.gorunur).map((e) => e.innerText.slice(0, 40).replace(/\s+/g, ' ')));
      sonuc.push(Object.assign({bek: d.pencere.length === 0}, d)); }
    sonuc.push(Object.assign({bek: true}, await adim(p, 'Altın ana ekranı (koridor; pencere kapandı)', () => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov').forEach((e) => e.remove()); go('pdunya'); }, null, 1400)));
    await p.screenshot({path: path.join(SH, 'reklam_altin_ana.png')});
    for (const [ad, r, a] of [['Altın sınıf merkezi', 'psinif', {pg: 5}], ['Altın ders', 'pders', {pt: 'TPC-5-1-01'}], ['Altın Oyun Dünyası', 'poyun'], ['Altın ünite', 'punite', {pg: 5, pu: 'ULK-DKAB-5-01'}]]) {
      sonuc.push(Object.assign({bek: false}, await adim(p, ad, (x) => go(x[0], x[1] || {}), [r, a], 900)));
    }
    sonuc.push(Object.assign({bek: true}, await adim(p, 'Altın ana ekranına dönüş', () => { try { for (let i = 0; i < 6 && UI._stack && UI._stack.length; i++) UI.close(); } catch (e) {} go('pdunya'); }, null, 1200)));
    sonuc.push(Object.assign({bek: false}, await adim(p, 'sayfa arka plana', () => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => true}); document.dispatchEvent(new Event('visibilitychange')); })));
    const yanlis = sonuc.filter((x) => x.son !== x.bek);
    ok('R1 APK: reklam alanı YALNIZ mod seçim ekranı, Elmas ana sayfa ve Altın ana ekranında açık (goster:true); ders, test, Pekiştir, oyunlar, Sureler ve Dualar, Merak, Atlas, Profilim, Ayarlar, Sınıflar, Altın ders/sınıf/ünite/oyun, Öğretmen Modu, açık pencere, Genel Ayarlar, klavye/yazı alanı ve arka planda kapalı',
      yanlis.length === 0, yanlis.length ? yanlis : sonuc.map((x) => x.ad + '=' + x.son));
    const n = await ev(p, () => (window.__giden || []).filter((x) => x.tur === 'reklam').length);
    ok('R2 APK: köprüye yalnız durum değişince ileti gider (gereksiz tekrar yok); iletide yalnız {tur, goster} (kişisel bilgi yok)',
      n <= sonuc.length * 2 + 4 && await ev(p, () => (window.__giden || []).filter((x) => x.tur === 'reklam').every((x) => Object.keys(x).filter((k) => k !== '__t').sort().join() === 'goster,tur')), {n, adim: sonuc.length});
    await ctx.close();
  }
  /* geçişte reklam alanı gizlenmesi gereken ekranda gecikmeden kapanır */
  {
    const {p, ctx} = await cihaz({});
    await bek(p, 900);
    const t = await ev(p, async () => {
      const sl = (ms) => new Promise((r) => setTimeout(r, ms));
      const once = (window.__giden || []).filter((x) => x.tur === 'reklam').slice(-1)[0];
      const t0 = performance.now(); go('topic', {t: 'TPC-5-1-01'}); const t1 = performance.now(); await sl(400);
      const kap = (window.__giden || []).filter((x) => x.tur === 'reklam' && x.__t >= t0 && x.goster === false)[0];
      return {once: once && once.goster, cizim: Math.round(t1 - t0), gecikme: kap ? Math.round(kap.__t - t1) : null};
    });
    ok('R3 APK: ana sayfadan derse geçişte reklam alanı kapatma iletisi ders ekranı çizilir çizilmez gider (go() dönmeden ya da en geç 20 ms içinde; zamanlayıcı beklemesi yok)', t.once === true && t.gecikme !== null && t.gecikme <= 20, t);
    await ctx.close();
  }
  /* ================= W: web sürümü ================= */
  {
    const ag = [];
    const {p, ctx} = await cihaz({koken: WEB, ag, secim: true});
    await ev(p, async () => { const sl = (ms) => new Promise((r) => setTimeout(r, ms)); V39.secim(false); go('home'); await sl(600); V42.gec('premium'); go('pdunya'); await sl(900); V42.gec('normal'); go('home'); await sl(600); });
    await bek(p, 6500);
    const d = await ev(p, () => ({sayac: V62.Reklam.sayac, kopru: typeof window.DKAndroid, apk: V62.Reklam.apk()}));
    const dis = ag.filter((x) => !x.u.startsWith(WEB + '/'));
    ok('W1 web sürümü: reklam modülü hiçbir şey göndermez (köprü yok), reklam isteği yok; dış istek yalnız içerik manifesti',
      d.sayac === 0 && d.apk === false && !ag.some((x) => REKLAM_ALAN.test(x.u)) && dis.every((x) => /icerik\/manifest\.json/.test(x.u)), {d, dis: dis.map((x) => x.u)});
    await ctx.close();
  }
  {
    const ok0 = AG.filter((x) => REKLAM_ALAN.test(x.u));
    ok('W2 APK benzetiminde sayfanın kendisi hiçbir reklam sunucusuna istek yapmaz (reklamı yalnız Android SDK yükler)', ok0.length === 0, ok0);
  }

  /* ================= O: öğretmen üst çubuğu ================= */
  {
    const sonuc = [];
    for (const w of [360, 390, 430, 800]) {
      const {p, ctx} = await cihaz({w, koken: WEB});
      await ev(p, () => { V36.ss(V36.SK, '1'); go('ogretmen'); }); await bek(p, 1200);
      const r = await ev(p, () => {
        const top = document.querySelector('header.top'); if (!top) return null;
        const br = top.querySelector('.brand'), lg = br && br.querySelector('.logo'), cs = getComputedStyle(br);
        const ic = [...top.querySelectorAll(':scope > button.iconbtn, :scope > .iconbtn')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect());
        const b = br.getBoundingClientRect(), l = lg ? lg.getBoundingClientRect() : null;
        const rng = document.createRange(); rng.selectNodeContents(br); const tr = [...rng.getClientRects()];
        const metinGenis = Math.max(0, ...tr.map((x) => x.right)) - b.left;
        const cak = ic.some((x) => x.left < b.right - 1) || ic.some((x, i) => ic.some((y, j) => i < j && x.right > y.left + 1 && x.left < y.right - 1));
        return {fs: parseFloat(cs.fontSize), br: [Math.round(b.left), Math.round(b.right)], logo: l ? [Math.round(l.width), Math.round(l.height)] : null, metinSag: Math.round(metinGenis), ic: ic.length, cak, aria: br.getAttribute('aria-label'), sw: document.documentElement.scrollWidth, vw: innerWidth};
      });
      if (w === 390 || w === 800) await p.screenshot({path: path.join(SH, `ogretmen_ust_${w}.png`), clip: {x: 0, y: 0, width: w, height: 110}});
      sonuc.push(Object.assign({w}, r));
      await ctx.close();
    }
    const iyi = (x) => x && x.fs === 0 && x.logo && x.logo[0] >= 20 && x.ic >= 4 && !x.cak && x.aria === 'Ana sayfa' && x.sw === x.vw && x.br[1] - x.br[0] <= 60;
    ok('O1 Öğretmen Modu üst çubuğu (360/390/430/tablet 800): uygulama adı yazısı gizli, amblem görünür, “Ana sayfa” erişilebilir adı duruyor; ses/arama/ayar/tema simgeleriyle çakışma ve yatay taşma yok',
      sonuc.every(iyi), sonuc);
    // Elmas üst çubuğu V62.15 ile aynı (yalnız öğretmen ekranı değişti)
    const olc = async (body) => { const {p, ctx} = await cihaz({koken: WEB, body}); await ev(p, () => go('home')); await bek(p, 700);
      const r = await ev(p, () => { const br = document.querySelector('header.top .brand'); if (!br) return null; const c = getComputedStyle(br), q = br.getBoundingClientRect(); return [c.fontSize, Math.round(q.width), Math.round(q.height)]; }); await ctx.close(); return r; };
    const e16 = await olc(BODY), e15 = await olc(BODY15);
    ok('O2 Elmas üst çubuğu (ad yazısı) V62.15 ile aynı ölçüde', JSON.stringify(e16) === JSON.stringify(e15), {e16, e15});
  }

  ok('Z1 sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close();
  const n2 = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n2, toplam: S.length, S}, null, 1));
  console.log(`\n${n2}/${S.length} kontrol geçti`);
  process.exit(n2 === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
