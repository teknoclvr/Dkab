/* ===================== V51.8 → V62.9: Altın Mod AÇIK — “Çok yakında” kapısı kaldırıldı =====================
   V51.8'deki merkezi kapı (V51.Altin.ACIK:false, V39.on erişimcisi, mod geçiş işlevlerinin ve Altın rotalarının “Çok yakında”
   ekranına çevrilmesi) bu sürümde YOK: V39.on, V42.gec('premium'), V50.Mod.gec('altin'), V47.Ayar.alanSec('premium') ve bütün
   Altın rotaları (pdunya, psinif, punite, pders, pozet, poyun, poyna, pfav, pilerleme) V51.7'deki gibi doğrudan çalışır.
   Aşağıdaki küçük nesne yalnız eski modüllerin (V53 önizleme, V61 erişim, V62.7 Merak) çağırdığı adları karşılar.
   Altın erişimi: gömülü politika genel:'acik' (tools/v62_9/build629.py) → V61.Erisim.durum() herkes için izinli. */
(function () {
  const V51 = window.V51 = window.V51 || {};
  V51.Altin = {
    ACIK: true,
    ROTALAR: ['pdunya', 'psinif', 'punite', 'pders', 'pozet', 'poyun', 'poyna'],
    sayac: {gecis: 0, rota: 0, on: 0, ekran: 0},
    son: null,
    acikMi: () => true,
    ac() {},
    kapat() {}
  };
})();
