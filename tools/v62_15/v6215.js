/* ===================== V62.15: kullanılmayan ölçüm (analiz) işlevleri kapatıldı =====================
   V61.Olcum (dk-olcum61 günlük açılış/süre/bölüm sayaçları) V62.2'den beri yazmıyor, V62.9'dan beri sunucu yok.
   V62.15'te sayaç işlevleri de boş işleve çevrildi; sunucuya ölçüm gönderim kodu ve Altın erişim politikası
   isteği derlemede kaynaktan çıkarıldı. Diskte önceden kalmış dk-olcum61 kaydı SİLİNMEZ (veri koruma);
   yalnız okunmaz ve yazılmaz. dk-anon61 = cihazda üretilen rastgele sayı; sandık ödülü seçiminin cihazda tutarlı kalması
   için (V61.Yolculuk) kullanılır, hiçbir isteğe eklenmez, kişisel yedeğe girmez. */
(function () {
  try {
    if (window.V61 && V61.Olcum) {
      const O = V61.Olcum;
      ['acilis', 'bolum', 'sure', 'yaz'].forEach((k) => { O[k] = function () {}; });
      O.gonder = async function () { return {ok: false, neden: 'ölçüm gönderimi yok (V62.15)'}; };
    }
  } catch (x) {}
})();
