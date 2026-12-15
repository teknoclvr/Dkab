/* ===================== V62.18: kaynak bilgisi ve sürüm bilgisi ekrandan kaldırıldı =====================
   Kullanıcı isteği: Arapça metnin altındaki PDF aktarım notu, Sureler ve Dualar “Kaynak” bölümü ve uygulamanın başka bir
   yerinde görünen kaynak bilgileri kaldırılsın; Genel Ayarlar’daki “Sürüm bilgisi” zorunlu değilse kaldırılsın.
   • Sureler ve Dualar: kaynak bölümü, kaynak notu, “PDF s.” ve PDF notları derlemede kaynaktan çıkarıldı (build6218.py).
   • V62.Kaynak.temizle(kok): ekranda kalan kaynak / üretim notlarını ÇİZİMDEN SONRA kaldırır. Veri blokları ve kayıtlar
     DEĞİŞMEZ (ders içeriği, kaynak bilgileri, künyeler veride aynen durur; editör ekranlarında temizlenmez).
       – “Kitabın okunamayan kısmı” blokları (ders kitabının okunamayan sayfalarına dair üretim notu),
       – parantez içi notlar: “(… editörde.)”, “(kitapta … künyesiyle verilir)”, “(… editör s.89–93'ten tamamlamalıdır.)”…
       – cümleler: “Editör s.115–117'den tamamlamalıdır.”, “… tahminle doldurulmamıştır.”, “Editör notu: …”
       – kavram/kişi pencerelerinde “Kitap s.” etiketi ve “Kaynak: …” satırı (öğretmen düzeyinde de).
     Ders anlatımının kendi cümleleri (ör. “Ders kitabına göre …”, âyet/hadis adları) değiştirilmez.
   • Genel Ayarlar: “Sürüm bilgisi” bölümü listeden çıkarıldı (eski çağrı → Uygulama hakkında). Sürüm numarası Android’in
     Uygulama bilgisi ekranında ve Play Store sayfasında zaten görünür; sorun bildirme e-postasına eklenmeye devam eder. */
