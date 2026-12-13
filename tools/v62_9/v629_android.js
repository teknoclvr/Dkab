/* ===================== V51.6 → V62.9: Android köprüsü algılama (Google girişi kaldırıldı) =====================
   V51.6'daki APK Google girişi (Credential Manager köprüsü: google / google-cikis) kaldırıldı. Kalan tek işlev
   V51.Android.mi(): sayfa APK içinde mi (DKAndroid köprüsü + appassets kökeni)? Merak Köşesi, hatırlatma, güvenilir zaman
   ve APK üst boşluğu bunu kullanır. */
(function () {
  const V51 = window.V51 = window.V51 || {};
  V51.Android = {
    mi: () => { try { return !!window.DKAndroid && location.host === 'appassets.androidplatform.net'; } catch (e) { return false; } }
  };
})();
