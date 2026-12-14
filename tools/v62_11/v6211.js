/* ===================== V62.11: müfredat eşlemesi, oyun görünürlüğü ve yayını, iki modda sınıf seçici, Tabu tek kişilik mod =====================
   1) Müfredat: her sınıfın kendi programı (MUF62, derlemede pvOf'un yanına yazılır): 4→2018, 5–7→2026 TYMM, 8→2018, 9–11→2026,
      12→2018. “2024 Programı” seçeneği hiçbir yerde yok (yapılandırma, süzgeçler, iletiler). Gerçek 2024 tarihleri (TTK kararı,
      KMAP.PROG) durur.
      KÖK NEDEN (0 oyun / kaybolan oyunlar): oyun görünürlüğü `PM(pvOf(sınıf), programYear)` ile ders programı seçimine bağlıydı;
      ctl() seçimi (S.prog + S.pset) BÜTÜN sınıflara uygulanıyordu: 2018 seçilince 5–7 ve 9–11, 2026 seçilince 4/8/12 oyunları,
      2024 seçilince hepsi kayboluyordu. Oyun merkezi artık ders program seçiminden bağımsızdır: her oyun kendi sınıfının
      programıyla (MUF62) eşleşirse görünür (V62.Oyun11.gorunur). Ders/konu ekranlarının program seçimi aynen çalışır; seçilen
      programda o sınıfın verisi yoksa sınıfın kendi programı gösterilir (pvOf).
   2) Oyun denetimi (V62.Oyun11.denetle): tür tanımı (GT) + oyun motoru (GI) + başvurulan soru/kart kayıtları + motorun gerçekten
      kurulup ekran üretmesi (init, max > 0, html). Geçen ve kaynak sınıfı C OLMAYAN oyunlar açılışta bellekte 'published' yapılır
      (veri bloğu aynen). C (editör kontrolü gerekli: kaynaksız, mezhep, künye, hadis) oyunlar yayımlanmaz ve öğrenciye görünmez
      (V45 kuralı aynen). Geçemeyen oyun gizlenir, rapora yazılır. Oyun kimlikleri, puanlar (dk2.gscore) DEĞİŞMEZ.
   3) Sınıf seçici iki modda ortak altyapı (G.gf: tum56 + g): Sınıfım · Tüm sınıflar · 4 … 12. Elmas: “Oyun bul” paneli;
      Altın: Oyun Dünyası “Oyunlar” başlığının altında altın seçici, kategoriler aynen, kartlarda sınıf etiketi. Değişince oyun
      sayısı, tür sayıları, ünite/konu süzgeçleri güncellenir; geçersiz kalan ünite/konu/tür seçimi temizlenir.
   4) Tabu: “Tek kişi” modu (ipucu cümlesinden kavramı seç; doğru +10). Arkadaşla oynama modları aynen.
   Kayıt anahtarı eklenmedi. */
