/* ===================== V62.8 → V62.9: yerel veri — ağa çıkmayan /api istekleri + kişisel yedek (Profilim ve Ayarlar › Verilerim) =====================
   • Sunucu yok: /api/… isteği AĞA ÇIKMAZ (fetch sarmalayıcısı “sunucu-yok” hatasıyla hemen reddeder).
   • Kişisel yedek (V62.Yerel): Profilim › Verilerim “Verileri yedekle” / “Yedekten geri yükle” ve Ayarlar › Verilerim.
     Dosya {tur:'dkab-kisisel-yedek', v:1, sha256, veri:{ls, idb}}: takma ad, sınıf, ilerleme, test/oyun kayıtları, favoriler,
     ödüller, Altın Yolculuk, tercihler, öğretmen planları/notları. Girmez: ders içeriği, eski hesap/giriş kayıtları, geçiş kaydı,
     önbellekler. Geri yükleme açık onay ister (kutu), özet (SHA-256) tutmazsa hiçbir şey değişmez. V62.8 ve öncesinin yedeklerinde
     hesap başına (g:…) duran profil ve Altın Yolculuk kayıtları geri yüklemede misafir profiline bağlanır (kayıtlar silinmez).
   • V62.8'deki editör “Yerel çalışma durumu” kartı ve Android bulut yedeğine yazma (V52.Yedek) kaldırıldı. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const Y = V62.Yerel = {TUR: 'dkab-kisisel-yedek', V: 1, ENBUYUK: 8e6};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const H = V62.Hizmet, EV = V62.EdVeri;
  Y.adresYok = () => { try { return !(H && H.adres && H.adres()); } catch (x) { return true; } };

  /* ---------- 1. sunucu yokken /api isteği ağa çıkmaz ---------- */
  Y.engellenen = 0;
  if (typeof window.fetch === 'function') {
    const f0 = window.fetch;
    window.fetch = function (u, o) {
      let s = ''; try { s = typeof u === 'string' ? u : (u && u.url) || String(u); } catch (x) {}
      if (/\/api\//.test(s) && Y.adresYok()) { Y.engellenen++; return Promise.reject(Object.assign(new TypeError('Sunucu yapılandırılmamış (yerel mod).'), {kod: 'sunucu-yok'})); }
      return f0.apply(this, arguments);
    };
  }

  /* ---------- 2. kişisel yedek ---------- */
  Y.HARIC_KESIN = ['dk-hesap46', 'dk-giris523', 'dk-giris625', 'dk-kasa53', 'dk-google52', 'dk-google52-jwks', 'dk-yedek522', 'dk-zaman62',
    'dk-ogretmen-pin', 'dk-ogrt-kilit37', 'dk-hizmet62', 'dk-hizmet62-ed', 'dk-anon61', 'dk-altinpol61-s', 'dk-gecis629', 'dk-yonetici52', 'dk-giris523'];
  Y.haricMi = function (k) {
    if (!k || k.startsWith('__')) return true;
    if (EV && EV.korunur && EV.korunur(k)) return true;            // editör hesabı, onaylar, editör araçları
    if (/^dk-(editor|yonetici|icerik628|google)/.test(k)) return true;
    if (/^dk38-/.test(k)) return true;                              // V38 editör kayıtlarının localStorage yedeği
    if (!/^dk/.test(k)) return true;                                // uygulamaya ait olmayan anahtar
    return Y.HARIC_KESIN.includes(k);
  };
  Y.IDB = ['notlar', 'sinavlar', 'sablonlar'];                       // öğretmen araçları (V38); 'ed' ve 'log' editörün
  Y.dk2Temizle = function (s) {
    try { const d = JSON.parse(s); if (d && typeof d === 'object') { (EV && EV.DK2 || ['patch', 'added', 'raw', 'dataVersion', 'migrationLog']).forEach((k) => { delete d[k]; }); return JSON.stringify(d); } } catch (x) {}
    return s;
  };
  Y.ozet = (o) => V36.sha256(V62.IcerikDenetim ? V62.IcerikDenetim.kararli(o) : JSON.stringify(o));
  Y.topla = function () {
    const ls = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); if (Y.haricMi(k)) continue;
      let v = localStorage.getItem(k); if (v == null) continue;
      if (k === 'dk2') v = Y.dk2Temizle(v);
      ls[k] = v;
    }
    const idb = {};
    try { if (typeof V38 !== 'undefined' && V38.mem) Y.IDB.forEach((k) => { if (V38.mem[k] != null) idb[k] = V38.clone ? V38.clone(V38.mem[k]) : JSON.parse(JSON.stringify(V38.mem[k])); }); } catch (x) {}
    const veri = {ls, idb};
    return {tur: Y.TUR, v: Y.V, uygulama: (typeof V31 !== 'undefined' ? V31.VER : ''), t: new Date().toISOString(),
      adet: Object.keys(ls).length + Object.keys(idb).length, aciklama: 'Din Kültürü uygulaması kişisel yedeği. Ders içeriği ve hesap bilgisi içermez.', sha256: Y.ozet(veri), veri};
  };
  // eski (hesaplı) yedeklerde profil ve Altın Yolculuk kayıtları hesap kimliğine göre durur → misafir profiline bağla
  Y.misafireBagla = function (L) {
    const J = (k) => { try { return JSON.parse(L[k]); } catch (x) { return null; } };
    const pr = J('dk-profil53');
    if (pr && pr.v === 1 && pr.h) {
      const m = Object.assign({}, pr.h.misafir || {});
      const L2 = Object.entries(pr.h).filter(([id]) => id !== 'misafir').sort((a, b) => String(b[1].t || '').localeCompare(String(a[1].t || '')));
      L2.forEach(([, x]) => { if (x && x.takma && !m.takma) m.takma = x.takma; if (x && x.sinif && !m.sinif) m.sinif = x.sinif; });
      if (Object.keys(m).length) { pr.h.misafir = m; L['dk-profil53'] = JSON.stringify(pr); }
    }
    const od = J('dk-odul61');
    if (od && od.v === 1 && od.h && window.V61 && V61.Yolculuk) {
      let m = od.h.misafir; Object.keys(od.h).filter((id) => id !== 'misafir').forEach((id) => { m = V61.Yolculuk.birlestir(m, od.h[id]); });
      if (Object.keys(od.h).some((id) => id !== 'misafir')) { m.yeni = []; od.h.misafir = m; }
      od.aktif = 'misafir'; L['dk-odul61'] = JSON.stringify(od);
    }
    return L;
  };
  Y.disaAktar = function () {
    const p = Y.topla();
    V38.download('dkab-kisisel-yedek-' + p.t.slice(0, 10) + '.json', JSON.stringify(p));
    Y.son = p; UI.toast('Yedek dosyası hazırlandı (' + p.adet + ' kayıt).');
    return p;
  };
  Y.coz = function (metin) {
    if (typeof metin !== 'string' || !metin) throw new Error('Dosya boş.');
    if (metin.length > Y.ENBUYUK) throw new Error('Dosya çok büyük; bu uygulamanın yedeği değil.');
    let p; try { p = JSON.parse(metin); } catch (x) { throw new Error('Dosya okunamadı (JSON değil).'); }
    if (!p || p.tur !== Y.TUR) throw new Error('Bu dosya bu uygulamanın kişisel yedeği değil.');
    if (p.v !== Y.V) throw new Error('Yedek biçimi bu sürümle uyumlu değil (biçim ' + e(p.v) + ').');
    if (!p.veri || typeof p.veri.ls !== 'object' || typeof p.veri.idb !== 'object') throw new Error('Yedek dosyası eksik.');
    if (Y.ozet(p.veri) !== p.sha256) throw new Error('Yedek dosyası bozulmuş ya da değiştirilmiş (özet tutmuyor). Hiçbir şey değiştirilmedi.');
    const ls = {}; let atlanan = 0;
    Object.entries(p.veri.ls).forEach(([k, v]) => { if (typeof v === 'string' && !Y.haricMi(k)) ls[k] = v; else atlanan++; });
    const idb = {}; Object.entries(p.veri.idb).forEach(([k, v]) => { if (Y.IDB.includes(k)) idb[k] = v; else atlanan++; });
    return {p, ls, idb, atlanan};
  };
  Y.secVeOku = function () {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json,*/*';
    i.onchange = () => {
      const f = i.files && i.files[0]; if (!f) return;
      if (f.size > Y.ENBUYUK) { UI.toast('Dosya çok büyük; bu uygulamanın yedeği değil.'); return; }
      const r = new FileReader();
      r.onload = () => Y.onayAc(String(r.result || ''));
      r.onerror = () => UI.toast('Dosya okunamadı.');
      r.readAsText(f);
    };
    document.body.appendChild(i); i.click(); setTimeout(() => i.remove(), 60000);
  };
  Y.onayAc = function (metin) {
    let c; try { c = Y.coz(metin); } catch (er) { UI.sheet({title: 'Yedek geri yüklenemedi', body: () => `<p>${e(er.message)}</p><p class="small">Bu cihazdaki verilerin değişmedi.</p>`, footer: () => '<button class="p" onclick="UI.close()">Tamam</button>'}); return null; }
    Y._bekleyen = c;
    const t = (() => { try { return new Date(c.p.t).toLocaleString('tr-TR'); } catch (x) { return c.p.t; } })();
    UI.sheet({title: 'Yedek geri yüklensin mi?', body: () => `<p>Yedek: <b>${e(t)}</b> · uygulama sürümü ${e(c.p.uygulama || '?')} · ${Object.keys(c.ls).length + Object.keys(c.idb).length} kayıt${c.atlanan ? ' (' + c.atlanan + ' tanınmayan kayıt atlanacak)' : ''}.</p>
<p class="y628-uy"><b>Uyarı:</b> Bu cihazdaki mevcut ilerlemen, test ve oyun kayıtların, favorilerin, ödüllerin, tercihlerin ve öğretmen planların <b>yedektekilerle değiştirilecek</b>. Şu anki veriler geri getirilemez; istersen önce “Verileri yedekle” ile şimdiki hâlini kaydet.</p>
<p class="small">Değişmeyenler: ders içerikleri ve indirilen içerik güncellemeleri.</p>
<label class="y628-on"><input type="checkbox" id="y628-c"> Mevcut verilerimin üzerine yazılacağını anlıyorum.</label>`,
      footer: () => '<button class="p hz62-tehlike" type="button" onclick="V62.Yerel.geriYukle()">Geri yükle</button><button type="button" onclick="UI.close()">Vazgeç</button>'});
    return c;
  };
  Y.geriYukle = async function (onayli) {
    const c = Y._bekleyen; if (!c) return false;
    if (!onayli && !((document.getElementById('y628-c') || {}).checked)) { UI.toast('Önce onay kutusunu işaretle.'); return false; }
    // dk2: editör alanları (içerik yamaları) korunur, kullanıcı alanları yedekten
    const eski = EV && EV.oncesi ? EV.oncesi() : null;
    const sil = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!Y.haricMi(k)) sil.push(k); }
    sil.forEach((k) => { try { localStorage.removeItem(k); } catch (x) {} });
    let yazilan = 0;
    try { Y.misafireBagla(c.ls); } catch (x) {}
    Object.entries(c.ls).forEach(([k, v]) => {
      if (k === 'dk2' && eski) { try { const d = JSON.parse(v); Object.assign(d, eski); v = JSON.stringify(d); } catch (x) {} }
      try { localStorage.setItem(k, v); yazilan++; } catch (x) {}
    });
    if (!('dk2' in c.ls) && eski && EV.sonrasi) EV.sonrasi(eski);
    try { if (typeof V38 !== 'undefined' && V38.mem) for (const k of Y.IDB) { V38.mem[k] = k in c.idb ? c.idb[k] : null; try { await V38.put(k); } catch (x) {} } } catch (x) {}
    Y._bekleyen = null; Y.yazilan = yazilan;
    // yeniden yüklenene kadar açık kalan kod eski bellek verisini geri yazmasın (V62.4 silme ile aynı yöntem)
    try { const sp = Storage.prototype, s0 = sp.setItem; sp.setItem = function (k, val) { if (String(k).startsWith('__') || k === 'dk-yedek522' || this === sessionStorage) return s0.call(this, k, val); }; } catch (x) {}
    try { UI.close(); } catch (x) {}
    UI.toast('Yedek geri yüklendi (' + yazilan + ' kayıt). Uygulama yeniden açılıyor…');
    setTimeout(() => location.reload(), 500);
    return true;
  };
  Y.HTML = function () {
    return `<h3 class="a47-h" id="y628-yh">Kişisel yedek</h3>
<p class="small">Takma adını, sınıfını, ilerlemeni, test ve oyun kayıtlarını, favorilerini, ödüllerini ve tercihlerini bir dosyaya kaydedebilir, sonra bu ya da başka bir cihaza geri yükleyebilirsin. Dosya yalnız senin kişisel verilerini içerir; ders içerikleri girmez. Dosya hiçbir yere gönderilmez; nereye kaydedeceğini sen seçersin.</p>
<div class="p46-bb y628-bb"><button type="button" onclick="V62.Yerel.disaAktar()">Verileri yedekle</button><button type="button" onclick="V62.Yerel.secVeOku()">Yedekten geri yükle</button></div>`;
  };
  const A4 = V62.Ayar4;
  if (A4 && A4.veriHTML) {
    const v0 = A4.veriHTML;
    A4.veriHTML = function () {
      const h = v0.apply(this, arguments), i = h.indexOf('<h3 class="a47-h">Silinince');
      const ek = Y.HTML() + (V62.Icerik && V62.Icerik.ayarHTML ? V62.Icerik.ayarHTML() : '');
      return i >= 0 ? h.slice(0, i) + ek + h.slice(i) : h + ek;
    };
  }
})();
