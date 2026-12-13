/* ===================== V62.8: Giriş sistemleri — öğrenci (Google / misafir) ve editör (e-posta + şifre) ayrı =====================
   EDİTÖR GİRİŞİ KÖK NEDENLERİ (V62.6–V62.7 kodu incelendi; gömülü e-posta özeti doğru hesabınkiyle aynı):
     1. V51.5, V38'in (v:1) editör PIN'ini dk-editor-pin38-v1-yedek515'e taşıyıp bir daha OKUMUYORDU. O tarihten önce PIN
        belirlemiş bir cihazda kendi PIN'i reddedilir, yalnız ilk (geçiş) şifresi geçerli olur.
     2. V62.5 ve öncesindeki “Bütün verilerimi sil” editör şifresini de siliyordu (V62.6'da düzeltildi) → cihaz ilk şifreye döner;
        kullanıcı kendi şifresini yazdığında “hatalı” iletisi alır, ama nedenini göremez.
     3. E-posta yalnız kırpılıp küçük harfe çevriliyordu: Gmail'in nokta/+etiket/googlemail biçimleri, tam genişlikli karakterler,
        görünmez karakterler (kopyala-yapıştır), Türkçe “İ” (küçültünce i + birleşik nokta) farklı özet veriyordu.
     4. Şifre alanı yalnız ASCII rakam kabul ediyordu (tam genişlikli/Arap-Hint rakamları ve sondaki boşluk reddedilir).
   V62.8 ÇÖZÜMÜ (şifre DEĞİŞTİRİLMEZ, sıfırlanmaz; açık metin yok):
     • E-posta: ham biçim ve normalleştirilmiş biçimlerin her biri aynı gömülü özetle karşılaştırılır (Gmail adreslerinde nokta ve
       +etiket aynı posta kutusudur, güvenlik düzeyi düşmez).
     • Şifre: NFKC + rakam dönüşümü + boşluk temizliği; yine tam 6 rakam.
     • Eski V38 PIN'i: cihazda kendi (v2) şifre kaydı YOKSA ve yedekteki v1 PIN'le eşleşirse kabul edilir ve AYNI şifre yeni biçime
       taşınır (yeni tuz, kaynak 'yonetici', goc:'v1'); yedek kaydı silinmez.
     • “Giriş yapamıyor musun?”: bu cihazdaki şifre kaydının TÜRÜNÜ (kendi şifren / ilk şifre / eski PIN yedeği) ve kilit durumunu
       gösterir; e-postanın doğru olup olmadığını söylemez (tek hata iletisi korunur).
   GİRİŞ EKRANI (APK): üç ayrı seçenek — Google ile öğrenci girişi · Misafir · Editör girişi (ayrı e-posta + şifre ekranı).
   Öğrenci çıkışı editör oturumunu, editör çıkışı öğrenci girişini kapatmaz (iki ayrı kayıt: dk-giris523 / sessionStorage dk-editor626).
   GOOGLE: Web istemci kimliği (tools/v62_5/ayar.json googleWebIstemci) boş → düğme “henüz etkin değil”; sahte giriş yok. */
