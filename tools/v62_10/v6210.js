/* ===================== V62.10: Sınıfım, Altın sınıf seçici, Merak konumu ve bildirim akışı, Altın Yolculuk kartları =====================
   1) Sınıfım = profil sınıfı (V53.Hesap.sinif(), dk-profil53). Başka bir sınıfa bakmak (G.pg / G.g / dk-ilerleme39.sonSinif) profil
      sınıfını ve “Sınıfım” hedefini DEĞİŞTİRMEZ. KÖK NEDEN (V50.Nav): Altın alt menüsündeki “Sınıfım” düğmesinin hedefi
      `G.pg || sonSinif` (son bakılan sınıf) idi; 12. sınıfa bakınca “Sınıfım” 12'yi açıyordu. Derlemede V50.Nav profil sınıfına
      bağlandı; Elmas “Sınıfıma git” zaten profil sınıfını kullanıyordu. Her iki mod aynı yardımcıları kullanır (V62.Sinif10).
   2) Altın üst çubuğunda “Sınıfım” düğmesi (.sc610) → altın sınıf seçici (4–12); kartın dokunuşu yalnız o sınıfa götürür,
      profil sınıfı yalnız “Sınıfımı değiştir” ile değişir. Elmas'ta seçici = mevcut Sınıflar ekranı (renkli kartlar).
   3) Merak: kart ve “Ayrıntısını konuda oku” konumu V62.Konum ile — yapışkan üst çubuk + sekme çubuğu ve alt menü ölçülür,
      cevabın bulunduğu bölüm (başlık + işaretli bütün parçalar) ikisinin ARASINA yerleştirilir. KÖK NEDEN: V62.7 yalnız ilk
      işarete `scrollIntoView({block:'center'})` yapıyordu (yapışkan çubuklar, alt menü ve çok parçalı cevap hesaba katılmıyordu;
      ikinci parça alt menünün altında kalıyordu) ve kart konumu `setTimeout + scrollBy(-70)` tahminiydi.
   4) Bildirime dokunma (Android, kaynak 'bildirim'): KÖK NEDEN: uygulama soğuk açılışta önce “Nasıl öğrenmek istersin?” seçim
      ekranını (#uye39, giriş ekranı) açıyordu; V62.7 Merak akışı bu ekranı kapatmadan konuyu ALTINA açıyordu ve modu
      değiştirmiyordu. Şimdi: tanışma bitene kadar bekler, seçim ekranını (geçmişin kökü olarak) kapatır, Elmas'a geçer ve
      Elmas ana sayfasındaki DKAB Merak Köşesi kartını BİLDİRİMDEKİ kimlikle, cevabı açık olarak gösterir.
   5) Altın Yolculuk kartları (.ay61) ana sayfalardan kaldırıldı; ödül sistemi, kayıtlar (dk-odul61), Altın hakkı ve kutlama
      penceresi (V61.Odul.kutla) aynen çalışır. İlerleme Profilim › Koleksiyonum'da görünür.
   Kayıt anahtarı eklenmedi; bütün kullanıcı verisi aynen kalır. */
