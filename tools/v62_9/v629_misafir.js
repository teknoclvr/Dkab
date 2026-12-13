/* ===================== V62.9: misafir profili — tanışma ekranı, Profilim, yerel yedek; editör alanı kapalı =====================
   • Giriş yok: kimlik her zaman 'misafir' (V53.Hesap.id = V62.Gecis.id; geçiş tamamlanamadıysa eski kimlik — veri yer değiştirmez).
   • Tanışma ekranı #tn629 (ilk açılışta, takma ad ya da sınıf yoksa): takma ad (zorunlu, 2–20 karakter; harf, rakam, boşluk,
     nokta, tire, alt çizgi; e-posta/bağlantı/uzun sayı kabul edilmez) + 4–12 sınıf kartları (her sınıf kendi rengiyle,
     [data-g] → --ca/--cb). Kayıt dk-profil53.h.misafir {takma, sinif}. Sonraki açılışlarda sorulmaz; Profilim'den değişir.
   • Profilim: “Profil bilgilerim” (kullanım: misafir · bu cihazda, takma ad, sınıf) + “Verilerim” (Verileri yedekle /
     Yedekten geri yükle → V62.Yerel).
   • Editör alanı yok: V38.edOk() hep false, 'editor' rotası ana sayfaya döner, editör giriş düğmeleri çizilmez. Öğretmen
     paneli ve öğretmen araçları aynen (öğretmen PIN'i V46'dan beri yok).
   • Sıkı yayın kapalı (V51.Yayin.siki = false): öğrenci, yayındaki ve eksiksiz içeriği görür; “onay bekliyor” ifadesi yok. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const T = V62.Tanis = {SINIFLAR: [4, 5, 6, 7, 8, 9, 10, 11, 12], EN_AZ: 2, EN_COK: 20};
  const P = window.V53 && V53.Hesap;
  const kademe = (n) => (n <= 4 ? 'İlkokul' : n <= 8 ? 'Ortaokul' : 'Lise');

  /* ---------- 1. kimlik ---------- */
  if (P) {
    P.id = () => (V62.Gecis ? V62.Gecis.id() : 'misafir');
    P.google = () => false;
    P.gorunenAd = () => P.profil().takma || 'Misafir öğrenci';
  }
  try { if (V62.Gecis) V62.Gecis.odul(); } catch (x) {}

  /* ---------- 2. takma ad denetimi ---------- */
  T.denetle = function (v) {
    let s = String(v == null ? '' : v); try { s = s.normalize('NFKC'); } catch (x) {}
    s = s.replace(/[​-‏‪-‮⁠-⁤﻿]/g, '').replace(/\s+/g, ' ').trim();
    if (!s) return {ok: false, deger: s, mesaj: 'Bir takma ad yaz.'};
    if (/@/.test(s) || /(https?:|www\.|\.(com|net|org|edu|gov|tr|io)\b)/i.test(s)) return {ok: false, deger: s, mesaj: 'E-posta adresi ya da internet bağlantısı yazma.'};
    if (/\d{5,}/.test(s.replace(/\s/g, ''))) return {ok: false, deger: s, mesaj: 'Telefon, okul ya da kimlik numarası gibi uzun sayılar yazma.'};
    if (!/^[\p{L}\p{M}\p{N} ._-]+$/u.test(s)) return {ok: false, deger: s, mesaj: 'Yalnız harf, rakam, boşluk, nokta (.), tire (-) ve alt çizgi (_) kullan.'};
    const n = [...s].length;
    if (n < T.EN_AZ) return {ok: false, deger: s, mesaj: 'Takma ad en az ' + T.EN_AZ + ' karakter olmalı.'};
    if (n > T.EN_COK) return {ok: false, deger: s, mesaj: 'Takma ad en çok ' + T.EN_COK + ' karakter olabilir.'};
    if (!/[\p{L}]/u.test(s)) return {ok: false, deger: s, mesaj: 'Takma adında en az bir harf olsun.'};
    return {ok: true, deger: s, mesaj: ''};
  };

  /* ---------- 3. tanışma ekranı ---------- */
  T.YASAK = ['editor', 'ogretmen', 'ogara', 'bildirim48'];
  T.gerekli = function () {
    if (!P) return false;
    const p = P.profil();
    if (p.takma && P.sinif()) return false;
    try { if (T.YASAK.includes(view)) return false; } catch (x) {}
    return true;
  };
  T.acik = () => !!document.getElementById('tn629');
  T.sec = 0;
  T.ac = function () {
    if (T.acik() || !P) return;
    const p = P.profil(); T.sec = P.sinif() || 0;
    const d = document.createElement('div'); d.id = 'tn629'; d.className = 'tn629'; d.tabIndex = -1;
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'tn629-h');
    d.innerHTML = `<div class="tn629-k">
<span class="tn629-ey">Hoş geldin</span>
<h1 id="tn629-h">Seni tanıyalım</h1>
<p class="tn629-a">Hesap açman gerekmiyor. Seçtiklerin yalnız bu telefonda saklanır; hiçbir yere gönderilmez.</p>
<label class="tn629-l" for="tn629-t">Takma adın</label>
<input id="tn629-t" class="tn629-i" type="text" maxlength="40" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${e(p.takma || '')}" aria-describedby="tn629-ip tn629-d" placeholder="ör. Kitapsever, Yıldız_7">
<p class="tn629-ip" id="tn629-ip">Gerçek adını, soyadını, okulunu ya da telefon numaranı yazma. 2–20 karakter.</p>
<p class="tn629-d" id="tn629-d" role="alert" aria-live="polite"></p>
<h2 class="tn629-l tn629-h2" id="tn629-sh">Kaçıncı sınıftasın?</h2>
<div class="tn629-g" role="radiogroup" aria-labelledby="tn629-sh">${T.SINIFLAR.map((n) => `<button type="button" role="radio" class="tn629-s${n === T.sec ? ' on' : ''}" data-g="${n}" aria-checked="${n === T.sec}" tabindex="${n === (T.sec || 4) ? 0 : -1}" aria-label="${n}. sınıf, ${kademe(n)}" onclick="V62.Tanis.sinif(${n})"><b>${n}</b><small>sınıf</small><span class="tn629-kd" aria-hidden="true">${kademe(n)}</span></button>`).join('')}</div>
<button type="button" class="tn629-b" id="tn629-b" onclick="V62.Tanis.kaydet()">Başla</button>
<p class="tn629-n">Takma adını ve sınıfını sonra Profilim'den değiştirebilirsin.</p>
</div>`;
    document.body.appendChild(d); document.documentElement.classList.add('tn629-acik');
    const i = d.querySelector('#tn629-t');
    i.addEventListener('input', () => { const m = d.querySelector('#tn629-d'); if (m && m.textContent) m.textContent = ''; T.dugme(); });
    i.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); const b = d.querySelector('.tn629-s.on') || d.querySelector('.tn629-s'); try { b.focus(); } catch (x) {} } });
    const g = d.querySelector('.tn629-g'), L = [...g.querySelectorAll('.tn629-s')];
    g.addEventListener('keydown', (ev) => {
      const k = L.indexOf(document.activeElement); if (k < 0) return;
      const a = {ArrowRight: 1, ArrowDown: 3, ArrowLeft: -1, ArrowUp: -3}[ev.key]; if (!a) return;
      ev.preventDefault(); const j = Math.max(0, Math.min(L.length - 1, k + a)); L.forEach((x, q) => { x.tabIndex = q === j ? 0 : -1; }); try { L[j].focus(); } catch (x) {}
    });
    T.dugme();
    setTimeout(() => { try { (p.takma ? d : i).focus({preventScroll: true}); } catch (x) {} }, 40);
  };
  T.dugme = function () {
    const b = document.getElementById('tn629-b'), i = document.getElementById('tn629-t'); if (!b || !i) return;
    const hazir = !!T.sec && T.denetle(i.value).ok;
    b.classList.toggle('hazir', hazir); b.setAttribute('aria-disabled', String(!hazir));
  };
  T.sinif = function (n) {
    if (!T.SINIFLAR.includes(+n)) return;
    T.sec = +n;
    document.querySelectorAll('#tn629 .tn629-s').forEach((b) => { const on = +b.dataset.g === T.sec; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    T.dugme();
  };
  T.kaydet = function () {
    const i = document.getElementById('tn629-t'), m = document.getElementById('tn629-d');
    const r = T.denetle(i ? i.value : '');
    if (!r.ok) { if (m) m.textContent = r.mesaj; try { i.focus(); } catch (x) {} return false; }
    if (!T.sec) { if (m) m.textContent = 'Sınıfını seç.'; const b = document.querySelector('#tn629 .tn629-s'); try { b.focus(); } catch (x) {} return false; }
    P.kaydet({takma: r.deger, sinif: T.sec});
    try { const o = V39.ilr(); o.sonSinif = T.sec; V39.ilrSave ? V39.ilrSave(o) : localStorage.setItem('dk-ilerleme39', JSON.stringify(o)); V39._ilr = null; } catch (x) {}
    T.kapat();
    UI.toast(`Hoş geldin, ${r.deger}! ${T.sec}. sınıf seçildi.`);
    try { draw(); } catch (x) {}
    return true;
  };
  T.kapat = function () { const d = document.getElementById('tn629'); if (d) d.remove(); document.documentElement.classList.remove('tn629-acik'); };
  document.addEventListener('focusin', (ev) => { const d = document.getElementById('tn629'); if (d && !d.contains(ev.target)) { try { d.focus({preventScroll: true}); } catch (x) {} } }, true);

  if (P) {
    // V53/V54 sınıf sorusu: tanışma ekranı gerekiyorsa onun yerine tanışma açılır
    const ge0 = P.gerekli, sa0 = P.sinifAc;
    P.gerekli = function () { if (T.acik() || T.gerekli()) return false; return ge0.apply(this, arguments); };
    P.sinifAc = function (degistir) { if (!degistir && T.gerekli()) { T.ac(); return; } return sa0.apply(this, arguments); };
    // Profilim: takma ad değiştirme aynı denetimle
    P.takmaAc = function () {
      UI.sheet({title: 'Takma ad', body: () => `<div class="hs46"><p class="small">Uygulamada görünecek adın. Gerçek adını, soyadını, okulunu ya da telefon numaranı yazma.</p>
<label class="hs46-l">Takma ad<input id="pr53-t" type="text" maxlength="40" autocomplete="off" spellcheck="false" value="${e(P.profil().takma || '')}"></label><p class="small mut" id="pr53-d" aria-live="polite">2–20 karakter; harf, rakam, boşluk, nokta, tire ve alt çizgi.</p></div>`,
        footer: () => '<button onclick="UI.close()">Vazgeç</button><button class="p" onclick="V53.Hesap.takmaKaydet()">Kaydet</button>'});
    };
    P.takmaKaydet = function () {
      const i = document.getElementById('pr53-t'), d = document.getElementById('pr53-d'), r = T.denetle(i ? i.value : '');
      if (!r.ok) { if (d) d.textContent = r.mesaj; return; }
      P.kaydet({takma: r.deger}); UI.close(); UI.toast('Takma ad kaydedildi.'); setTimeout(() => { try { draw(); } catch (x) {} }, 250);
    };
    const IK = {kisi: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', ev: '<path d="M4 11l8-7 8 7v9H4z"/>', kalem: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', okul: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>', kutu: '<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 12h6"/>'};
    const ik = (k) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[k]}</svg>`;
    P.profilKart = function () {
      const pr = P.profil(), s = P.sinif();
      return `<section class="card p46-s pr53" aria-labelledby="pr53-h"><h2 id="pr53-h">Profil bilgilerim</h2>
<dl class="pr53-l">
<div><dt>${ik('kisi')} Kullanım</dt><dd>Misafir · bu cihazda</dd></div>
<div><dt>${ik('kalem')} Takma ad</dt><dd>${pr.takma ? e(pr.takma) : '<span class="mut">Belirlenmedi</span>'} <button type="button" class="pr53-b" onclick="V53.Hesap.takmaAc()">${pr.takma ? 'Değiştir' : 'Belirle'}</button></dd></div>
<div><dt>${ik('okul')} Sınıfım</dt><dd>${s ? s + '. sınıf' : '<span class="mut">Seçilmedi</span>'} <button type="button" class="pr53-b" onclick="V53.Hesap.sinifAc(true)">${s ? 'Değiştir' : 'Seç'}</button></dd></div>
</dl><p class="small mut">Hesap ve giriş yok. Bütün verilerin yalnız bu cihazda saklanır; hiçbir sunucuya gönderilmez.</p></section>
<section class="card p46-s yd629" aria-labelledby="yd629-h"><h2 id="yd629-h">${ik('kutu')} Verilerim</h2>
<p class="small">Telefon değiştirirken ya da uygulamayı silmeden önce verilerini bir dosyaya kaydet. Yedek dosyası takma adını, sınıfını, ilerlemeni, test ve oyun kayıtlarını, ödüllerini, Altın Yolculuk günlerini, favorilerini ve ayarlarını içerir; ders içerikleri girmez. Dosya hiçbir yere gönderilmez, nereye kaydedileceğini sen seçersin.</p>
<p class="small">Geri yüklerken bu cihazdaki mevcut verilerin yedektekilerle <b>değiştirilir</b>; uygulama önce onayını ister.</p>
<div class="p46-bb yd629-bb"><button type="button" class="p" onclick="V62.Yerel.disaAktar()">Verileri yedekle</button><button type="button" onclick="V62.Yerel.secVeOku()">Yedekten geri yükle</button></div></section>`;
    };
  }
  // ilk açılış: tanışma (açılış ekranı kalkınca)
  T.denetim = function () { try { if (T.gerekli() && !T.acik()) T.ac(); } catch (x) {} };
  if (typeof draw === 'function') {
    const d0 = draw;
    window.draw = draw = function () { const r = d0.apply(this, arguments); T.denetim(); return r; };
  }
  setTimeout(T.denetim, 0);

  /* ---------- 4. editör alanı kapalı ---------- */
  if (typeof V38 !== 'undefined') {
    V38.edOk = () => false;
    V38.edPinView = function () { setTimeout(() => go('home'), 0); };
    try { sessionStorage.removeItem('dk-editor-oturum38'); sessionStorage.removeItem('dk-editor626'); sessionStorage.removeItem('dk-altin-onizleme53'); } catch (x) {}
  }
  try { if (typeof V30 !== 'undefined' && V30.routes) V30.routes.editor = function () { setTimeout(() => go('home'), 0); }; } catch (x) {}
  if (typeof go === 'function') {
    const g0 = go;
    window.go = go = function (v) { if (v === 'editor' || v === 'bildirim48' || v === 'icerik54') return g0.call(this, 'home'); return g0.apply(this, arguments); };
  }
  if (window.V51) V51.editorGiris = function () { try { UI.close(); } catch (x) {} };
  if (window.V44) V44.giris = function () { try { UI.close(); } catch (x) {} setTimeout(() => go('ogretmen'), 0); };
  try { if (window.V51 && V51.Yayin) V51.Yayin.siki = () => false; } catch (x) {}

  /* ---------- 5. Ayarlar › Verilerim metinleri ---------- */
  const A4 = V62.Ayar4, H = V62.Hizmet;
  if (A4) {
    A4.SILINIR = [
      ['Profil', 'Takma adın ve seçtiğin sınıf.'],
      ['İlerleme ve kayıtlar', 'Kaldığın yer, konu ilerlemen, test sonuçların, yanlışların, kart ve oyun kayıtların, favorilerin.'],
      ['Altın Yolculuk ve ödüller', 'Giriş günlerin, serin, kazandığın avatarlar, çerçeveler, rozetler, renk paletleri ve sandıklar. Geri getirilemez; yolculuk baştan başlar.'],
      ['Ayarlar', 'Öğrenme alanı, tema, ses ve animasyon tercihlerin ilk kurulumdaki hâline döner.'],
      ['Bildirimler', 'Günlük hatırlatma ve Merak Köşesi bildirimi kapanır, planlanmış hatırlatma iptal edilir.'],
      ['Öğretmen kayıtları (varsa)', 'Bu cihazdaki öğretmen planları ve notları.']
    ];
    const v0 = A4.veriHTML;
    if (v0) A4.veriHTML = function () { return v0.apply(this, arguments).replace('Ders çalışma geçmişi, başarı istatistiği ve kart sayaçları tutulmaz.', 'Hesap ve giriş yoktur; telefonun bulut yedeğine de kopyalanmaz. Telefon değiştirirken aşağıdaki “Verileri yedekle” ile dosya al.'); };
  }
  if (H && A4) {
    H.cihazSil = function () {
      UI.sheet({title: 'Bütün verilerin silinsin mi?', body: () => `<p>Bu işlem <b>geri alınamaz</b>. Onaylarsan şunlar bu cihazdan kalıcı olarak silinir:</p>
<ul class="v624-l">${A4.SILINIR.map(([b, s]) => `<li><b>${b}</b><small>${s}</small></li>`).join('')}</ul>
<p class="small">Uygulama ilk kurulduğu hâle döner. Ders içerikleri silinmez. İstersen önce Profilim › Verilerim › “Verileri yedekle” ile yedek al.</p>
<p class="small">Onaylamak için kutuya <b>SİL</b> yaz.</p><input id="hz62-c" class="hz62-in" autocomplete="off" aria-label="Onay: SİL yaz">`,
        footer: () => '<button class="p hz62-tehlike" onclick="V62.Hizmet.cihazSilOnay()">Kalıcı olarak sil</button><button onclick="UI.close()">Vazgeç</button>'});
    };
  }
})();