(function () {
  if (typeof V38 === 'undefined' || !window.V62 || !V62.Editor || !window.V51 || !V51.EdPin) return;
  const E6 = V62.Editor, P5 = V51.EdPin, EP = V38.EP, T = V52.Tek, GI = V52.Giris, K = V62.GoogleG;
  const G8 = V62.Giris8 = {};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);

  /* ---------- e-posta normalleştirme ---------- */
  G8.GORUNMEZ = /[\u0000-\u001F\u007F­​-‏‪-‮⁠-⁤﻿]/g;
  G8.temel = function (s) {
    let t = String(s || '');
    try { t = t.normalize('NFKC'); } catch (x) {}
    t = t.replace(G8.GORUNMEZ, '').replace(/\s+/g, '').replace(/^mailto:/i, '');
    t = t.replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase().replace(/̇/g, '').replace(/ı/g, 'i');
    return t;
  };
  // Gmail alan adları (yalnız alan adı; kodda hiçbir e-posta adresi yok)
  G8.GA = ['gmail', 'googlemail'].map((x) => x + '.com');
  G8.gmail = function (t) {
    const i = t.lastIndexOf('@'); if (i < 1 || !G8.GA.includes(t.slice(i + 1))) return t;
    return t.slice(0, i).split('+')[0].replace(/\./g, '') + '@' + G8.GA[0];
  };
  G8.adaylar = function (s) {
    const ham = String(s || '').trim().toLowerCase(), t = G8.temel(s), g = G8.gmail(t), i = g.lastIndexOf('@');
    const ek = g !== t || G8.GA.includes(g.slice(i + 1)) ? [g.slice(0, i + 1) + G8.GA[1]] : [];
    return [...new Set([ham, t, g].concat(ek))].filter(Boolean);
  };
  E6.epostaUygun = (eposta) => G8.adaylar(eposta).some((a) => T.YONETICI.includes(V36.sha256('dkab521|' + a)));

  /* ---------- şifre normalleştirme ---------- */
  G8.sifre = function (s) {
    let t = String(s == null ? '' : s);
    try { t = t.normalize('NFKC'); } catch (x) {}
    t = t.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x6F0));
    return t.replace(G8.GORUNMEZ, '').replace(/\s+/g, '');
  };

  /* ---------- eski (V38 v1) PIN yedeği ---------- */
  G8.v1 = function () { try { const o = JSON.parse(localStorage.getItem(P5.K.yedek) || 'null'); if (o && o.v === 1 && typeof o.salt === 'string' && /^[0-9a-f]{64}$/.test(o.h || '')) return o; } catch (x) {} return null; };
  G8.v1Eslesir = (pin) => { const o = G8.v1(); return !!(o && !E6.kendiSifre() && V38.edHash(o.salt, pin) === o.h); };
  G8.v1Tasi = function (pin) {
    const salt = V37.salt(), R0 = V38.edRec();
    const kayit = {v: 2, salt, h: V38.edHash(salt, pin), surum: (R0.surum || 0) + 1, kaynak: 'yonetici', goc: 'v1', at: new Date().toISOString()};
    localStorage.setItem(EP.PK, JSON.stringify(kayit));
    P5.log('v1-tasindi', 'eski PIN yeni biçime taşındı (şifre aynı)');
    return kayit;
  };
  try { P5.OLAY['v1-tasindi'] = 'Eski (V38) editör PIN\'i yeni biçime taşındı'; } catch (x) {}

  /* ---------- giriş: önce alanları normalleştir, sonra V62.6 akışı ---------- */
  const gir0 = E6.gir;
  E6.gir = function () {
    const i = document.getElementById('e626-s');
    if (i) {
      const pin = G8.sifre(i.value); i.value = pin;
      const ep = (document.getElementById('e626-ep') || {}).value || '';
      if (!V38.edLock() && /^\d{6}$/.test(pin) && E6.epostaUygun(ep) && G8.v1Eslesir(pin)) { try { G8.v1Tasi(pin); } catch (x) {} }
    }
    return gir0.apply(this, arguments);
  };
  ['yeniKaydet'].forEach((f) => {
    const f0 = E6[f];
    E6[f] = function () { ['e626-y1', 'e626-y2'].forEach((id) => { const i = document.getElementById(id); if (i) i.value = G8.sifre(i.value); }); return f0.apply(this, arguments); };
  });
  // şifre alanı: yapıştırılan boşluk/rakam biçimi düzeltilir (maxlength 6 yapıştırmayı kesmesin)
  document.addEventListener('input', (ev) => { const t = ev.target; if (t && /^e626-(s|y1|y2)$/.test(t.id || '')) { const v = G8.sifre(t.value); if (v !== t.value) t.value = v; } }, true);

  /* ---------- tanı: “Giriş yapamıyor musun?” ---------- */
  G8.durum = function () {
    const R = V38.edRec(), kendi = E6.kendiSifre(), v1 = G8.v1(), kilit = V38.edLock();
    const tarih = (s) => { try { return s ? new Date(s).toLocaleString('tr-TR') : ''; } catch (x) { return s || ''; } };
    let tur;
    if (kendi) tur = 'kendi';
    else if (v1) tur = 'v1';
    else tur = 'ilk';
    return {tur, tarih: kendi ? tarih(R.at) : v1 ? tarih(v1.at || v1.tasindi) : '', kilit, gecmis: (P5.gecmis() || []).slice(0, 5)};
  };
  G8.taniMetni = function () {
    const d = G8.durum();
    const sat = {
      kendi: `Bu telefonda <b>kendi belirlediğin editör şifren</b> kayıtlı${d.tarih ? ' (son değişiklik: ' + e(d.tarih) + ')' : ''}. Giriş için bu şifreyi kullan.`,
      v1: `Bu telefonda yeni biçimde bir editör şifresi yok; ama <b>eski sürümlerde (V38–V51.4) belirlediğin editör PIN'inin</b> yedeği var. O PIN'i yazarsan kabul edilir ve aynı şifre yeni biçime taşınır.`,
      ilk: `Bu telefonda <b>kendi editör şifren kayıtlı değil</b>; şu an yalnız ilk (geçiş) şifresi geçerli. Bu, uygulama verileri silinince ya da V62.5 ve önceki sürümlerde “Bütün verilerimi sil” kullanılınca olur. İlk şifreyle girdikten sonra kendi şifreni yeniden belirlemen istenir.`
    }[d.tur];
    return `<ul class="g628-t">
<li>${sat}</li>
<li>${d.kilit ? `<b>Giriş geçici olarak kilitli</b> (çok fazla hatalı deneme). Kalan süre: ${e(P5.sure(d.kilit))}.` : 'Giriş kilitli değil.'}</li>
<li>E-posta adresi büyük/küçük harf, baştaki/sondaki boşluk ve Gmail'deki nokta farkı gözetilmeden karşılaştırılır. Telefonun önerdiği (otomatik doldurulan) adresin editör adresin olduğundan emin ol.</li>
<li>Şifre tam 6 rakamdır. E-posta adresi ve şifre bu telefonda açık metin olarak saklanmaz; uygulama şifreni gösteremez.</li>
<li>Editör girişi, öğrenci Google girişinden bağımsızdır: öğrenci olarak Google ile girmen editör yetkisi vermez, gerekmez de.</li></ul>`;
  };
  G8.taniAc = function () {
    UI.sheet({title: 'Giriş yapamıyor musun?', body: () => G8.taniMetni(), footer: () => '<button class="p" type="button" onclick="UI.close()">Tamam</button>'});
  };
  const ek0 = E6.ekran;
  E6.ekran = function () {
    const r = ek0.apply(this, arguments);
    try {
      const ft = document.querySelector('.e626 .pin37-ft');
      if (ft && E6.pv.mode !== 'yeni' && !ft.querySelector('.g628-tb')) ft.insertAdjacentHTML('afterbegin', '<button class="pin37-x g628-tb" type="button" onclick="V62.Giris8.taniAc()">Giriş yapamıyor musun?</button>');
    } catch (x) {}
    return r;
  };

  /* ---------- APK giriş ekranı: üç ayrı seçenek ---------- */
  G8.KALKAN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z"/><path d="M9.5 12.5l1.8 1.8 3.4-3.6"/></svg>';
  if (GI && GI.html) {
    const gh0 = GI.html;
    GI.html = function () {
      let h = gh0.apply(this, arguments);
      h = h.replace('<b>Google ile giriş</b>', '<b>Google ile öğrenci girişi</b>');
      h = h.replace('<button type="button" class="g626-ed" onclick="V62.Editor.girisEkranindan()">Editör girişi</button>',
        `<button type="button" class="g523-b g628-e" onclick="V62.Editor.girisEkranindan()"><span class="g523-i" aria-hidden="true">${G8.KALKAN}</span><span><b>Editör girişi</b><small>E-posta ve şifreyle; öğrenci girişinden ayrı</small></span></button>`);
      h = h.replace('<p class="g523-a">Devam etmek için giriş yap</p>', '<p class="g523-a">Nasıl devam etmek istersin?</p>');
      return h;
    };
    try { const d = document.getElementById(GI.ID); if (d) d.innerHTML = GI.html(); } catch (x) {}
  }

  /* ---------- Google yapılandırma durumu (yalnız editör ana sayfasında) ---------- */
  G8.googleDurum = function () {
    let istemci = ''; try { istemci = (K && K.istemci && K.istemci()) || ''; } catch (x) {}
    const hazir = !!(K && K.hazir && K.hazir());
    return {istemci, hazir, paket: 'tr.dkab.platform', sha1: '62:4F:81:04:2C:90:4D:5E:1E:32:B3:86:ED:45:F1:8B:AB:79:DB:52'};
  };
  G8.googleHTML = function () {
    const g = G8.googleDurum();
    return `<section class="ed38-info y628" aria-labelledby="g628-gh"><h2 id="g628-gh">Google ile öğrenci girişi: yapılandırma</h2>
<p><b>${g.hazir ? 'Yapılandırılmış.' : 'Etkin değil — Web OAuth istemci kimliği bu sürümde boş.'}</b> ${g.hazir ? '' : 'Öğrenciler misafir olarak tam kullanabilir; Google düğmesi “henüz etkin değil” der ve istek göndermez.'}</p>
<ul class="g628-t"><li>Web istemci kimliği: <code>${g.istemci ? e(g.istemci) : 'boş (tools/v62_5/ayar.json › googleWebIstemci)'}</code></li>
<li>Android paket adı: <code>${g.paket}</code> · yükleme anahtarı SHA-1: <code>${g.sha1}</code></li>
<li>Google Cloud'da: OAuth izin ekranı, bir Web istemcisi, bu SHA-1 ile bir Android istemcisi ve Play uygulama imzalama SHA-1'iyle ikinci bir Android istemcisi gerekir. Bu adımlar uygulamanın dışında yapılır; uygulama bunları denetleyemez.</li>
<li>Google girişi yalnız öğrenci hesabıdır: editör yetkisi vermez, ilerleme bu cihazda kalır (bulut eşitleme yok).</li></ul></section>`;
  };
  if (V38.edHomeHTML) { const h0 = V38.edHomeHTML; V38.edHomeHTML = function () { return h0.apply(this, arguments) + G8.googleHTML(); }; }
})();
