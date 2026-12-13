/* ===================== V62.1 → V62.9: yerel hizmet — gizlilik ve cihaz verisini silme (sunucu yok) =====================
   V62.1'in sunucu bağlantısı (adres ayarı, editör PIN'iyle sunucuya bağlanma, sunucu saati, anonim istatistik gönderimi,
   sunucudaki kayıtları/hesabı silme) kaldırıldı. Uygulama hiçbir sunucuya kullanıcı verisi göndermez.
   Kalanlar: H.adres() = '' (eski modüller için), H.GIZLILIK_URL, H.gizlilik() (istatistik hep kapalı), Profilim › Gizlilik ve
   verilerim kartı (#hz62p) ve “Bu cihazdaki bütün verilerimi sil” (onay kutusuna SİL yazılır). Silme: __* ve korunan içerik
   anahtarları dışındaki bütün localStorage + sessionStorage + öğretmen araçları (IndexedDB). Android bulut yedeği V62.9'da yok. */
(function () {
  if (!window.V61 || !window.V62) return;
  const {ls, Erisim: E, Olcum: O} = V61;
  const H = V62.Hizmet = {K: 'dk-hizmet62', KE: 'dk-hizmet62-ed', KG: 'dk-gizlilik62'};
  H.GIZLILIK_URL = 'https://thrclvr1.github.io/Thrclvr/gizlilik.html';
  H.adres = () => '';
  H.cihaz = () => '';
  E.adres = H.adres;
  H.gizlilik = () => ({v: 1, istat: false});
  O.gonder = async function () { return {ok: false, neden: 'sunucu yok (V62.9)'}; };

  H.cihazSil = function () {
    UI.sheet({title: 'Bu cihazdaki bütün verilerimi sil', body: () => `<p>Bu cihazdaki takma adın, sınıf seçimin, ilerlemen, test ve oyun kayıtların, favorilerin, ödüllerin, ayarların ve (varsa) öğretmen kayıtların <b>kalıcı olarak</b> silinir. Ders içerikleri silinmez.</p><p class="small">İstersen önce Profilim › Verilerim › “Verileri yedekle” ile bir yedek dosyası al.</p><p class="small">Onaylamak için kutuya <b>SİL</b> yaz.</p><input id="hz62-c" class="hz62-in" autocomplete="off" aria-label="Onay">`,
      footer: () => '<button class="p" onclick="V62.Hizmet.cihazSilOnay()">Kalıcı olarak sil</button><button onclick="UI.close()">Vazgeç</button>'});
  };
  H.cihazSilOnay = async function () {
    if (((document.getElementById('hz62-c') || {}).value || '').trim().toLocaleUpperCase('tr-TR') !== 'SİL') { UI.toast('Onay için SİL yaz.'); return; }
    const sil = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && !k.startsWith('__') && !(window.V62 && V62.EdVeri && V62.EdVeri.korunur(k))) sil.push(k); }
    const kor = (window.V62 && V62.EdVeri) ? V62.EdVeri.oncesi() : null;
    sil.forEach((k) => { try { localStorage.removeItem(k); } catch (x) {} });
    if (kor) V62.EdVeri.sonrasi(kor);
    try { sessionStorage.clear(); } catch (x) {}
    try { if (typeof V38 !== 'undefined' && V38.KEYS && V38.mem) { for (const k of V38.KEYS) { if (k === 'ed') continue; V38.mem[k] = null; try { await V38.put(k); } catch (x) {} } } } catch (x) {}
    H.silindi = sil.length;
    setTimeout(() => location.reload(), 400);
  };
  H.profilHTML = function () {
    return `<section class="card hz62-p" id="hz62p" aria-label="Gizlilik ve verilerim"><h3>Gizlilik ve verilerim</h3>
<p class="small">Bu uygulamada hesap ve giriş yoktur; hiçbir sunucuya veri gönderilmez. Takma adın, sınıfın, ilerlemen, test ve oyun kayıtların, favorilerin, ödüllerin ve ayarların yalnız bu cihazda saklanır.</p>
<div class="hz62-d"><button type="button" class="hz62-tehlike" onclick="V62.Hizmet.cihazSil()">Bu cihazdaki bütün verilerimi sil</button></div>
<p class="small"><a href="${H.GIZLILIK_URL}" target="_blank" rel="noopener">Gizlilik politikası</a></p></section>`;
  };
  H.profilYenile = function () { const k = document.getElementById('hz62p'); if (k) { const t = document.createElement('div'); t.innerHTML = H.profilHTML(); k.replaceWith(t.firstElementChild); } };
  const d0 = draw;
  window.draw = draw = function () {
    const r = d0.apply(this, arguments);
    try { if (view === 'profil46' && !document.getElementById('hz62p')) { const app = document.getElementById('app'), son = app && (app.querySelector('#kol61') || app.querySelector('.pr49-ust')); if (son) { const t = document.createElement('div'); t.innerHTML = H.profilHTML(); (son.closest('section') || son).insertAdjacentElement('afterend', t.firstElementChild); } } } catch (x) {}
    return r;
  };

  const css = `
.hz62-p{display:grid;gap:10px;margin:14px 0;padding:16px}.hz62-p h3{margin:0}
.hz62-d{display:grid;gap:8px}.hz62-d button{min-height:44px;border-radius:12px;border:1px solid var(--p-line,var(--line));background:var(--p-card2,var(--surface2));color:var(--p-ink,var(--ink));font:inherit;font-weight:600;cursor:pointer}
.hz62-d .hz62-tehlike{border-color:color-mix(in srgb,#B91C1C 50%,var(--line));color:#B91C1C}html[data-theme="dark"] .hz62-d .hz62-tehlike,body[data-prem39] .hz62-d .hz62-tehlike{color:#F87171}
.hz62-in{width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line);padding:0 12px;font:inherit;font-size:1.1rem;letter-spacing:.1em;background:var(--bg);color:var(--ink)}
`;
  try { const st = document.createElement('style'); st.id = 'v621-hizmet-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
})();
