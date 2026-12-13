/* ===================== V62.8: Merkezi içerik paketi — yayın öncesi kalite denetimi (ortak) =====================
   Aynı kod iki yerde çalışır: uygulamada (editör “İçerik Yayınlama” paneli, V62.IcerikDenetim) ve bilgisayarda
   (node tools/v62_8/yayinla.js). Paket yalnız EĞİTİM İÇERİĞİ taşır (konu, soru, kart, kazanım eşleşmesi düzeltmeleri);
   kullanıcı verisi, hesap, şifre, ilerleme alanı yoktur — denetim bunu da sınar (yalnız izinli alanlar).
   Hata varsa yayın DURUR (hata listesi boş değilse paket oluşturulmaz/imzalanmaz). */
(function (kok) {
  const D = {};
  D.FIELDS = {topics: ['title', 'subtitle', 'description', 'sections'], questions: ['text', 'options', 'answer', 'explanation', 'optionNotes'],
    flashcards: ['question', 'answer', 'explanation'], outcomeLinks: ['reviewNote', 'notes']};
  D.COLS = Object.keys(D.FIELDS);
  D.KAYIT_ALAN = ['c', 'id', 'vid', 'at', 'baslik', 'g', 'py', 'unitId', 'topicId', 'fields'];
  D.YASAK = /(password|sifre|şifre|pin|token|eposta|e-posta|email|hesap|kullanici|ilerleme|progress|dk-|localStorage)/i;
  const bos = (s) => typeof s !== 'string' || !s.trim();
  D.cid = (k) => k.c + ':' + k.id;
  // kararlı JSON (anahtarlar sıralı) — özet ve karşılaştırma için
  D.kararli = function kararli(v) {
    if (Array.isArray(v)) return '[' + v.map(kararli).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + kararli(v[k])).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  };

  /* ctx: {taban(c,id) → gömülü (yayın öncesi) kayıt | null, var(koleksiyon,id) → bool, onceki: [kayıt], kaldir: [cid], islem: 'yayin'|'geri'} */
  D.denetle = function (kayitlar, ctx) {
    ctx = ctx || {};
    const hata = [], uyari = [], H = (cid, m) => hata.push({cid, m}), U = (cid, m) => uyari.push({cid, m});
    const ozet = {adet: 0, sinif: {}, unite: {}, tur: {}};
    if (!Array.isArray(kayitlar)) return {hata: [{cid: '', m: 'Paket kayıt listesi yok.'}], uyari, ozet, degisim: {eklenen: [], duzenlenen: [], kaldirilan: []}};
    const gor = new Map(), idler = new Map();
    kayitlar.forEach((k, i) => {
      if (!k || typeof k !== 'object') { H('#' + i, 'Boş kayıt.'); return; }
      const cid = D.cid(k);
      if (!D.COLS.includes(k.c)) { H(cid, 'Bilinmeyen koleksiyon: ' + k.c); return; }
      if (bos(k.id)) { H(cid, 'Kimlik (id) boş.'); return; }
      Object.keys(k).forEach((a) => { if (!D.KAYIT_ALAN.includes(a)) H(cid, 'İzin verilmeyen kayıt alanı: ' + a); });
      if (gor.has(cid)) H(cid, 'Kimlik çakışması: aynı kayıt pakette iki kez var.');
      gor.set(cid, k);
      if (idler.has(k.id) && idler.get(k.id) !== k.c) H(cid, 'Kimlik çakışması: aynı kimlik başka koleksiyonda da var (' + idler.get(k.id) + ').');
      idler.set(k.id, k.c);
      const f = k.fields;
      if (!f || typeof f !== 'object' || Array.isArray(f)) { H(cid, 'İçerik alanları (fields) yok.'); return; }
      Object.keys(f).forEach((a) => { if (!D.FIELDS[k.c].includes(a)) H(cid, 'İzin verilmeyen içerik alanı: ' + a + ' (paket yalnız eğitim içeriği taşır).'); });
      const b = ctx.taban ? ctx.taban(k.c, k.id) : null;
      if (ctx.taban && !b) { H(cid, 'Kırık bağlantı: bu kimlik uygulamanın içerik havuzunda yok.'); return; }
      // sınıf / ünite
      let g = b ? b.grade : k.g, u = b ? b.unitId : k.unitId;
      const tid = b ? (k.c === 'topics' ? b.id : b.topicId) : k.topicId;
      if (b && !u && tid && ctx.taban) { const t = ctx.taban('topics', tid); if (t) { u = t.unitId; if (g == null) g = t.grade; } }
      if (b && k.c === 'outcomeLinks' && ctx.taban) { const o = ctx.taban('outcomes', b.outcomeId); if (!o) H(cid, 'Kazanım eşleşmesi kırık: kazanım bulunamadı (' + b.outcomeId + ').'); else { if (g == null) g = o.grade; if (!u) u = o.unitId; } }
      if (g == null || g === '') H(cid, 'Sınıf bilgisi eksik.');
      if (!u) H(cid, 'Ünite bilgisi eksik.');
      else if (ctx.var && !ctx.var('units', u)) H(cid, 'Ünite bulunamadı: ' + u);
      if (k.c !== 'topics' && k.c !== 'outcomeLinks' && tid && ctx.var && !ctx.var('topics', tid)) H(cid, 'Bağlı konu bulunamadı: ' + tid);
      if (b && Array.isArray(b.outcomeIds) && ctx.var) b.outcomeIds.forEach((o) => { if (!ctx.var('outcomes', o)) U(cid, 'Kazanım bulunamadı: ' + o); });
      // içerik
      if (k.c === 'topics') {
        if (bos(f.title)) H(cid, 'Konu başlığı boş.');
        const s = f.sections;
        if (!s || typeof s !== 'object' || !Object.keys(s).length) H(cid, 'Konu içeriği (bölümler) boş.');
        else {
          if (b && b.sections && typeof b.sections === 'object') Object.keys(b.sections).forEach((a) => { if (!(a in s)) H(cid, 'Yanlışlıkla silinmiş bölüm: “' + a + '” (gömülü içerikte var, pakette yok).'); });
          const an = s.anlatim; if (Array.isArray(an) && !an.some((p) => p && !bos(p.p || ''))) H(cid, 'Anlatım bölümü boş.');
        }
      } else if (k.c === 'questions') {
        if (bos(f.text)) H(cid, 'Soru metni boş.');
        if (!Array.isArray(f.options) || f.options.length < 2 || f.options.some(bos)) H(cid, 'Seçenekler eksik ya da boş.');
        else if (!Number.isInteger(f.answer) || f.answer < 0 || f.answer >= f.options.length) H(cid, 'Doğru cevap eksik ya da seçeneklerin dışında.');
        if (f.optionNotes != null && Array.isArray(f.optionNotes) && Array.isArray(f.options) && f.optionNotes.length && f.optionNotes.length !== f.options.length) U(cid, 'Seçenek açıklaması sayısı seçenek sayısından farklı.');
      } else if (k.c === 'flashcards') {
        if (bos(f.question)) H(cid, 'Kart sorusu boş.');
        if (bos(f.answer)) H(cid, 'Kart cevabı boş.');
      }
      // kaynak: kaynak kimlikleri pakete girmez, gömülü kayıtta aynen kalır; gömülü kayıtta kaynak yoksa uyarı
      if (b && k.c !== 'outcomeLinks' && !(Array.isArray(b.sourceIds) && b.sourceIds.length)) U(cid, 'Gömülü kayıtta kaynak kimliği yok.');
      // kişisel veri sızması: alan değerlerinde anahtar benzeri metin
      if (D.YASAK.test(Object.keys(f).join(' '))) H(cid, 'Kişisel veri alanı adı.');
      ozet.adet++;
      ozet.sinif[g] = (ozet.sinif[g] || 0) + 1;
      if (u) ozet.unite[u] = (ozet.unite[u] || 0) + 1;
      ozet.tur[k.c] = (ozet.tur[k.c] || 0) + 1;
    });
    // değişim ve yanlışlıkla silme
    const onceki = new Map((ctx.onceki || []).map((k) => [D.cid(k), k]));
    const degisim = {eklenen: [], duzenlenen: [], kaldirilan: []};
    gor.forEach((k, cid) => { const o = onceki.get(cid); if (!o) degisim.eklenen.push(cid); else if (D.kararli(o.fields) !== D.kararli(k.fields)) degisim.duzenlenen.push(cid); });
    onceki.forEach((k, cid) => { if (!gor.has(cid)) degisim.kaldirilan.push(cid); });
    const izin = new Set(ctx.kaldir || []);
    if (ctx.islem !== 'geri') degisim.kaldirilan.forEach((cid) => { if (!izin.has(cid)) H(cid, 'Yanlışlıkla silme: önceki sürümde yayında, bu pakette yok (kaldırmak için “Merkezden kaldır” ile açıkça işaretle).'); });
    if (!ozet.adet && !onceki.size) U('', 'Paket boş: yayınlanacak kayıt yok.');
    return {hata, uyari, ozet, degisim};
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else { kok.V62 = kok.V62 || {}; kok.V62.IcerikDenetim = D; }
})(typeof window !== 'undefined' ? window : globalThis);
