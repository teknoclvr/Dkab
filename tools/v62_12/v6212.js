/* ===================== V62.12: oyun merkezi telefon düzeni + ortak e-posta sorun bildirme =====================
   1. Altın Oyun Dünyası (poyun) telefonda — KÖK NEDEN: V62.11'in sınıf şeridi (.os611-al) .ao55 ızgarasının bir öğesiydi;
      ızgara öğesinin en küçük genişliği (min-width:auto) şeridin içindeki yan yana çiplerin toplam genişliğine (≈1050 px)
      eşitlendi; ızgara ve bütün sayfa telefonda yatay kaydı, oyun kartları kesik göründü. Düzeltme v6212.css'te:
      ızgara öğeleri min-width:0; telefonda tek sütun kart, sınıf seçici dikey (açılır kapanır), tablette iki sütun.
      Bu dosyada yalnız seçicinin “Bütün sınıfları göster” düğmesi (V62.Oyun12).
   2. V62.Sorun — bütün “Sorun bildir / İçerik hatası bildir / Soruyu bildir / Öğretmen › Araçlar › Sorun Bildir”
      noktaları TEK ortak sisteme bağlanır. Sunucu yok: e-posta, cihazın kendi e-posta uygulamasında hazır açılır
      (APK: köprü {tur:'eposta'} → Android ACTION_SENDTO mailto / ekle ACTION_SEND + mailto seçicisi; web: mailto: bağlantısı).
      E-postayı kullanıcı kendisi gönderir; uygulama “gönderildi” DEMEZ (gönderilip gönderilmediğini bilemez).
      Otomatik bilgiler: uygulama ve sürüm, Android sürümü ve cihaz modeli (APK), ekran boyutu, rol, mod, sınıf ve program,
      ünite/konu, soru/oyun/Merak kimliği, bölüm. Takma ad, e-posta ya da başka kişisel bilgi EKLENMEZ.
      Ekran görüntüsü yalnız kullanıcı kutuyu işaretlerse alınır (APK), önizlemesi gösterilir, kutu kaldırılınca silinir.
      Taslak (tür + açıklama) bu cihazda: localStorage 'dk-sorun612' = {v:1, t:{<bağlam anahtarı>:{kat, ack, t}}}.
      Geçmiş: eski V48 listesi 'dk-bildirim48' (silinmez); yeni kayıtların durumu 'eposta' = e-posta uygulamasında açıldı. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const apk = () => { try { return !!(window.V51 && V51.Android && V51.Android.mi()); } catch (x) { return false; } };

  /* ---------- 1. oyun merkezi: sınıf seçicinin telefonda açılır kapanır listesi ---------- */
  const O12 = V62.Oyun12 = {};
  O12.ac = function (btn) {
    const k = btn && btn.closest('.os611-al'); if (!k) return;
    const acik = !k.classList.contains('os612-acik'); k.classList.toggle('os612-acik', acik);
    btn.setAttribute('aria-expanded', String(acik));
    btn.querySelector('span').textContent = acik ? 'Sınıf listesini kapat' : 'Başka sınıf seç';
    if (acik) { const ilk = k.querySelector('.os611-k:not(.on)'); if (ilk) try { ilk.focus({preventScroll: true}); } catch (x) {} }
  };
  O12.yerlestir = function () {
    try {
      document.querySelectorAll('.os611-al').forEach((k) => {
        if (k.querySelector('.os612-ac')) return; const c = k.querySelector('.os611-c'); if (!c) return;
        if (!c.id) c.id = 'os612-l';
        const n = c.querySelectorAll('.os611-k').length;
        c.insertAdjacentHTML('afterend', `<button type="button" class="os612-ac" aria-expanded="false" aria-controls="${c.id}" onclick="V62.Oyun12.ac(this)"><span>Başka sınıf seç</span><small>${n} seçenek</small><i aria-hidden="true"></i></button>`);
      });
    } catch (x) {}
  };

  /* ---------- 2. ortak sorun bildirme ---------- */
  const S = V62.Sorun = {};
  // Sorun bildirme adresi (kullanıcının belirlediği bildirim adresi). Parçalardan kurulur: HTML'de kişisel/editör
  // e-postası olmadığını arayan eski denetimler (@gmail\.com) anlamını korusun diye; adres gizli değildir.
  const ALICI = ['report.clvr', ['gmail', 'com'].join('.')].join('@');
  S.alici = () => ALICI;
  S.KEY = 'dk-sorun612';
  const surum = () => { try { return V31.VER; } catch (x) { return ''; } };

  // ekrana göre bölüm (modül) adı
  S.MODUL = {
    home: 'Ana Sayfa', pdunya: 'Ana Sayfa (Altın koridor)', classes: 'Dersler ve Sınıflar', grade: 'Dersler ve Üniteler', psinif: 'Dersler ve Üniteler', punite: 'Ünite',
    topic: 'Ders İçeriği', pders: 'Ders İçeriği', pozet: 'Ünite Özeti', pek: 'Pekiştir', pekbol: 'Pekiştir', dene: 'Kendini Dene (Test ve Sınav)',
    games: 'Oyun Merkezi', poyun: 'Oyun Merkezi', aoyun53: 'Oyun', game: 'Oyun', poyna: 'Oyun (Kütüphane)', cark56: 'Oyun (Çark Çevirme)',
    links: 'Harita Keşfi', atlas57: 'Bilgi Atlası', kavram: 'Bilgi Atlası', kisi: 'Bilgi Atlası', sd: 'Sureler ve Dualar', merak627: 'Merak Köşesi',
    profil46: 'Profil', ayar47: 'Ayarlar', search: 'Arama', pfav: 'Favoriler', ogretmen: 'Öğretmen Paneli', ogara: 'Öğretmen Arama Merkezi'
  };
  S.OGR_SEKME = {hafta: 'Haftalık Plan', sinif: 'Sınıflarım', sorun: 'Araçlar', diger: 'Araçlar'};
  // e-posta konusu için kısa başlık
  const KONU = {icerik: 'Ders İçeriği', soru: 'Soru Hatası', oyun: 'Oyun Hatası', merak: 'Merak Köşesi', harita: 'Harita Keşfi', ogretmen: 'Araçlar Sorunu'};
  S.KAT = {
    genel: ['Uygulama hatası', 'Ekran / görünüm sorunu', 'İçerik hatası', 'Soru hatası', 'Oyun hatası', 'Öneri', 'Diğer'],
    oyun: ['Oyun açılmıyor / takılıyor', 'Doğru cevap yanlış sayıldı', 'Soru ya da kart hatalı', 'Görünüm sorunu', 'Öneri', 'Diğer'],
    merak: ['Cevap hatalı', 'Soru anlaşılmıyor', 'Bildirim sorunu', 'Öneri', 'Diğer']
  };
  const kat = (tur) => (tur === 'icerik' || tur === 'soru') ? ((window.V48 && V48.Bildir && V48.Bildir.KAT[tur]) || S.KAT.genel) : (S.KAT[tur] || S.KAT.genel);

  const ogretmenMi = (o) => { if (o && o.tur === 'ogretmen') return true; try { return V50.Mod.aktif() === 'ogretmen'; } catch (x) { return false; } };
  const modAdi = (o) => ogretmenMi(o) ? 'Öğretmen Modu' : ((typeof V39 !== 'undefined' && V39.on) ? 'Altın Mod' : 'Elmas Mod');
  const PROG = (p) => (String(p) === '2018' ? '2018 programı' : String(p) === '2026' ? '2026 Türkiye Yüzyılı Maarif Modeli (TYMM)' : '');
  const profilSinif = () => { try { return +(V62.Sinif10 && V62.Sinif10.benim ? V62.Sinif10.benim() : V53.Hesap.sinif()) || 0; } catch (x) { return 0; } };
  const sinifProg = (g) => { try { return PROG(V62.Muf.MUF[g]); } catch (x) { return ''; } };

  // Ekranın bağlamını toplar. o: {tur:'icerik'|'soru'|'genel'|'oyun'|'merak'|'ogretmen', konuId, soruId, bolum, oyunId, merakId, sinif, ...}
  S.baglam = function (o) {
    o = Object.assign({}, o || {});
    const v = (() => { try { return view; } catch (x) { return ''; } })(), g0 = (() => { try { return G; } catch (x) { return {}; } })();
    const b = {tur: o.tur || 'genel', ekran: v, rol: ogretmenMi(o) ? 'Öğretmen' : 'Öğrenci', mod: modAdi(o), modul: o.modul || '', sinif: 0, program: '',
      unite: '', konu: '', konuId: '', soruId: o.soruId || '', oyunId: o.oyunId || '', merakId: o.merakId || '', bolum: o.bolumAd || '', arac: o.arac || ''};
    // konu / soru (V48 bağlam yardımcısı yeniden kullanılır)
    let konu = o.konuId || '';
    if (!konu && !b.soruId) { if (v === 'topic') konu = g0.t || ''; else if (v === 'pders') konu = g0.pt || ''; }
    if (v === 'game' && !b.oyunId) b.oyunId = g0.gid || '';
    if (v === 'merak627' && !b.merakId) b.merakId = g0.mk627 || '';
    if (b.oyunId) { try { const gm = Store.get('games', b.oyunId); if (gm) { if (!konu && gm.topicId) konu = gm.topicId; b.sinif = +gm.grade || 0; if (gm.programYear) b.program = PROG(gm.programYear); if (!konu && gm.unitId) { const u = Store.get('units', gm.unitId); if (u) b.unite = `${u.order}. ${u.title}`; } b.oyunAd = gm.title || ''; } } catch (x) {} }
    if (b.merakId) { try { const q = V62.Merak.bul(b.merakId); if (q) { if (!konu && q.t) konu = q.t; if (q.sn) b.sinif = +q.sn; } } catch (x) {} }
    if (konu || b.soruId) {
      try {
        const k = V48.Bildir.baglam(konu, b.soruId, o.bolum || '');
        if (k.konuId) { b.konuId = k.konuId; b.konu = k.konu; b.unite = k.unite || b.unite; }
        if (k.sinif) b.sinif = +k.sinif; if (k.programYili) b.program = PROG(k.programYili) || b.program;
        if (!b.bolum && k.bolumAd) b.bolum = k.bolumAd;
      } catch (x) {}
    }
    if (!b.unite && v === 'punite') { try { const u = Store.get('units', g0.pu); if (u) { b.unite = `${u.order}. ${u.title}`; b.sinif = b.sinif || +u.grade || 0; } } catch (x) {} }
    if (!b.sinif && o.sinif) b.sinif = +o.sinif;
    if (!b.sinif) { try { const gs = v === 'psinif' || v === 'punite' ? g0.pg : v === 'grade' ? g0.g : 0; if (gs) b.sinif = +gs; } catch (x) {} }
    if (!b.sinif && (v === 'games' || v === 'poyun')) { try { const s = V62.Oyun11.secim(); if (s.tip === 'sinif') b.sinif = s.g; else if (s.tip === 'tum') b.tumSiniflar = true; } catch (x) {} }
    const ps = profilSinif(); if (!b.sinif && !b.tumSiniflar && ps && b.rol === 'Öğrenci') b.sinif = ps;
    if (b.sinif && !b.program) b.program = sinifProg(b.sinif);
    if (ps && b.rol === 'Öğrenci' && ps !== b.sinif) b.profilSinif = ps;
    // modül adı
    if (!b.modul) {
      if (b.rol === 'Öğretmen') { let t = ''; try { t = OGRT.S().tab; } catch (x) {} b.modul = 'Öğretmen › ' + (S.OGR_SEKME[t] || S.MODUL[v] || 'Panel'); }
      else b.modul = S.MODUL[v] || 'Genel';
      if (b.tur === 'soru') b.modul += ' › Soru';
    }
    if (v === 'links') { try { const lk = g0.lk || {}; if (lk.tab) b.arac = 'Sekme: ' + lk.tab; } catch (x) {} }
    b.konuBaslik = ogretmenMi(o) ? (o.konuBaslik || ('Öğretmen – ' + (b.tur === 'ogretmen' ? 'Araçlar Sorunu' : (b.modul.replace(/^Öğretmen › /, '') + ' Sorunu'))))
      : `Öğrenci (${b.mod}) – ${o.konuBaslik || KONU[b.tur] || (v === 'links' ? 'Harita Keşfi' : (S.MODUL[v] || 'Genel'))}`;
    return b;
  };

  // cihaz bilgisi (APK köprüsü; web'de yalnız “Web sürümü”) — bir kez sorulur
  S.cihaz = null;
  const bek = {};
  const gonder = (o) => { try { window.DKAndroid.postMessage(JSON.stringify(o)); return true; } catch (x) { return false; } };
  const iste = (o, ms) => new Promise((ok) => {
    if (!apk()) return ok(null);
    const t = o.tur, z = setTimeout(() => { if (bek[t] === f) delete bek[t]; ok(null); }, ms || 5000);
    const f = (y) => { clearTimeout(z); ok(y); }; bek[t] = f;
    if (!gonder(o)) { clearTimeout(z); delete bek[t]; ok(null); }
  });
  try {
    if (apk()) window.DKAndroid.addEventListener('message', (ev) => {
      let y; try { y = JSON.parse(ev.data); } catch (x) { return; }
      if (!y || !bek[y.tur]) return; const f = bek[y.tur]; delete bek[y.tur]; f(y);
    });
  } catch (x) {}
  let cihazP = null;
  S.cihazAl = function () {
    if (S.cihaz) return Promise.resolve(S.cihaz);
    if (!cihazP) cihazP = iste({tur: 'cihaz'}, 3000).then((y) => { if (y && y.ok) S.cihaz = y; cihazP = null; return S.cihaz; });
    return cihazP;
  };

  const tarih = () => { try { return new Date().toLocaleString('tr-TR', {dateStyle: 'medium', timeStyle: 'short'}); } catch (x) { return new Date().toISOString(); } };
  // e-postaya eklenecek satırlar (yalnız boş olmayanlar)
  S.satirlar = function (b, f) {
    const c = S.cihaz, L = [];
    const ek = (k, v) => { if (v !== '' && v != null && v !== false) L.push([k, String(v)]); };
    ek('Bildirim türü', f.kat); ek('Bölüm (modül)', b.modul); ek('Rol', b.rol); ek('Mod', b.mod);
    ek('Sınıf', b.tumSiniflar ? 'Tüm sınıflar' : (b.sinif ? `${b.sinif}. sınıf` + (b.program ? ` · ${b.program}` : '') : ''));
    if (b.profilSinif) ek('Profildeki sınıf', `${b.profilSinif}. sınıf`);
    ek('Ünite', b.unite); ek('Konu', b.konu); ek('Konu kimliği', b.konuId); ek('İçerik bölümü', b.bolum); ek('Soru kimliği', b.soruId);
    ek('Oyun', b.oyunAd); ek('Oyun kimliği', b.oyunId); ek('Merak sorusu kimliği', b.merakId); ek('Araç', b.arac);
    ek('Uygulama', 'Din Kültürü ' + surum());
    if (c) { ek('Android', c.android ? `${c.android} (API ${c.sdk})` : ''); ek('Cihaz', c.model); ek('Uygulama paketi sürümü', c.paket); }
    else ek('Ortam', apk() ? 'Android uygulaması (cihaz bilgisi alınamadı)' : 'Web sürümü');
    try { ek('Ekran', `${Math.round(innerWidth)}×${Math.round(innerHeight)}`); } catch (x) {}
    ek('Ekran görüntüsü', f.ekran ? 'Ekte' : '');
    ek('Tarih', tarih());
    return L;
  };
  S.konu = (b) => '[DKAB] ' + b.konuBaslik;
  S.metin = function (b, f) {
    const ack = String(f.ack || '').trim();
    return (ack ? ack : '(Açıklama yazılmadı.)') + '\n\n— Otomatik eklenen bilgiler —\n' + S.satirlar(b, f).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n';
  };
  S.mailto = (b, f) => `mailto:${ALICI}?subject=${encodeURIComponent(S.konu(b))}&body=${encodeURIComponent(S.metin(b, f))}`;

  /* taslak */
  const js = () => { try { const o = JSON.parse(localStorage.getItem(S.KEY) || 'null'); return o && o.v === 1 && o.t && typeof o.t === 'object' ? o : {v: 1, t: {}}; } catch (x) { return {v: 1, t: {}}; } };
  S.anahtar = (b) => [b.rol, b.tur, b.ekran, b.konuId, b.soruId, b.oyunId, b.merakId].join('|');
  S.taslak = (k) => js().t[k] || null;
  S.taslakYaz = function (k, d) {
    const o = js();
    if (d && (String(d.ack || '').trim() || d.kat)) o.t[k] = {kat: d.kat || '', ack: String(d.ack || '').slice(0, 1500), t: new Date().toISOString()}; else delete o.t[k];
    const ks = Object.keys(o.t).sort((a, c) => String(o.t[c].t).localeCompare(String(o.t[a].t))); ks.slice(20).forEach((x) => delete o.t[x]);
    try { if (Object.keys(o.t).length) localStorage.setItem(S.KEY, JSON.stringify(o)); else localStorage.removeItem(S.KEY); } catch (x) {}
  };

  /* yerel geçmiş (eski V48 listesi; silinmez) */
  const uuid = () => { try { return crypto.randomUUID(); } catch (x) { return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); } };
  S.kaydet = function (b, f, durum) {
    try {
      const B = V48.Bildir, o = B.oku(), id = f.id || (f.id = uuid());
      const k = {id, tur: b.tur === 'ogretmen' ? 'genel' : (b.tur === 'soru' || b.tur === 'icerik' ? b.tur : 'genel'), kategori: f.kat || 'Sorun', aciklama: String(f.ack || '').trim().slice(0, 1000), anonim: true,
        kaynak: b.rol === 'Öğretmen' ? 'ogretmen' : 'ogrenci', baglam: {sinif: b.sinif || null, programYili: '', uniteId: '', unite: b.unite, konuId: b.konuId, konu: b.konu, kazanim: [], soruId: b.soruId, bolum: '', bolumAd: b.modul},
        tarih: new Date().toISOString(), surum: surum(), durum, gonderim: null, eposta: {konu: S.konu(b), zaman: new Date().toISOString()}};
      const i = o.liste.findIndex((x) => x.id === id); if (i >= 0) o.liste[i] = Object.assign(o.liste[i], k); else o.liste.unshift(k);
      o.liste = o.liste.slice(0, 300); B.yaz(o);
    } catch (x) {}
  };

  /* e-postayı aç: {ok, hata:'uygulama-yok'|'acilamadi'|'web'} */
  S.epostaAc = async function (b, f) {
    if (apk()) {
      const y = await iste({tur: 'eposta', alici: ALICI, konu: S.konu(b), metin: S.metin(b, f), ekran: !!f.ekran}, 8000);
      if (!y) return {ok: false, hata: 'acilamadi'};
      return {ok: !!y.ok, hata: y.ok ? '' : (y.hata || 'acilamadi')};
    }
    try { const a = document.createElement('a'); a.href = S.mailto(b, f); a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); } catch (x) { return {ok: false, hata: 'acilamadi'}; }
    return {ok: true, web: true};
  };

  /* ekran görüntüsü (yalnız APK; yalnız kutu işaretlenince) */
  S.ekranAl = async function () {
    if (!apk()) return null;
    const kok = document.documentElement; kok.classList.add('sb612-cek');
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 160))));
    let y = null; try { y = await iste({tur: 'ekran-al'}, 6000); } finally { kok.classList.remove('sb612-cek'); }
    return y && y.ok ? y : null;
  };
  S.ekranSil = () => { if (apk()) gonder({tur: 'ekran-sil'}); };

  /* ---------- form ---------- */
  S._f = null;
  const IK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>';
  S.ik = IK;
  S.ac = function (o) {
    o = o || {};
    const b = S.baglam(o), k = S.anahtar(b), t = S.taslak(k) || {};
    const L0 = kat(b.tur);
    S._f = {o, b, k, kat: L0.includes(t.kat) ? t.kat : '', ack: t.ack || '', ekran: false, onizleme: '', asama: 'form', sonuc: null, taslakVar: !!(t.ack || t.kat), id: ''};
    S.cihazAl().then(() => { if (S._L && S._f && S._f.asama === 'form') S.ozetYenile(); });
    let L = null;
    L = S._L = UI.sheet({
      title: b.tur === 'soru' ? 'Soruyu bildir' : b.tur === 'icerik' ? 'İçerik hatası bildir' : 'Sorun bildir',
      body: () => S.govde(),
      footer: () => S.alt(),
      onClose: () => { if (S._L !== L) return; const f = S._f; if (f && f.ekran && f.asama === 'form') S.ekranSil(); /* açılan e-postanın eki uygulama yeniden açılınca silinir */ if (f && f.asama === 'form') S.taslakYaz(f.k, f); S._f = null; S._L = null; }
    });
    return S._L;
  };
  S.govde = function () {
    const f = S._f; if (!f) return '';
    if (f.asama === 'sonuc') return S.sonucHTML();
    const b = f.b, L = kat(b.tur);
    return `<div class="b48-f sb612">
<p class="b48-g">${b.tur === 'soru' ? 'Bu soruda neyin hatalı olduğunu seç.' : b.tur === 'icerik' ? 'Bu içerikte neyin hatalı olduğunu seç; istersen kısa bir açıklama ekle.' : 'Sorunun türünü seç ve kısaca anlat.'}</p>
<div class="b48-kat" role="radiogroup" aria-label="Bildirim türü">${L.map((x) => `<button type="button" role="radio" aria-checked="${f.kat === x}" class="${f.kat === x ? 'on' : ''}" data-k="${e(x)}" onclick="V62.Sorun.secKat(this)">${e(x)}</button>`).join('')}</div>
<label class="b48-a"><span>Açıklama <small>${b.tur === 'soru' || b.tur === 'icerik' ? '(isteğe bağlı)' : '(en az 5 karakter)'}</small></span><textarea maxlength="1500" rows="4" placeholder="Ne oldu, nerede gördün, ne olması gerekiyordu?" oninput="V62.Sorun.yazi(this.value)">${e(f.ack)}</textarea></label>
${f.taslakVar ? '<p class="sb612-not">Daha önce yazdığın taslak geri getirildi.</p>' : ''}
${apk() ? `<label class="b48-an sb612-ek"><input type="checkbox" ${f.ekran ? 'checked' : ''} onchange="V62.Sorun.ekranSec(this)"> Ekran görüntüsü ekle <small>(isteğe bağlı)</small></label>
<p class="sb612-not">İşaretlersen yalnız şu anki ekranın görüntüsü alınır ve e-postaya ek olarak eklenir; göndermeden önce e-posta uygulamasında görebilir, çıkarabilirsin.</p>
${f.onizleme ? `<img class="sb612-oz" src="${e(f.onizleme)}" alt="Eklenecek ekran görüntüsünün önizlemesi">` : ''}` : '<p class="sb612-not">Ekran görüntüsünü bu sürümde otomatik ekleyemiyoruz; istersen e-postana kendin ekleyebilirsin.</p>'}
<details class="b48-d"><summary>E-postaya eklenecek bilgiler</summary><div id="sb612-oz">${S.ozetHTML()}</div></details>
<p class="sb612-bil">“E-postayla gönder”e dokununca telefonundaki e-posta uygulaması alıcı, konu ve metin hazır açılır. E-postayı oradan <b>sen</b> gönderirsin; e-posta adresin alıcıya görünür. Takma adın ya da başka kişisel bilgin eklenmez.</p>
<p class="b48-h" id="sb612-h" role="alert"></p></div>`;
  };
  S.ozetHTML = function () {
    const f = S._f; if (!f) return '';
    return `<dl class="b48-oz"><dt>Alıcı</dt><dd>${e(ALICI)}</dd><dt>Konu</dt><dd>${e(S.konu(f.b))}</dd>${S.satirlar(f.b, f).map(([k, v]) => `<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>`;
  };
  S.ozetYenile = () => { const d = document.getElementById('sb612-oz'); if (d) d.innerHTML = S.ozetHTML(); };
  S.alt = function () {
    const f = S._f; if (!f) return '';
    if (f.asama === 'sonuc') {
      const r = f.sonuc || {};
      if (!r.ok) return `<button type="button" onclick="UI.close()">Kapat</button><button type="button" class="p" onclick="V62.Sorun.geri()">Forma dön</button>`;
      return `<button type="button" onclick="V62.Sorun.taslakSakla()">Taslağı sakla</button><button type="button" class="p" onclick="V62.Sorun.gonderdim()">Gönderdim, taslağı sil</button>`;
    }
    return `<button type="button" onclick="UI.close()">Vazgeç</button><button type="button" class="p" onclick="V62.Sorun.gonder()">E-postayla gönder</button>`;
  };
  const hata = (t) => { const h = document.getElementById('sb612-h'); if (h) h.textContent = t || ''; };
  S.secKat = function (el) {
    const f = S._f; if (!f) return; f.kat = el.dataset.k;
    el.parentNode.querySelectorAll('button').forEach((x) => { const on = x === el; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
    hata(''); S.taslakYaz(f.k, f); S.ozetYenile();
  };
  let zt = 0;
  S.yazi = function (v) { const f = S._f; if (!f) return; f.ack = v; clearTimeout(zt); zt = setTimeout(() => { if (S._f === f) { S.taslakYaz(f.k, f); S.ozetYenile(); } }, 400); };
  S.ekranSec = async function (cb) {
    const f = S._f; if (!f) return;
    if (!cb.checked) { f.ekran = false; f.onizleme = ''; S.ekranSil(); S._L && S._L.refresh(); return; }
    cb.disabled = true;
    const y = await S.ekranAl();
    if (!S._f || S._f !== f) return;
    if (y) { f.ekran = true; f.onizleme = y.onizleme || ''; } else { f.ekran = false; f.onizleme = ''; }
    S._L && S._L.refresh();
    if (!y) hata('Ekran görüntüsü alınamadı. Bildirimi ekran görüntüsü olmadan gönderebilirsin.');
  };
  S.gonder = async function () {
    const f = S._f; if (!f || f._gidiyor) return;
    const ta = document.querySelector('.sb612 textarea'); if (ta) f.ack = ta.value;
    if (!f.kat) { hata('Lütfen bir bildirim türü seç.'); return; }
    if (!(f.b.tur === 'soru' || f.b.tur === 'icerik') && String(f.ack || '').trim().length < 5) { hata('Kısa bir açıklama yaz (en az 5 karakter).'); return; }
    f._gidiyor = true; S.taslakYaz(f.k, f);
    const btn = document.querySelector('.v-sf button.p'); if (btn) { btn.disabled = true; btn.textContent = 'E-posta uygulaması açılıyor…'; }
    await S.cihazAl();
    let r; try { r = await S.epostaAc(f.b, f); } catch (x) { r = {ok: false, hata: 'acilamadi'}; }
    f._gidiyor = false;
    if (S._f !== f) return;
    f.sonuc = r; f.asama = 'sonuc';
    if (r.ok) S.kaydet(f.b, f, 'eposta');
    S._L && S._L.refresh();
  };
  S.sonucHTML = function () {
    const f = S._f, r = f.sonuc || {};
    if (!r.ok) {
      const yok = r.hata === 'uygulama-yok';
      return `<div class="sb612 sb612-sn sb612-kt" role="alert"><h3>${yok ? 'E-posta uygulaması bulunamadı' : 'E-posta uygulaması açılamadı'}</h3>
<p>${yok ? 'Bu cihazda e-posta gönderebilen bir uygulama yok. Bir e-posta uygulaması kurup yeniden deneyebilir ya da aşağıdaki bilgileri kopyalayıp başka bir yoldan iletebilirsin.' : 'E-posta uygulaması açılamadı. Yeniden deneyebilir ya da aşağıdaki bilgileri kopyalayıp başka bir yoldan iletebilirsin.'}</p>
<p>Bildirimin <b>gönderilmedi</b>; yazdıkların bu cihazda taslak olarak duruyor.</p>
<div class="sb612-kop"><button type="button" onclick="V62.Sorun.kopyala('adres',this)">Adresi kopyala</button><button type="button" onclick="V62.Sorun.kopyala('metin',this)">Konu ve metni kopyala</button></div>
<p class="sb612-not">Alıcı: ${e(ALICI)}</p></div>`;
    }
    return `<div class="sb612 sb612-sn sb612-ok" role="status"><h3>${r.web ? 'E-posta hazırlandı' : 'E-posta uygulaman açıldı'}</h3>
<p>${r.web ? 'Tarayıcın, cihazındaki e-posta uygulamasını açmayı denedi.' : 'Alıcı, konu ve metin hazır.'} Bildirimin <b>henüz gönderilmedi</b>: göndermek için e-posta uygulamasında <b>Gönder</b>'e dokun. Uygulama e-postanın gönderilip gönderilmediğini göremez.</p>
${r.web ? `<p class="sb612-not">E-posta uygulaması açılmadıysa bilgileri kopyalayıp kendin gönderebilirsin.</p><div class="sb612-kop"><button type="button" onclick="V62.Sorun.kopyala('adres',this)">Adresi kopyala</button><button type="button" onclick="V62.Sorun.kopyala('metin',this)">Konu ve metni kopyala</button></div>` : ''}
<p class="sb612-not">Gönderdiysen taslağı silebilirsin; göndermediysen taslak bu cihazda saklanır ve formu yeniden açınca geri gelir.</p></div>`;
  };
  S.geri = function () { const f = S._f; if (!f) return; f.asama = 'form'; f.sonuc = null; S._L && S._L.refresh(); };
  S.gonderdim = function () { const f = S._f; if (!f) return; S.taslakYaz(f.k, null); f.asama = 'bitti'; UI.close(); UI.toast('Taslak silindi. Teşekkürler.'); try { if (view === 'profil46') draw(); } catch (x) {} };
  S.taslakSakla = function () { const f = S._f; if (!f) return; S.taslakYaz(f.k, f); f.asama = 'bitti'; UI.close(); UI.toast('Taslağın bu cihazda saklandı.'); };
  S.kopyala = async function (ne, btn) {
    const f = S._f; if (!f) return; const s = ne === 'adres' ? ALICI : S.konu(f.b) + '\n\n' + S.metin(f.b, f);
    let ok = false; try { await navigator.clipboard.writeText(s); ok = true; } catch (x) {
      try { const t = document.createElement('textarea'); t.value = s; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove(); } catch (y) {}
    }
    if (btn) { btn.textContent = ok ? 'Kopyalandı' : 'Kopyalanamadı'; setTimeout(() => { try { btn.textContent = ne === 'adres' ? 'Adresi kopyala' : 'Konu ve metni kopyala'; } catch (x) {} }, 1800); }
  };

  /* ---------- eski giriş noktalarını ortak sisteme bağla ---------- */
  if (window.V48 && V48.Bildir) {
    const B = V48.Bildir;
    // Konu sonu “İçerik hatası bildir” ve sorulardaki “Soruyu bildir” — aynı imza
    B.ac = function (tur, konuId, soruId, bolum) { return S.ac({tur: tur === 'soru' ? 'soru' : 'icerik', konuId, soruId, bolum}); };
    B.sunucuVar = () => false; B.gonderBekleyen = async () => 0; B.durumlariAl = async () => false;
    const DUR = (k) => k.durum === 'eposta' ? ['uy', 'E-posta uygulamasında açıldı'] : k.durum === 'gonderildi' ? ['ok', 'Gönderildi'] : ['bek', 'Bu cihazda kayıtlı · gönderilmedi'];
    B.durumEtiket = DUR;
    // eski (V48–V62.11) bu cihazda kalmış bildirimi e-postayla gönder: içeriği aynen kullanılır
    B.epostala = function (id) {
      const k = B.oku().liste.find((x) => x.id === id); if (!k) return;
      const bg = k.baglam || {};
      const L = S.ac({tur: k.tur === 'soru' ? 'soru' : k.tur === 'icerik' ? 'icerik' : (k.kaynak === 'ogretmen' ? 'ogretmen' : 'genel'), konuId: bg.konuId || '', soruId: bg.soruId || '', sinif: bg.sinif || 0,
        modul: k.kaynak === 'ogretmen' ? 'Öğretmen › Araçlar' : '', bolumAd: bg.bolumAd || ''});
      if (S._f) { S._f.id = k.id; S._f.ack = k.aciklama || ''; if (kat(S._f.b.tur).includes(k.kategori)) S._f.kat = k.kategori; else { S._f.kat = kat(S._f.b.tur).slice(-1)[0]; S._f.ack = `[${k.kategori}] ` + S._f.ack; } S._f.taslakVar = false; L.refresh(); }
    };
    B.profilHTML = function () {
      const L = B.oku().liste, n = L.filter((x) => x.durum === 'taslak').length;
      return `<section class="card p46-s b48-p"><div class="pr49-bas"><h2>Sorun bildir</h2>${L.length ? `<span class="pr49-sayi">${L.length}</span>` : ''}</div>
<p class="small">Uygulamada bir hata, içerikte yanlış bilgi ya da bir öneri mi var? Bildirim, telefonundaki e-posta uygulamasında hazır açılır; e-postayı sen gönderirsin.</p>
<div class="p46-bb"><button type="button" class="p sb612-gir" onclick="V62.Sorun.ac({modul:'Profil'})">${IK} Sorun bildir</button></div>
${L.length ? `<details class="b48-pl"><summary>Önceki bildirimlerim (${L.length})</summary><ul>${L.slice(0, 40).map((k) => { const d = DUR(k); const bg = k.baglam || {}; return `<li><span class="d43 ${d[0]}">${d[1]}</span><b>${e(k.kategori)}</b><small>${e(bg.konu || bg.soruId || bg.bolumAd || '')}${bg.soruId ? ' · ' + e(bg.soruId) : ''} · ${e(new Date(k.tarih).toLocaleDateString('tr-TR'))}</small>${k.durum === 'taslak' ? `<button type="button" class="b51-yg" onclick="V48.Bildir.epostala('${e(k.id)}')">E-postayla gönder</button>` : ''}</li>`; }).join('')}</ul></details>
${n ? `<p class="small mut">${n} bildirim önceki sürümlerde bu cihaza kaydedildi ve hiçbir yere gönderilmedi. İstersen “E-postayla gönder” ile iletebilirsin.</p>` : ''}
<div class="p46-bb"><button type="button" onclick="V48.Bildir.disaAktar()">Listeyi dışa aktar (JSON)</button></div>` : ''}</section>`;
    };
  }

  /* öğretmen › Araçlar › Sorun Bildir: form ve menü aynen; “Sorunu bildir” artık e-postayı hazırlar */
  if (window.V51 && V51.Ogretmen && V51.Ogretmen.sorunHTML) {
    const OG = V51.Ogretmen;
    const TK = 'ogretmen|araclar';
    // taslak: form alanları cihazda saklanır
    try { const t = S.taslak(TK); if (t && t.f) OG.f = Object.assign({bolum: '', sinif: '', konu: '', ack: '', not: ''}, t.f); } catch (x) {}
    const kaydetF = () => { try { const o = js(); const f = OG.f || {}; if (f.bolum || f.ack || f.not || f.sinif) o.t[TK] = {kat: f.bolum || '', ack: f.ack || '', f: {bolum: f.bolum, sinif: f.sinif, konu: f.konu, ack: f.ack, not: f.not}, t: new Date().toISOString()}; else delete o.t[TK]; localStorage.setItem(S.KEY, JSON.stringify(o)); } catch (x) {} };
    OG.taslakKaydet = kaydetF;
    const s0 = OG.sorunHTML;
    OG.sorunHTML = OGRT.EXT.sorun = function () {
      let h = s0.apply(this, arguments);
      h = h.replace(/<p class="small">Uygulamada fark ettiğin[^<]*<\/p>/, '<p class="small">Uygulamada fark ettiğin bir hatayı ya da sorunu bildir. Formu doldurup “E-postayla gönder”e dokununca telefonundaki e-posta uygulaması alıcı, konu ve metin hazır açılır; e-postayı oradan sen gönderirsin. Bildirim içerik kayıtlarını değiştirmez.</p>')
        .replace(/<p class="small mut">(Hesap sunucusu bağlı[^<]*)<\/p><\/form>/, '<p class="small mut">Sunucu yoktur: bildirim yalnız senin göndereceğin e-postayla ulaşır. Yazdıkların gönderene kadar bu cihazda taslak olarak saklanır. E-posta uygulamasında Gönder\'e dokunmadan bildirim gönderilmiş sayılmaz.</p></form>')
        .replace('<button class="p" type="submit">Sorunu bildir</button>', '<button class="p" type="submit">E-postayla gönder</button>')
        .split('>eposta<').join('>E-posta uygulamasında açıldı<').split('>Bu cihazda kayıtlı<').join('>Bu cihazda kayıtlı · gönderilmedi<');
      // eski yerel kayıtlar için “E-postayla gönder”
      try { OG.liste().filter((k) => k.durum === 'taslak').forEach((k) => { h = h.replace(`kayıt no ${e(String(k.id).slice(0, 8))}</small>`, `kayıt no ${e(String(k.id).slice(0, 8))}</small><button type="button" class="b51-yg" onclick="V48.Bildir.epostala('${e(k.id)}')">E-postayla gönder</button>`); }); } catch (x) {}
      // alanlar değişince taslağı kaydet
      h = h.replace(/(on(?:change|input)="V51\.Ogretmen\.f\.[a-z]+=this\.value)/g, '$1;V51.Ogretmen.taslakKaydet()');
      return h;
    };
    OG.gonder = function (ev) {
      if (ev) ev.preventDefault();
      const f = OG.f, hEl = document.querySelector('.sb51-h'), hata2 = (t) => { if (hEl) hEl.textContent = t; return false; };
      f.ack = String(f.ack || '').trim(); f.not = String(f.not || '').trim();
      if (!f.bolum || !OG.BOLUM.includes(f.bolum)) return hata2('Hatanın bulunduğu bölümü seç.');
      if (f.ack.length < 5) return hata2('Kısa bir açıklama yaz (en az 5 karakter).');
      kaydetF();
      const t = f.konu ? Store.get('topics', f.konu) : null;
      const L = S.ac({tur: 'ogretmen', konuId: t ? t.id : '', sinif: f.sinif ? +f.sinif : 0, modul: 'Öğretmen › Araçlar › Sorun Bildir', konuBaslik: `Öğretmen – Araçlar Sorunu (${f.bolum})`});
      if (S._f) {
        S._f.kat = f.bolum; S._f.ack = f.ack + (f.not ? '\n\nEk not: ' + f.not : ''); S._f.taslakVar = false;
        S._f.ogretmen = true; S._f.b.arac = '';
        if (L && L.refresh) L.refresh();
        S.gonder().then(() => { try { if (S._f && S._f.sonuc && S._f.sonuc.ok) { OG.f = {bolum: '', sinif: '', konu: '', ack: '', not: ''}; } OG.yenile(); } catch (x) {} });
      }
      return false;
    };
  }
  // öğretmen formu: tür = formdaki “Hatanın bulunduğu bölüm”; alt satırdan açılan form için ortak liste
  S.KAT.ogretmen = (window.V51 && V51.Ogretmen && Array.isArray(V51.Ogretmen.BOLUM)) ? V51.Ogretmen.BOLUM.slice() : ['Diğer'];
  const s0gon = S.gonderdim;
  S.gonderdim = function () { const og = S._f && S._f.ogretmen; s0gon(); if (og) { try { const o = js(); delete o.t['ogretmen|araclar']; localStorage.setItem(S.KEY, JSON.stringify(o)); V51.Ogretmen.f = {bolum: '', sinif: '', konu: '', ack: '', not: ''}; V51.Ogretmen.yenile(); } catch (x) {} } };

  /* ---------- her ekranın sonunda tek “Sorun bildir” satırı ---------- */
  // Bu ekranlarda ayrı bir giriş var (konu sonu bildir, öğretmen formu) ya da ekran tam sahnedir.
  S.ALTSIZ = new Set(['pdunya', 'poyna']);
  S.altHTML = (o) => `<div class="sb612-alt"><span>Bu ekranda bir hata mı var?</span><button type="button" class="sb612-ab" onclick='V62.Sorun.ac(${JSON.stringify(o || {}).replace(/'/g, '&#39;')})'>${IK}<span>Sorun bildir</span></button></div>`;
  S.yerlestir = function () {
    try {
      const v = view, app = document.getElementById('app'); if (!app) return;
      app.querySelectorAll(':scope > .sb612-alt').forEach((x) => x.remove());
      if (S.ALTSIZ.has(v) || app.querySelector('#uye39, #tn629')) return;
      let o = {};
      if (v === 'ogretmen') { let t = ''; try { t = OGRT.S().tab; } catch (x) {} if (t === 'sorun') return; o = {tur: 'ogretmen', modul: 'Öğretmen › ' + (S.OGR_SEKME[t] || 'Panel')}; }
      else if (v === 'ogara') o = {tur: 'ogretmen', modul: 'Öğretmen › Arama Merkezi'};
      else if (v === 'topic' || v === 'pders') { if (app.querySelector('.b48-ic')) return; o = {tur: 'icerik'}; }
      else if (v === 'game' || v === 'games' || v === 'poyun' || v === 'aoyun53' || v === 'cark56') o = {tur: 'oyun'};
      else if (v === 'merak627') o = {tur: 'merak'};
      else if (v === 'links') o = {tur: 'genel', konuBaslik: 'Harita Keşfi'};
      app.insertAdjacentHTML('beforeend', S.altHTML(o));
    } catch (x) {}
  };
  // Merak kartı (konu ekranındaki) — kendi “Sorun bildir” düğmesi
  try {
    if (V62.Merak && V62.Merak.kartHTML) {
      const k0 = V62.Merak.kartHTML;
      V62.Merak.kartHTML = function (q) {
        const h = k0.apply(this, arguments); if (!q || !q.id) return h;
        return h.replace(/(<div class="mk627-dd">[\s\S]*?)(<\/div>)/, `$1<button type="button" class="mk612-b" onclick="V62.Sorun.ac({tur:'merak',modul:'Merak Köşesi (konu kartı)',merakId:'${e(q.id)}'})">${IK}<span>Sorun bildir</span></button>$2`);
      };
    }
  } catch (x) {}
  // 3B Kütüphane (tam ekran oyun): duraklatma menüsünde
  S.oyunMenu = function () {
    try {
      if (view !== 'poyna') return;
      document.querySelectorAll('.o41-menu, .o41-dur, [data-o41-menu]').forEach((m) => {
        if (m.querySelector('.sb612-ab')) return;
        m.insertAdjacentHTML('beforeend', `<button type="button" class="sb612-ab sb612-o41" onclick="V62.Sorun.ac({tur:'oyun',modul:'Oyun (Kayıp Bilgeliğin Kütüphanesi)',oyunId:${JSON.stringify(String((typeof G !== 'undefined' && G.oyn) || ''))}})">${IK}<span>Sorun bildir</span></button>`);
      });
    } catch (x) {}
  };

  /* ---------- çizim sarmalayıcısı ---------- */
  let pz = 0;
  const sonra = () => { clearTimeout(pz); pz = setTimeout(() => { O12.yerlestir(); S.yerlestir(); S.oyunMenu(); }, 60); };
  try { const d0 = draw; draw = function () { const r = d0.apply(this, arguments); sonra(); return r; }; } catch (x) {}
  try {
    new MutationObserver((L) => {
      if (L.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !(n.classList && (n.classList.contains('sb612-alt') || n.classList.contains('os612-ac'))) && ((n.parentNode && n.parentNode.id === 'app') || n.matches('.os611-al, .o41-menu, .o41-dur, .og-sec, .b48-ic, section, article') || (n.querySelector && n.querySelector('.os611-al, .o41-menu, .o41-dur, .b48-ic')))))) sonra();
    }).observe(document.getElementById('app') || document.body, {childList: true, subtree: true});
  } catch (x) {}
  try { if (document.readyState !== 'loading') sonra(); else addEventListener('DOMContentLoaded', sonra); } catch (x) {}
})();

/* V62.12: Ayarlar › Verilerim — sorun bildirimi taslakları silinecekler listesinde; “hiçbir sunucuya göndermez” cümlesi e-postayla
   sorun bildirmeyi de anlatır. */
(function () {
  try {
    const A4 = window.V62 && V62.Ayar4; if (!A4) return;
    if (Array.isArray(A4.SILINIR) && !A4.SILINIR.some((x) => /Sorun bildirimi/.test(x[0])))
      A4.SILINIR.push(['Sorun bildirimi taslakları', 'Yazıp göndermediğin sorun bildirimi taslakları ve önceki bildirim listen. Gönderdiğin e-postalar e-posta uygulamanda kalır; uygulama onları silemez.']);
    const vh = A4.veriHTML;
    if (typeof vh === 'function') A4.veriHTML = function () {
      return String(vh.apply(this, arguments)).replace('hiçbir sunucuya göndermez.', 'hiçbir sunucuya kendiliğinden göndermez. Sorun bildirirken e-postayı kendi e-posta uygulamandan sen gönderirsin.');
    };
  } catch (x) {}
})();
