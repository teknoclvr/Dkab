/* ===================== V62.9: eski hesapların verisini misafir profiline bağlama (tek seferlik, geri alınabilir) =====================
   Neden: V62.9'da giriş yok; kimlik hep 'misafir'. V53 kasası (dk-kasa53) “etkin hesap” değişince canlı veriyi kasaya alıp
   o hesabın paketini yüklüyordu. Google hesabıyla kullanan biri güncelleyince kimlik 'g:…' → 'misafir' olacağı için, geçiş
   yapılmadan açılırsa canlı ilerleme kasaya gider, boş misafir paketi yüklenirdi. Bu modül V53'ten ÖNCE çalışır:
     1. Önce geri alma kaydı: dk-gecis629 = {v:1, t, eskiId, once:{özgün dk-hesap46, dk-kasa53, dk-profil53, dk-odul61 metinleri},
        oncePaket (birleştirmeden önceki canlı veri, yalnız birleştirme gerekiyorsa)}. Bu yazılamazsa (yer yok) HİÇBİR ŞEY değişmez
        ve V62.Gecis.id() eski kimliği döndürür (veri yer değiştirmez); bir sonraki açılışta yeniden denenir.
     2. Kasadaki diğer hesap paketleri (çıkış yapılmış Google hesabının verisi gibi) canlı veriyle V46 H.birlestir.hepsi ile
        birleştirilir (toplama yok; aynı kayıt iki kez eklenmez). Kasa paketleri SİLİNMEZ (yalnız “aktif” misafir olur).
     3. dk-profil53: eski hesabın takma adı/sınıfı misafir profiline kopyalanır (eski giriş durur).
     4. dk-hesap46 → mod:'misafir' (e-posta/ad bilgisi artık kullanılmaz; özgün hâli yalnız geri alma kaydında, bu cihazda).
     5. Altın Yolculuk (dk-odul61): V61 yüklendikten sonra eski hesapların kaydı misafir kaydıyla V61 Y.birlestir ile birleşir
        (V62.Gecis.odul(); eski kayıtlar silinmez).
   Geri alma: V62.Gecis.geriAl() özgün metinleri aynen geri yazar (yalnız elle; otomatik çalışmaz). */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const G = V62.Gecis = {K: 'dk-gecis629', V: 1};
  const al = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (x) { return null; } };
  const ham = (k) => { try { return localStorage.getItem(k); } catch (x) { return null; } };
  const yaz = (k, v) => localStorage.setItem(k, JSON.stringify(v));          // hata fırlatabilir (yer yok) — bilinçli
  const kopya = (o) => JSON.parse(JSON.stringify(o));
  G.ANAHTAR = ['dk-hesap46', 'dk-kasa53', 'dk-profil53', 'dk-odul61'];
  G.kayit = () => { const d = al(G.K); return d && d.v === G.V ? d : null; };
  G.tamam = () => { const d = G.kayit(); return !!(d && d.tamam); };
  const bosPaket = (p) => {
    if (!p || typeof p !== 'object') return true;
    const d = p.dk2 || {}, i = p['dk-ilerleme39'] || {}, o = (p['dk-oyun41'] || {}).oyunlar || {};
    const dolu = (x) => x && (Array.isArray(x) ? x.length : typeof x === 'object' ? Object.keys(x).length : true);
    return !['prog', 'cards', 'wrong', 'mt', 'tests', 'gscore', 'last'].some((k) => dolu(d[k])) && !dolu(i.t) && !dolu(i.z) && !dolu(i.fav) && !dolu(o);
  };
  G.bosPaket = bosPaket;
  // eski etkin kimlik: V53'ün göreceği kimlik (kasa varsa kasanın aktifi; yoksa dk-hesap46'dan)
  G.eskiId = function () {
    const k = al('dk-kasa53'); if (k && k.v === 1 && k.aktif) return String(k.aktif);
    const o = al('dk-hesap46');
    if (o && o.mod === 'google' && o.kullanici && (o.oturum || o.yerel)) { const u = o.kullanici; return 'g:' + (u.o || u.id || u.sub || u.eposta || 'hesap'); }
    return 'misafir';
  };
  // V53.Hesap.id yerine: geçiş tamamsa misafir; değilse veri yer değiştirmesin diye eski kimlik
  G.id = () => (G.tamam() ? 'misafir' : G.eskiId());

  G.calis = function () {
    if (G.tamam()) return 'zaten';
    if (typeof V46 === 'undefined' || !V46.Hesap || !V46.Hesap.birlestir) return 'yok';
    const H = V46.Hesap, eski = G.eskiId(), kasa = al('dk-kasa53');
    const digerleri = kasa && kasa.v === 1 && kasa.h ? Object.keys(kasa.h).filter((id) => id !== kasa.aktif && id !== 'misafir@629' && !bosPaket(kasa.h[id])) : [];
    const once = {}; G.ANAHTAR.forEach((k) => { const v = ham(k); if (v != null) once[k] = v; });
    let canli = null; try { canli = H.paket(); } catch (x) { canli = null; }
    const kayit = {v: G.V, t: new Date().toISOString(), eskiId: eski, birlesen: digerleri, once, tamam: false};
    if (digerleri.length && canli) kayit.oncePaket = canli;
    try { yaz(G.K, kayit); } catch (x) { G.hata = 'Geri alma kaydı yazılamadı (yer yok): geçiş yapılmadı, veriler aynen duruyor.'; return 'hata'; }
    try {
      // 2. kasadaki diğer hesapların ilerlemesi canlı veriyle birleşir
      if (digerleri.length && canli) {
        let b = canli; digerleri.forEach((id) => { b = H.birlestir.hepsi(b, kasa.h[id]); });
        H.uygula(b);
      }
      // kasa: aktif misafir (paketler silinmez)
      const k2 = kasa && kasa.v === 1 ? kopya(kasa) : {v: 1, aktif: eski, h: {}};
      k2.h = k2.h || {};
      if (eski !== 'misafir' && k2.h.misafir && !bosPaket(k2.h.misafir)) k2.h['misafir@629'] = k2.h.misafir;
      delete k2.h.misafir;
      k2.aktif = 'misafir'; k2.gecis629 = {eskiId: eski, t: kayit.t};
      yaz('dk-kasa53', k2);
      // 3. profil: takma ad / sınıf
      const pr = al('dk-profil53'), p2 = pr && pr.v === 1 && pr.h ? kopya(pr) : {v: 1, h: {}};
      const kaynak = [eski, ...digerleri].filter((id) => id !== 'misafir' && p2.h[id]);
      const m = Object.assign({}, p2.h.misafir || {});
      kaynak.forEach((id) => { const x = p2.h[id]; if (x.takma && !m.takma) m.takma = x.takma; if (x.sinif && !m.sinif) m.sinif = x.sinif; });
      if (eski !== 'misafir' && p2.h[eski]) { const x = p2.h[eski]; if (x.takma) m.takma = x.takma; if (x.sinif) m.sinif = x.sinif; }   // son kullanılan hesabın seçimi önceliklidir
      if (Object.keys(m).length) { m.t = m.t || kayit.t; p2.h.misafir = m; yaz('dk-profil53', p2); }
      // 4. hesap kaydı: misafir (kimlik bilgisi kullanılmaz)
      yaz('dk-hesap46', {v: 1, mod: 'misafir', sunucu: '', oturum: '', kullanici: null, surum: 0, son: '', hata: '', v629: 1});
      ['dk-giris523', 'dk-giris625'].forEach((k) => { try { localStorage.removeItem(k); } catch (x) {} });
      kayit.tamam = true; kayit.odul = eski !== 'misafir' || digerleri.length ? 'bekliyor' : 'gerekmez';
      yaz(G.K, kayit);
      return 'tamam';
    } catch (x) {
      G.hata = 'Geçiş tamamlanamadı: ' + (x && x.message || x) + ' — önceki veriler geri yazıldı.';
      G.geriAl(true);
      return 'hata';
    }
  };
  // Altın Yolculuk: V61 yüklendikten sonra (V61.Yolculuk.birlestir ile)
  G.odul = function () {
    const d = G.kayit(); if (!d || !d.tamam || d.odul !== 'bekliyor') return false;
    try {
      const Y = V61.Yolculuk, t = Y.tum(), ids = [d.eskiId, ...(d.birlesen || [])].filter((id) => id && id !== 'misafir' && t.h[id]);
      let m = t.h.misafir; ids.forEach((id) => { m = Y.birlestir(m, t.h[id]); });
      if (ids.length) { m.yeni = []; t.h.misafir = m; }
      t.aktif = 'misafir'; yaz(Y.K, t);
      d.odul = 'tamam'; d.odulBirlesen = ids; yaz(G.K, d);
      return true;
    } catch (x) { return false; }
  };
  // elle geri alma: özgün kayıtlar aynen
  G.geriAl = function (ic) {
    const d = G.kayit(); if (!d || !d.once) return false;
    G.ANAHTAR.forEach((k) => { try { if (k in d.once) localStorage.setItem(k, d.once[k]); else localStorage.removeItem(k); } catch (x) {} });
    try { if (d.oncePaket && typeof V46 !== 'undefined') V46.Hesap.uygula(d.oncePaket); } catch (x) {}
    try { if (ic) yaz(G.K, Object.assign(d, {tamam: false, hata: G.hata || ''})); else localStorage.removeItem(G.K); } catch (x) {}
    return true;
  };
  G.sonuc = G.calis();
})();
