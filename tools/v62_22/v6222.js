/* ===================== V62.22: bildirim izni ilk açılışta sorulur (V62.Izin22) =====================
   Sorun: DKAB Merak Köşesi varsayılan olarak AÇIK, ama Android 13+ bildirim iznini kullanıcı ana sayfadaki küçük yazıya ya da
   Ayarlar'a dokunmadan hiç sormuyordu; yeni kuran biri bildirimi göremiyordu.
   • Tanışma ekranı (takma ad + sınıf) biter bitmez, yalnız APK'da ve izin gerekiyorsa BİR KEZ #iz6222: günün sorusu önizlemesi +
     “Bildirimleri aç” (→ Android izin penceresi, köprü merak-izin) / “Şimdi değil”.
   • Uygulamayı daha önce kurmuş, izni olmayan kullanıcıya güncellemeden sonraki ilk açılışta bir kez.
   • Çıkmaz: web, Android ≤ 12 (izin penceresi yok), izin zaten var, kullanıcı Merak'ı kapatmış, Android artık sormuyor,
     bildirime dokunularak açılış, ders/oyun/öğretmen ekranı.
   • Kayıt dk-izin622 {v:1, d:'acildi'|'verilmedi'|'sonra', t}: kişisel yedeğe girmez (yeni telefonda yeniden sorulsun);
     “Bütün verilerimi sil” ile silinir. “Şimdi değil” diyene yeniden çıkmaz; ana sayfadaki Merak kartının altındaki düğme durur. */
(function () {
  const V62 = window.V62 = window.V62 || {}, M = V62.Merak, T = V62.Tanis;
  if (!M || !T) return;
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const I = V62.Izin22 = {K: 'dk-izin622'};
  const HK = document.documentElement;
  I.oku = () => { try { const r = JSON.parse(localStorage.getItem(I.K) || 'null'); return r && r.v === 1 ? r : null; } catch (x) { return null; } };
  const yaz = (d) => { try { localStorage.setItem(I.K, JSON.stringify({v: 1, d, t: new Date().toISOString()})); } catch (x) {} };
  try { if (V62.Yerel && V62.Yerel.HARIC_KESIN && !V62.Yerel.HARIC_KESIN.includes(I.K)) V62.Yerel.HARIC_KESIN.push(I.K); } catch (x) {}
  try { if (V62.Reklam && V62.Reklam.ENGEL) V62.Reklam.ENGEL.push('#iz6222'); } catch (x) {}

  I.acik = () => !!document.getElementById('iz6222');
  I.gerekli = function () {
    const d = M.yerli;
    if (I._bitti || I.oku() || !M.mi() || !d) return false;
    if (!(d.sdk >= 33) || d.izin !== false || d.sorulamaz || !d.acik) return false;
    if (I._bildirim || T.acik() || T.gerekli() || document.getElementById('boot36')) return false;
    try { if (V50.Mod.aktif() === 'ogretmen') return false; } catch (x) {}
    return ['home', 'pdunya'].includes(view);
  };
  I.ac = function () {
    if (I.acik()) return;
    const q = M.bugunku();
    const d = document.createElement('div'); d.id = 'iz6222'; d.className = 'iz6222'; d.tabIndex = -1;
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'iz6222-h'); d.setAttribute('aria-describedby', 'iz6222-a');
    d.innerHTML = `<div class="iz6222-k">
<span class="iz6222-zil" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg></span>
<h1 id="iz6222-h">Her gün bir merak sorusu</h1>
<p class="iz6222-a" id="iz6222-a">Günün sorusu telefonunun bildirim çubuğunda dursun. Dokun, cevabını keşfet.</p>
${q ? `<div class="iz6222-o"><small>DKAB Merak Köşesi</small><b>${e(q.s)}</b></div>` : ''}
<ul class="iz6222-l"><li>Günde yalnız bir soru</li><li>Ses ve titreşim yok</li><li>İstediğin zaman kapatabilirsin</li></ul>
<button type="button" class="iz6222-b" id="iz6222-b">Bildirimleri aç</button>
<button type="button" class="iz6222-s" id="iz6222-s">Şimdi değil</button>
<p class="iz6222-n">Sonra Profilim › Ayarlar › Bildirimler'den değiştirebilirsin.</p>
</div>`;
    document.body.appendChild(d); HK.classList.add('iz6222-acik');
    d.querySelector('#iz6222-b').addEventListener('click', I.evet);
    d.querySelector('#iz6222-s').addEventListener('click', I.hayir);
    setTimeout(() => { try { d.focus({preventScroll: true}); } catch (x) {} }, 40);
  };
  I.kapat = function () { const d = document.getElementById('iz6222'); if (d) d.remove(); HK.classList.remove('iz6222-acik'); };
  I.evet = async function () {
    const b = document.getElementById('iz6222-b'); if (!b || b.disabled) return;
    b.disabled = true; document.getElementById('iz6222-s').disabled = true;
    I._bitti = true;
    await M.izin();   // Android izin penceresi; reddedilirse iletiyi M.izin gösterir
    const v = !!(M.yerli && M.yerli.izin);
    yaz(v ? 'acildi' : 'verilmedi'); I.kapat();
    if (v) UI.toast('Bildirim açık. Günün sorusu bildirim çubuğunda.');
    try { M.ciz(); } catch (x) {}
  };
  I.hayir = function () { I._bitti = true; yaz('sonra'); I.kapat(); };
  I.denetim = function () { try { if (I.gerekli() && !I.acik()) I.ac(); } catch (x) {} };

  // tanışma ekranı kapanır kapanmaz (ara ekran görünmeden)
  const k0 = T.kapat;
  T.kapat = function () { const vardi = T.acik(), r = k0.apply(this, arguments); if (vardi) I.denetim(); return r; };
  // köprü yanıtı: açılışta izin durumu öğrenilince; bildirimden açılışta bu oturumda sorulmaz
  const a0 = M._al;
  M._al = function (o) { if (o && o.hedef) I._bildirim = true; const r = a0.apply(this, arguments); I.denetim(); return r; };
  // açılış ekranı (boot36) yanıt geldikten sonra kalkarsa
  let n = 0; const iv = setInterval(() => { I.denetim(); if (++n > 60 || I.acik() || I._bitti) clearInterval(iv); }, 500);
  document.addEventListener('focusin', (ev) => { const d = document.getElementById('iz6222'); if (d && !d.contains(ev.target)) { try { d.focus({preventScroll: true}); } catch (x) {} } }, true);
})();