(function () {
  if (typeof V39 === 'undefined' || typeof V30 === 'undefined' || typeof GT === 'undefined' || typeof GI === 'undefined') return;
  const V62 = window.V62 = window.V62 || {};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const GR = [4, 5, 6, 7, 8, 9, 10, 11, 12];
  const altin = () => !!V39.on;
  const benim = () => { try { return (V62.Sinif10 && V62.Sinif10.benim()) || +(V53.Hesap && V53.Hesap.sinif()) || 0; } catch (x) { return 0; } };

  /* ======================= 1. müfredat ======================= */
  const M = V62.Muf = {};
  M.MUF = (typeof MUF62 !== 'undefined') ? MUF62 : {4: '2018', 5: '2026', 6: '2026', 7: '2026', 8: '2018', 9: '2026', 10: '2026', 11: '2026', 12: '2018'};
  M.prog = (g) => M.MUF[+g] || '';
  M.ad = (y) => (y === '2018' ? '2018 Öğretim Programı' : y === '2026' ? '2026 TYMM' : '');
  M.kisa = (y) => (y === '2018' ? '2018 programı' : y === '2026' ? 'TYMM' : '');
  M.eslesir = (x) => !!x && String(x.programYear || '') === M.prog(x.grade);

  /* ======================= harita: dikey düzen başlık payı ======================= */
  // Başlık + alt yazı gerçek yazı tipi ve sistem yazı boyutuyla (Android yazı ölçeği dahil) ölçülür.
  const HR = V62.Harita = {_o: {}};
  HR.basPay = function (W, n) {
    const k = W + ':' + String(n).length + ':' + (document.documentElement.style.fontSize || '') + ':' + innerWidth;
    if (HR._o[k]) return HR._o[k];
    let pay = 46;
    try {
      const d = document.createElement('div');
      d.className = 'km'; d.setAttribute('aria-hidden', 'true');
      d.style.cssText = 'position:absolute;left:-10000px;top:0;visibility:hidden;width:' + W + 'px';
      d.innerHTML = '<div class="kmz" style="position:relative;left:0;top:0;width:' + W + 'px;height:auto"><div class="kmz-h" style="position:relative;top:0;left:16px;width:' + Math.max(40, W - 32) + 'px">'
        + '<b>Dersle ilişkili kavramlar</b><small>' + n + ' kavram · ders metninde birlikte geçiyor · alt kavram değildir</small></div></div>';
      (document.querySelector('.km-stage') || document.body).appendChild(d);
      const h = d.querySelector('.kmz-h').getBoundingClientRect().height;
      d.remove();
      if (h > 0) pay = Math.max(46, Math.ceil(10 + h + 10));
    } catch (x) {}
    return (HR._o[k] = pay);
  };

  /* ======================= 2. oyun denetimi ve yayını ======================= */
  const O = V62.Oyun11 = {D: new Map()};
  const ALTIN_TUR = () => { try { const a = V59.Oyun && V59.Oyun.ALTIN_TUR; if (a) return [...a]; } catch (x) {} return ['tabu', 'benkimim']; };
  const kdC = (g) => { try { const k = V45.KD.kayit('games', g); return k && /C/.test(k.kat) ? (k.alt || 'C') : ''; } catch (x) { return ''; } };
  O.ham = () => { try { return (SEED['data/games.json'] || []).map((x) => Store.get('games', x.id) || x); } catch (x) { return []; } };
  O.seed = () => { try { return SEED['data/games.json'] || []; } catch (x) { return []; } };
  /* tek oyunun denetimi: {ok, tur, neden, c} — sonuç kimliğe göre önbellekte */
  O.denetle = function (g, yeniden) {
    if (!g || !g.id) return {ok: false, neden: 'kayıt yok'};
    if (!yeniden && O.D.has(g.id)) return O.D.get(g.id);
    let r = {ok: true, neden: '', c: kdC(g)};
    const bul = (col, id) => { try { return Store.get(col, id); } catch (x) { return null; } };
    try {
      if (!GT[g.gameType]) r = {ok: false, neden: 'desteklenmeyen tür: tür tanımı yok', destek: false};
      else if (!GI[g.gameType]) r = {ok: false, neden: 'desteklenmeyen tür: oyun motoru yok', destek: false};
      else {
        const eksik = [];
        (g.questionIds || []).forEach((id) => { const q = bul('questions', id); if (!q || !Array.isArray(q.options) || q.options.length < 2 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) eksik.push(id); });
        (g.cardIds || []).forEach((id) => { const c = bul('flashcards', id); if (!c || !(c.question || c.front) || !(c.answer || c.back)) eksik.push(id); });
        if (eksik.length) r = {ok: false, neden: 'eksik ya da hatalı başvuru: ' + eksik.slice(0, 4).join(', ') + (eksik.length > 4 ? ' …' : '')};
        else {
          const f = GI[g.gameType], g0 = GP.g, s0 = GP.st;
          try {
            const st = f.init(g), m = f.max(g, st); GP.g = g; GP.st = st;
            const h = f.html(g, st);
            if (!(m > 0)) r = {ok: false, neden: 'puanlanacak öğe yok (max ' + m + ')'};
            else if (!h || String(h).length < 50) r = {ok: false, neden: 'oyun ekranı üretilemedi'};
          } finally { GP.g = g0; GP.st = s0; }
        }
      }
    } catch (x) { r = {ok: false, neden: 'oyun motoru hata verdi: ' + String(x && x.message || x).slice(0, 120)}; }
    r.c = r.c || kdC(g); r.tur = g.gameType;
    O.D.set(g.id, r);
    return r;
  };
  O.oynanir = (g) => O.denetle(g).ok;
  /* öğrenciye görünürlük (gvis'in son halkası): sınıfın programı + oynanabilirlik + kaynak sınıfı C değil (editör kontrolü gerekli olan
     9 oyun V62.10'da öğrenciye “editör kontrolü gerekli” notuyla açıktı; artık yayımlanmaz ve gösterilmez, kayıtları durur) */
  O.gorunur = (g) => { if (!M.eslesir(g)) return false; const r = O.denetle(g); return r.ok && !r.c; };
  /* açılışta: geçerli ve C olmayan oyunlar bellekte yayında (veri bloğu aynen; ilk durum O.ilk'te) */
  O.ilk = {};
  O.yayinla = function () {
    const t0 = performance.now(); let n = 0;
    /* SEED nesnesi yerinde değişir (V62.9 V629Y ile aynı yöntem); editör yaması (dk2.patch) varsa o kazanır */
    O.seed().forEach((x) => {
      if (!x || !x.id) return;
      const g = Store.get('games', x.id) || x;
      if (!(x.id in O.ilk)) O.ilk[x.id] = g.status;
      const r = O.denetle(g);
      if (r.ok && !r.c && (g.status === 'review' || g.status === 'draft') && M.eslesir(g)) { x.status = 'published'; if (g !== x) g.status = 'published'; n++; }
    });
    O.sure = Math.round(performance.now() - t0); O.yayinlanan = n;
    return n;
  };
  /* sınıf bazında rapor */
  O.rapor = function () {
    const R = {}, T = {kayit: 0, oynanir: 0, desteklenmeyen: 0, hatali: 0, c: 0, yayinlanan: 0, eslesen: 0, uyumsuz: 0, elmas: 0, altin: 0};
    const hatalar = [], uyumsuz = [], cler = [];
    GR.forEach((g) => { R[g] = {program: M.prog(g), kayit: 0, oynanir: 0, desteklenmeyen: 0, hatali: 0, c: 0, yayinlanan: 0, eslesen: 0, uyumsuz: 0, elmas: 0, altin: 0, tur: {}}; });
    O.ham().forEach((x) => {
      const r = O.denetle(x), s = R[+x.grade]; if (!s) return;
      const es = M.eslesir(x), gor = es && r.ok && !r.c;
      s.kayit++; s.tur[x.gameType] = (s.tur[x.gameType] || 0) + 1;
      if (r.ok) s.oynanir++; else if (r.destek === false) s.desteklenmeyen++; else s.hatali++;
      if (!r.ok) hatalar.push([x.id, r.neden]);
      if (r.c) { s.c++; cler.push([x.id, x.gameType, r.c]); }
      if (x.status === 'published' && O.ilk[x.id] !== 'published') s.yayinlanan++;
      if (es) s.eslesen++; else { s.uyumsuz++; uyumsuz.push([x.id, x.grade, x.programYear]); }
      if (gor) { s.altin++; if (!ALTIN_TUR().includes(x.gameType)) s.elmas++; }
    });
    GR.forEach((g) => Object.keys(T).forEach((k) => { T[k] += R[g][k]; }));
    return {sinif: R, toplam: T, hatalar, uyumsuz, c: cler, sure: O.sure};
  };

  /* ======================= 3. ortak sınıf seçimi (iki mod) ======================= */
  O.secim = function () {
    const f = G.gf || {};
    if (!f.tum56) return {tip: 'ben', g: benim()};
    const g = +f.g || 0; return g ? {tip: 'sinif', g} : {tip: 'tum', g: 0};
  };
  O.sinif = () => { const s = O.secim(); return s.tip === 'tum' ? 0 : s.g; };
  O.etiket = () => { const s = O.secim(); return s.tip === 'tum' ? 'Tüm sınıflar' : s.g ? s.g + '. sınıf' : 'Tüm sınıflar'; };
  /* bu moddaki (Elmas: Altın türleri hariç) bütün görünür oyunlar — V53 sınıf havuzundan bağımsız */
  O.hepsi = function () {
    const A = altin(), H = ALTIN_TUR();
    return O.ham().filter((g) => g && GT[g.gameType] && (A || !H.includes(g.gameType)) && (typeof vis !== 'function' || vis(g)) && O.gorunur(g));
  };
  O.sayi = function (g) { const L = O.hepsi(); return g ? L.filter((x) => +x.grade === +g).length : L.length; };
  /* gList kapsamı: oyun merkezinde (games) seçili sınıf; başka yerlerde dokunulmaz */
  O.kapsam = function (L) {
    if (typeof view === 'undefined' || view !== 'games') return L;
    const s = O.secim();
    if (s.tip === 'tum') return L;
    if (s.g) return L.filter((x) => +x.grade === s.g);
    return L;
  };
  O.sec = function (k) {
    const f = G.gf = Object.assign({g: '', u: '', t: '', ty: '', c: '', timed: 0, n: 30}, G.gf || {});
    if (k === 'ben') { f.tum56 = 0; f.g = ''; }
    else if (k === 'tum') { f.tum56 = 1; f.g = ''; }
    else { const g = +k; if (!GR.includes(g)) return; if (g === benim()) { f.tum56 = 0; f.g = ''; } else { f.tum56 = 1; f.g = String(g); } }
    f.u = ''; f.t = ''; f.n = 30;
    try { const s = O.secim(); const L = O.hepsi().filter((x) => s.tip === 'tum' || +x.grade === s.g); if (f.ty && !L.some((x) => x.gameType === f.ty)) f.ty = ''; } catch (x) {}
    try { const s = O.secim(); G.ck56 = s.tip === 'tum' ? undefined : s.g; } catch (x) {}
    draw();
  };
  O.cipler = function (sinifCls) {
    const s = O.secim(), b = benim();
    const cip = (k, ad, on, alt) => `<button type="button" class="${sinifCls}${on ? ' on' : ''}" aria-pressed="${on}" data-os611="${k}" onclick="V62.Oyun11.sec('${k}')"><span>${ad}</span>${alt != null ? `<small>${alt}</small>` : ''}</button>`;
    return (b ? cip('ben', 'Sınıfım', s.tip === 'ben', b + '. sınıf') : '') + cip('tum', 'Tüm sınıflar', s.tip === 'tum', O.sayi(0) + ' oyun') +
      GR.map((g) => cip(String(g), g + '. sınıf', s.tip === 'sinif' && s.g === g, M.kisa(M.prog(g)))).join('');
  };
  O.ozet = function () {
    const s = O.secim();
    if (s.tip === 'tum') return 'Bütün sınıflar, her sınıf kendi programıyla (4, 8, 12: 2018 Öğretim Programı · 5–7, 9–11: 2026 TYMM).';
    return `${s.g}. sınıf · ${M.ad(M.prog(s.g))}${s.tip === 'ben' ? ' · Sınıfım' : ''}`;
  };

  /* --- Elmas (ve Altın'da “Hızlı Etkinlikler”) oyun merkezi: “Oyun bul” paneli --- */
  try {
    const F = V56.OyunFiltre, d0 = F.duzenle;
    F.sinifSec = function (tum) { O.sec(tum ? 'tum' : 'ben'); };
    F.duzenle = function () {
      const r = d0.apply(this, arguments);
      try {
        const p = $.querySelector('.gf56'); if (!p) return r;
        const sn = p.querySelector('.gf56-sn');
        if (sn) { sn.classList.add('os611-c'); sn.setAttribute('aria-label', 'Oyunların sınıfı'); sn.innerHTML = O.cipler('os611-k'); }
        p.querySelectorAll('.gf56-a').forEach((a) => { const sl = a.querySelector('select[onchange*="gSet(\'g\'"]'); if (sl) a.remove(); });
        if (!p.querySelector('.os611-n')) { const a = p.querySelector('.gf56-a'); if (a) a.insertAdjacentHTML('beforeend', `<p class="os611-n">${e(O.ozet())}</p>`); }
        const bar = document.querySelector('.sn53-bar'); if (bar && O.secim().tip !== 'ben') bar.classList.add('os611-gz');
      } catch (x) {}
      return r;
    };
  } catch (x) {}
  /* oyun kartı: “Tüm sınıflar” seçiliyken program etiketi */
  try {
    if (typeof gCard === 'function') {
      const c0 = gCard;
      gCard = function (g) {
        let h = c0.apply(this, arguments);
        try { if (view === 'games' && O.secim().tip === 'tum' && g && !/data-pg611/.test(h)) h = h.replace(/(<span class="tag">\d+\. sınıf<\/span>)/, `$1<span class="tag pg611" data-pg611="${e(g.programYear)}">${e(M.kisa(g.programYear))}</span>`); } catch (x) {}
        return h;
      };
    }
  } catch (x) {}

  /* --- Altın: Oyun Dünyası (poyun) --- */
  try {
    const OM = V55.Oyun;
    const BAGIMSIZ = {kutuphane: 'Bölümünü sen seç', zaman: 'Bölümünü sen seç', lab: 'Bölümünü sen seç'};
    if (OM && OM.GRUP56) {
      const g0 = OM.GRUP56;
      OM.GRUP56 = function () {
        const L = g0.apply(this, arguments);
        try {
          const s = O.secim(), D = (V45.Dunya && V45.Dunya.D) || {};
          L.forEach(([, oy]) => oy.forEach((k, i) => {
            if (k[0] !== 'dunya') return;
            const gg = s.tip === 'tum' ? 0 : s.g, d = gg ? D[gg] : null;
            oy[i] = ['dunya', d ? d.ad : 'Sınıf Dünyaları', d ? `${gg}. sınıfın dünyası: keşfet, kapıyı aç.` : 'Her sınıfın kendi dünyası.', d ? `go('poyna',{oyn:'dunya45',obol:'g${gg}',odevam:0})` : "go('poyna',{oyn:'dunya45',obol:'',odevam:0})"];
          }));
        } catch (x) {}
        return L;
      };
    }
    if (OM && OM.html) {
      const h0 = OM.html;
      OM.html = function () {
        let h = h0.apply(this, arguments);
        try {
          const et = O.etiket();
          const sec = `<div class="os611 os611-al" role="group" aria-labelledby="os611-h"><div class="os611-ust"><span id="os611-h" class="os611-l">Sınıf</span><span class="os611-n">${e(O.ozet())}</span></div><div class="os611-c">${O.cipler('os611-k')}</div></div>`;
          h = h.replace('<h2 id="ao55-h" class="ao55-bh">Oyunlar</h2>', '<h2 id="ao55-h" class="ao55-bh">Oyunlar</h2>' + sec);
          h = h.replace(/(<button type="button" class="ao55-k ao56-k" data-og="([a-z]+)"[^>]*>[\s\S]*?<small>[\s\S]*?<\/small>)/g, (m, a, k) => `${a}<em class="os611-et">${e(BAGIMSIZ[k] || (k === 'anlat' && O.secim().tip !== 'tum' ? et : et))}</em>`);
        } catch (x) {}
        return h;
      };
    }
  } catch (x) {}
  /* Altın oyunlarının sınıfı (Beni Bul, Gizemli Şahsiyet, Harf Halkası, Harf Avı, Zirve, Arena, Gizli Bilgin): ortak seçim */
  try {
    if (V53.Oyun) { const s0 = V53.Oyun.sinif; V53.Oyun.sinif = function () { const s = O.secim(); if (s.tip === 'tum') return 0; if (s.tip === 'sinif') return s.g; return s0.apply(this, arguments); }; }
    if (V54.Oyun && V54.Oyun.anHavuz) {
      const a0 = V54.Oyun.anHavuz;
      V54.Oyun.anHavuz = function () { const L = a0.apply(this, arguments), g = O.sinif(); if (!g) return L; const S = L.filter((x) => +x.grade === g); return S.length >= 8 ? S : L; };
    }
  } catch (x) {}
  /* Altın “Hızlı Etkinlikler” kartı: seçili sınıftaki etkinlik oyunu sayısı */
  const heSay = function () {
    try {
      if (view !== 'poyun') return; const he = $.querySelector('.he59'); if (!he || he.querySelector('.os611-say')) return;
      const s = O.secim(), n = O.hepsi().filter((x) => s.tip === 'tum' || +x.grade === s.g).length;
      const p = he.querySelector('p') || he; p.insertAdjacentHTML('beforeend', ` <b class="os611-say">${n} oyun · ${e(O.etiket())}</b>`);
    } catch (x) {}
  };

  /* ======================= 4. Tabu: tek kişi modu ======================= */
  try {
    const T = GI.tabu, html0 = T.html, start0 = T.start, act0 = T.act;
    T.html = function (g, s) {
      if (s.phase === 'setup') {
        let h = html0.apply(this, arguments);
        h = h.replace('<div class="seg" style="grid-template-columns:1fr 1fr"><button class="' + (s.teams === 1 ? 'on' : '') + '" onclick="GI.tabu.set(\'teams\',1)">Tek takım</button>',
          `<div class="seg tb611-seg" style="grid-template-columns:1fr 1fr 1fr"><button class="${s.teams === 0 ? 'on' : ''}" onclick="GI.tabu.set('teams',0)">Tek kişi</button><button class="${s.teams === 1 ? 'on' : ''}" onclick="GI.tabu.set('teams',1)">Tek takım</button>`);
        if (s.teams === 0) h = h.replace(/<p class="mut small" style="margin:0">[\s\S]*?<\/p>/, '<p class="mut small" style="margin:0"><b>Tek kişi:</b> ders anlatımındaki cümlede kavramın yeri boş bırakılır; yasaklı sözcükler ipucudur. Dört seçenekten kavramı bul. Doğru +10.</p>');
        return h;
      }
      if (s.teams !== 0) return html0.apply(this, arguments);
      const it = s.list[s.i], c = s.cev ? s.cev[s.i] : null, sec = s.sec[s.i];
      const cumle = esc(String(it.hint || '')).replace('_____', '<span class="tb611-bos">' + (c != null ? esc(it.term) : '&nbsp;') + '</span>');
      return `<div class="n30 gx-in"><div class="gx-qn">Kavram ${s.i + 1} / ${s.list.length}${s.limit ? ` · <span class="timer" id="tb-t">${GP.fmt(s.left)}</span>` : ''}</div>
  <div class="cardx"><small class="mut">Cümlede boş bırakılan kavram hangisi?</small><p class="tb611-c">${cumle}</p><small class="mut">İpucu sözcükler:</small><div class="fbd">${it.forbidden.map((w) => `<span>${esc(w)}</span>`).join('')}</div></div>
  <div class="opts" role="group" aria-label="Seçenekler">${sec.map((o, j) => `<button class="opt30 ${c != null ? (o === it.term ? 'r' : (j === c ? 'x' : '')) : ''}" ${c != null ? 'disabled' : ''} onclick="GI.tabu.sec1(${j})">${esc(o)}</button>`).join('')}</div>
  ${c != null ? `<div class="cardx" role="status"><p class="verdict ${sec[c] === it.term ? 'yes' : 'no'}" style="margin:0 0 6px;font-weight:800">${sec[c] === it.term ? 'Doğru! +10' : 'Olmadı. Doğrusu: ' + esc(it.term)}</p><button class="p" style="width:100%" onclick="GI.tabu.ileri1()">${s.i + 1 >= s.list.length ? 'Bitir' : 'Sonraki'}</button></div>` : ''}</div>`;
    };
    T.start = function () {
      const s = GP.st, g = GP.g;
      if (s.teams !== 0) return start0.apply(this, arguments);
      s.list = shuf(g.items).slice(0, s.n); s.phase = 'play'; s.i = 0; s.left = s.limit; s.cev = []; GP.max = 10 * s.list.length;
      s.sec = s.list.map((it) => shuf([it.term].concat(shuf(g.items.filter((x) => x.term !== it.term).map((x) => x.term)).slice(0, 3))));
      const el = document.getElementById('gp-s'); if (el) el.textContent = GP.score + ' / ' + GP.max;
      if (s.limit) GP.timer = setInterval(() => { s.left--; const a = document.getElementById('tb-t'); if (a) a.textContent = GP.fmt(s.left); const b = document.getElementById('gp-t'); if (b) b.textContent = GP.fmt(s.left); if (s.left <= 0) { GP.msg = 'Süre doldu.'; GP.finish(); } }, 1000);
      GP.paint();
    };
    T.sec1 = function (j) {
      const s = GP.st; if (!s || s.teams !== 0 || s.phase !== 'play' || GP.fin || s.cev[s.i] != null) return;
      const it = s.list[s.i]; s.cev[s.i] = j;
      if (s.sec[s.i][j] === it.term) GP.add(10); else GP.miss.push({q: 'Tabu: ' + String(it.hint || '').replace('_____', '…'), a: 'Doğrusu: ' + it.term + '. Kitaptan: ' + String(it.hint || '').replace('_____', it.term)});
      GP.paint();
    };
    T.ileri1 = function () { const s = GP.st; if (s.i + 1 >= s.list.length) GP.finish(); else { s.i++; GP.paint(); } };
    T.act = function () { if (GP.st && GP.st.teams === 0) return; return act0.apply(this, arguments); };
    const bind0 = T.bind; T.bind = function () { try { return bind0.apply(this, arguments); } catch (x) {} };
  } catch (x) {}

  /* ======================= 5. çizim sonrası ======================= */
  const d0 = draw;
  window.draw = draw = function () {
    const r = d0.apply(this, arguments);
    try { heSay(); } catch (x) {}
    return r;
  };

  /* açılış: denetim + bellekte yayın */
  try { O.yayinla(); } catch (x) { console.warn('[V62.11] oyun denetimi', x); }
})();
