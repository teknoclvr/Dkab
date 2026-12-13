/* ===================== V62.8 → V62.9: Merkezi içerik güncellemesi (öğrenci tarafı; salt okunur, imzalı, sürümlü) =====================
   Yalnız EĞİTİM İÇERİĞİ indirilir; kullanıcı verisi hiçbir yere gönderilmez. Katmanlar: gömülü havuz (V62.9'da eksiksiz kayıtlar
   “Yayında”) + derlemede gömülen son merkezi paket (seed-yayin626) → indirilen paket (dk-icerik628-aktif; yalnız imza (ECDSA P-256,
   gömülü GENEL anahtar) + SHA-256 + V62.IcerikDenetim geçerse ve sürümü büyükse) → (varsa) bu cihazdaki eski editör yaması (dk2.patch).
   İnternet varken ve son denetimden aralikSaat geçtiyse manifest.json okunur; yeni sürüm indirilir, doğrulanır, BEKLEYEN olarak saklanır;
   bir sonraki açılışta ya da “Şimdi uygula” ile etkinleşir. Başarısızlıkta mevcut içerik aynen kalır. İstekte çerez/kimlik yok.
   V62.9: uygulama içindeki editör “İçerik Yayınlama” paneli kaldırıldı (editör girişi yok). Yeni paket editör bilgisayarında
   hazırlanır: node tools/v62_8/yayinla.js istek.json --anahtar <özel.pem> → icerik/ → GitHub Pages. */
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
})();