(function () {
  if (typeof V39 === 'undefined' || typeof V30 === 'undefined') return;
  const V62 = window.V62 = window.V62 || {};
  const altin = () => !!V39.on;
  const GR = () => (V39.GR && V39.GR.length ? V39.GR : [4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const off = () => { try { return !!(V30.off && V30.off()); } catch (x) { return false; } };

  /* ======================= 1. Sınıfım ======================= */
  const S = V62.Sinif10 = {};
  S.benim = () => { try { const s = +(V53.Hesap && V53.Hesap.sinif()); return GR().includes(s) ? s : 0; } catch (x) { return 0; } };
  S.kademe = (g) => (g <= 4 ? 'İlkokul' : g <= 8 ? 'Ortaokul' : 'Ortaöğretim');
  /* ekranda bakılan sınıf (yoksa 0) */
  S.bakilan = function () {
    try {
      const tg = (id) => { const t = id && Store.get('topics', id); return t ? +t.grade : 0; };
      if (altin()) return ['psinif', 'punite', 'pozet'].includes(view) ? +G.pg || 0 : view === 'pders' ? tg(G.pt) : 0;
      return view === 'grade' ? +G.g || 0 : view === 'topic' ? tg(G.t) : 0;
    } catch (x) { return 0; }
  };
  S.git = function (g) { g = +g; if (!GR().includes(g)) return; try { UI.close(); } catch (x) {} if (altin()) go('psinif', {pg: g}); else go('grade', {g}); };
  S.sinifima = function () { const s = S.benim(); if (s) S.git(s); else S.degistir(); };
  S.degistir = function () { try { UI.close(); } catch (x) {} setTimeout(() => { try { V53.Hesap.sinifAc(true); } catch (x) {} }, 60); };

  /* Altın sınıf seçici (alt pencere). Elmas'ta seçici = Sınıflar ekranı. */
  S.kartHTML = function (g, ben, bak) {
    return `<button type="button" role="listitem" class="sc610-k${g === ben ? ' ben' : ''}${g === bak ? ' su' : ''}" style="--ca:var(--g${g}a);--cb:var(--g${g}b)" onclick="V62.Sinif10.git(${g})" aria-label="${g}. sınıf${g === ben ? ', Sınıfım' : ''}${g === bak ? ', şu an buradasın' : ''}">
<span class="sc610-md" aria-hidden="true"><b>${g}</b></span><span class="sc610-ad"><b>${g}. Sınıf</b><small>${S.kademe(g)}</small></span>${g === ben ? '<span class="sc610-rz">Sınıfım</span>' : g === bak ? '<span class="sc610-rz su">Buradasın</span>' : ''}</button>`;
  };
  S.panel = function () {
    if (!altin()) { go('classes'); return; }
    const ben = S.benim(), bak = S.bakilan();
    UI.sheet({title: 'Sınıflar', body: () => `<div class="sc610-p">
<p class="sc610-not">${ben ? `Sınıfım: <b>${ben}. sınıf</b>. Başka bir sınıfa bakmak profilindeki sınıfı değiştirmez.` : 'Profilinde sınıf seçili değil.'}</p>
<div class="sc610-g" role="list" aria-label="Sınıflar 4–12">${GR().map((g) => S.kartHTML(g, ben, bak)).join('')}</div></div>`,
    footer: () => `${ben ? `<button type="button" class="p sc610-don" onclick="V62.Sinif10.sinifima()" aria-label="Sınıfıma dön: ${ben}. sınıf">Sınıfıma dön</button>` : ''}<button type="button" onclick="V62.Sinif10.degistir()">${ben ? 'Sınıfımı değiştir' : 'Sınıfımı seç'}</button>`});
    try { document.querySelector('.v-ov')?.classList.add('sc610-ov'); } catch (x) {}
  };
  S.dugmeHTML = function () {
    const ben = S.benim();
    return `<button type="button" class="sc610" onclick="V62.Sinif10.panel()" aria-haspopup="dialog" aria-label="${ben ? `Sınıfım: ${ben}. sınıf. Sınıf seç` : 'Sınıf seç'}" title="Sınıflar"><span class="sc610-n" aria-hidden="true">${ben || '?'}</span><span class="sc610-t">Sınıfım</span></button>`;
  };
  /* Altın üst çubukları: koridor (.ust40) ve sayfa çubuğu (.p39-top) */
  S.yerlestir = function () {
    if (!altin()) { document.querySelectorAll('.sc610').forEach((b) => b.remove()); return; }
    const ben = String(S.benim() || '?');
    const koy = (cubuk, once) => {
      if (!cubuk) return;
      let b = cubuk.querySelector(':scope > .sc610');
      if (b && b.querySelector('.sc610-n').textContent === ben) return;
      if (b) b.remove();
      const t = document.createElement('div'); t.innerHTML = S.dugmeHTML(); b = t.firstElementChild;
      if (once && once.parentNode === cubuk) cubuk.insertBefore(b, once); else cubuk.appendChild(b);
    };
    const u = document.querySelector('#p40 .ust40'); if (u) koy(u, u.querySelector(':scope > .md50, :scope > .sp40 + *'));
    document.querySelectorAll('.p39-top').forEach((p) => koy(p, p.querySelector(':scope > .p39-ib')));
  };
  /* Altın sınıf merkezinde başka bir sınıfa bakılırken: “Sınıfıma dön” şeridi
     (Elmas sınıf ekranında V53'ün “Kendi sınıfıma dön (N.)” çubuğu zaten var; o da profil sınıfına gider) */
  S.serit = function () {
    const var0 = document.querySelector('#app .sc610-bar');
    const ben = S.benim(), bak = altin() && view === 'psinif' ? +G.pg || 0 : 0;
    if (!ben || !bak || bak === ben) { if (var0) var0.remove(); return; }
    if (var0 && +var0.dataset.g === bak) return;
    if (var0) var0.remove();
    const yer = document.querySelector('#app .p39-cr') || document.querySelector('#app nav[aria-label="Konum"]');
    const h = `<div class="sc610-bar" data-g="${bak}" role="note"><span><b>${bak}. sınıfa</b> bakıyorsun · Sınıfım: ${ben}. sınıf</span><button type="button" onclick="V62.Sinif10.sinifima()">Sınıfıma dön</button></div>`;
    if (yer) yer.insertAdjacentHTML('afterend', h); else document.getElementById('app')?.insertAdjacentHTML('afterbegin', h);
  };
  /* Altın alt menüsü: başka bir sınıfın ekranındayken “Sınıfım” seçili görünmez (hedefi profil sınıfıdır) */
  S.altMenu = function () {
    const n = document.getElementById('bn50'); if (!n || n.hidden) return;
    const b = n.querySelector('button[data-k="sinif"]'); if (!b) return;
    const bak = S.bakilan(), ben = S.benim();
    if (bak && ben && bak !== ben && b.classList.contains('on')) { b.classList.remove('on'); b.removeAttribute('aria-current'); }
  };

  /* ======================= 2. Görünür alan ve konumlama ======================= */
  const K = V62.Konum = {PAY: 12};
  /* yapışkan/sabit üst çubukların alt kenarı (yapıştığı hâliyle) ve alt menünün üst kenarı */
  K.kenar = function () {
    const vh = innerHeight, vw = innerWidth; let ust = 0, alt = vh;
    for (const el of document.querySelectorAll('body *')) {
      const c = getComputedStyle(el);
      if (c.position !== 'sticky' && c.position !== 'fixed') continue;
      if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) continue;
      if (el.closest('.v-ov, #uye39, #tn629, #sn53, #rh517-m, #rh517-bal, #rh517-h, .toast')) continue;
      const r = el.getBoundingClientRect();
      if (r.height <= 0 || r.width < vw * 0.5 || r.height > vh * 0.35) continue;
      if (c.position === 'sticky') { const t = parseFloat(c.top); if (isFinite(t) && t < vh * 0.4) ust = Math.max(ust, t + r.height); }
      else if (r.top < vh * 0.3 && r.bottom < vh * 0.45) ust = Math.max(ust, r.bottom);
      else if (r.bottom >= vh - 4 && r.top > vh * 0.5) alt = Math.min(alt, r.top);
    }
    return {ust: Math.round(ust), alt: Math.round(alt)};
  };
  /* belge içindeki dikey konum (geçiş animasyonunun transform'undan etkilenmez) */
  K.y = function (el) { let y = 0; for (let x = el; x; x = x.offsetParent) y += x.offsetTop; return y; };
  /* el'i (ve içindeki işaretleri) üst çubukların altına, alt menünün üstüne yerleştirir */
  K.hedef = function (el, isaretler) {
    const {ust, alt} = K.kenar(), P = K.PAY, bos = alt - ust - 2 * P;
    const y0 = K.y(el), M = [...(isaretler || [])].filter((m) => m.getClientRects().length);
    const son = M.length ? Math.max(...M.map((m) => K.y(m) + m.offsetHeight)) : y0 + Math.min(el.offsetHeight, bos);
    let top = y0 - ust - P;
    if (son - y0 > bos && M.length) {
      // bölüm tamamen sığmıyor: başlık + ilk cevap parçası sığıyorsa başlıktan başla, sığmıyorsa ilk cevap parçasından
      const ilk = M.reduce((a, m) => (K.y(m) < K.y(a) ? m : a), M[0]);
      if (K.y(ilk) + ilk.offsetHeight - y0 > bos) top = K.y(ilk) - ust - P;
    }
    const enCok = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    return {top: Math.max(0, Math.min(enCok, Math.round(top))), ust, alt};
  };
  K.goster = function (el, isaretler, yumusak) {
    if (!el) return null;
    const h = K.hedef(el, isaretler);
    try { scrollTo({top: h.top, behavior: yumusak && !off() ? 'smooth' : 'auto'}); } catch (x) { scrollTo(0, h.top); }
    return h;
  };
  /* go() çizimden hemen sonra scrollTo(0,0) yapar: konumlama aynı işlem bitince (mikro görev) yapılır */
  K.sonra = (f) => { try { queueMicrotask(f); } catch (x) { Promise.resolve().then(f); } };

  /* ======================= 3. Merak Köşesi ======================= */
  const M = V62.Merak;
  if (M) {
    const blok = () => document.querySelector('#tb article.mk627-blk');
    M.bolumeGit = function () {
      const a = blok();
      if (!a) { UI.toast('Bölüm bu ekranda bulunamadı.'); return; }
      K.goster(a, a.querySelectorAll('mark.km-hl'), true);
      try { a.classList.add('mk610-vurgu'); setTimeout(() => a.classList.remove('mk610-vurgu'), 2400); } catch (x) {}
    };
    /* konu açıldıktan sonra: kart (konunun başında) ya da doğrudan cevabın bölümü */
    M.yerlesSonra = function (ne) {
      K.sonra(() => {
        try {
          if (ne === 'bolum' && blok()) { const a = blok(); K.goster(a, a.querySelectorAll('mark.km-hl'), false); return; }
          const k = document.querySelector('#tb .mk627'); if (k) K.goster(k, null, false);
        } catch (x) {}
      });
    };
    /* ana sayfa kartından “Ayrıntısını konuda oku”: konu açılır ve doğrudan cevabın bölümüne gidilir */
    M.ayrinti = function (id) {
      const q = M.bul(id); if (!q) return;
      try { UI.close(); } catch (x) {}
      if (!q.sd && M.konuAcik(q)) {
        M._hedef = {id: q.id, t: q.t, k: 'ev', bolum: 1};
        try { if (window.KMAP) KMAP.jump = null; } catch (x) {}
        if (altin()) go('pders', {pt: q.t, ptab: 'anlat'}); else go('topic', {t: q.t, tab: 'anlat'});
      } else go('merak627', {mk627: q.id});
    };
    M._ev = '';
    M.evKapat = function () { M._ev = ''; try { M.evCiz(); } catch (x) {} };
    const cevapHTML = (q) => q.sd ? q.c.map((x, j) => `<span class="mk610-ay"><sup>${e(q.ay[j])}</sup> ${e(x)}</span>`).join(' ') : e(M.cevap(q));
    const ev0 = M.evHTML;
    M.evHTML = function () {
      const q = M._ev && M.bul(M._ev);
      if (!q || q.y !== 1) return ev0.apply(this, arguments);
      return `<div class="mk627-ev mk610-acik" data-k="${q.id}|ac" id="mk610-ev" tabindex="-1" role="region" aria-labelledby="mk610-s">
<div class="mk610-ic"><span class="mk627-ey">DKAB Merak Köşesi</span><span class="mk627-ets">${M.etiketler(q)}</span>
<span class="mk627-s" id="mk610-s">${e(q.s)}</span>
<p class="mk610-c"><b>Cevap</b>${cevapHTML(q)}</p>
<div class="mk627-dd mk610-dd"><button type="button" class="mk627-b1" onclick="V62.Merak.ayrinti('${q.id}')">${!q.sd && M.konuAcik(q) ? 'Ayrıntısını konuda oku' : 'Ayrıntıyı gör'}</button><button type="button" onclick="V62.Merak.evKapat()">Kapat</button></div></div></div>`;
    };
    /* bildirime dokunuldu: giriş/seçim ekranı yok → Elmas ana sayfası → bildirimdeki soru açık */
    M.bildirimAc = function (id) {
      M._bildirim = {id, n: 0};
      const q = M.bul(id), yayinda = !!(q && q.y === 1);
      const dene = (n) => {
        const de = document.documentElement;
        const bekle = typeof V38 === 'undefined' || !V38.isReady || de.classList.contains('tn629-acik') || document.getElementById('tn629') ||
          document.getElementById('sn53') || document.getElementById('boot36');
        if (bekle) { if (n < 480) setTimeout(() => dene(n + 1), 250); return; }
        try { UI.close(); } catch (x) {}
        M._ev = yayinda ? id : '';
        const uye = document.getElementById('uye39');
        try {
          if (uye && V42._acilis) {                     // açılıştaki seçim ekranı: V39.sec ile aynı — Elmas ana sayfası geçmişin kökü olur
            V42._acilis = 0; V30.noPush = 1;
            try { V42.gec('normal'); if (view !== 'home') go('home'); } finally { V30.noPush = 0; }
            V30.hist = []; V30.cur = 0; try { history.replaceState({v30: 0}, ''); } catch (x) {}
          } else {
            if (uye) V39.secim(false);
            if (altin() || uye) V42.gec('normal');
            if (view !== 'home') go('home'); else draw();
          }
        } catch (x) { console.warn('[V62.10] bildirim', x); try { V39.secim(false); V39.on = false; go('home'); } catch (y) {} }
        M._bildirim.n = 1;
        if (!yayinda) { try { UI.toast('Bu merak sorusu artık yayında değil.'); } catch (x) {} return; }
        K.sonra(() => { const k = document.getElementById('mk610-ev'); if (k) { K.goster(k, null, false); try { k.focus({preventScroll: true}); } catch (x) {} } });
      };
      dene(0);
      return true;
    };
    const ac0 = M.ac;
    M.ac = function (id, kaynak) { if (kaynak === 'bildirim') return M.bildirimAc(id); return ac0.apply(this, arguments); };
  }

  /* ======================= 4. Altın Yolculuk kartları ======================= */
  try {
    if (window.V61 && V61.Odul) V61.Odul.kart = function () { document.querySelectorAll('#app .ay61').forEach((k) => k.remove()); };
    /* hatırlatma bildirimi (V62.4, hedef 'yolculuk'): kart yok → Profilim › Koleksiyonum (seri ve giriş günleri orada) */
    if (V62.Bildirim) {
      V62.Bildirim.ac = function (hedef) {
        if (hedef !== 'yolculuk') return;
        const dene = (n) => {
          const de = document.documentElement;
          if (typeof V38 === 'undefined' || !V38.isReady || de.classList.contains('tn629-acik') || document.getElementById('boot36')) { if (n < 480) setTimeout(() => dene(n + 1), 250); return; }
          try { UI.close(); } catch (x) {}
          if (document.getElementById('uye39')) V39.secim(false);
          go('profil46');
          K.sonra(() => { const k = document.getElementById('kol61'); if (k) { K.goster(k, null, false); k.classList.add('vurgu624'); setTimeout(() => k.classList.remove('vurgu624'), 2600); } });
        };
        dene(0);
      };
    }
  } catch (x) {}

  /* ======================= 5. çizim kancası ======================= */
  const d0 = draw;
  window.draw = draw = function () {
    const r = d0.apply(this, arguments);
    try { S.yerlestir(); S.serit(); S.altMenu(); } catch (x) { console.warn('[V62.10] sınıf', x); }
    try { if (window.V61 && V61.Odul) V61.Odul.kart(); } catch (x) {}
    return r;
  };
  try { if (window.V50 && V50.Nav && V50.Nav.ciz) { const c0 = V50.Nav.ciz; V50.Nav.ciz = function () { const r = c0.apply(this, arguments); try { S.altMenu(); } catch (x) {} return r; }; } } catch (x) {}
  try { S.yerlestir(); } catch (x) {}
})();
