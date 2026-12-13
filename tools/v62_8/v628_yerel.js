/* ===================== V62.8: Yerel veri mimarisi — sunucusuz çalışma + kişisel yedek (dışa/içe aktarma) =====================
   • Sunucu adresi yokken (V62.Hizmet.adres() boş; V62.2'den beri öyle) /api/… isteği AĞA ÇIKMAZ: fetch sarmalayıcısı isteği
     hemen “sunucu-yok” hatasıyla reddeder. Eski modüllerin göreli “/api/…” istekleri de (kendi adresine 404) böylece kesilir.
   • Editör ana sayfasında “Yerel çalışma” kartı: hangi işlev bu cihazda çalışıyor, sunucu gerektirenler neden kapalı.
   • Kişisel yedek: Ayarlar › Verilerim › “Kişisel yedek”. Yalnız KULLANICI verisi: ilerleme ve test/oyun kayıtları, favoriler,
     ödüller, tercihler, sınıf, öğretmen planları/notları. Girmez: ders içeriği (uygulamanın içinde ya da indirilen paket),
     editör hesabı/onayları, giriş/hesap kayıtları, öğretmen PIN'i, önbellekler. Geri yükleme açık onayla, mevcut verinin
     üzerine yazar; yedek dosyasının özeti (SHA-256) tutmazsa ya da biçim tanınmazsa hiçbir şey değişmez. */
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

  /* ---------- 2. editör: yerel çalışma durumu ---------- */
  Y.YEREL = [['İçerik havuzu, dersler, testler, oyunlar, Merak Köşesi', 'uygulamanın içinde; internetsiz çalışır'],
    ['Öğrenci ilerlemesi, favoriler, ödüller, tercihler', 'bu cihazda (localStorage)'],
    ['Editör onayları, sürümler, işlem geçmişi', 'bu cihazda (IndexedDB › ed)'],
    ['Öğretmen planları ve notları', 'bu cihazda'],
    ['Sorun bildirimleri', 'bu cihazda kalır; dışa aktarılarak paylaşılır']];
  Y.SUNUCULU = [['Bulut eşitleme / hesap verisi', '/api/veri, /api/giris, /api/ben'], ['Merkezi kullanım istatistiği', '/api/olay, /api/istatistik'],
    ['Sunucuya bildirim gönderme', '/api/bildirim'], ['E-postayla editör şifresi sıfırlama', '/api/editor-pin/*'], ['Sunucudan Altın erişim politikası', '/api/altin/politika']];
  Y.kartHTML = function () {
    const yok = Y.adresYok();
    return `<section class="ed38-info y628" aria-labelledby="y628-h"><h2 id="y628-h">Yerel çalışma durumu</h2>
<p><b>${yok ? 'Sunucu yapılandırılmamış — uygulama tamamen bu cihazda çalışıyor.' : 'Sunucu adresi tanımlı.'}</b> ${yok ? 'Sunucu gerektiren işlevler kapalıdır; hiçbiri çalışıyormuş gibi gösterilmez ve ağa istek gönderilmez.' : ''}</p>
<div class="y628-iki"><div><h3>Bu cihazda çalışan</h3><ul>${Y.YEREL.map(([a, b]) => `<li><b>${a}</b><small>${b}</small></li>`).join('')}</ul></div>
<div><h3>Sunucu gerektiren (${yok ? 'kapalı' : 'açık'})</h3><ul>${Y.SUNUCULU.map(([a, b]) => `<li><b>${a}</b><small><code>${b}</code></small></li>`).join('')}</ul></div></div>
<p class="small">Merkezi içerik yayını sunucu gerektirmez: imzalı paketler ücretsiz statik barındırmadan okunur (bkz. İçerik Yayınlama).</p></section>`;
  };
  if (typeof V38 !== 'undefined' && V38.edHomeHTML) {
    const h0 = V38.edHomeHTML;
    V38.edHomeHTML = function () { const h = h0.apply(this, arguments); return h + Y.kartHTML(); };
  }

  /* ---------- 3. kişisel yedek ---------- */
  Y.HARIC_KESIN = ['dk-hesap46', 'dk-giris523', 'dk-giris625', 'dk-kasa53', 'dk-google52', 'dk-google52-jwks', 'dk-yedek522', 'dk-zaman62',
    'dk-ogretmen-pin', 'dk-ogrt-kilit37', 'dk-hizmet62', 'dk-hizmet62-ed', 'dk-anon61', 'dk-altinpol61-s'];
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
<p class="y628-uy"><b>Uyarı:</b> Bu cihazdaki mevcut ilerlemen, test ve oyun kayıtların, favorilerin, ödüllerin, tercihlerin ve öğretmen planların <b>yedektekilerle değiştirilecek</b>. Şu anki veriler geri getirilemez; istersen önce “Yedeği dışa aktar” ile şimdiki hâlini kaydet.</p>
<p class="small">Değişmeyenler: ders içerikleri, indirilen içerik güncellemeleri, giriş (Google/misafir), editör hesabı ve onay kayıtları.</p>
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
    Object.entries(c.ls).forEach(([k, v]) => {
      if (k === 'dk2' && eski) { try { const d = JSON.parse(v); Object.assign(d, eski); v = JSON.stringify(d); } catch (x) {} }
      try { localStorage.setItem(k, v); yazilan++; } catch (x) {}
    });
    if (!('dk2' in c.ls) && eski && EV.sonrasi) EV.sonrasi(eski);
    try { if (typeof V38 !== 'undefined' && V38.mem) for (const k of Y.IDB) { V38.mem[k] = k in c.idb ? c.idb[k] : null; try { await V38.put(k); } catch (x) {} } } catch (x) {}
    try { if (V52 && V52.Yedek && V52.Yedek.hazir) V52.Yedek.yaz(); } catch (x) {}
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
<p class="small">İlerlemeni, test ve oyun kayıtlarını, favorilerini, ödüllerini ve tercihlerini bir dosyaya kaydedebilir, sonra bu ya da başka bir cihaza geri yükleyebilirsin. Dosya yalnız senin kişisel verilerini içerir: ders içerikleri, giriş bilgileri ve editör kayıtları girmez. Dosya hiçbir yere gönderilmez; nereye kaydedeceğini sen seçersin.</p>
<div class="p46-bb y628-bb"><button type="button" onclick="V62.Yerel.disaAktar()">Yedeği dışa aktar</button><button type="button" onclick="V62.Yerel.secVeOku()">Yedekten geri yükle</button></div>`;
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
