/* ===================== V62.8: Sınıf seçim ekranları (Elmas + Altın) · Merak kartında kaynak satırı =====================
   • #sn53 “Hangi sınıfta okuyorsun?” (V53): görünüm yenilendi (v628.css #sn53.sn628). Seçim yine V53.Hesap.sinifSec(n) ile
     kaydedilir (dk-profil53; rota, ilerleme ve “Değiştir” akışı aynı). Erişilebilirlik: radiogroup/radio + aria-checked,
     ok tuşlarıyla gezinme, her kartın adı “N. sınıf, kademe, seçili”. Elmas = lacivert/mavi, Altın = koyu zemin üstünde altın.
   • Elmas “Sınıflar” kartları (.gc3): lacivert cam kart, sınıf numarası ana öğe; seçili sınıf açık mavi çerçeve (yalnız CSS).
   • Altın'da sınıf seçimi koridor kapılarıdır (V40); koridora ve Altın erişim kuralına (V51.8 / V61) dokunulmadı.
   • DKAB Merak Köşesi öğrenci kartı: uzun “Kaynak: …” satırı öğrenciye gösterilmez (veri, editör ekranı, denetim ve
     içerik paketi aynen). Editör oturumunda kart kaynakla birlikte görünür. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const S = V62.Sinif8 = {};
  S.kademe = (n) => (n <= 4 ? 'İlkokul' : n <= 8 ? 'Ortaokul' : 'Lise');
  S.altinMi = () => { try { return typeof V39 !== 'undefined' && !!V39.on; } catch (x) { return false; } };
  S.TIK = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  S.duzenle = function () {
    const d = document.getElementById('sn53'); if (!d || d.dataset.sn628) return;
    d.dataset.sn628 = '1';
    d.classList.add('sn628', S.altinMi() ? 'sn628-a' : 'sn628-e');
    const h = d.querySelector('h1'); if (h && !d.querySelector('.sn628-ey')) h.insertAdjacentHTML('beforebegin', '<span class="sn628-ey">Sınıf seçimi</span>');
    const g = d.querySelector('.sn53-g');
    if (g) { g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-labelledby', 'sn53-h'); }
    const L = [...d.querySelectorAll('.sn53-s')];
    L.forEach((b) => {
      const n = +((b.querySelector('b') || {}).textContent || 0), on = b.classList.contains('on');
      b.setAttribute('role', 'radio'); b.removeAttribute('aria-pressed');
      b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (!L.some((x) => x.classList.contains('on')) && b === L[0]) ? 0 : -1;
      b.setAttribute('aria-label', `${n}. sınıf, ${S.kademe(n)}${on ? ', seçili' : ''}`);
      if (!b.querySelector('.sn628-k')) b.insertAdjacentHTML('beforeend', `<span class="sn628-k" aria-hidden="true">${S.kademe(n)}</span><span class="sn628-ck" aria-hidden="true">${S.TIK}</span>`);
    });
    g && g.addEventListener('keydown', (ev) => {
      const i = L.indexOf(document.activeElement); if (i < 0) return;
      const a = {ArrowRight: 1, ArrowDown: 3, ArrowLeft: -1, ArrowUp: -3}[ev.key]; if (!a) return;
      ev.preventDefault(); const j = Math.max(0, Math.min(L.length - 1, i + a));
      L.forEach((x, k) => { x.tabIndex = k === j ? 0 : -1; }); try { L[j].focus(); } catch (x) {}
    });
  };
  const P = window.V53 && V53.Hesap;
  if (P && P.sinifAc) {
    const a0 = P.sinifAc;
    P.sinifAc = function () { const r = a0.apply(this, arguments); try { S.duzenle(); } catch (x) {} setTimeout(() => { try { S.duzenle(); } catch (x) {} }, 0); return r; };
  }
  try { new MutationObserver(() => { if (document.getElementById('sn53') && !document.getElementById('sn53').dataset.sn628) S.duzenle(); }).observe(document.body, {childList: true}); } catch (x) {}
  S.duzenle();

  /* Elmas Sınıflar: seçili sınıf kartının adı */
  S.kartlar = function () {
    try {
      document.querySelectorAll('#app .gc3').forEach((b) => {
        const ben = b.classList.contains('sn54-ben'), al = b.getAttribute('aria-label') || '';
        if (ben && !/senin sınıfın/.test(al)) { b.setAttribute('aria-label', al + ', senin sınıfın'); b.setAttribute('aria-current', 'true'); }
      });
    } catch (x) {}
  };

  /* ---------- Merak Köşesi: öğrenci kartında kaynak satırı yok ---------- */
  const M = V62.Merak;
  S.editorMu = () => { try { return typeof V38 !== 'undefined' && V38.edOk(); } catch (x) { return false; } };
  S.KAYNAK = /<p class="mk627-k">[\s\S]*?<\/p>\s*/g;
  if (M && M.kartHTML) {
    const k0 = M.kartHTML;
    M.kartHTML = function () { const h = k0.apply(this, arguments); return S.editorMu() ? h : h.replace(S.KAYNAK, ''); };
  }
  S.merakTemizle = function () {
    if (S.editorMu()) return;
    try { document.querySelectorAll('#app .mk627 .mk627-k').forEach((p) => { if (!p.closest('.mk627-ek')) p.remove(); }); } catch (x) {}
  };
  if (typeof draw === 'function') {
    const d0 = draw;
    window.draw = draw = function () { const r = d0.apply(this, arguments); S.merakTemizle(); S.kartlar(); return r; };
  }
})();
