/* ===================== V62.16: ana ekran reklam alanı (yalnız Android uygulaması) =====================
   Reklamı sayfa ÇİZMEZ ve hiçbir reklam isteği yapmaz. Reklam, Android uygulamasındaki yerel (native) alanda
   Google Mobile Ads SDK ile gösterilir (android/…/Reklam.java). Sayfa yalnız Android'e “şu an reklam gösterilebilir mi?”
   bilgisini verir: {tur:'reklam', goster:true|false}. Web sürümünde (köprü yoksa) bu modül HİÇBİR ŞEY yapmaz.

   goster:true YALNIZ şu ekranlarda:  Elmas ana sayfa (view 'home'), Altın ana ekranı (view 'pdunya'), mod seçim ekranı (#uye39).
   Her zaman false:  ders/konu, testler, oyunlar, Kur'an-ı Kerim / sureler ve dualar (sd), Merak Köşesi, ayarlar, profil,
   Öğretmen Modu (V50.Mod.aktif()==='ogretmen'), editör, açık pencere/katman (.v-ov, Genel Ayarlar, tanışma, sınıf seçimi,
   rehber…), klavye açıkken (html.kb42 ya da yazı alanında odak), sayfa görünmezken.
   Kayıt anahtarı yok; kullanıcı verisine dokunmaz. */
(function () {
  try {
    if (!window.V62) return;
    const R = V62.Reklam = {son: null, sayac: 0};
    const $ = (s) => document.querySelector(s);
    R.EKRAN = {elmas: ['home'], altin: ['pdunya']};
    R.ENGEL = ['.v-ov', '#ga614', '#tn629', '#sn53', '#yk518', '#rh517-m', '#rh517-bal', '#gir523', '#gg54', '#boot36', '#sc57-ov'];
    R.apk = () => {
      try { if (typeof V51 !== 'undefined' && V51.Android && typeof V51.Android.mi === 'function') return !!V51.Android.mi(); } catch (x) {}
      try { return !!(window.DKAndroid && location.hostname === 'appassets.androidplatform.net'); } catch (x) { return false; }
    };
    R.gorunur = (el) => {
      try {
        if (!el || !el.isConnected || el.hidden || !el.getClientRects().length) return false;
        const cs = getComputedStyle(el);
        return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity !== 0;
      } catch (x) { return false; }
    };
    const yaziOdak = () => {
      const a = document.activeElement;
      if (!a) return false;
      if (a.isContentEditable || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT') return true;
      return a.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|reset|file|color|image)$/i.test(a.type || 'text');
    };
    /* Şu an reklam alanı gösterilebilir mi? (yalnız karar; yan etkisi yok) */
    /* Kararın gerekçesi (yalnız kısa bir etiket; tanı ve test için) */
    R.neden = function () {
      try {
        if (document.hidden) return 'gizli';
        if (document.documentElement.classList.contains('kb42') || yaziOdak()) return 'klavye';
        for (const s of R.ENGEL) { for (const el of document.querySelectorAll(s)) if (R.gorunur(el)) return 'katman ' + s; }
        try { if (typeof V50 !== 'undefined' && V50.Mod && V50.Mod.aktif() === 'ogretmen') return 'ogretmen'; } catch (x) {}
        try { if (typeof V38 !== 'undefined' && V38.edOk && V38.edOk()) return 'editor'; } catch (x) {}
        if (document.body && document.body.hasAttribute('data-ogrt37')) return 'ogretmen-ekrani';
        const sec = $('#uye39');
        if (sec && R.gorunur(sec)) return 'uygun:secim';                // mod seçim ekranı (ayrı alan)
        if (document.documentElement.classList.contains('uye39-acik')) return 'secim-gecisi';
        const v = (typeof view !== 'undefined') ? view : '';
        let altin = false; try { altin = !!(typeof V39 !== 'undefined' && V39.on); } catch (x) {}   // V39 const tanımlı: window.V39 yok
        return (altin ? R.EKRAN.altin : R.EKRAN.elmas).indexOf(v) >= 0 ? 'uygun:' + v : 'ekran ' + (altin ? 'altin/' : 'elmas/') + v;
      } catch (x) { return 'hata'; }
    };
    R.uygun = () => R.neden().indexOf('uygun:') === 0;
    R.gonder = function (g) {
      if (g === R.son) return;
      R.son = g; R.sayac++;
      try { window.DKAndroid.postMessage(JSON.stringify({tur: 'reklam', goster: !!g})); } catch (x) {}
    };
    R.denetle = function () { if (R.apk()) R.gonder(R.uygun()); };
    let zT = 0;
    // Uygun olmayan duruma geçiş HEMEN bildirilir (reklam gizlenmesi gereken ekranda bir an bile kalmasın);
    // uygun duruma geçiş kısa bir gecikmeyle (ekran yerleşsin, gereksiz aç-kapa olmasın).
    R.yakinda = function () {
      if (!R.apk()) return;
      if (R.son && !R.uygun()) R.gonder(false);
      clearTimeout(zT); zT = setTimeout(R.denetle, 90);
    };

    if (!R.apk()) return;   // web sürümü: hiçbir şey yapılmaz, hiçbir istek yok
    const kapatHemen = R.yakinda;
    try {
      if (typeof go === 'function') {
        const go0 = go;
        go = function () { const s = go0.apply(this, arguments); kapatHemen(); return s; };
      }
    } catch (x) {}
    const mo = new MutationObserver(R.yakinda);
    const baglan = () => {
      try {
        mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open']});
        mo.observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'data-alan49']});
      } catch (x) {}
    };
    document.body ? baglan() : addEventListener('DOMContentLoaded', baglan);
    addEventListener('popstate', kapatHemen);
    addEventListener('focusin', kapatHemen);
    addEventListener('focusout', R.yakinda);
    addEventListener('resize', R.yakinda);
    addEventListener('pagehide', () => R.gonder(false));
    document.addEventListener('visibilitychange', () => { document.hidden ? R.gonder(false) : R.yakinda(); });
    setInterval(R.denetle, 1500);   // güvenlik ağı (gözden kaçan bir durum değişikliği için)
    setTimeout(R.denetle, 400);
  } catch (x) {}
})();
