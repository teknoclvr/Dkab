/* ===================== V62.8: Merkezi içerik yayını (sunucusuz, imzalı, sürümlü) =====================
   Yalnız EĞİTİM İÇERİĞİ merkezden dağıtılır. Kullanıcı verisi (ilerleme, hesap, şifre, tercih) hiçbir yere gönderilmez.
   Katmanlar:
     1. Gömülü havuz (SEED) + derlemede gömülen son merkezi paket (seed-yayin626, surum = sürüm no).
     2. İndirilen paket (dk-icerik628-aktif): yalnız imzası (ECDSA P-256, gömülü GENEL anahtar) ve SHA-256 özeti doğrulanmış,
        denetimden geçmiş ve sürüm numarası daha büyük paket. Paket BİRİKİMLİDİR (o ana kadar merkezde yayında olan her kayıt);
        her açılışta gömülü havuza yeniden uygulanır, bu yüzden kaldırılan kayıt kendiliğinden gömülü hâline döner.
     3. Bu cihazdaki editör yayını (dk2.patch, V38) en üstte, değişmedi.
   Öğrenci: internet varken ve son denetimden bu yana aralikSaat geçtiyse küçük manifest (manifest.json) okunur; yeni sürüm varsa
   paket indirilir, doğrulanır, BEKLEYEN olarak saklanır; bir sonraki açılışta (ya da “Şimdi uygula”) etkinleşir. İndirme ya da
   doğrulama başarısızsa mevcut içerik aynen kalır. İstekte çerez/kimlik/başlık yok (credentials:'omit', no-referrer).
   Editör: V38 editör alanı › “İçerik Yayınlama” (k:'yayin628'): bekleyenler · yayındakiler · geçmiş · adımlar. Telefon paketi
   İMZALAYAMAZ ve yükleyemez (anahtar/erişim jetonu uygulamada yok): “yayın isteği” dosyası üretir; editör bilgisayarında
   node tools/v62_8/yayinla.js ile denetlenip imzalanır ve icerik/ klasörü barındırmaya gönderilir. */