(function () {
  'use strict';
  const V62 = window.V62 || (window.V62 = {});
  const K = V62.Kaynak = {sayac: 0};
  const edOk = () => { try { return typeof V38 !== 'undefined' && !!V38.edOk(); } catch (e) { return false; } };
  const YONETIM = ['editor', 'admin', 'bildirim48', 'icerik54', 'merak627ed'];
  K.aktif = () => !edOk() && !(typeof view !== 'undefined' && YONETIM.includes(view));

  // parantez içi üretim/kaynak notu ve kaynak cümlesi anahtarları
  const PAR_ANAH = /edit[öo]r|künye|okunama|okunabilen|tahminle|ikincil (?:bir )?kaynak|\bPDF\b|\bs\.\s?\d/i;
  const CUM_ANAH = /edit[öo]r|okunamay|okunamad|okunabilen|tahminle doldurul|künyesi(?:yle)?\s+(?:verilir|editör)|ikincil (?:bir )?kaynaktan|\bPDF\b/i;
  const ON_EK = /(?:^|[\s(])(?:Hz|s|vb|vs|bk|bkz|Bkz|sav|as|ra|M|Ö|St|Dr|Prof|Doç)$/;
  const HIZLI = /edit[öo]r|künye|okuna|tahminle|ikincil|PDF|\bs\.\s?\d|Kaynak:|Kitap s\./i;
  const BLOK = 'p,li,td,dd,dt,h1,h2,h3,h4,h5,h6,summary,figcaption,blockquote,div,section,article,label';
  const KORU = 'button,input,textarea,select,[contenteditable],script,style,code,pre';

  /* metindeki silinecek aralıklar: [baş, son) */
  K.araliklar = function (s) {
    const R = [];
    // 1) parantez içi notlar (bir düzey iç içe parantez dahil); önündeki boşlukla
    const rp = /\s*\((?:[^()]|\([^()]*\))*\)/g; let m;
    while ((m = rp.exec(s))) if (PAR_ANAH.test(m[0])) R.push([m.index, m.index + m[0].length]);
    // 2) cümle içindeki künye ibaresi: “… saydığı da kitapta İbn Mâce, Edeb 6 künyesiyle aktarılır.” → “… saydığı da aktarılır.”
    //    (cümlenin kendisi ders içeriğidir; yalnız kaynak parçası çıkar)
    const rk = /kitapta\s+[^.;:()\n]{1,60}?\s+künyesiyle\s+(?=(?:aktarılır|verilir|geçer|yer alır|anlatılır|nakledilir))/gi;
    while ((m = rk.exec(s))) R.push([m.index, m.index + m[0].length]);
    const icinde = (p) => R.some(([a, b]) => p >= a && p < b);
    // 3) cümleler (kısaltmalardan sonra bölünmez: “Hz.”, “s.”, “vb.” …)
    let bas = 0;
    const cumle = (a, b) => {
      const parca = s.slice(a, b);
      let ic = ''; for (let i = a; i < b; i++) if (!icinde(i)) ic += s[i]; // zaten çıkarılan parçalar (parantez, künye) sayılmaz
      if (CUM_ANAH.test(ic) || /^\s*Editör notu:/i.test(parca)) R.push([a, b]);
    };
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (!'.!?…'.includes(c)) continue;
      let j = i + 1; while (j < s.length && '.!?…”"\')'.includes(s[j])) j++;
      if (j < s.length && !/\s/.test(s[j])) continue;
      let k = j; while (k < s.length && /\s/.test(s[k])) k++;
      if (k < s.length && !/[A-ZÇĞİÖŞÜÂÎÛ“"(0-9]/.test(s[k])) continue;
      if (c === '.' && ON_EK.test(s.slice(Math.max(0, i - 6), i))) continue;
      cumle(bas, k); bas = k; i = k - 1;
    }
    if (bas < s.length) cumle(bas, s.length);
    return R;
  };

  /* bir blok öğenin metin düğümlerinden aralıkları sil (bağlantılar ve biçim korunur) */
  K.blok = function (el) {
    const T = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let x;
    while ((x = w.nextNode())) { if (x.parentElement && x.parentElement.closest(KORU)) return 0; T.push(x); }
    const s = T.map((t) => t.nodeValue).join('');
    if (!HIZLI.test(s)) return 0;
    const R = K.araliklar(s); if (!R.length) return 0;
    const sil = (p) => R.some(([a, b]) => p >= a && p < b);
    let o = 0, n = 0;
    T.forEach((t) => {
      const v = t.nodeValue; let y = '';
      for (let i = 0; i < v.length; i++) if (!sil(o + i)) y += v[i];
      o += v.length;
      if (y !== v) { t.nodeValue = y; n++; }
    });
    if (!n) return 0;
    // boşalan satır içi öğeler ve baştaki/sondaki boşluk
    el.querySelectorAll('a,b,i,em,strong,span,mark,q,small,sup,sub').forEach((e) => { if (!e.textContent.trim() && !e.querySelector('img,svg')) e.remove(); });
    const ilk = T.find((t) => t.isConnected && t.nodeValue); if (ilk) ilk.nodeValue = ilk.nodeValue.replace(/^\s+/, '');
    const L = T.filter((t) => t.isConnected && t.nodeValue); if (L.length) L[L.length - 1].nodeValue = L[L.length - 1].nodeValue.replace(/\s+([.,;:])?\s*$/, '$1');
    if (!el.textContent.replace(/[\s.,;:–—-]/g, '') && !el.querySelector('img,svg,button,input')) el.remove();
    return n;
  };

  /* içi boşalan ders blokları (yalnız etiket/başlık kalmışsa) */
  const bosMu = (c) => { const k = c.cloneNode(true); k.querySelectorAll('.lab,.blk-lab,h2,h3,h4,b:first-child,strong:first-child').forEach((e) => e.remove()); return !k.textContent.trim() && !k.querySelector('img,svg,button,input'); };

  K.temizle = function (kok) {
    if (!K.aktif()) return 0;
    kok = kok || document.querySelector('main') || document.body; if (!kok || !kok.isConnected) return 0;
    let n = 0;
    try {
      // 1) “Kitabın okunamayan kısmı” blokları (anlatım: article, özet: li)
      kok.querySelectorAll('h2,h3,h4,b,strong,summary').forEach((hd) => {
        if (!hd.isConnected || !/^Kitabın okunamayan (kısmı|sayfaları)$/i.test(hd.textContent.trim())) return;
        const c = hd.closest('article, li, section, details') || hd.parentElement; if (c && c !== kok) { c.remove(); n++; }
      });
      // 2) kavram / kişi pencereleri: “Kitap s.” etiketi, “Kaynak: …” satırı
      kok.querySelectorAll('.chips .tag, span.tag').forEach((t) => { if (/^Kitap s\./.test(t.textContent.trim())) { t.remove(); n++; } });
      kok.querySelectorAll('p, div.mut, small').forEach((p) => { if (p.isConnected && /^Kaynak:/.test(p.textContent.trim()) && !p.querySelector('button,input')) { p.remove(); n++; } });
      // 3) metin: parantez içi notlar ve kaynak/üretim cümleleri
      const bloklar = new Set(); const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT); let x;
      while ((x = w.nextNode())) {
        if (!HIZLI.test(x.nodeValue)) continue;
        const p = x.parentElement; if (!p || p.closest(KORU)) continue;
        const b = p.closest(BLOK); if (b && kok.contains(b)) bloklar.add(b);
      }
      bloklar.forEach((b) => {
        if (!b.isConnected) return;
        const ust = b.parentElement;
        const k = K.blok(b); n += k;
        if (k && ust && ust.isConnected) { const c = ust.closest('article.blk, article.p39-blk, li'); if (c && c !== kok && bosMu(c)) c.remove(); }
      });
    } catch (e) { console.warn('[V62.18] kaynak süzgeci', e); }
    K.sayac += n; return n;
  };

  // her çizimden ve ekran içi değişiklikten sonra (V51.Yayin.suz ile aynı nokta)
  try {
    if (window.V51 && V51.Yayin && V51.Yayin.suz) {
      const s0 = V51.Yayin.suz;
      V51.Yayin.suz = function (k) { const r = s0.apply(this, arguments); try { K.temizle(k); } catch (e) {} return r; };
    }
  } catch (e) {}
  // açılan pencereler (body > .v-ov): kavram/kişi ayrıntısı, kart ayrıntısı, arama
  let bekle = false;
  const pencereler = () => { bekle = false; if (!K.aktif()) return; document.querySelectorAll('body > .v-ov').forEach((o) => K.temizle(o)); };
  const mo = new MutationObserver((L) => {
    if (bekle) return;
    if (!L.some((m) => { const t = m.target; return (t.nodeType === 1 && (t === document.body || (t.closest && t.closest('body > .v-ov')))); })) return;
    bekle = true; requestAnimationFrame(pencereler);
  });
  const bagla = () => { if (document.body) mo.observe(document.body, {childList: true, subtree: true}); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bagla); else bagla();

  /* ---------- Genel Ayarlar: “Sürüm bilgisi” bölümü yok ---------- */
  const G = V62.Genel;
  if (G && G.BOLUM) {
    for (let i = G.BOLUM.length - 1; i >= 0; i--) if (G.BOLUM[i][0] === 'surum') G.BOLUM.splice(i, 1);
    if (G.B) delete G.B.surum;
    const esle = (k) => (k === 'surum' ? 'hakkinda' : k);
    const b0 = G.bolum, a0 = G.ac;
    if (b0) G.bolum = function (k) { const a = [...arguments]; a[0] = esle(k); return b0.apply(this, a); };
    if (a0) G.ac = function (k) { const a = [...arguments]; if (a.length) a[0] = esle(k); return a0.apply(this, a); };
  }
})();
