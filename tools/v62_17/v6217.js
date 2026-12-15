/* ===================== V62.17: belgeler uygulamanın dışında (V62.Belge) =====================
   • Gizlilik politikası, kullanım koşulları ve fikrî mülkiyet metni, yapay zekâ destekli içerikler kartı, açık kaynak lisans
     metinleri ve “Belgelerin yürürlük tarihi” uygulama içinde GÖSTERİLMEZ (kullanıcı isteği). Belgeler internet sitesinde
     yayımlanır (tools/v62_17/build6217.py web sayfalarını üretir; ayrı bir GitHub Pages deposuna kopyalanabilir).
   • Uygulamada TEK bağlantı kalır: “Gizlilik politikası” → çevrimiçi sayfa (B.URL = tools/v62_5/ayar.json › gizlilikUrl),
     tarayıcıda açılır (APK'da WebView dış adresi dış tarayıcıya verir). Google Play, gizlilik politikasına uygulama
     içinden de ulaşılmasını istediği için bu bağlantı kaldırılmaz. İnternet yoksa kısa bir uyarı gösterilir.
   • Genel Ayarlar: “Belgeler” grubu yok; “Gizlilik politikası” bölümünün yerine “Verilerim” (yedekle / geri yükle / sil,
     aynı işlevler) gelir. Eski çağrılar: bolum('gizlilik') → 'veri'; 'kosullar' / 'telif' → çevrimiçi belge.
   • Açık kaynak lisans metinleri (Inter, Literata — OFL 1.1; pako — MIT, Zlib) lisansların gereği olarak HTML dosyasının
     içinde, ekranda gösterilmeyen V62.Genel.LISANS metni olarak durur; okunur kopyası sitedeki “Açık Kaynak Lisansları”. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const G = V62.Genel, P = V62.Gizlilik5 || {};
  const B = V62.Belge = {URL: '%%GIZ_URL%%'};
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const t = (f, d) => { try { return f(); } catch (x) { return d; } };

  B.ac = function () {
    if (navigator.onLine === false) { try { UI.toast('Gizlilik politikasını okumak için internet bağlantısı gerekir.'); } catch (x) {} return false; }
    try { window.open(B.URL, '_blank', 'noopener'); } catch (x) { try { location.href = B.URL; } catch (y) {} }
    return true;
  };
  B.baglanti = (yazi) => `<a class="g625-dis bl617" href="${esc(B.URL)}" target="_blank" rel="noopener" onclick="event.preventDefault();V62.Belge.ac()">${esc(yazi || 'Gizlilik politikası')}</a>`;

  // eski çağrılar (V62.5 penceresi, bağlantı yakalayıcıları) çevrimiçi sayfayı açar; uygulama içi metin yok
  P.METIN = ''; P.ac = B.ac;
  if (V62.Hizmet) V62.Hizmet.GIZLILIK_URL = B.URL;
  if (V62.Kosullar) V62.Kosullar.METIN = '';

  if (!G || !G.B || !G.GRUP) return;
  const GB = G.B;
  // bölüm listesi: belgeler çıkar, Verilerim gelir
  const YENI = [
    ['genel', 'Genel ayarlar', 'Takma ad, sınıf, açılış ve hareket', 'genel', 'ayar'],
    ['tema', 'Görünüm ve tema', 'Elmas ve Altın görünümü', 'tema', 'ayar'],
    ['ses', 'Ses ve bildirimler', 'Ses düzeyi, müzik, hatırlatmalar', 'ses', 'ayar'],
    ['veri', 'Verilerim', 'Yedekle, geri yükle, sil', 'kalkan', 'ayar'],
    ['hakkinda', 'Uygulama hakkında', 'Amaç ve içerik', 'bilgi', 'uyg'],
    ['surum', 'Sürüm bilgisi', '', 'etiket', 'uyg'],
    ['sorun', 'Sorun bildir', 'E-postayla bildir', 'bayrak', 'uyg']
  ];
  G.BOLUM.splice(0, G.BOLUM.length, ...YENI);
  for (let i = G.GRUP.length - 1; i >= 0; i--) if (G.GRUP[i][0] === 'belge') G.GRUP.splice(i, 1);

  const kart = (baslik, ic, cls) => `<section class="ga614-k${cls ? ' ' + cls : ''}">${baslik ? `<h3>${baslik}</h3>` : ''}${ic}</section>`;
  GB.veri = () => kart('Verilerim', `<p class="ga614-n">Uygulamanın bütün kayıtları yalnız bu cihazda tutulur.</p><div class="p46-bb"><button type="button" class="p" onclick="V62.Yerel.disaAktar()">Verileri yedekle</button><button type="button" onclick="V62.Yerel.secVeOku()">Yedekten geri yükle</button></div>
<div class="p46-bb"><button type="button" class="hz62-tehlike" onclick="V62.Hizmet.cihazSil()">Bu cihazdaki bütün verilerimi sil</button></div>`, 'ga614-veri')
    + kart('Gizlilik', `<p class="ga614-n">Gizlilik politikası internet sitesinde yayımlanır; bağlantı tarayıcıda açılır (internet gerekir).</p><p class="bl617-s">${B.baglanti('Gizlilik politikası')}</p>`, 'bl617-k');
  const h0 = GB.hakkinda;
  GB.hakkinda = () => {
    const s = String(t(h0, '') || ''), m = s.match(/^<section class="ga614-k">[\s\S]*?<\/section>/);
    return (m ? m[0] : '') + kart('', `<p class="bl617-s">${B.baglanti('Gizlilik politikası')}</p>`, 'bl617-k') + `<p class="ga614-tl">${esc(G.telif())}</p>`;
  };
  const s0 = GB.surum;
  GB.surum = () => String(t(s0, '') || '').replace(/<section class="ga614-k"><h3>Belgelerin yürürlük tarihi<\/h3>[\s\S]*?<\/section>/, '');
  delete GB.gizlilik; delete GB.kosullar; delete GB.telif;

  const esle = (k) => (k === 'gizlilik' ? 'veri' : k);
  const b0 = G.bolum, a0 = G.ac;
  G.bolum = function (k) { if (k === 'kosullar' || k === 'telif') { B.ac(); return; } return b0.call(this, esle(k)); };
  G.ac = function (k) { if (k === 'kosullar' || k === 'telif') { B.ac(); return; } return a0.call(this, esle(k)); };
})();
