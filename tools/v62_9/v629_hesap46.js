/* ===================== V46.0 → V62.9: yerel hesap (misafir) — Google girişi ve bulut eşitlemesi kaldırıldı =====================
   V62.9: Uygulama hesapsız çalışır. Bütün öğrenci verisi YALNIZ bu cihazda saklanır; hiçbir sunucuya veri gönderilmez.
   Kalanlar (yerel, saf işlevler): H.oku / H.yaz (dk-hesap46; artık hep mod:'misafir'), H.birlestir (aynı veriyi iki kez
   eklemeyen birleştirme: dk2, dk-ilerleme39, dk-oyun41, dk-calis45), H.paket / H.uygula (V53 profil kasası, V62.9 geçişi).
   Kaldırılanlar: GIS/Google girişi, sunucu istekleri (/api/giris, /api/veri, /api/cikis), eşitleme zamanlayıcısı, sunucu
   adresi ayarı, Profilim “Hesap” kartı, açılış ekranındaki giriş seçimi. Eski modüller için H.istek/H.esitle/H.kart zararsız
   yer tutuculardır (istek her zaman “sunucu yok” der). */
(function () {
  const V46 = window.V46 = window.V46 || {};
  const H = V46.Hesap = {};
  const KEY = 'dk-hesap46', DK2 = ['prog', 'cards', 'wrong', 'mt', 'tests', 'gscore', 'last'];
  const yerel = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  H.oku = () => { const o = yerel(KEY); return o && o.v === 1 ? o : {v: 1, mod: 'misafir', sunucu: '', oturum: '', kullanici: null, surum: 0, son: '', hata: ''}; };
  H.yaz = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };

  /* ---------- 1. birleştirme (saf fonksiyonlar; testte doğrudan denenir) ---------- */
  const ilerleme = (p) => (p ? (p.correct || 0) + (p.wrong || 0) : -1);
  const M = H.birlestir = {
    dk2(a, b) {
      a = a || {}; b = b || {}; const o = {};
      o.prog = {}; new Set([...Object.keys(a.prog || {}), ...Object.keys(b.prog || {})]).forEach((k) => { const x = (a.prog || {})[k], y = (b.prog || {})[k]; o.prog[k] = !x ? y : !y ? x : (ilerleme(y) > ilerleme(x) || (ilerleme(y) === ilerleme(x) && String(y.lastReviewed || '') > String(x.lastReviewed || ''))) ? y : x; });
      o.cards = {}; new Set([...Object.keys(a.cards || {}), ...Object.keys(b.cards || {})]).forEach((k) => { const x = (a.cards || {})[k], y = (b.cards || {})[k]; o.cards[k] = !x ? y : !y ? x : ((y.box || 0) > (x.box || 0) || ((y.box || 0) === (x.box || 0) && (y.due || 0) > (x.due || 0))) ? y : x; });
      o.wrong = Object.assign({}, b.wrong || {}, a.wrong || {});
      o.mt = {}; new Set([...Object.keys(a.mt || {}), ...Object.keys(b.mt || {})]).forEach((k) => { const x = (a.mt || {})[k], y = (b.mt || {})[k]; o.mt[k] = !x ? y : !y ? x : ((y.n || 0) > (x.n || 0) ? y : x); });
      const T = [...(a.tests || []), ...(b.tests || [])], g = new Set(); o.tests = T.filter((t) => { const k = JSON.stringify(t); if (g.has(k)) return false; g.add(k); return true; }).sort((x, y) => String(y.at || y.t || y.date || '').localeCompare(String(x.at || x.t || x.date || ''))).slice(0, 200);
      o.gscore = {}; new Set([...Object.keys(a.gscore || {}), ...Object.keys(b.gscore || {})]).forEach((k) => { const x = (a.gscore || {})[k] || {}, y = (b.gscore || {})[k] || {}; o.gscore[k] = Object.assign({}, y, x, {best: Math.max(x.best || 0, y.best || 0), plays: Math.max(x.plays || 0, y.plays || 0)}); });
      o.last = a.last || b.last || null;
      return o;
    },
    ilr(a, b) {
      a = a || {}; b = b || {}; const o = Object.assign({}, b, a);
      o.z = Object.assign({}, b.z || {}, a.z || {});
      o.t = {}; new Set([...Object.keys(a.t || {}), ...Object.keys(b.t || {})]).forEach((k) => { o.t[k] = Object.assign({}, (b.t || {})[k] || {}, (a.t || {})[k] || {}); });
      const fa = a.fav || {}, fb = b.fav || {}; if (a.fav || b.fav) o.fav = {s: [...new Set([...(fa.s || []), ...(fb.s || [])])], k: [...new Set([...(fa.k || []), ...(fb.k || [])])]};
      o.prog = Object.assign({}, b.prog || {}, a.prog || {});
      return o;
    },
    oyun(a, b) {
      a = a || {}; b = b || {}; const o = Object.assign({}, b, a, {oyunlar: {}});
      const puan = (k) => { if (!k) return -1; const y = k.yildiz && typeof k.yildiz === 'object' ? Object.values(k.yildiz).reduce((s, x) => s + (+x || 0), 0) : (+k.yildiz || 0); const sv = k.seviyeler ? Object.values(k.seviyeler).reduce((s, x) => s + (x.yildiz || 0), 0) : 0; const bl = k.bolge ? Object.values(k.bolge).reduce((s, x) => s + (x.bitti ? 10 : 0) + (x.kapi ? x.kapi.yildiz : 0) + Object.keys(x.n || {}).length, 0) : 0; return (k.bitti ? 1000 : 0) + 10 * (y + sv) + bl + (k.oda || 0); };
      const A = a.oyunlar || {}, B = b.oyunlar || {};
      new Set([...Object.keys(A), ...Object.keys(B)]).forEach((oy) => { const x = A[oy] || {}, y = B[oy] || {}; o.oyunlar[oy] = {}; new Set([...Object.keys(x), ...Object.keys(y)]).forEach((bl) => { const p = x[bl], q = y[bl]; o.oyunlar[oy][bl] = !p ? q : !q ? p : (puan(q) > puan(p) || (puan(q) === puan(p) && String(q.t || q.bitis || '') > String(p.t || p.bitis || ''))) ? q : p; }); });
      return o;
    },
    calis(a, b) {
      a = a || {}; b = b || {}; const o = Object.assign({v: 1, hedef: 20}, b, a, {gun: {}});
      new Set([...Object.keys(a.gun || {}), ...Object.keys(b.gun || {})]).forEach((d) => { o.gun[d] = Math.max((a.gun || {})[d] || 0, (b.gun || {})[d] || 0); });
      return o;
    },
    hepsi(a, b) { a = a || {}; b = b || {}; return {'dk2': M.dk2(a.dk2, b.dk2), 'dk-ilerleme39': M.ilr(a['dk-ilerleme39'], b['dk-ilerleme39']), 'dk-oyun41': M.oyun(a['dk-oyun41'], b['dk-oyun41']), 'dk-calis45': M.calis(a['dk-calis45'], b['dk-calis45'])}; }
  };

  /* ---------- 2. yerel veri paketi ---------- */
  H.paket = function () {
    try { Store.save(); } catch (e) {}
    const d = yerel('dk2') || {}, o = {}; DK2.forEach((k) => { if (d[k] !== undefined) o[k] = d[k]; });
    return {'dk2': o, 'dk-ilerleme39': yerel('dk-ilerleme39') || {}, 'dk-oyun41': yerel('dk-oyun41') || {v: 1, oyunlar: {}}, 'dk-calis45': yerel('dk-calis45') || {v: 1, hedef: 20, gun: {}}};
  };
  H.uygula = function (p) {
    const d = yerel('dk2') || {}; DK2.forEach((k) => { if (p.dk2 && p.dk2[k] !== undefined) d[k] = p.dk2[k]; });
    try { localStorage.setItem('dk2', JSON.stringify(d)); Object.assign(Store.ov, d); Store._v = (Store._v || 0) + 1; } catch (e) {}
    ['dk-ilerleme39', 'dk-oyun41', 'dk-calis45'].forEach((k) => { if (p[k]) try { localStorage.setItem(k, JSON.stringify(p[k])); } catch (e) {} });
    try { V39._ilr = null; } catch (e) {}
  };

  /* ---------- 3. sunucu yok (V62.9) ---------- */
  H.istek = async function () { throw new Error('Bu sürümde sunucu yok; veriler yalnız bu cihazda.'); };
  H.esitle = async function () { return {ok: false, neden: 'sunucu yok'}; };
  H.planla = function () {};
  H.kart = () => '';
})();