(function () {
  if (typeof V38 === 'undefined' || !V38.ED || typeof Store === 'undefined' || !window.V62 || !V62.EdVeri || !V62.IcerikDenetim) return;
  const ED = V38.ED, EV = V62.EdVeri, D = V62.IcerikDenetim;
  const I = V62.Icerik = {K: 'dk-icerik628', KA: 'dk-icerik628-aktif', KB: 'dk-icerik628-bekleyen', KE: 'dk-icerik628-ed', TUR: 'dkab-icerik-paketi', MTUR: 'dkab-icerik-manifest', ITUR: 'dkab-icerik-istegi'};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const ls = {
    al: (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (x) { return null; } },
    yaz: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch (x) { return false; } },
    ham: (k) => { try { return localStorage.getItem(k); } catch (x) { return null; } },
    hamYaz: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (x) { return false; } }
  };
  const tarih = (s) => { try { return s ? new Date(s).toLocaleString('tr-TR', {dateStyle: 'medium', timeStyle: 'short'}) : '—'; } catch (x) { return s || '—'; } };
  const klon = (o) => JSON.parse(JSON.stringify(o));

  /* ---------- ayarlar (derlemede gömülü; gizli bilgi yok) ---------- */
  I.ayar = (() => { try { return JSON.parse(document.getElementById('seed-icerik628').textContent) || {}; } catch (x) { return {}; } })();
  I.adres = () => { const a = String(I.ayar.adres || ''); return /^https:\/\/[a-z0-9.-]+(\/[A-Za-z0-9._~\/-]*)?\/$/i.test(a) ? a : ''; };
  I.aralik = () => Math.max(1, +I.ayar.aralikSaat || 6) * 3600e3;
  I.enBuyuk = () => Math.min(4e6, +I.ayar.enBuyukBayt || 3e6);
  // içerik önbelleği: kullanıcı silmesinde ve Android yedeğinde ayrı tutulur (içerik, kişisel veri değil)
  [I.K, I.KA, I.KB, I.KE].forEach((k) => { if (!EV.LS.includes(k)) EV.LS.push(k); });
  try { const B = V52.Yedek; if (B && B.haric) { const h0 = B.haric; B.haric = (k) => h0(k) || /^dk-icerik628/.test(k || ''); } } catch (x) {}
  try { const A4 = V62.Ayar4; if (A4 && A4.KORUNUR626) A4.KORUNUR626 = A4.KORUNUR626.replace('Silinmeyenler: ders içerikleri,', 'Silinmeyenler: ders içerikleri ve indirilen içerik güncellemeleri,'); } catch (x) {}

  /* ---------- gömülü kayıtlar ve özgün hâlleri ---------- */
  I.seedKayit = (c, id) => { try { const L = SEED[COL[c].f]; return Array.isArray(L) ? L.find((x) => x.id === id) || null : null; } catch (x) { return null; } };
  EV.ilk = EV.ilk || {};
  I.taban = (c, id) => EV.ilk[c + '|' + id] || I.seedKayit(c, id);   // yayın öncesi gömülü hâl
  I.var = (c, id) => !!I.seedKayit(c, id);
  I.tabanSurum = () => +(EV.merkez && EV.merkez.surum) || 0;
  I.meta = () => { const m = ls.al(I.K); return m && m.v === 1 ? m : {v: 1, gecmis: []}; };
  I.metaYaz = (m) => { m.gecmis = (m.gecmis || []).slice(0, 40); ls.yaz(I.K, m); };
  I.olay = (m, o, a) => { (m.gecmis = m.gecmis || []).unshift({t: new Date().toISOString(), o, a: a || ''}); };

  I.uygula = function (kayitlar, surum) {
    // önce gömülü merkez paketinin dokunduğu kayıtlar özgün hâline döner
    Object.keys(EV.ilk).forEach((key) => {
      const i = key.indexOf('|'), r = I.seedKayit(key.slice(0, i), key.slice(i + 1)); if (!r) return;
      const o = klon(EV.ilk[key]); Object.keys(r).forEach((a) => { delete r[a]; }); Object.assign(r, o);
    });
    let n = 0;
    (kayitlar || []).forEach((k) => {
      const c = k && k.c; if (!ED.COLS.includes(c)) return;
      const r = I.seedKayit(c, k.id); if (!r) return;               // bu uygulama sürümünde olmayan kayıt atlanır
      const key = c + '|' + k.id; if (!EV.ilk[key]) EV.ilk[key] = klon(r);
      const f = k.fields || {};
      ED.FIELDS[c].forEach((a) => { if (Object.prototype.hasOwnProperty.call(f, a) && f[a] !== null) r[a] = klon(f[a]); });
      if (c === 'outcomeLinks') Object.assign(r, {status: 'onaylandı', matchedBy: 'editor'});
      else { r.status = 'published'; r.dogrulama = Object.assign({}, r.dogrulama || {}, {editorOnayi: 'onaylandi', editorTarihi: k.at || '', merkez628: surum}); }
      r.merkez626 = {vid: k.vid || '', at: k.at || ''}; r.merkez628 = surum;
      n++;
    });
    try { Store._v++; ED.inval(); } catch (x) {}
    return n;
  };

  /* ---------- açılış: bekleyen paketi etkinleştir, etkin paketi uygula ---------- */
  I.uygulanan = {surum: I.tabanSurum(), kaynak: 'gomulu', adet: EV.merkezSayi || 0, tarih: EV.merkez && EV.merkez.t || ''};
  I.aktifPaket = null;
  I.baslat = function () {
    const m = I.meta(); let degisti = false;
    if (m.bekleyen) {
      const b = ls.ham(I.KB);
      if (b && m.bekleyen.surum > ((m.aktif || {}).surum || 0) && ls.hamYaz(I.KA, b)) { m.onceki = m.aktif || null; m.aktif = m.bekleyen; m.yeni = m.aktif.surum; I.olay(m, 'etkin', 'sürüm ' + m.aktif.surum); }
      m.bekleyen = null; ls.hamYaz(I.KB, null); degisti = true;
    }
    if (m.aktif) {
      if (m.aktif.surum <= I.tabanSurum()) { I.olay(m, 'gomulu-yeni', 'uygulamayla gelen içerik daha yeni (' + I.tabanSurum() + ')'); m.aktif = null; ls.hamYaz(I.KA, null); degisti = true; }
      else {
        try {
          const p = JSON.parse(ls.ham(I.KA) || 'null');
          if (!p || p.tur !== I.TUR || p.v !== 1 || p.surum !== m.aktif.surum || !Array.isArray(p.kayitlar)) throw new Error('biçim');
          const n = I.uygula(p.kayitlar, p.surum);
          I.aktifPaket = p; I.uygulanan = {surum: p.surum, kaynak: 'indirilen', adet: n, tarih: p.tarih};
        } catch (x) { I.olay(m, 'bozuk', 'etkin paket okunamadı; uygulamayla gelen içeriğe dönüldü'); m.aktif = null; ls.hamYaz(I.KA, null); degisti = true; }
      }
    }
    if (degisti) I.metaYaz(m);
  };
  try { I.baslat(); } catch (x) {}

  /* ---------- doğrulama yardımcıları ---------- */
  I.destek = () => !!(window.crypto && crypto.subtle && window.TextEncoder);
  I.sha = async (metin) => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(metin)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); };
  I.b64 = (s) => Uint8Array.from(atob(String(s)), (c) => c.charCodeAt(0));
  const hata = (kod, m) => Object.assign(new Error(m), {kod});
  I.imzaDogrula = async function (man) {
    if (!man || man.tur !== I.MTUR || man.v !== 1 || typeof man.govde !== 'string' || typeof man.imza !== 'string') throw hata('bicim', 'Yayın bilgisi (manifest) tanınmıyor.');
    const j = (I.ayar.anahtarlar || []).find((a) => a && a.kid === man.anahtar);
    if (!j) throw hata('anahtar', 'Yayın bilinmeyen bir anahtarla imzalanmış; kabul edilmedi.');
    const k = await crypto.subtle.importKey('jwk', {kty: 'EC', crv: 'P-256', x: j.x, y: j.y, ext: true}, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['verify']);
    let ok = false; try { ok = await crypto.subtle.verify({name: 'ECDSA', hash: 'SHA-256'}, k, I.b64(man.imza), new TextEncoder().encode(man.govde)); } catch (x) { ok = false; }
    if (!ok) throw hata('imza', 'Yayın imzası doğrulanamadı; kabul edilmedi.');
    const g = JSON.parse(man.govde);
    if (!g || !Number.isInteger(g.surum) || g.surum < 1 || typeof g.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(g.sha256) || !/^v\/\d{1,6}\.json$/.test(g.paket || '') || !(g.boyut > 0)) throw hata('bicim', 'Yayın bilgisi eksik.');
    return g;
  };
  I.getir = async function (u, enCok) {
    if (!/^https:\/\//.test(u)) throw hata('https', 'Yalnız HTTPS adresinden indirilir.');
    const ac = typeof AbortController === 'function' ? new AbortController() : null, z = setTimeout(() => { try { ac && ac.abort(); } catch (x) {} }, 20000);
    let r; try { r = await fetch(u, {cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'follow', signal: ac ? ac.signal : undefined}); }
    catch (x) { throw hata('ag', 'İçerik adresine ulaşılamadı.'); } finally { clearTimeout(z); }
    if (r.url && !/^https:\/\//.test(r.url)) throw hata('https', 'Yönlendirme HTTPS değil.');
    if (r.status === 404) throw hata('yok', 'Henüz yayınlanmış içerik paketi yok.');
    if (!r.ok) throw hata('ag', 'İçerik adresi yanıtı: ' + r.status);
    const t = await r.text();
    if (t.length > enCok) throw hata('boyut', 'Dosya beklenenden büyük; kabul edilmedi.');
    return t;
  };
  I.paketDenetle = function (p, g) {
    if (!p || p.tur !== I.TUR || p.v !== 1 || p.surum !== g.surum || !Array.isArray(p.kayitlar)) throw hata('bicim', 'İçerik paketi biçimi tanınmıyor.');
    const d = D.denetle(p.kayitlar, {taban: I.taban, var: I.var});
    const olumcul = d.hata.filter((x) => !/^Kırık bağlantı/.test(x.m));   // bu sürümde olmayan kayıt yalnız atlanır
    if (olumcul.length) throw hata('denetim', 'İçerik paketi denetimden geçmedi: ' + olumcul[0].m);
    return d;
  };

  /* ---------- öğrenci: güncelleme denetimi ---------- */
  I.durumYaz = (m, kod, metin) => { m.durum = {kod, metin: metin || '', t: new Date().toISOString()}; I.metaYaz(m); return m.durum; };
  I.denetle = function (zorla) {
    if (I._is) return I._is;
    I._is = (async () => {
      const m = I.meta(), a = I.adres();
      if (!a) return I.durumYaz(m, 'kapali', 'Merkezi içerik güncelleme adresi yapılandırılmamış; içerik yalnız uygulama güncellemesiyle değişir.');
      if (!I.destek()) return I.durumYaz(m, 'destek', 'Bu cihazın tarayıcı bileşeni imza doğrulamayı desteklemiyor; güncelleme alınmaz.');
      if (navigator.onLine === false) return {kod: 'cevrimdisi', metin: 'İnternet bağlantısı yok; son içerikle devam ediliyor.'};
      if (!zorla && m.son && Date.now() - Date.parse(m.son) < I.aralik()) return {kod: 'erken'};
      m.son = new Date().toISOString(); I.metaYaz(m);
      try {
        const man = JSON.parse(await I.getir(a + 'manifest.json', 200000));
        const g = await I.imzaDogrula(man); I.sonManifest = g;
        const mevcut = Math.max(I.tabanSurum(), (m.aktif || {}).surum || 0, (m.bekleyen || {}).surum || 0);
        if (g.surum <= mevcut) return I.durumYaz(m, 'guncel', 'İçerik güncel (sürüm ' + mevcut + ').');
        if (g.boyut > I.enBuyuk()) throw hata('boyut', 'Paket izin verilen boyuttan büyük.');
        const metin = await I.getir(a + g.paket, g.boyut + 64);
        if (await I.sha(metin) !== g.sha256) throw hata('ozet', 'İndirilen paket doğrulanamadı (özet tutmuyor); mevcut içerik korunuyor.');
        let p; try { p = JSON.parse(metin); } catch (x) { throw hata('bicim', 'İçerik paketi okunamadı.'); }
        I.paketDenetle(p, g);
        if (!ls.hamYaz(I.KB, metin)) throw hata('yer', 'Cihazda yer yok; paket saklanamadı.');
        m.bekleyen = {surum: g.surum, tarih: g.tarih || p.tarih || '', sha256: g.sha256, adet: p.kayitlar.length, anahtar: man.anahtar, indirildi: new Date().toISOString()};
        I.olay(m, 'indirildi', 'sürüm ' + g.surum);
        const d = I.durumYaz(m, 'hazir', 'Yeni ders içeriği indirildi (sürüm ' + g.surum + '). Uygulama yeniden açılınca görünür.');
        I.bildir(g.surum);
        return d;
      } catch (er) {
        I.olay(m, 'hata', er.message);
        return I.durumYaz(m, er.kod === 'yok' ? 'yok' : 'hata', er.message + (er.kod === 'yok' ? '' : ' Mevcut içerik değişmedi.'));
      }
    })().finally(() => { I._is = null; });
    return I._is;
  };
  // açılışta etkin paketin bütünlüğü (depolamada bozulduysa gömülü içeriğe dönülür)
  I.butunluk = async function () {
    const m = I.meta(); if (!m.aktif || !I.aktifPaket || !I.destek()) return true;
    const ok = (await I.sha(ls.ham(I.KA) || '')) === m.aktif.sha256;
    if (!ok) { I.olay(m, 'bozuk', 'etkin paketin özeti tutmadı'); m.aktif = null; ls.hamYaz(I.KA, null); I.metaYaz(m); try { if (!sessionStorage.getItem('dk-icerik628-yb')) { sessionStorage.setItem('dk-icerik628-yb', '1'); location.reload(); } } catch (x) {} }
    return ok;
  };
  I.bildir = function (surum) {
    if (document.getElementById('ic628-b')) return;
    const d = document.createElement('div'); d.id = 'ic628-b'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
    d.innerHTML = `<span><b>Yeni ders içeriği hazır</b><small>Sürüm ${e(surum)} indirildi ve doğrulandı. Uygulama yeniden açılınca görünür.</small></span><button type="button" class="ic628-u" onclick="V62.Icerik.simdiUygula()">Şimdi uygula</button><button type="button" class="ic628-x" aria-label="Sonra" onclick="this.parentNode.remove()">Sonra</button>`;
    document.body.appendChild(d);
  };
  I.simdiUygula = () => { try { location.reload(); } catch (x) {} };
  I.otomatik = function () {
    const m = I.meta();
    if (m.yeni) { const s = m.yeni; delete m.yeni; I.metaYaz(m); setTimeout(() => { try { UI.toast('Ders içeriği güncellendi (sürüm ' + s + ').'); } catch (x) {} }, 1500); }
    I.butunluk().catch(() => {});
    if (!I.adres()) return;
    const calis = () => I.denetle(false).catch(() => {});
    setTimeout(() => { (window.requestIdleCallback || ((f) => setTimeout(f, 1)))(calis); }, 5000);
    window.addEventListener('online', () => setTimeout(calis, 3000));
  };
  if (document.readyState === 'complete') I.otomatik(); else window.addEventListener('load', I.otomatik);

  /* ---------- Ayarlar › Verilerim ---------- */
  I.DURUM = {kapali: 'Yapılandırılmamış', destek: 'Desteklenmiyor', guncel: 'Güncel', hazir: 'Yeni içerik hazır', hata: 'Son denetim başarısız', yok: 'Henüz yayın yok'};
  I.ayarHTML = function () {
    const m = I.meta(), u = I.uygulanan, a = I.adres(), dr = m.durum || {};
    return `<h3 class="a47-h" id="ic628-ah">Ders içeriği güncellemesi</h3>
<dl class="ic628-dl"><div><dt>Kullanılan içerik</dt><dd>${u.surum ? 'Sürüm ' + e(u.surum) : 'Uygulamayla gelen içerik'} · ${u.kaynak === 'indirilen' ? 'indirildi' : 'uygulamayla geldi'}${u.tarih ? ' · ' + e(tarih(u.tarih)) : ''}</dd></div>
<div><dt>Durum</dt><dd>${a ? e(I.DURUM[dr.kod] || 'Henüz denetlenmedi') + (dr.metin ? ' — ' + e(dr.metin) : '') : 'Merkezi içerik güncelleme adresi yapılandırılmamış; içerik yalnız uygulama güncellemesiyle değişir.'}</dd></div>
<div><dt>Son denetim</dt><dd>${e(tarih(m.son))}</dd></div>${m.bekleyen ? `<div><dt>Bekleyen</dt><dd>Sürüm ${e(m.bekleyen.surum)} indirildi; yeniden açılınca uygulanır.</dd></div>` : ''}</dl>
<div class="p46-bb">${a ? '<button type="button" onclick="V62.Icerik.elleDenetle()">Şimdi denetle</button>' : ''}${m.bekleyen ? '<button type="button" onclick="V62.Icerik.simdiUygula()">Şimdi uygula</button>' : ''}</div>
<p class="small mut">Güncelleme yalnız ders içeriğini indirir; adın, e-postan, ilerlemen ya da başka bir kişisel bilgin gönderilmez. İnternet yokken uygulama son içerikle çalışır. İmzası ya da özeti tutmayan paket kabul edilmez.</p>`;
  };
  I.elleDenetle = async function () {
    UI.toast('İçerik güncellemesi denetleniyor…');
    const d = await I.denetle(true);
    UI.toast(d && d.metin ? d.metin : 'Denetlendi.');
    try { if (view === 'ayar47') V47.Ayar.sekme(); } catch (x) {}
  };

  /* =========================== EDİTÖR: İçerik Yayınlama =========================== */
  I.ed = () => { const o = ls.al(I.KE); return o && o.v === 1 ? Object.assign({haric: [], kaldir: [], istekler: []}, o) : {v: 1, haric: [], kaldir: [], istekler: []}; };
  I.edYaz = (o) => ls.yaz(I.KE, o);
  I.merkezKayitlar = () => (I.aktifPaket ? I.aktifPaket.kayitlar : (EV.merkez && EV.merkez.kayitlar) || []);
  I.kayitOf = function (it) {
    const v = ED.ver(it, it.approved.vid); if (!v) return null;
    return {c: it.c, id: it.id, vid: v.vid, at: it.approved.at, baslik: String(it.title || '').slice(0, 140), g: it.g, py: it.py, unitId: it.unitId, topicId: it.topicId, fields: klon(v.fields)};
  };
  // onaylı (state onay) kayıtların merkezle karşılaştırması
  I.havuz = function () {
    const M = new Map(I.merkezKayitlar().map((k) => [D.cid(k), k])), L = [];
    Object.values((V38.mem.ed && V38.mem.ed.items) || {}).forEach((it) => {
      if (it.state !== 'onay' || !it.approved) return;
      const k = I.kayitOf(it); if (!k) return;
      const m = M.get(D.cid(k));
      const durum = !m ? 'yeni' : (D.kararli(m.fields) !== D.kararli(k.fields) ? 'degisti' : 'ayni');
      L.push({k, durum, it});
    });
    return L;
  };
  I.hazir = () => I.havuz().filter((x) => x.durum !== 'ayni');
  I.paketKur = function () {
    const o = I.ed(), har = new Set(o.haric), kal = new Set(o.kaldir);
    const M = new Map(); I.merkezKayitlar().forEach((k) => { if (!kal.has(D.cid(k))) M.set(D.cid(k), klon(k)); });
    I.hazir().forEach(({k}) => { if (!har.has(D.cid(k))) M.set(D.cid(k), k); });
    return {kayitlar: [...M.values()].sort((a, b) => D.cid(a) < D.cid(b) ? -1 : 1), kaldir: [...kal]};
  };
  I.denetimYap = function () {
    const p = I.paketKur();
    const d = D.denetle(p.kayitlar, {taban: I.taban, var: I.var, onceki: I.merkezKayitlar(), kaldir: p.kaldir, islem: 'yayin'});
    I._son = {p, d, t: new Date().toISOString(), sha256: V36.sha256(D.kararli(p.kayitlar))};
    return I._son;
  };
  I.unite = (u) => { try { const x = Store.get('units', u); return x ? x.title : (u || 'Ünite bilgisi yok'); } catch (x) { return u || ''; } };
  I.gruplu = function (L) {   // [{k, ...}] → {g: {u: [..]}}
    const G = {};
    L.forEach((x) => { const k = x.k || x, b = I.taban(k.c, k.id) || {}, g = k.g != null ? k.g : b.grade, u = k.unitId || b.unitId || ((I.taban('topics', k.topicId || b.topicId) || {}).unitId) || ''; ((G[g] = G[g] || {})[u] = G[g][u] || []).push(x); });
    return G;
  };
  I.baslik = (k) => k.baslik || (I.taban(k.c, k.id) || {}).title || k.id;
  I.TUR_AD = {topics: 'Konu', questions: 'Soru', flashcards: 'Kart', outcomeLinks: 'Kazanım eşleşmesi'};

  I.edHTML = function () {
    const o = I.ed(), har = new Set(o.haric), kal = new Set(o.kaldir), havuz = I.havuz(), hz = havuz.filter((x) => x.durum !== 'ayni');
    const merkez = I.merkezKayitlar(), u = I.uygulanan, a = I.adres(), son = I._son, man = I.sonManifest;
    const onayN = havuz.length, dahil = hz.filter((x) => !har.has(D.cid(x.k))).length;
    const ad = [
      ['Onayla', onayN + ' onaylı kayıt', onayN > 0],
      ['Hazır havuz', hz.length + ' kayıt merkezde yok ya da değişti', hz.length > 0],
      ['Gözden geçir', dahil + ' kayıt pakete girecek' + (kal.size ? ', ' + kal.size + ' kaldırılacak' : ''), dahil > 0 || kal.size > 0],
      ['Paket oluştur', son ? son.p.kayitlar.length + ' kayıtlık birikimli paket' : 'henüz oluşturulmadı', !!son],
      ['Doğrula', son ? (son.d.hata.length ? son.d.hata.length + ' hata — yayın durdu' : 'hata yok' + (son.d.uyari.length ? ', ' + son.d.uyari.length + ' uyarı' : '')) : '—', !!(son && !son.d.hata.length)],
      ['Yayınla', o.istekler.length ? 'son istek ' + tarih(o.istekler[0].t) + ' (sürüm ' + o.istekler[0].hedef + ')' : 'yayın isteği indirilmedi', !!o.istekler.length],
      ['Karşılaştır', man ? 'yayında sürüm ' + man.surum + (man.surum === u.surum ? ' · bu cihaz güncel' : ' · bu cihaz ' + u.surum) : 'yayındaki durum denetlenmedi', !!man]];
    const satir = (x, secim) => {
      const k = x.k || x, cid = D.cid(k);
      const ch = secim === 'hazir' ? `<input type="checkbox" ${har.has(cid) ? '' : 'checked'} onchange="V62.Icerik.haric('${e(cid)}',!this.checked)" aria-label="Pakete al: ${e(I.baslik(k))}">`
        : `<input type="checkbox" ${kal.has(cid) ? 'checked' : ''} onchange="V62.Icerik.kaldir('${e(cid)}',this.checked)" aria-label="Merkezden kaldır: ${e(I.baslik(k))}">`;
      return `<li><label>${ch}<span><b>${e(I.baslik(k))}</b><small>${I.TUR_AD[k.c] || k.c} · <code>${e(k.id)}</code>${x.durum ? ' · ' + (x.durum === 'yeni' ? 'merkezde yok' : 'merkezdekinden farklı') : ''} · ${e(tarih(k.at))}${secim === 'merkez' ? ' · kaldırmak için işaretle' : ''}</small></span></label></li>`;
    };
    const grup = (L, secim) => {
      const G = I.gruplu(L), gs = Object.keys(G).sort((a, b) => (+a || 99) - (+b || 99));
      if (!gs.length) return '<p class="small mut">Kayıt yok.</p>';
      return gs.map((g) => Object.keys(G[g]).map((un) => {
        const R = G[g][un], son = R.map((x) => (x.k || x).at || '').sort().pop();
        return `<details class="ic628-g"><summary><b>${g === 'undefined' || g === 'null' ? 'Sınıf bilgisi yok' : e(g) + '. sınıf'}</b> · ${e(I.unite(un))}<span class="ic628-n">${R.length} kayıt · son değişiklik ${e(tarih(son))}</span></summary><ul class="ic628-l">${R.map((x) => satir(x, secim)).join('')}</ul></details>`;
      }).join('')).join('');
    };
    const sonuc = !son ? '' : `<section class="ic628-s ${son.d.hata.length ? 'kotu' : 'iyi'}" aria-live="polite"><h3>${son.d.hata.length ? 'Denetim hatalı — yayın durduruldu' : 'Denetim başarılı'}</h3>
<p>Paket: <b>${son.p.kayitlar.length}</b> kayıt (birikimli) · eklenen ${son.d.degisim.eklenen.length} · düzenlenen ${son.d.degisim.duzenlenen.length} · kaldırılan ${son.d.degisim.kaldirilan.length} · özet <code>${son.sha256.slice(0, 16)}…</code></p>
${son.d.hata.length ? `<ul class="ic628-h">${son.d.hata.slice(0, 40).map((x) => `<li><code>${e(x.cid)}</code> ${e(x.m)}</li>`).join('')}</ul>` : ''}
${son.d.uyari.length ? `<details><summary>${son.d.uyari.length} uyarı</summary><ul class="ic628-l">${son.d.uyari.slice(0, 60).map((x) => `<li><code>${e(x.cid)}</code> ${e(x.m)}</li>`).join('')}</ul></details>` : ''}
${['eklenen', 'duzenlenen', 'kaldirilan'].map((t) => son.d.degisim[t].length ? `<details><summary>Karşılaştır: ${({eklenen: 'eklenen', duzenlenen: 'düzenlenen', kaldirilan: 'kaldırılan'})[t]} (${son.d.degisim[t].length})</summary><ul class="ic628-l">${son.d.degisim[t].map((cid) => { const k = son.p.kayitlar.find((x) => D.cid(x) === cid) || merkez.find((x) => D.cid(x) === cid) || {c: '', id: cid}; return `<li>${e(I.baslik(k))} <code>${e(cid)}</code></li>`; }).join('')}</ul></details>` : '').join('')}
${son.d.hata.length ? '' : `<div class="p46-bb"><button type="button" class="p" onclick="V62.Icerik.istekIndir()">Yayın isteğini indir (sürüm ${u.surum + 1})</button></div>`}</section>`;
    const gecmis = man && Array.isArray(man.gecmis) ? man.gecmis : [];
    const hd = typeof V38.edHead === 'function' ? V38.edHead('İçerik Yayınlama', 'Onaylı içerik → imzalı merkezi paket → bütün cihazlar', "V38.edGo({k:'',cid:'',mode:''})") : '<h1>İçerik Yayınlama</h1>';
    return `${hd}<div class="ic628-ed">
<section class="ed38-info ic628-d"><p><b>Merkezden dağıtılan yalnız eğitim içeriğidir.</b> Öğrenci ilerlemesi, hesaplar ve şifreler pakete girmez; öğrenci uygulaması paketi yalnız okur.</p>
<p>Yayın adresi: ${a ? `<code>${e(a)}</code>` : '<b>yapılandırılmamış</b> — otomatik güncelleme kapalı; paketler yalnız yeni uygulama sürümüyle dağıtılır.'}<br>Bu cihazdaki merkezi içerik: <b>sürüm ${e(u.surum)}</b> (${u.kaynak === 'indirilen' ? 'indirilen paket' : 'uygulamayla gelen'}, ${e(u.adet)} kayıt).</p>
<p class="small">Telefon paketi imzalayamaz ve yükleyemez (imza anahtarı ve erişim jetonu uygulamada yoktur). “Yayın isteği” dosyasını bilgisayarına al ve <code>node tools/v62_8/yayinla.js &lt;dosya&gt; --anahtar &lt;özel anahtar&gt;</code> çalıştır; araç yeniden denetler, imzalar ve <code>icerik/</code> klasörünü yazar. Klasör barındırmaya gönderilince öğrenciler bir sonraki denetimde alır.</p>
<div class="p46-bb">${a ? '<button type="button" onclick="V62.Icerik.yayindakiniDenetle()">Yayındaki durumu denetle</button>' : ''}<button type="button" onclick="V62.Icerik.olusturVeDogrula()">Paket oluştur ve doğrula</button></div></section>
<ol class="ic628-ad" aria-label="Yayın adımları">${ad.map(([b, s, ok], i) => `<li class="${ok ? 'ok' : ''}"><span class="ic628-no" aria-hidden="true">${i + 1}</span><b>${b}</b><small>${e(s)}</small></li>`).join('')}</ol>
${sonuc}
<section class="ic628-b"><h2>A · Yayınlanmayı bekleyenler <small>(onaylı, merkezde yok ya da farklı)</small></h2>
<p class="small">Onay yayın değildir. İşaretli kayıtlar bir sonraki pakete girer; işareti kaldırdığın kayıt onaylı kalır ama yayınlanmaz.</p>${grup(hz, 'hazir')}</section>
<section class="ic628-b"><h2>B · Merkezde yayında <small>(sürüm ${e(u.surum)}, ${merkez.length} kayıt${u.tarih ? ', ' + e(tarih(u.tarih)) : ''})</small></h2>
<p class="small">Bir kaydı merkezden kaldırmak için işaretle; bir sonraki pakette yer almaz ve öğrencide gömülü (yayın öncesi) hâline döner. İşaretlemeden eksilen kayıt “yanlışlıkla silme” sayılır ve yayın durur.</p>${grup(merkez, 'merkez')}</section>
<section class="ic628-b"><h2>C · Yayın geçmişi</h2>${gecmis.length ? `<table class="ic628-t"><thead><tr><th>Sürüm</th><th>Tarih</th><th>İşlem</th><th>Eklenen</th><th>Düzenlenen</th><th>Kaldırılan</th><th></th></tr></thead><tbody>${gecmis.map((x) => `<tr><td>${e(x.surum)}</td><td>${e(tarih(x.tarih))}</td><td>${x.islem === 'geri' ? 'Geri alma → ' + e(x.hedef) : 'Yayın'}</td><td>${e(x.eklenen || 0)}</td><td>${e(x.duzenlenen || 0)}</td><td>${e(x.kaldirilan || 0)}</td><td>${man && x.surum < man.surum ? `<button type="button" onclick="V62.Icerik.geriIstek(${+x.surum})">Bu sürüme dön</button>` : ''}</td></tr>`).join('')}</tbody></table>` : `<p class="small mut">${a ? 'Geçmiş, “Yayındaki durumu denetle” ile yayın bilgisinden (imzalı manifest) okunur.' : 'Yayın adresi yapılandırılmadığı için geçmiş okunamıyor.'}</p>`}
${o.istekler.length ? `<h3>Bu cihazdan indirilen istekler</h3><ul class="ic628-l">${o.istekler.slice(0, 10).map((x) => `<li>${e(tarih(x.t))} · ${x.islem === 'geri' ? 'geri alma → sürüm ' + e(x.geri) : 'yayın'} · hedef sürüm ${e(x.hedef)} · ${e(x.adet)} kayıt</li>`).join('')}</ul>` : ''}</section></div>`;
  };
  const yetki = () => { if (!V38.edOk()) { UI.toast('Bu işlem yalnız editör oturumunda yapılır.'); return false; } return true; };
  I.haric = function (cid, h) { if (!yetki()) return; const o = I.ed(), s = new Set(o.haric); h ? s.add(cid) : s.delete(cid); o.haric = [...s]; I.edYaz(o); I._son = null; draw(); };
  I.kaldir = function (cid, k) { if (!yetki()) return; const o = I.ed(), s = new Set(o.kaldir); k ? s.add(cid) : s.delete(cid); o.kaldir = [...s]; I.edYaz(o); I._son = null; draw(); };
  I.olusturVeDogrula = function () { if (!yetki()) return; const s = I.denetimYap(); draw(); UI.toast(s.d.hata.length ? s.d.hata.length + ' hata: yayın durduruldu.' : 'Paket denetimden geçti.'); return s; };
  I.istekIndir = function () {
    if (!yetki()) return null;
    const s = I.denetimYap();
    if (s.d.hata.length) { draw(); UI.toast('Denetim hatalı; istek oluşturulmadı.'); return null; }
    const hedef = I.uygulanan.surum + 1;
    const ist = {tur: I.ITUR, v: 1, islem: 'yayin', t: s.t, uygulama: (typeof V31 !== 'undefined' ? V31.VER : ''), taban: {surum: I.uygulanan.surum}, hedef,
      kaldir: s.p.kaldir, adet: s.p.kayitlar.length, degisim: s.d.degisim, ozet: s.d.ozet, sha256: s.sha256, kayitlar: s.p.kayitlar};
    V38.download('dkab-icerik-istegi-s' + hedef + '.json', JSON.stringify(ist, null, 1));
    const o = I.ed(); o.istekler.unshift({t: s.t, islem: 'yayin', hedef, adet: ist.adet, sha256: s.sha256, eklenen: s.d.degisim.eklenen.length, duzenlenen: s.d.degisim.duzenlenen.length, kaldirilan: s.d.degisim.kaldirilan.length}); o.istekler = o.istekler.slice(0, 30); I.edYaz(o);
    try { V51.EdPin.log('icerik-istek', 'sürüm ' + hedef + ', ' + ist.adet + ' kayıt'); } catch (x) {}
    draw(); UI.toast('Yayın isteği indirildi. Bilgisayarda yayinla.js ile imzalanıp yayınlanmalı.');
    return ist;
  };
  I.geriIstek = function (n) {
    if (!yetki()) return null;
    const hedef = I.uygulanan.surum + 1;
    const ist = {tur: I.ITUR, v: 1, islem: 'geri', geri: n, t: new Date().toISOString(), uygulama: (typeof V31 !== 'undefined' ? V31.VER : ''), taban: {surum: I.uygulanan.surum}, hedef};
    V38.download('dkab-icerik-geri-s' + n + '.json', JSON.stringify(ist, null, 1));
    const o = I.ed(); o.istekler.unshift({t: ist.t, islem: 'geri', geri: n, hedef, adet: 0}); I.edYaz(o);
    try { V51.EdPin.log('icerik-geri', 'sürüm ' + n + ' içeriğine dönüş isteği'); } catch (x) {}
    draw(); UI.toast('Geri alma isteği indirildi: sürüm ' + n + ' içeriği, sürüm ' + hedef + ' olarak yeniden yayınlanacak.');
    return ist;
  };
  I.yayindakiniDenetle = async function () {
    if (!yetki()) return;
    try { const man = JSON.parse(await I.getir(I.adres() + 'manifest.json', 200000)); I.sonManifest = await I.imzaDogrula(man); UI.toast('Yayında sürüm ' + I.sonManifest.surum + '.'); }
    catch (er) { UI.toast(er.message); }
    draw();
  };
  try { V51.EdPin.OLAY['icerik-istek'] = 'İçerik yayın isteği oluşturuldu'; V51.EdPin.OLAY['icerik-geri'] = 'İçerik geri alma isteği oluşturuldu'; } catch (x) {}
  if (V38.edListHTML) {
    const L0 = V38.edListHTML;
    V38.edListHTML = function () { const s = V38.ES(); if (s.k === 'yayin628' && V38.edOk()) return I.edHTML(); return L0.apply(this, arguments); };
    const H0 = V38.edHomeHTML;
    V38.edHomeHTML = function () {
      const h = H0.apply(this, arguments);
      const n = I.hazir().length;
      const b = `<button class="ed38-cat ic628-edb" onclick="V38.edGo({k:'yayin628',cid:'',mode:''})"><span class="ic" aria-hidden="true">${V38.svg('dl', 20)}</span><span class="tx"><b>İçerik Yayınlama</b><small>Onaylı içerik → imzalı merkezi paket · ${n} bekleyen · yayında sürüm ${I.uygulanan.surum}</small></span></button>`;
      const at = '<button class="ed38-cat mk627-edb"';
      return h.includes(at) ? h.replace(at, b + at) : h + `<section class="ed38-info"><div class="ed38-cats">${b}</div></section>`;
    };
  }
})();
