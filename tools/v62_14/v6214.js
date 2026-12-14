/* ===================== V62.14: Genel Ayarlar, Kullanım Koşulları ve Fikrî Mülkiyet, telif ibaresi (V62.Genel) =====================
   • Mod seçim ekranı (#uye39): sol üstte dişli düğmesi .ga614-d (Öğretmen girişi sağ üstte aynen), en altta telif satırı .tl614.
     Telif yılı TEK YERDE: G.YIL (derleme web sayfaları için de buradan okur).
   • Genel Ayarlar (#ga614): mod seçmeden açılan tam ekran panel; seçim ekranının (z 9000) üstünde, pencerelerin (.v-ov 9100) altında.
     Dokuz bölüm: Genel ayarlar · Görünüm ve tema · Ses ve bildirimler · Gizlilik politikası · Kullanım koşulları ·
     Fikrî mülkiyet ve telif hakları · Uygulama hakkında · Sürüm bilgisi · Sorun bildir.
   • YENİ KAYIT ANAHTARI YOK. Her ayar mevcut kaydı ve mevcut işlevi kullanır (kopya ayar sistemi kurulmaz):
       açılışta seçim ekranı → V39.setPref({hatirla}) (dk-deneyim39) · takma ad/sınıf → V53.Hesap.takmaAc / sinifAc(true) (dk-profil53)
       hareket → V47.Ayar.B.hareket() · ses → V47.Ayar.B.ses() (V48 ses paneli) · bildirimler → V62.Bildirim.ayarHTML() (+ Merak Köşesi)
       Elmas teması → V47.Ayar.elmasSec (dk-theme, dk-tema47) · Altın görünümü → V54.Tema.mod('altin', …) (dk-ptema43) · Altın temaları → V54.Tema.ac('altin')
       gizlilik → V62.Gizlilik5.METIN (aynı metin) · verilerim → V62.Yerel.disaAktar / secVeOku, V62.Hizmet.cihazSil · sorun → V62.Sorun.ac
   • Geri tuşu: panel geçmişe {ga614:1}, bölüm {ga614:2} ekler; geri tuşu önce bölümü, sonra paneli kapatır. Seçim ekranı açık kalır
     (V42'nin geri dinleyicisi derlemede ga614 kayıtlarını tanıyacak şekilde düzeltildi).
   • Kullanım Koşulları ve Fikrî Mülkiyet Hakları metni derlemede tools/v62_14/kosullar/govde.html'den gömülür (K.METIN; web sayfası
     kullanim-kosullari.html aynı kaynaktan). Gizlilik politikasından AYRI belgedir. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const G = V62.Genel = {YIL: 2026, AD: 'Din Kültürü Öğrenme Platformu'};
  G.telif = () => `© ${G.YIL} ${G.AD}. Tüm hakları saklıdır.`;
  const K = V62.Kosullar = {TARIH: '%%KOSUL_TARIH%%', METIN: '%%KOSUL_METIN%%'};
  // açık kaynak lisans metinleri (derlemede tools/v62_5/yazi/OFL-*.txt ve tools/v62_14/lisans/ dosyalarından, özgün İngilizce metin)
  G.LISANS = '%%LISANS%%';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const $i = (id) => document.getElementById(id);
  const t = (f, d) => { try { return f(); } catch (x) { return d; } };
  const surum = () => t(() => String(V31.VER || '').replace(/^V/, ''), '');
  const rapor = () => esc(t(() => V62.Sorun.alici(), '') || 'Sorun bildir formundaki adres');
  const apk = () => t(() => !!(V51.Android && V51.Android.mi()), false);

  /* ---------- simgeler (çizgi, 24 px ızgara) ---------- */
  const IK = {
    disli: '<path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.5 7.5 0 0 0-2.6-1.5L14.1 2.6h-4.2l-.4 2.4a7.5 7.5 0 0 0-2.6 1.5l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.5 7.5 0 0 0 2.6 1.5l.4 2.4h4.2l.4-2.4a7.5 7.5 0 0 0 2.6-1.5l2.3.9 2-3.4z"/>',
    geri: '<path d="M15 5l-7 7 7 7"/>', sag: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    genel: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    tema: '<path d="M12 3a9 9 0 1 0 9 9c0-1.1-.9-1.6-1.8-1.3A5 5 0 0 1 13.3 4.8C13.6 3.9 13.1 3 12 3z"/>',
    ses: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10"/>',
    kalkan: '<path d="M12 3l7 3v5c0 4.4-3 8.4-7 10-4-1.6-7-5.6-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    belge: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    telif: '<circle cx="12" cy="12" r="9"/><path d="M15 9.6a3.6 3.6 0 1 0 0 4.8"/>',
    bilgi: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    etiket: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    bayrak: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    kutu: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>'
  };
  const ik = (k, s) => `<svg width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IK[k]}</svg>`;
  G.ik = ik;

  /* ---------- bölümler ---------- */
  G.BOLUM = [
    ['genel', 'Genel ayarlar', 'Takma ad, sınıf, açılış ve hareket', 'genel', 'ayar'],
    ['tema', 'Görünüm ve tema', 'Elmas ve Altın görünümü', 'tema', 'ayar'],
    ['ses', 'Ses ve bildirimler', 'Ses düzeyi, müzik, hatırlatmalar', 'ses', 'ayar'],
    ['gizlilik', 'Gizlilik politikası', 'Verileriniz ve verilerim', 'kalkan', 'belge'],
    ['kosullar', 'Kullanım koşulları', 'Kullanım kuralları ve sorumluluklar', 'belge', 'belge'],
    ['telif', 'Fikrî mülkiyet ve telif hakları', 'Uygulamaya ait haklar ve izinler', 'telif', 'belge'],
    ['hakkinda', 'Uygulama hakkında', 'Amaç, içerik ve lisanslar', 'bilgi', 'uyg'],
    ['surum', 'Sürüm bilgisi', '', 'etiket', 'uyg'],
    ['sorun', 'Sorun bildir', 'E-postayla bildir', 'bayrak', 'uyg']
  ];
  const GRUP = [['ayar', 'Ayarlar'], ['belge', 'Belgeler'], ['uyg', 'Uygulama']];
  const bul = (k) => G.BOLUM.find((b) => b[0] === k);

  const sat = (ad, ack, sag) => `<div class="a47-sat"><span><b>${ad}</b>${ack ? `<small>${ack}</small>` : ''}</span>${sag || ''}</div>`;
  const anahtar = (ad, ack, on, f) => sat(ad, ack, `<button type="button" role="switch" aria-checked="${!!on}" class="a47-anh ${on ? 'on' : ''}" onclick="${f}" aria-label="${esc(ad)}"><i></i></button>`);
  const kart = (baslik, ic, cls) => `<section class="ga614-k${cls ? ' ' + cls : ''}">${baslik ? `<h3>${baslik}</h3>` : ''}${ic}</section>`;
  const secim = (ad, L, on, f) => `<div class="ga614-seg" role="group" aria-label="${esc(ad)}">${L.map(([k, n]) => `<button type="button" aria-pressed="${on === k}" class="${on === k ? 'on' : ''}" onclick="${f}('${k}')">${n}</button>`).join('')}</div>`;

  const B = {};
  B.genel = () => {
    const P = t(() => V53.Hesap.profil(), {}) || {}, s = t(() => +V53.Hesap.sinif(), 0), pr = t(() => V39.pref(), {}) || {};
    const prof = sat('Takma ad', P.takma ? esc(P.takma) : 'Belirlenmedi', `<button type="button" class="ga614-b" onclick="V53.Hesap.takmaAc()">Değiştir</button>`)
      + sat('Sınıfım', s ? s + '. sınıf' : 'Seçilmedi', `<button type="button" class="ga614-b" onclick="V62.Genel.sinif()">Değiştir</button>`);
    const acilis = anahtar('Açılışta mod seçim ekranını göster', 'Kapalıyken uygulama, en son kullandığın öğrenme alanıyla (Elmas ya da Altın) doğrudan açılır.', !pr.hatirla, 'V62.Genel.acilis()');
    const har = t(() => V47.Ayar.B.hareket(), '');
    return kart('Profil', `<p class="ga614-n">Takma adın ve sınıfın yalnız bu cihazda saklanır.</p>${prof}`)
      + kart('Açılış', acilis)
      + (har ? kart('Hareket ve performans', har) : '');
  };
  B.tema = () => {
    const el = t(() => V47.Ayar.elmasTema(), 'koyu'), al = t(() => V43.tercih(), 'gece');
    return kart('Elmas Öğrenme Alanı', `<p class="ga614-n">Elmas alanının açık ya da koyu görünümü.</p>${secim('Elmas görünümü', [['acik', 'Açık'], ['koyu', 'Koyu'], ['oto', 'Otomatik']], el, 'V62.Genel.elmas')}`)
      + kart('Altın Öğrenme Alanı', `<p class="ga614-n">Altın alanının gündüz ya da gece görünümü.</p>${secim('Altın görünümü', [['gunduz', 'Gündüz'], ['gece', 'Gece'], ['oto', 'Otomatik']], al, 'V62.Genel.altin')}
<div class="p46-bb"><button type="button" onclick="V54.Tema.ac('altin')">Altın temalarını ve renkleri seç</button></div>`)
      + `<p class="ga614-n">“Otomatik”, telefonun açık/koyu ayarını izler. Elmas renk koleksiyonu Elmas alanında <b>Profilim › Ayarlar › Tema</b>, Öğretmen Modu teması öğretmen panelinde bulunur.</p>`;
  };
  B.ses = () => {
    const ses = t(() => V47.Ayar.B.ses(), ''), bil = t(() => V62.Bildirim.ayarHTML(), '');
    return (ses ? kart('Ses ve müzik', ses, 'ga614-ses') : '') + kart('Bildirimler', bil || '<p class="ga614-n">Bildirim ayarları bulunamadı.</p>');
  };
  B.gizlilik = () => {
    const P = V62.Gizlilik5 || {}, M = String(P.METIN || '').split('%%RAPOR%%').join(`<a href="mailto:${rapor()}">${rapor()}</a>`);
    const veri = `<p class="ga614-n">Uygulamanın bütün kayıtları yalnız bu cihazda tutulur.</p><div class="p46-bb"><button type="button" class="p" onclick="V62.Yerel.disaAktar()">Verileri yedekle</button><button type="button" onclick="V62.Yerel.secVeOku()">Yedekten geri yükle</button></div>
<div class="p46-bb"><button type="button" class="hz62-tehlike" onclick="V62.Hizmet.cihazSil()">Bu cihazdaki bütün verilerimi sil</button></div>`;
    return kart('Verilerim', veri, 'ga614-veri') + `<article class="ga614-belge g625-pol" id="ga614-giz"><p class="ga614-yt">Yürürlük: ${esc(P.TARIH || '')} · Uygulama sürümü ${esc(surum())}</p>${M}</article>`;
  };
  B.kosullar = () => `<article class="ga614-belge kk614" id="ga614-kk"><h2 class="ga614-bb">Kullanım Koşulları ve Fikrî Mülkiyet Hakları</h2><p class="ga614-yt">Yürürlük: ${esc(K.TARIH)} · Uygulama sürümü ${esc(surum())}</p>${String(K.METIN).split('%%RAPOR%%').join(`<a href="mailto:${rapor()}">${rapor()}</a>`)}</article>`;
  B.telif = B.kosullar;
  B.hakkinda = () => kart('', `<p class="ga614-ad">${esc(G.AD)}</p><p>Din Kültürü ve Ahlak Bilgisi dersine yönelik, 4–12. sınıflar için dijital öğrenme platformu. Konu anlatımları, özetler, kartlar, testler ve oyunlarla öğrenmeyi; Öğretmen Modu ile haftalık ders planlamayı destekler.</p>
<ul class="ga614-l"><li><b>İki öğrenme alanı:</b> Elmas (sade ve hızlı) ve Altın (keşif odaklı). İçerikler ve ilerleme kaydı aynıdır.</li>
<li><b>Çevrimdışı çalışır:</b> Ders içerikleri uygulamanın içindedir. Hesap, giriş, reklam ve satın alma yoktur.</li>
<li><b>Veriler cihazda:</b> Kayıtlarınız yalnız bu cihazda saklanır; hiçbir sunucuya gönderilmez.</li>
<li><b>İçeriklerin dayanağı:</b> Millî Eğitim Bakanlığı Din Kültürü ve Ahlak Bilgisi öğretim programları ve ders kitapları. Öğretim programı, ders kitabı ve meal metinlerinin hakları ilgili hak sahiplerine aittir.</li></ul>`)
    + kart('Açık kaynak bileşenler', `<ul class="ga614-l"><li><b>Inter</b> ve <b>Literata</b> yazı tipleri — SIL Open Font License 1.1</li><li><b>pako</b> (veri sıkıştırma) — MIT ve Zlib lisansları</li></ul>
<details class="ga614-lis"><summary>Lisans metinlerini göster</summary><p class="ga614-n">Lisansların özgün (İngilizce) metinleri; bileşenlerin telif bildirimleriyle birlikte.</p><pre lang="en" tabindex="0">${esc(G.LISANS)}</pre></details>`)
    + kart('Belgeler', `<div class="p46-bb"><button type="button" onclick="V62.Genel.bolum('gizlilik')">Gizlilik politikası</button><button type="button" onclick="V62.Genel.bolum('kosullar')">Kullanım koşulları</button></div>`)
    + `<p class="ga614-tl">${esc(G.telif())}</p>`;
  B.surum = () => {
    const d = G._cihaz || {};
    // ders içeriği: indirilmiş ve etkin bir paket varsa onun sürümü, yoksa uygulamayla gelen içerik sürümü
    const ak = t(() => +((V62.Icerik.meta().aktif || {}).surum) || 0, 0), tb = t(() => V62.Icerik.tabanSurum(), 0);
    const ic = ak > tb ? `Sürüm ${ak} (indirilen güncelleme)` : (tb ? `Sürüm ${tb} (uygulamayla gelen)` : '');
    const satir = (a, b) => `<div class="ga614-sv"><dt>${a}</dt><dd>${b}</dd></div>`;
    return kart('', `<dl class="ga614-svl">${satir('Uygulama sürümü', esc(surum()) || 'Bilinmiyor')}
${satir('Platform', apk() ? 'Android uygulaması' : 'Web sürümü')}
${apk() ? satir('Android paketi', d.paket ? esc(d.paket) : '<span class="ga614-bek">okunuyor…</span>') + satir('Android sürümü', d.android ? esc(d.android) : '—') : ''}
${ic ? satir('Ders içeriği', esc(ic)) : ''}</dl>`) + kart('Belgelerin yürürlük tarihi', `<dl class="ga614-svl">${satir('Gizlilik politikası', esc((V62.Gizlilik5 || {}).TARIH || ''))}
${satir('Kullanım koşulları', esc(K.TARIH))}</dl>`) + `<p class="ga614-tl">${esc(G.telif())}</p>`;
  };

  /* ---------- panel ---------- */
  const acik = () => !!$i('ga614');
  G.acikMi = acik;
  const ciz = () => {
    const o = $i('ga614'); if (!o) return;
    const k = G._k, b = k && bul(k);
    const ust = `<header class="ga614-ust"><button type="button" class="ga614-g" onclick="V62.Genel.geri()" aria-label="${b ? 'Genel Ayarlar listesine dön' : 'Genel Ayarları kapat'}">${ik('geri', 20)}<span>${b ? 'Genel Ayarlar' : 'Kapat'}</span></button>
<h1 id="ga614-h" tabindex="-1">${b ? esc(b[1]) : 'Genel Ayarlar'}</h1></header>`;
    let govde;
    if (b) govde = `<div class="ga614-bol" data-k="${k}">${B[k]()}</div>`;
    else {
      govde = `<p class="ga614-gir">Öğrenme alanı seçmeden ulaşabileceğin ortak ayarlar ve belgeler.</p>` + GRUP.map(([g, gad]) => `<section class="ga614-gr" aria-labelledby="ga614-gr-${g}"><h2 id="ga614-gr-${g}">${gad}</h2><ul>${G.BOLUM.filter((x) => x[4] === g).map(([bk, ad, ack, ikk]) => `<li><button type="button" class="ga614-s" data-b="${bk}" onclick="V62.Genel.bolum('${bk}')"><span class="ga614-i">${ik(ikk)}</span><span class="ga614-st"><b>${ad}</b><small>${bk === 'surum' ? 'Sürüm ' + esc(surum()) : ack}</small></span>${ik('sag', 18)}</button></li>`).join('')}</ul></section>`).join('')
        + `<p class="ga614-tl">${esc(G.telif())}</p>`;
    }
    o.innerHTML = `<div class="ga614-in">${ust}<div class="ga614-ic">${govde}</div></div>`;
  };
  G.yenile = function () {
    if (!acik() || !G._k) return;
    const ae = document.activeElement;
    if (ae && $i('ga614').contains(ae) && (ae.tagName === 'INPUT' || ae.tagName === 'SELECT' || ae.tagName === 'TEXTAREA')) return;
    const b = $i('ga614').querySelector('.ga614-bol'); if (!b || !B[G._k] || G._k === 'kosullar' || G._k === 'telif' || G._k === 'gizlilik') return;
    const y = $i('ga614').scrollTop; b.innerHTML = B[G._k](); $i('ga614').scrollTop = y;
  };
  G.ac = function (k) {
    let o = $i('ga614');
    if (!o) {
      o = document.createElement('div'); o.id = 'ga614'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'ga614-h');
      document.body.appendChild(o); document.documentElement.classList.add('ga614-acik');
      G._once = document.activeElement;
      try { history.pushState({ga614: 1}, ''); } catch (x) {}
      o.addEventListener('click', (ev) => { const bt = ev.target.closest && ev.target.closest('button'); if (bt && !bt.closest('.ga614-ust') && !bt.classList.contains('ga614-s')) { setTimeout(G.yenile, 250); setTimeout(G.yenile, 900); } });
      o.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !(UI._stack && UI._stack.length)) { ev.stopPropagation(); G.geri(); } });
    }
    G._k = null; ciz();
    if (k && bul(k)) G.bolum(k); else odak();
  };
  const odak = () => { try { $i('ga614-h').focus({preventScroll: true}); } catch (x) {} };
  G.bolum = function (k) {
    if (k === 'sorun') { G.sorun(); return; }
    if (!bul(k)) return;
    if (!acik()) { G.ac(k); return; }
    const ilk = !G._k;
    G._k = k; ciz();
    try { if (ilk && history.state && history.state.ga614 === 1) history.pushState({ga614: 2}, ''); else if (history.state && history.state.ga614 === 2) history.replaceState({ga614: 2}, ''); } catch (x) {}
    const o = $i('ga614'); o.scrollTop = 0;
    if (k === 'telif') { const h = $i('fikri-mulkiyet'); if (h) requestAnimationFrame(() => { o.scrollTop = Math.max(0, h.getBoundingClientRect().top - o.getBoundingClientRect().top + o.scrollTop - 64); }); }
    if (k === 'surum' && apk() && !G._cihaz) G.cihazIste();
    odak();
  };
  G.kapat = function () {
    const o = $i('ga614'); if (!o) return;
    o.remove(); document.documentElement.classList.remove('ga614-acik'); G._k = null;
    try { if (G._once && G._once.focus) G._once.focus({preventScroll: true}); } catch (x) {}
  };
  // görünür geri düğmesi = geri tuşu (geçmiş kaydı varsa geri al; popstate aynı işi yapar)
  G.geri = function () {
    const st = history.state || {};
    if (st.ga614 && ((G._k && st.ga614 === 2) || (!G._k && st.ga614 === 1))) { history.back(); return; }
    if (G._k) { G._k = null; ciz(); odak(); } else G.kapat();
  };
  addEventListener('popstate', () => {
    if (!acik()) return;
    const lv = (history.state && history.state.ga614) || 0;
    if (lv >= 2) return;
    if (lv === 1) { if (G._k) { G._k = null; ciz(); odak(); } return; }
    G.kapat();
  });

  /* ---------- eylemler (mevcut işlevler) ---------- */
  G.acilis = function () {
    const pr = t(() => V39.pref(), {}) || {}, h = !pr.hatirla;
    try { V39.setPref({hatirla: h}); } catch (x) {}
    const c = $i('uye39-hat'); if (c) c.checked = h;
    G.yenile();
  };
  G.sinif = function () { try { V53.Hesap.sinifAc(true); } catch (x) {} };
  G.elmas = function (k) {
    // Altın açıkken sayfanın görünümü Altın'ın; Elmas tercihi yalnız kaydedilir (Elmas'a geçince uygulanır)
    if (t(() => V39.on, false)) { try { if (k === 'oto') localStorage.setItem('dk-tema47', 'oto'); else { localStorage.removeItem('dk-tema47'); localStorage.setItem('dk-theme', k === 'acik' ? 'light' : 'dark'); } } catch (x) {} }
    else { try { V47.Ayar.elmasSec(k); } catch (x) {} }
    G.yenile();
  };
  G.altin = function (k) { try { V54.Tema.mod('altin', k); } catch (x) { try { V43.ayarla(k); } catch (y) {} } G.yenile(); };
  G.sorun = function () { try { V62.Sorun.ac({tur: 'genel', modul: 'Genel Ayarlar'}); } catch (x) { console.warn('[V62.14] sorun', x); } };
  G.cihazIste = function () {
    // V62.Sorun'un köprü isteği (tek yerde): {tur:'cihaz'} → {android, model, paket}
    try {
      V62.Sorun.cihazAl().then((y) => {
        G._cihaz = y || {paket: 'okunamadı'};
        const b = G._k === 'surum' && $i('ga614') && $i('ga614').querySelector('.ga614-bol'); if (b) b.innerHTML = B.surum();
      }).catch(() => {});
    } catch (x) {}
  };
  // mevcut ayar bölümlerinin kendi yeniden çizim çağrıları açık paneli de tazelesin
  [['V47', () => V47.Ayar, 'ciz'], ['Bildirim', () => V62.Bildirim, 'ciz'], ['Merak', () => V62.Merak, 'ciz']].forEach(([, f, a]) => {
    try { const o = f(); if (o && typeof o[a] === 'function') { const a0 = o[a]; o[a] = function () { const r = a0.apply(this, arguments); try { G.yenile(); } catch (x) {} return r; }; } } catch (x) {}
  });

  /* ---------- bağlantılar: panel içindeki belgeler panelde açılır ---------- */
  addEventListener('click', (ev) => {
    const a = ev.target && ev.target.closest && ev.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href') || '', ic = !!a.closest('#ga614');
    let hedef = '';
    if (/(^|\/)kullanim-kosullari\.html(\?|#|$)/.test(h)) hedef = 'kosullar';
    else if (ic && /(^|\/)gizlilik\.html(\?|#|$)/.test(h)) hedef = 'gizlilik';
    else if (ic && h === '#veri625') { ev.preventDefault(); ev.stopPropagation(); const v = $i('ga614').querySelector('.ga614-veri'); if (v) v.scrollIntoView({block: 'start'}); return; }
    if (!hedef) return;
    ev.preventDefault(); ev.stopPropagation();
    if (!ic) { try { if (UI._stack && UI._stack.length) UI.close(); } catch (x) {} setTimeout(() => G.ac(hedef), 260); } else G.bolum(hedef);
  }, true);

  /* ---------- mod seçim ekranı: dişli + telif ---------- */
  G.secimSus = function () {
    const o = $i('uye39'); if (!o) return;
    const ust = o.querySelector('.o42-ust');
    if (ust && !ust.querySelector('.ga614-d')) ust.insertAdjacentHTML('afterbegin', `<button type="button" class="ga614-d" onclick="V62.Genel.ac()" aria-label="Genel Ayarlar" title="Genel Ayarlar">${ik('disli', 22)}</button>`);
    const alt = o.querySelector('.o42-alt') || o.querySelector('.uye39-in');
    if (alt && !o.querySelector('.tl614')) alt.insertAdjacentHTML('beforeend', `<p class="tl614" lang="tr"><span>© ${G.YIL} ${esc(G.AD)}.</span> <span>Tüm hakları saklıdır.</span></p>`);
  };
  try { const s0 = V39.secim; V39.secim = function (show) { const r = s0.apply(this, arguments); if (show) { try { G.secimSus(); } catch (x) { console.warn('[V62.14] seçim ekranı', x); } } else if (acik() && !t(() => V42._acilis, 0)) { /* seçim ekranı kapanınca panel de kapanır */ G.kapat(); } return r; }; } catch (x) {}
  try { G.secimSus(); } catch (x) {}

  /* ---------- uygulama içinden: Ayarlar › Verilerim ve Profilim ---------- */
  try {
    const A4 = V62.Ayar4;
    if (A4 && A4.veriHTML) { const v0 = A4.veriHTML; A4.veriHTML = function () { return v0.apply(this, arguments).replace(/(<a href="[^"]*"[^>]*>Gizlilik politikası<\/a>)/, '$1 · <a href="kullanim-kosullari.html">Kullanım koşulları</a> · <a href="#" onclick="event.preventDefault();V62.Genel.ac()">Genel Ayarlar</a>'); }; }
  } catch (x) {}
})();
