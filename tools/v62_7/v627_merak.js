/* ===== V62.7 · DKAB Merak Köşesi (V62.Merak) =====
   Amaç: her gün bir merak sorusu; görev, puan, seri, sayaç YOK. Soru gün içinde değişmez, yeni takvim gününde ayarlanan saatte yenilenir.
   • Havuz: <script id="seed-merak627"> (derlemede tools/v62_7/merak627.py üretir; kaynak tools/v62_7/merak627_sorular.json).
     Her soru ders kitabı anlatımından (doğrulama kodu “g”, V45 kaynak sınıfı A) ya da Sureler ve Dualar meal metninden BİREBİR
     alınmış cevap parçalarına bağlıdır; derleme parçaları kaynakta arar, tutmayanı yayımlamaz (y:0). Sayfa açılışta da yeniden denetler.
   • Android: bildirimi UYGULAMA kurar (MerakBildirim.java, devam eden bildirim, kanal merak_kosesi). Günün sorusu uygulamanın
     kaydında (dk_merak627); sayfa onu köprüyle okur ve aynı soruyu gösterir. Web'de seçim localStorage dk-merak627 (aynı kural).
   • Köprü: {tur:'merak-durum'} | {tur:'merak-ayar', acik?, saat?, dakika?, gizli?} | {tur:'merak-izin'} | {tur:'merak-kanal'}
     → yanıt {tur:'merak-durum', acik, saat, dakika, id, gun, izin, sorulamaz, kanalKapali, kaldirildi, sdk, hedef?}.
     Bildirime dokunulunca: soğuk açılışta yanıttaki hedef, açıkken uygulama V62.Merak.ac(id,'bildirim') çağırır.
   • Dokununca: konu uygulamada açıksa (yayında ve cevap metni konuda birebir duruyorsa) konu ekranı + üstte Merak kartı + kaynak
     paragrafı işaretli; değilse keşif ekranı (rota merak627): cevap, ayrıntı (bölümün tamamı / surenin tamamı), kaynak, başka meraklar.
   • Editör: V38 editör alanı › “DKAB Merak Köşesi” (k:'merak627'): bütün sorular, kaynak ve denetim sonucu, onay/ret (bu cihaz,
     dk-merak627-ed — kullanıcı silmesinde korunur), “Kararları dışa aktar” → tools/v62_7/merak627_kararlar.json + yeniden derleme. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const M = V62.Merak = {K: 'dk-merak627', KE: 'dk-merak627-ed', yerli: null, _bek: [], _hedef: null, _kart: null};
  const lsAl = (k, d) => { try { const r = JSON.parse(localStorage.getItem(k) || 'null'); if (r && r.v === 1) return r; } catch (x) {} return d; };
  const lsYaz = (k, r) => { try { localStorage.setItem(k, JSON.stringify(r)); } catch (x) {} };
  const altin = () => !!(typeof V39 !== 'undefined' && V39.on);
  const iki = (n) => String(n).padStart(2, '0');
  M.gun = (d) => { d = d || new Date(); return d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate()); };
  M.mi = () => { try { return !!(V51.Android && V51.Android.mi()); } catch (x) { return false; } };
  const gonder = (o) => { try { window.DKAndroid.postMessage(JSON.stringify(o)); return true; } catch (x) { return false; } };

  /* ---------- havuz ---------- */
  let H = null;
  M.havuz = function () {
    if (H) return H;
    try { H = JSON.parse(document.getElementById('seed-merak627').textContent); } catch (x) { H = null; }
    if (!H || !Array.isArray(H.liste)) H = {v: 1, liste: []};
    return H;
  };
  M.bul = (id) => M.havuz().liste.find((q) => q.id === id) || null;
  M.ed = () => lsAl(M.KE, {v: 1, k: {}, yalnizOnayli: false});
  M.karar = (id) => ((M.ed().k || {})[id] || {}).d || '';
  /* editörün bu cihazdaki kararları: reddedilen (ya da “yalnız onaylılar” açıkken onaylanmayan) soru bu cihazda gösterilmez */
  M.gizliMi = (q) => { const e = M.ed(), d = ((e.k || {})[q.id] || {}).d; return d === 'red' || (!!e.yalnizOnayli && d !== 'onay'); };
  M.yayin = () => M.havuz().liste.filter((q) => q.y === 1 && !M.gizliMi(q));
  M.gizli = () => M.havuz().liste.filter((q) => q.y === 1 && M.gizliMi(q)).map((q) => q.id).join(',');

  /* ---------- günün sorusu (Android MerakKurali ile aynı kural; tests/v62_7/kural.js ikisini karşılaştırır) ---------- */
  M.kural = function (bugun, simdiDk, saatDk, kGun, kN, boy) {
    if (boy <= 0) return null;
    if (!kGun) return {gun: bugun, n: 0, yeni: true};
    const n = ((kN % boy) + boy) % boy;
    if (bugun > kGun && simdiDk >= saatDk) return {gun: bugun, n: (n + 1) % boy, yeni: true};
    return {gun: kGun, n, yeni: false};
  };
  M.konum = (ids, id, eskiN) => { const i = id ? ids.indexOf(id) : -1; return i >= 0 ? i : Math.max(0, eskiN | 0); };
  /* web (tarayıcı): yeni soru yeni takvim gününün başında; Android'de uygulamanın seçtiği soru esas */
  M.bugunku = function () {
    const L = M.yayin(); if (!L.length) return null;
    if (M.mi()) { const d = M.yerli; return d && d.id ? (L.find((q) => q.id === d.id) || null) : null; }
    const r = lsAl(M.K, {v: 1, gun: '', id: '', n: 0}), now = new Date(), ids = L.map((q) => q.id);
    const k = M.kural(M.gun(now), now.getHours() * 60 + now.getMinutes(), 0, r.gun, M.konum(ids, r.id, r.n), L.length);
    if (!k) return null;
    const q = L[k.n];
    if (k.yeni || r.id !== q.id) lsYaz(M.K, {v: 1, gun: k.gun, id: q.id, n: k.n});
    return q;
  };
  /* daha önce karşılaşılan sorular (sırada bugünden öncekiler; en yeni önce) — sayı/ilerleme gösterilmez */
  M.onceki = function (adet) {
    const L = M.yayin(), q = M.bugunku(); if (!q) return [];
    const i = L.indexOf(q); return L.slice(Math.max(0, i - (adet || 6)), i).reverse();
  };

  /* ---------- kaynakla eşleşme (çalışırken yeniden) ---------- */
  M.konu = (q) => (q && q.t ? Store.get('topics', q.t) : null);
  M.bolum = function (q) {
    const t = M.konu(q); if (!t) return null;
    const A = ((t.sections || {}).anlatim) || [];
    return A.find((b, i) => i === q.b && b.h === q.h) || A.find((b) => b.h === q.h) || null;
  };
  M.esles = function (q) {
    if (!q) return false;
    if (q.sd) { try { const it = SD.get(q.sd), ay = (((it || {}).meal || {}).ayets) || []; return q.ay.every((n, j) => { const a = ay.find((x) => x.n === n); return a && a.text === q.c[j]; }); } catch (x) { return false; } }
    const b = M.bolum(q); return !!b && (q.c || []).every((f) => String(b.p || '').includes(f));
  };
  M.konuAcik = function (q) {
    const t = M.konu(q); if (!t || !M.esles(q)) return false;
    try { if (typeof vis === 'function' && !vis(t)) return false; } catch (x) {}
    try { if (V51.Gorunum && V51.Gorunum.ogrenciyeAcik && !V51.Gorunum.ogrenciyeAcik(t)) return false; } catch (x) {}
    return true;
  };

  /* ---------- Android köprüsü ---------- */
  M._al = function (o) {
    M.yerli = o;
    const b = M._bek; M._bek = []; b.forEach((f) => { try { f(o); } catch (x) {} });
    if (o.hedef) M.ac(o.hedef, 'bildirim');
    M.ciz();
  };
  try {
    if (M.mi() && window.DKAndroid.addEventListener) window.DKAndroid.addEventListener('message', (ev) => {
      let o; try { o = JSON.parse(ev.data); } catch (x) { return; }
      if (o && o.tur === 'merak-durum') M._al(o);
    });
  } catch (x) {}
  const iste = (o, ms) => new Promise((ok) => {
    if (!M.mi()) return ok(null);
    const z = setTimeout(() => ok(null), ms || 4000);
    M._bek.push((y) => { clearTimeout(z); ok(y); });
    if (!gonder(o)) { clearTimeout(z); ok(null); }
  });
  M.esitle = () => iste({tur: 'merak-ayar', gizli: M.gizli()});
  M.durum = () => iste({tur: 'merak-durum'});
  M.saatMetni = (d) => iki(d ? d.saat : 8) + ':' + iki(d ? d.dakika : 0);
  M.degistir = async function () {
    if (!M.mi()) { UI.toast('Merak Köşesi bildirimi yalnız Android uygulamasında çalışır.'); return; }
    const d = M.yerli || await M.durum();
    if (d && d.acik) { await iste({tur: 'merak-ayar', acik: false}); UI.toast('Merak Köşesi bildirimi kapatıldı. Günün sorusu ana sayfada durur.'); return; }
    let y = await iste({tur: 'merak-ayar', acik: true});
    if (y && !y.izin && !y.sorulamaz) y = await iste({tur: 'merak-izin'}, 120000);
    UI.toast(y && y.izin ? 'Merak Köşesi bildirimi açık.' : 'Merak Köşesi açık; bildirimde görmek için bildirim izni gerekiyor.');
  };
  M.saat = async function (v) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(v || '')); if (!m) return;
    await iste({tur: 'merak-ayar', saat: Math.min(23, +m[1]), dakika: Math.min(59, +m[2])});
  };
  M.izin = async function () {
    const d = M.yerli || await M.durum();
    if (d && d.sorulamaz) { M.kanal(); return; }
    const y = await iste({tur: 'merak-izin'}, 120000);
    if (y && !y.izin) UI.toast('Bildirim izni verilmedi. İstersen Android ayarlarından açabilirsin.');
  };
  M.kanal = () => { gonder({tur: 'merak-kanal'}); };

  /* ---------- görünüm parçaları ---------- */
  M.etiketler = (q) => `<span class="mk627-et">${esc(q.sl)}</span>${q.a ? `<span class="mk627-et mk627-et2">${esc(q.a)}</span>` : ''}`;
  M.cevap = (q) => (q.c || []).join(' ');
  M.kaynak = function (q) {
    const k = q.k || {};
    if (k.tur === 'sd') return `${esc(k.ayet)} meali · ${esc(k.pdf)}${k.yayimci ? ' (' + esc(k.yayimci) + ')' : ''}`;
    return `${esc(q.sn)}. sınıf Din Kültürü ve Ahlak Bilgisi ders kitabı · ${esc(k.unite)} › ${esc(k.konu)}${k.sayfa ? ' · ' + esc(k.sayfa) : ''} (${esc(k.program)})`;
  };
  M.ilgili = function (q) {
    const t = M.konu(q); if (!t) return [];
    return (t.relatedTopicIds || []).map((id) => Store.get('topics', id)).filter((x) => x && x.sections && (() => { try { return typeof vis !== 'function' || vis(x); } catch (e) { return true; } })()).slice(0, 3);
  };
  const konuAc = (id) => altin() ? `go('pders',{pt:'${id}',ptab:'anlat'})` : `go('topic',{t:'${id}',tab:'anlat'})`;
  M.baska = function (q) {
    const L = M.yayin().filter((x) => x.id !== q.id && x.g !== q.g); if (!L.length) return;
    M.ac(L[Math.floor(Math.random() * L.length)].id, 'baska');
  };
  M.ilgiliHTML = function (q) {
    const I = M.ilgili(q);
    const ii = I.length ? `<div class="mk627-il"><b>İlgili konular</b>${I.map((t) => `<button type="button" onclick="${konuAc(t.id)}">${esc(t.grade)}. sınıf · ${esc(t.title)}</button>`).join('')}</div>` : '';
    return ii;
  };

  /* ---------- ana sayfa: Keşif bölümünde tek kart ---------- */
  M.evHTML = function () {
    const q = M.bugunku(); if (!q) return '';
    const d = M.yerli, izinIste = M.mi() && d && d.acik && d.izin === false && !d.sorulamaz;
    return `<div class="mk627-ev" data-k="${q.id}|${izinIste ? 1 : 0}"><button type="button" class="mk627-evb" onclick="V62.Merak.ac('${q.id}','ev')" aria-label="DKAB Merak Köşesi: ${esc(q.s)} Cevabı keşfet">
<span class="mk627-ey">DKAB Merak Köşesi</span><span class="mk627-ets">${M.etiketler(q)}</span><span class="mk627-s">${esc(q.s)}</span><span class="mk627-git">Cevabı keşfet<i aria-hidden="true">›</i></span></button>
${izinIste ? `<button type="button" class="mk627-iz" onclick="V62.Merak.izin()">Her gün bildirim çubuğunda görmek için izin ver</button>` : ''}</div>`;
  };
  M.evCiz = function () {
    let kok = null;
    if (view === 'home' && !altin()) kok = document.querySelector('#app section.m47');
    else if (view === 'pdunya' && altin()) kok = document.querySelector('#app section.ah56-kf');
    if (!kok) return;
    const h = M.evHTML(), v = kok.querySelector('.mk627-ev');
    if (!h) { if (v) v.remove(); return; }
    if (v) { if (v.dataset.k !== (/data-k="([^"]*)"/.exec(h) || [])[1]) v.outerHTML = h; return; }
    const bas = kok.querySelector('h2, h3');
    if (bas) bas.insertAdjacentHTML('afterend', h); else kok.insertAdjacentHTML('afterbegin', h);
  };

  /* ---------- dokununca: konu ya da keşif ekranı ---------- */
  M.ac = function (id, kaynak) {
    const q = M.bul(id);
    if (!q || q.y !== 1) { try { UI.toast('Bu merak sorusu artık yayında değil.'); } catch (x) {} return false; }
    const dene = (n) => {
      if (document.documentElement.classList.contains('gir523-acik') || typeof V38 === 'undefined' || !V38.isReady) { if (n < 240) setTimeout(() => dene(n + 1), 500); return; }
      const yk = document.getElementById('yk518');                               // “Çok yakında” ekranı açıksa önce kapanır (Merak'ı engellemez)
      if (yk) {
        if (!M._yk) { M._yk = 1; try { V51.Altin.kapat(false); } catch (x) {} setTimeout(() => dene(n + 1), 600); return; }
        yk.remove(); document.documentElement.classList.remove('yk518-kilit');
      }
      M._yk = 0;
      try { UI.close(); } catch (x) {}
      if (M.konuAcik(q)) {
        M._hedef = {id: q.id, t: q.t, k: kaynak || ''};
        try { if (window.KMAP) KMAP.jump = null; } catch (x) {}
        if (altin()) go('pders', {pt: q.t, ptab: 'anlat'}); else go('topic', {t: q.t, tab: 'anlat'});
      } else go('merak627', {mk627: q.id});
    };
    dene(0);
    return true;
  };
  const konuEkrani = () => (view === 'topic' && !altin() && G.t) || (view === 'pders' && altin() && G.pt) || '';
  const sekme = () => (altin() ? G.ptab : G.tab) || 'anlat';
  M.kartHTML = function (q) {
    return `<section class="mk627" aria-labelledby="mk627-s"><div class="mk627-ust"><span class="mk627-ey">DKAB Merak Köşesi</span><span class="mk627-ets">${M.etiketler(q)}</span><button type="button" class="mk627-x" onclick="V62.Merak.kartKapat()" aria-label="Merak kartını kapat">×</button></div>
<h2 id="mk627-s" class="mk627-s">${esc(q.s)}</h2>
<p class="mk627-c">${esc(M.cevap(q))}</p>
<p class="mk627-k"><b>Kaynak:</b> ${M.kaynak(q)}. Cevap, bu konunun “${esc(q.h)}” bölümünden alındı; bölüm aşağıda işaretli.</p>
<div class="mk627-dd"><button type="button" class="mk627-b1" onclick="V62.Merak.bolumeGit()">Ayrıntısını konuda oku</button><button type="button" onclick="V62.Merak.baska(V62.Merak.bul('${q.id}'))">Başka bir merak</button></div>
${M.ilgiliHTML(q)}</section>`;
  };
  M.kartKoy = function () {
    const K = M._kart, t = konuEkrani();
    if (!K || !t || t !== K.t || sekme() !== 'anlat') return false;
    const q = M.bul(K.id), tb = document.getElementById('tb'); if (!q || !tb) return false;
    if (tb.querySelector('.mk627')) return true;
    tb.insertAdjacentHTML('afterbegin', M.kartHTML(q));
    const arts = [...tb.querySelectorAll('article.blk, article.p39-blk')], h3 = (x) => ((x.querySelector('h3') || {}).textContent || '').trim();
    const art = arts.find((x) => h3(x) === q.h);
    let n = 0;
    if (art) { art.classList.add('km-blk', 'mk627-blk'); (q.c || []).forEach((f) => { try { if (KMAP.markText(art, f)) n++; } catch (x) {} }); }
    K.bulundu = !!art; K.isaret = n;
    return true;
  };
  M.bolumeGit = function () {
    const m = document.querySelector('#tb .mk627-blk mark.km-hl') || document.querySelector('#tb .mk627-blk');
    if (m) try { m.scrollIntoView({block: 'center', behavior: (V30.off && V30.off()) ? 'auto' : 'smooth'}); } catch (x) { m.scrollIntoView(); }
    else UI.toast('Bölüm bu ekranda bulunamadı.');
  };
  M.kartKapat = function () { M._kart = null; const k = document.querySelector('#tb .mk627'); if (k) k.remove(); };

  /* ---------- keşif ekranı (konu uygulamada yoksa ve Genel Bilgi soruları) ---------- */
  M.ekran = function () {
    const q = M.bul(G.mk627) || M.bugunku();
    const AL = altin();
    const bas = AL ? `<div class="p39 p39-pg mk627-al">${V39.crumb([['Koridor', "go('pdunya')"], ['Merak Köşesi', '']])}` : `<button class="back" onclick="go('home')">‹ Ana sayfa</button>`;
    if (!q) { $.innerHTML = `${bas}<section class="mk627 mk627-sy"><h1 class="mk627-s">DKAB Merak Köşesi</h1><p>Kaynakta veri bulunmuyor.</p></section>${AL ? '</div>' : ''}`; return; }
    let cevap = '', ayr = '';
    if (q.sd) {
      let it = null; try { it = SD.get(q.sd); } catch (x) {}
      const ayl = ((((it || {}).meal) || {}).ayets) || [];
      cevap = `<blockquote class="mk627-ay">${q.ay.map((n, j) => `<p><sup>${esc(n)}</sup> ${esc(q.c[j])}</p>`).join('')}<footer>${esc((q.k || {}).ayet)}</footer></blockquote>`;
      ayr = ayl.length ? `<details class="mk627-ayr"><summary>Surenin tamamının meali (${ayl.length} ayet)</summary>${ayl.map((a) => `<p class="${q.ay.includes(a.n) ? 'on' : ''}"><sup>${esc(a.n)}</sup> ${esc(a.text)}</p>`).join('')}</details>
<div class="mk627-dd"><button type="button" onclick="SD.open('${esc(q.sd)}')">${esc((it || {}).title || 'Sure')}: okunuşu ve meali</button></div>` : '';
      if ((q.k || {}).not) ayr += `<p class="mk627-not">${esc(q.k.not)}</p>`;
    } else {
      const b = M.bolum(q), esl = M.esles(q);
      cevap = `<p class="mk627-c">${esc(M.cevap(q))}</p>`;
      ayr = b && esl ? `<details class="mk627-ayr" open><summary>Ayrıntı: “${esc(b.h)}”</summary><p>${esc(V33.plain ? V33.plain(b.p) : b.p)}</p></details>` : '';
      const t = M.konu(q);
      if (t && esl) ayr += `<div class="mk627-dd"><button type="button" onclick="${konuAc(t.id)}">Konuyu aç: ${esc(t.title)}</button></div>`;
      ayr += M.ilgiliHTML(q);
    }
    const once = M.onceki(5).filter((x) => x.id !== q.id);
    $.innerHTML = `${bas}<section class="mk627 mk627-sy" aria-labelledby="mk627-s"><div class="mk627-ust"><span class="mk627-ey">DKAB Merak Köşesi</span><span class="mk627-ets">${M.etiketler(q)}</span></div>
<h1 id="mk627-s" class="mk627-s">${esc(q.s)}</h1>
<h2 class="mk627-h">Cevap</h2>${cevap}
<p class="mk627-k"><b>Kaynak:</b> ${M.kaynak(q)}.</p>
${ayr}
<div class="mk627-dd"><button type="button" class="mk627-b1" onclick="V62.Merak.baska(V62.Merak.bul('${q.id}'))">Başka bir merak</button></div>
${once.length ? `<h2 class="mk627-h">Önceki meraklar</h2><ul class="mk627-ol">${once.map((x) => `<li><button type="button" onclick="V62.Merak.ac('${x.id}','onceki')"><span class="mk627-ets">${M.etiketler(x)}</span><span>${esc(x.s)}</span></button></li>`).join('')}</ul>` : ''}
</section>${AL ? '</div>' : ''}`;
    try { scrollTo(0, 0); } catch (x) {}
  };
  V30.routes.merak627 = function () { M.ekran(); };
  try { if (V55.Duzen) { V55.Duzen.ALT.merak627 = 'ana'; V55.Duzen.ELMAS.merak627 = 'home'; } } catch (x) {}

  /* ---------- Ayarlar › Bildirimler ---------- */
  M.ayarHTML = function () {
    const ed = (() => { try { return V38.edOk(); } catch (x) { return false; } })();
    const edB = ed ? `<div class="p46-bb"><button type="button" onclick="go('editor');setTimeout(()=>V38.edGo({k:'merak627',cid:'',mode:''}),60)">Soru havuzunu denetle (editör)</button></div>` : '';
    const ilke = `<ul class="b624-l"><li>Günde bir soru; gün içinde değişmez. Puan, seri, görev ya da sayaç yoktur.</li><li>Sorular 4–12. sınıf ders kitaplarından ve Sureler ve Dualar meallerinden; cevabı kaynağıyla birlikte açılır.</li><li>Bildirim bu telefonda oluşturulur; internet gerekmez, hiçbir sunucuya bilgi gönderilmez.</li></ul>`;
    if (!M.mi()) return `<h3 class="a47-h mk627-ah">DKAB Merak Köşesi</h3><p class="a47-ack">Günün merak sorusu ana sayfadaki Keşif bölümündedir. Bildirim çubuğunda gösterme yalnız <b>Android uygulamasında</b> vardır.</p>${ilke}${edB}`;
    const d = M.yerli || {}, acik = d.acik !== false;
    return `<h3 class="a47-h mk627-ah">DKAB Merak Köşesi</h3>
<div class="a47-sat"><span><b>Günün merak sorusu</b><small>Bildirim çubuğunda durur; ertesi gün yenisi gelir. Ses ve titreşim yok.</small></span><button type="button" role="switch" aria-checked="${acik}" class="a47-anh mk627-anh ${acik ? 'on' : ''}" onclick="V62.Merak.degistir()" aria-label="DKAB Merak Köşesi bildirimi"><i></i></button></div>
<div class="a47-sat b624-st"><span><b>Yeni sorunun saati</b><small>Soru gün içinde değişmez; yeni günün sorusu bu saatte gelir.</small></span><input type="time" class="b624-saat mk627-saat" value="${M.saatMetni(M.yerli)}" step="300" aria-label="Merak Köşesi yeni soru saati" onchange="V62.Merak.saat(this.value)" ${acik ? '' : 'disabled'}></div>
${acik && d.izin === false ? `<p class="b624-uy" role="note">Bildirim izni kapalı; soru yalnız uygulamanın içinde görünür.</p><div class="p46-bb"><button type="button" onclick="V62.Merak.izin()">${d.sorulamaz ? 'Bildirim ayarlarını aç' : 'Bildirim izni ver'}</button></div>` : ''}
${acik && d.kanalKapali ? '<p class="b624-uy" role="note">“DKAB Merak Köşesi” bildirim kanalı Android ayarlarında kapalı.</p>' : ''}
${acik && d.kaldirildi ? '<p class="small mut">Bugünün bildirimini kaldırdın; yarın yeni soru yine gelir.</p>' : ''}
<div class="p46-bb"><button type="button" onclick="V62.Merak.kanal()">Merak Köşesi bildirim kanalı ayarları</button></div>
${ilke.replace('</ul>', '<li>Android 14 ve sonrasında devam eden bildirimi kaydırıp kaldırabilirsin; o soru o gün yeniden gösterilmez.</li></ul>')}${edB}`;
  };
  if (V62.Bildirim && V62.Bildirim.ayarHTML) {
    const a0 = V62.Bildirim.ayarHTML;
    V62.Bildirim.ayarHTML = function () { return a0.apply(this, arguments) + M.ayarHTML(); };
  }
  M.ciz = function () {
    try { M.evCiz(); } catch (x) {}
    try { if (V62.Bildirim && V62.Bildirim.ciz) V62.Bildirim.ciz(); } catch (x) {}
  };

  /* ---------- silme listesi ve editör verisi ---------- */
  try {
    const S = V62.Ayar4 && V62.Ayar4.SILINIR, i = S ? S.findIndex((x) => x[0] === 'Bildirimler') : -1;
    if (i >= 0) S[i] = ['Bildirimler', 'Günlük hatırlatma kapanır ve planlanmış hatırlatma iptal edilir. DKAB Merak Köşesi bildirimi kaldırılır; ilk kurulumdaki hâline (açık, 08:00, ilk soru) döner.'];
  } catch (x) {}
  try { const EV = V62.EdVeri; if (EV && EV.LS && !EV.LS.includes(M.KE)) EV.LS.push(M.KE); } catch (x) {}

  /* ---------- editör: soru havuzu denetimi ---------- */
  M.edFiltre = 'hepsi';
  M.edDurum = function (q) {
    const d = M.karar(q.id);
    if (q.y !== 1) return ['bek', 'Beklemede (gösterilmez)'];
    if (d === 'red') return ['red', 'Reddettin (bu cihazda gösterilmez)'];
    if (d === 'onay') return ['onay', 'Onayladın · yayında'];
    if (M.ed().yalnizOnayli) return ['bek', 'Onay bekliyor (gösterilmez)'];
    return ['yay', 'Yayında · kaynak denetimini geçti, editör kararı yok'];
  };
  M.edHTML = function () {
    const L = M.havuz().liste, e = M.ed(), Y = M.yayin();
    const F = {hepsi: 'Tümü', yay: 'Yayında', karar: 'Kararı yok', bek: 'Beklemede', red: 'Reddedilen'};
    const uy = (q) => ({hepsi: 1, yay: Y.includes(q), karar: q.y === 1 && !M.karar(q.id), bek: q.y !== 1, red: M.karar(q.id) === 'red'})[M.edFiltre];
    const sira = new Map(Y.map((q, i) => [q.id, i + 1]));
    const kart = (q) => {
      const [dk, dm] = M.edDurum(q), esl = M.esles(q), kd = (q.k || {}).kd;
      return `<article class="mk627-ek mk627-${dk}"><header><code>${esc(q.id)}</code>${sira.has(q.id) ? `<small>sıra ${sira.get(q.id)}</small>` : ''}<span class="mk627-ets">${M.etiketler(q)}</span><span class="mk627-dr">${esc(dm)}</span></header>
<b>${esc(q.s)}</b><p class="mk627-c">${esc(M.cevap(q))}</p>
<p class="mk627-k">${M.kaynak(q)}${q.h ? ' · bölüm “' + esc(q.h) + '”' : ''}</p>
<p class="mk627-k">Kaynak denetimi: <b>${kd === 'A' ? 'A · kaynakla doğrulandı' : esc(kd || '?')}</b>${q.k && q.k.kod ? ' (bölüm kodu ' + esc(q.k.kod) + ')' : ''} · Uygulamadaki metinle: <b>${esl ? 'birebir eşleşiyor' : 'EŞLEŞMİYOR'}</b>${(q.sorun || []).length ? `<br>Sorunlar: ${q.sorun.map(esc).join('; ')}` : ''}</p>
<div class="mk627-dd"><button type="button" onclick="V62.Merak.ac('${q.id}','editor')" ${q.y === 1 ? '' : 'disabled'}>Önizle</button><button type="button" onclick="V62.Merak.edKarar('${q.id}','onay')">Onayla</button><button type="button" onclick="V62.Merak.edKarar('${q.id}','red')">Reddet</button>${M.karar(q.id) ? `<button type="button" onclick="V62.Merak.edKarar('${q.id}','')">Kararı kaldır</button>` : ''}</div></article>`;
    };
    const hd = typeof V38.edHead === 'function' ? V38.edHead('DKAB Merak Köşesi', 'Soru havuzu: kaynak ve doğruluk denetimi', "V38.edGo({k:'',cid:'',mode:''})") : '<h1>DKAB Merak Köşesi</h1>';
    const n = (f) => L.filter(f).length;
    return `${hd}<div class="ed38-info mk627-edu">
<p>Her soru ders kitabı anlatımından ya da Sureler ve Dualar mealinden <b>birebir</b> alınmış cevaba bağlıdır. Derleme cevabı kaynakta arar; bulamazsa, bölüm kitapla doğrulanmamışsa (kod “g” değilse), hadis/mezhep hükmü riski ya da içerik notu varsa soru <b>yayımlanmaz</b>.</p>
<p>Toplam ${L.length} · yayında ${Y.length} · beklemede ${n((q) => q.y !== 1)} · onayladığın ${n((q) => M.karar(q.id) === 'onay')} · reddettiğin ${n((q) => M.karar(q.id) === 'red')}</p>
<label class="mk627-yo"><input type="checkbox" ${e.yalnizOnayli ? 'checked' : ''} onchange="V62.Merak.edYalniz(this.checked)"> Yalnız onayladığım sorular gösterilsin</label>
<p class="small">Kararlar yalnız <b>bu cihazda</b> geçerlidir (bildirim dahil). Herkese ulaşması için “Kararları dışa aktar” dosyasını <code>tools/v62_7/merak627_kararlar.json</code> olarak koyup yeniden derleyin.</p>
<div class="p46-bb"><button type="button" onclick="V62.Merak.edDisa()">Kararları dışa aktar</button></div></div>
<div class="mk627-fl" role="tablist">${Object.entries(F).map(([k, ad]) => `<button type="button" role="tab" aria-selected="${M.edFiltre === k}" class="${M.edFiltre === k ? 'on' : ''}" onclick="V62.Merak.edFiltre='${k}';draw()">${ad}</button>`).join('')}</div>
<div class="mk627-el">${L.filter(uy).map(kart).join('') || '<p>Kayıt yok.</p>'}</div>`;
  };
  M.edKarar = function (id, d) {
    if (!(typeof V38 !== 'undefined' && V38.edOk())) return;
    const e = M.ed(); e.k = e.k || {};
    if (d) e.k[id] = {d, t: new Date().toISOString()}; else delete e.k[id];
    lsYaz(M.KE, e); M.esitle(); draw();
    UI.toast(d === 'onay' ? 'Onaylandı (bu cihaz).' : d === 'red' ? 'Reddedildi: bu cihazda gösterilmez.' : 'Karar kaldırıldı.');
  };
  M.edYalniz = function (v) {
    if (!(typeof V38 !== 'undefined' && V38.edOk())) return;
    const e = M.ed(); e.yalnizOnayli = !!v; lsYaz(M.KE, e); M.esitle(); draw();
  };
  M.edDisa = function () {
    const e = M.ed(), o = {v: 1, yalnizOnayli: !!e.yalnizOnayli, k: {}};
    Object.keys(e.k || {}).sort().forEach((id) => { if (M.bul(id)) o.k[id] = {d: e.k[id].d, t: e.k[id].t}; });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], {type: 'application/json'}));
    a.download = 'merak627_kararlar.json'; document.body.appendChild(a); a.click(); a.remove();
  };
  if (typeof V38 !== 'undefined' && V38.edListHTML) {
    const L0 = V38.edListHTML;
    V38.edListHTML = function () { const s = V38.ES(); if (s.k === 'merak627' && V38.edOk()) return M.edHTML(); return L0.apply(this, arguments); };
    const H0 = V38.edHomeHTML;
    V38.edHomeHTML = function () {
      const h = H0.apply(this, arguments);
      const b = `<button class="ed38-cat mk627-edb" onclick="V38.edGo({k:'merak627',cid:'',mode:''})"><span class="ic" aria-hidden="true">?</span><span class="tx"><b>DKAB Merak Köşesi</b><small>Günlük merak soruları: kaynak, denetim, onay/ret</small></span></button>`;
      const at = `<button class="ed38-cat" onclick="go('bildirim48')">`;
      return h.includes(at) ? h.replace(at, b + at) : h + `<section class="ed38-info"><div class="ed38-cats">${b}</div></section>`;
    };
  }

  /* ---------- çizim sarmalayıcısı ---------- */
  const d0 = draw;
  window.draw = draw = function () {
    const r = d0.apply(this, arguments);
    try {
      const t = konuEkrani();
      if (M._hedef && t === M._hedef.t) { M._kart = M._hedef; M._hedef = null; }
      else if (M._hedef && !['topic', 'pders'].includes(view)) M._hedef = null;
      if (M._kart && (!t || t !== M._kart.t)) M._kart = null;
      if (M._kart && M.kartKoy()) { const k = document.querySelector('#tb .mk627'); if (k && !M._kart.kaydi) { M._kart.kaydi = 1; setTimeout(() => { try { k.scrollIntoView({block: 'start'}); scrollBy(0, -70); } catch (x) {} }, 60); } }
    } catch (x) { console.warn('[V62.7] merak kartı', x); }
    try { M.evCiz(); } catch (x) {}
    return r;
  };

  /* ---------- açılış: uygulamadan günün sorusu (ve bekleyen dokunma hedefi) ---------- */
  M.basla = function () {
    if (!M.mi()) return;
    setTimeout(() => { M.esitle(); }, 1100);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(M.durum, 1300); });
  };
  M.basla();
})();
