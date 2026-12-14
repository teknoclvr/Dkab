/* ===================== V62.13: Öğretmen Modu — kendi yıllık plan dosyalarını ekleme ve yönetme =====================
   Haftalık plandaki “Yıllık plana göre (yeniden) kur” penceresinin yerini alır (OGRT.W.regenSheet → V62.OgYP.ac).
   Üç seçenek: Hazır yıllık planı kullan (gömülü seed-yp, değişmez) · Kendi yıllık planımı ekle · Eklediğim planları yönet.

   Kayıt (yalnız bu cihaz): localStorage 'dk-ogyp613' = {
     v:1,
     planlar: {<id>: {id, ad, dosya, tur:'xlsx'|'csv', g, py, sy, t (eklenme), d (son değişiklik), plan (seed-yp biçimi:
               {file,title,star,sy,hols,weeks}), ozet, uyari:[...], okunamayan:[{r,metin}], eslesmeyen:[kod]}},
     aktif:   {"<sınıf>|<program>|<eğitim yılı>": {id, ad, dosya, t, plan}}   // haftalık plana UYGULANAN planın kopyası
     onceki:  {"<sınıf>|<program>|<eğitim yılı>": {t, weeks, auto, aktif}}    // son uygulamadan önceki yerleşim (geri alma)
   }
   Kurallar:
   - Dosya eklemek, değiştirmek ya da silmek haftalık planı DEĞİŞTİRMEZ. Haftalık plan yalnız öğretmen önizlemeyi görüp
     “Evet, haftalık planı … göre kur” dediğinde değişir (W.gen; öğretmenin notları ve kazanım durumları ayrı kayıtta, dokunulmaz).
   - Uygulanan planın kopyası 'aktif' içinde durur; plan kitaplıktan silinse ya da yeni dosyayla değiştirilse bile haftalık
     plan son uygulanan hâliyle kalır (yeniden uygulanana kadar).
   - W.src (sınıf, program, yıl) → öğretmenin etkin planı varsa o, yoksa gömülü hazır plan (seed-yp). Gömülü plan silinmez.
   - Okuma: .xlsx (V51.YP.oku, ilk sayfa), .csv (UTF-8 ya da Windows-1254; ; , sekme ayraç). .xls (Excel 97-2003) okunamaz:
     açık hata + .xlsx olarak kaydetme önerisi. Satırlar V51.YP.donustur ile (yıllık plan Excel biçimi) aynen okunur;
     haftalar tarihlerine göre takvim haftalarıyla eşlenir, kazanım ve konu metinleri dosyadaki gibi kalır.
   - Başlık/sütun bulunamazsa ya da öğretmen isterse sütun eşleştirme ekranı: başlık satırı, sütunlar, sınıf, program, yıl.
   - Okunamayan satırlar (hafta bilgisi olmayan dolu satırlar, tarihi okunamayan haftalar) ve uygulamada karşılığı olmayan
     kazanım kodları önizlemede listelenir; sessizce atlanmaz. 2018 ve 2026 (TYMM) programları karıştırılmaz. */
(function () {
  if (typeof OGRT === 'undefined' || !OGRT.W || !window.V51 || !V51.YP || !V51.YP.donustur) return;
  const V62 = window.V62 = window.V62 || {};
  const W = OGRT.W, Y = V51.YP;
  const P = V62.OgYP = {K: 'dk-ogyp613', ENBUYUK: 5 * 1024 * 1024};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const PY = (py) => (String(py) === '2026' ? '2026 (TYMM)' : String(py) === '2018' ? '2018 programı' : String(py || ''));
  const gun = (iso) => { try { return new Date(iso).toLocaleDateString('tr-TR', {day: 'numeric', month: 'long', year: 'numeric'}); } catch (x) { return String(iso || '').slice(0, 10); } };
  const AY = ['', 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const kisa = (iso) => { const [y, m, d] = String(iso || '').split('-').map(Number); return d && m ? `${d} ${AY[m]}` : ''; };
  const anahtar = (g, py, sy) => `${g}|${py}|${sy}`;

  /* ---------- 1. kayıt ---------- */
  const bos = () => ({v: 1, planlar: {}, aktif: {}, onceki: {}});
  P._o = null;
  P.oku = function () {
    if (P._o) return P._o;
    let o = null; try { o = JSON.parse(localStorage.getItem(P.K) || 'null'); } catch (x) { o = null; }
    if (!o || o.v !== 1 || typeof o.planlar !== 'object' || !o.planlar) o = bos();
    o.aktif = o.aktif && typeof o.aktif === 'object' ? o.aktif : {}; o.onceki = o.onceki && typeof o.onceki === 'object' ? o.onceki : {};
    return (P._o = o);
  };
  // W.srcMap planın üstüne önbellek (_m) yazar; kayda girmesin
  const jsn = (o) => JSON.stringify(o, (k, v) => (k === '_m' ? undefined : v));
  P.yaz = function (o) {
    try { localStorage.setItem(P.K, jsn(o)); P._o = o; return true; }
    catch (x) { P._o = null; UI.toast('Kayıt yapılamadı: cihazın depolama alanı dolu ya da kapalı. Hiçbir şey değiştirilmedi.'); return false; }
  };
  const kopya = (x) => (x == null ? x : JSON.parse(jsn(x)));
  P.aktif = (g, py, sy) => { const a = P.oku().aktif[anahtar(g, py, sy)]; return a && a.plan && Array.isArray(a.plan.weeks) && a.plan.sy === sy ? a : null; };
  P.liste = () => Object.values(P.oku().planlar).filter((p) => p && p.plan && Array.isArray(p.plan.weeks)).sort((a, b) => String(b.t).localeCompare(String(a.t)));

  /* ---------- 2. kaynak: öğretmenin etkin planı, yoksa gömülü hazır plan ---------- */
  const src0 = W.src;
  P.hazir = (g, py, sy) => src0(g, py, sy);
  W.src = function (g, py, sy) { const a = P.aktif(g, py, sy); return a ? a.plan : src0(g, py, sy); };

  /* ---------- 3. dosya okuma ---------- */
  // tablo: {H: Map('r,c' → metin), maxR, maxC, hucre(r,c)}
  const tablo = (satirlar) => {
    const H = new Map(); let maxR = 0, maxC = 0;
    satirlar.forEach((s, i) => s.forEach((v, j) => { const t = String(v == null ? '' : v); if (t.trim() === '') return; H.set((i + 1) + ',' + (j + 1), t); maxR = Math.max(maxR, i + 1); maxC = Math.max(maxC, j + 1); }));
    return {H, maxR, maxC, hucre: (r, c) => H.get(r + ',' + c) || ''};
  };
  P.csvCoz = function (metin) {
    metin = String(metin || '').replace(/^﻿/, '');
    // ayraç: ilk 30 dolu satırda en çok satırda geçen (başlık üstündeki tek hücreli başlık satırı yanıltmasın)
    const ilk = metin.split(/\r?\n/).filter((x) => x.trim()).slice(0, 30);
    const puan = (c) => ilk.reduce((t, x) => { const n = x.split(c).length - 1; return t + (n ? 1000 + n : 0); }, 0);
    const ayr = [';', '\t', ','].sort((a, b) => puan(b) - puan(a))[0];
    const S = [[]]; let alan = '', tirnak = false;
    for (let i = 0; i < metin.length; i++) {
      const ch = metin[i];
      if (tirnak) { if (ch === '"') { if (metin[i + 1] === '"') { alan += '"'; i++; } else tirnak = false; } else alan += ch; continue; }
      if (ch === '"' && alan === '') { tirnak = true; continue; }
      if (ch === ayr) { S[S.length - 1].push(alan); alan = ''; continue; }
      if (ch === '\r') continue;
      if (ch === '\n') { S[S.length - 1].push(alan); alan = ''; S.push([]); continue; }
      alan += ch;
    }
    S[S.length - 1].push(alan);
    return tablo(S);
  };
  const metinCoz = (buf) => {
    try { return new TextDecoder('utf-8', {fatal: true}).decode(buf); } catch (x) {}
    try { return new TextDecoder('windows-1254').decode(buf); } catch (x) { return new TextDecoder('utf-8').decode(buf); }
  };
  // → {T, tur} ya da Error (öğretmene gösterilecek açık iletiyle)
  P.tabloOku = async function (buf, ad) {
    const u8 = new Uint8Array(buf), uz = String(ad || '').toLowerCase().split('.').pop();
    if (!u8.length) throw new Error('Dosya boş: içinde okunacak satır yok. Yıllık plan dosyasını yeniden seçin.');
    if (u8.length > P.ENBUYUK) throw new Error('Dosya çok büyük (en çok 5 MB). Yıllık plan dosyası olduğundan emin olun.');
    if (u8[0] === 0xD0 && u8[1] === 0xCF && u8[2] === 0x11 && u8[3] === 0xE0)
      throw new Error('Bu dosya eski Excel 97-2003 (.xls) biçiminde ve bu biçim okunamıyor. Dosyayı Excel ya da Google E-Tablolar ile açıp “Excel Çalışma Kitabı (.xlsx)” olarak kaydedin, sonra o dosyayı ekleyin.');
    if (u8[0] === 0x50 && u8[1] === 0x4B) {
      let T;
      try { T = await Y.oku(buf); } catch (x) { throw new Error('Excel dosyası açılamadı: ' + (x && x.message ? x.message : 'dosya bozuk olabilir') + ' Dosyayı Excel ile açıp yeniden kaydetmeyi deneyin.'); }
      if (!T || !T.maxR) throw new Error('Excel dosyasının ilk sayfası boş.');
      return {T, tur: 'xlsx', sayfa: T.ad || ''};
    }
    if (u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44 && u8[3] === 0x46) throw new Error('Bu bir PDF dosyası. Yıllık planın Excel (.xlsx) ya da CSV hâlini ekleyin.');
    if (uz === 'csv' || uz === 'txt' || uz === 'tsv') {
      const T = P.csvCoz(metinCoz(u8));
      if (!T.maxR) throw new Error('CSV dosyası boş.');
      return {T, tur: 'csv', sayfa: ''};
    }
    throw new Error('Dosya biçimi tanınmadı. Yıllık planı Excel (.xlsx) ya da CSV (.csv) olarak ekleyin.');
  };

  /* ---------- 4. tarih yazımlarını yıllık plan biçimine çevirme (eşleştirme ekranı için) ---------- */
  const tarihler = (s) => {
    const L = []; s = String(s || '');
    let m; const re = /(\d{4})-(\d{1,2})-(\d{1,2})|(\d{1,2})[./](\d{1,2})[./](\d{2,4})/g;
    while ((m = re.exec(s))) {
      if (m[1]) L.push({y: +m[1], m: +m[2], d: +m[3]});
      else L.push({y: +m[6] < 100 ? 2000 + +m[6] : +m[6], m: +m[5], d: +m[4]});
    }
    if (!L.length && /^\s*\d{5}(?:\.\d+)?\s*$/.test(s)) { const t = new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5); L.push({y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate()}); }
    return L.filter((x) => x.m >= 1 && x.m <= 12 && x.d >= 1 && x.d <= 31);
  };
  P.tarihMetni = function (s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (Y.aralik(s, 2000)) return s;   // zaten “14-18 Eylül” biçiminde
    const L = tarihler(s); if (!L.length) return s;
    const a = L[0]; let b = L[1];
    if (!b) { const t = new Date(Date.UTC(a.y, a.m - 1, a.d + 4)); b = {y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate()}; }
    return `${a.d} ${AY[a.m]} - ${b.d} ${AY[b.m]} ${b.y}`;
  };

  /* ---------- 5. tabloyu çözümleme ---------- */
  const harf = (c) => { let s = ''; for (let n = c; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  const ust = (x) => String(x || '').replace(/\s+/g, ' ').trim().toLocaleUpperCase('tr-TR');
  // başlık satırı ve sütun tahmini (eşleştirme ekranının başlangıç değerleri)
  P.tahmin = function (T) {
    const K = {bas: 0, hafta: 0, tarih: 0, saat: 0, unite: 0, konu: 0, kaz: 0, ac: 0};
    // başlık satırı: önce “HAFTA” hücresi olan satır; yoksa “ÜNİTE/TEMA” hücresi olan (birleştirilmiş üst başlıklar atlanır)
    const satir = (r) => { const sat = []; for (let c = 1; c <= T.maxC; c++) sat.push(ust(T.hucre(r, c))); return sat; };
    let basR = 0;
    for (let r = 1; r <= Math.min(T.maxR, 15) && !basR; r++) if (satir(r).some((x) => /^HAFTA\b/.test(x))) basR = r;
    for (let r = 1; r <= Math.min(T.maxR, 15) && !basR; r++) if (satir(r).some((x) => /^(ÜNİTE|TEMA)\b/.test(x))) basR = r;
    for (let r = basR; r && !K.bas; r++) {
      const sat = satir(r);
      {
        K.bas = r;
        sat.forEach((x, i) => {
          const c = i + 1;
          if (!K.hafta && /^HAFTA/.test(x)) K.hafta = c;
          else if (!K.tarih && /TAR[İI]H/.test(x)) K.tarih = c;
          else if (!K.saat && /SAAT/.test(x)) K.saat = c;
          else if (!K.unite && /ÜNİTE|TEMA/.test(x)) K.unite = c;
          else if (!K.konu && /^KONU/.test(x)) K.konu = c;
          else if (!K.kaz && /ÖĞRENME\s*ÇIKTI|KAZANIM$|^KAZANIM/.test(x) && !/AÇIKLAMA/.test(x)) K.kaz = c;
          else if (!K.ac && /SÜREÇ|AÇIKLAMA/.test(x)) K.ac = c;
        });
      }
    }
    let baslik = '';
    for (let r = 1; r <= Math.min(T.maxR, 12) && !baslik; r++) for (let c = 1; c <= T.maxC && !baslik; c++) { const x = ust(T.hucre(r, c)); if (/SINIF/.test(x) && /PLAN/.test(x)) baslik = x; }
    const gm = /(\d{1,2})\s*\.\s*SINIF/.exec(baslik); K.g = gm ? +gm[1] : 0;
    K.py = /MAARİF\s*MODEL|ÖĞRENME\s*ÇIKTI/.test(baslik + ' ' + (K.kaz && K.bas ? ust(T.hucre(K.bas, K.kaz)) : '')) ? '2026' : (baslik ? '2018' : '');
    const ym = /(20\d\d)\s*-\s*(20\d\d)/.exec(baslik); K.sy = ym && +ym[2] === +ym[1] + 1 ? ym[1] + '-' + ym[2] : '';
    return K;
  };
  // eşleştirme ayarlarından V51.YP.donustur'un tanıdığı tabloyu kur (başlık + sabit sütun adları)
  P.esleTablo = function (T, k) {
    const S = [], tymm = k.py === '2026', satirNo = [0, 0, 0];
    S.push([`${k.g}. SINIF DİN KÜLTÜRÜ VE AHLAK BİLGİSİ ${tymm ? 'TÜRKİYE YÜZYILI MAARİF MODELİ ' : ''}YILLIK PLANI ${k.sy}`]);
    S.push(['HAFTA', 'DERS SAATİ', 'ÜNİTE', 'KONU', tymm ? 'ÖĞRENME ÇIKTILARI' : 'KAZANIM', tymm ? 'SÜREÇ BİLEŞENLERİ' : 'KAZANIM AÇIKLAMASI']);
    for (let r = (k.bas || 0) + 1; r <= T.maxR; r++) {
      const h = (c) => (c ? T.hucre(r, c) : '');
      let hf = String(h(k.hafta)).replace(/\s+/g, ' ').trim();
      const tt = k.tarih ? P.tarihMetni(h(k.tarih)) : '';
      if (/TAT[İI]L/i.test(hf)) { const [l, ...d] = hf.split(':'); hf = `${l.trim()}: ${tt || P.tarihMetni(d.join(':'))}`; }
      else {
        const no = /(\d{1,2})/.exec(hf), dm = /^(\d{1,2})\s*\.?\s*(?:hafta)?\s*:?\s*(.*)$/i.exec(hf);
        if (no && (tt || dm)) hf = `${+no[1]}. Hafta: ${tt || P.tarihMetni(dm ? dm[2] : '')}`;
      }
      S.push([hf, h(k.saat), h(k.unite), h(k.konu), h(k.kaz), h(k.ac)]);
      satirNo.push(r);
    }
    const t = tablo(S); t.kaynakSatir = satirNo; return t;
  };
  // hafta bilgisi olmayan dolu satırları bul (plana alınmayanlar; sessizce atlanmasın)
  const okunamayanlar = (T, R) => {
    let bas = 0, hk = 0;
    for (let r = 1; r <= Math.min(T.maxR, 12) && !bas; r++) for (let c = 1; c <= T.maxC; c++) if (ust(T.hucre(r, c)) === 'HAFTA') { bas = r; hk = c; break; }
    if (!bas) return [];
    const L = [], yildiz = R && R.plan ? R.plan.star : '';
    let onceki = '';
    for (let r = bas + 1; r <= T.maxR; r++) {
      const hf = String(T.hucre(r, hk)).replace(/\s+/g, ' ').trim();
      if (/^\d+\s*\.\s*Hafta/i.test(hf) || /TAT[İI]L/i.test(hf)) { onceki = hf; continue; }
      const dolu = []; for (let c = 1; c <= T.maxC; c++) { const v = String(T.hucre(r, c)).replace(/\s+/g, ' ').trim(); if (v && !dolu.includes(v)) dolu.push(v); }
      if (!dolu.length) continue;
      const m = dolu.join(' · ');
      if (yildiz && m.includes(yildiz.slice(0, 30))) continue;   // planın “*” açıklama notu (plana eklendi)
      L.push({r: T.kaynakSatir ? T.kaynakSatir[r] || r : r, metin: m.slice(0, 140) + (m.length > 140 ? '…' : '')});
    }
    return L;
  };
  // T → sonuç {R (donustur), okunamayan, eslesmeyen, takvimDisi}
  P.cozumle = function (T, ad, ayar) {
    const eslesmeyen = [];
    const bul = (g, py, kod) => { const id = Y.bul(g, py, kod); if (!id) eslesmeyen.push(kod); return id; };
    const t = ayar ? P.esleTablo(T, ayar) : T;
    const R = Y.donustur(t, {dosya: ad || '', bul, g: ayar ? ayar.g : undefined, py: ayar ? ayar.py : undefined, y0: ayar && ayar.sy ? +ayar.sy.slice(0, 4) : undefined});
    const sonuc = {R, okunamayan: R && R.plan ? okunamayanlar(t, R) : [], eslesmeyen: [...new Set(eslesmeyen)], ayar: ayar || null};
    if (R && R.plan) sonuc.takvimDisi = R.plan.weeks.filter((w) => !W.weekOf(w.start)).map((w) => w.no);
    return sonuc;
  };

  /* ---------- 6. haftalık plana uygulama (önizleme + onay) ---------- */
  // planın takvim haftalarına dağılımı (W.srcMap + W.gen ile aynı kural; kaydetmeden)
  P.dagilim = function (plan) {
    const M = {}; if (!plan) return M;
    plan.weeks.forEach((x) => { const w = W.weekOf(x.start); if (w && x.oids && x.oids.length && !M[w.n]) M[w.n] = x.oids.slice(); });
    return M;
  };
  P.fark = function (g, py, sy, plan) {
    const yeni = P.dagilim(plan), eski = ((W.d.weeks[OGRT.ck(g, py)] || {})[sy]) || {};
    const ns = [...new Set([...Object.keys(yeni), ...Object.keys(eski)])].map(Number).sort((a, b) => a - b);
    return {yeni, eski, degisen: ns.filter((n) => JSON.stringify((eski[n] || []).slice().sort()) !== JSON.stringify((yeni[n] || []).slice().sort()))};
  };
  // kaynak: {tur:'hazir'} | {tur:'ogretmen', id}
  P.uygula = function (g, py, sy, kaynak) {
    const o = kopya(P.oku()), k = anahtar(g, py, sy), ck = OGRT.ck(g, py);
    let yeniAktif = null;
    if (kaynak.tur === 'ogretmen') {
      const p = o.planlar[kaynak.id]; if (!p) return {ok: false, neden: 'Plan bulunamadı.'};
      if (+p.g !== +g || p.py !== py || p.plan.sy !== sy) return {ok: false, neden: 'Plan bu sınıf, program ve eğitim yılına ait değil.'};
      yeniAktif = {id: p.id, ad: p.ad, dosya: p.dosya, t: new Date().toISOString(), plan: kopya(p.plan)};
    } else if (!P.hazir(g, py, sy)) return {ok: false, neden: 'Bu sınıf, program ve eğitim yılı için hazır yıllık plan yok.'};
    const hedef = yeniAktif ? yeniAktif.plan : P.hazir(g, py, sy);
    if (!Object.keys(P.dagilim(hedef)).length) return {ok: false, neden: 'Plandaki haftaların hiçbiri bu eğitim yılının takvimine denk gelmedi ya da hiçbir haftada uygulamada karşılığı olan kazanım yok. Haftalık plan değiştirilmedi.'};
    // önceki yerleşim (geri alma için)
    o.onceki[k] = {t: new Date().toISOString(), weeks: kopya(((W.d.weeks[ck] || {})[sy]) || null), auto: kopya(((W.d.auto || {})[ck] || {})[sy] || null), aktif: kopya(o.aktif[k] || null)};
    if (yeniAktif) o.aktif[k] = yeniAktif; else delete o.aktif[k];
    if (!P.yaz(o)) return {ok: false, neden: 'Kayıt yapılamadı; hiçbir şey değiştirilmedi.'};
    const ok = W.gen(g, py, sy);
    if (!ok) {   // kayıt geri alınır (W.gen hiçbir şey yazmadı)
      const o2 = kopya(P.oku()), on = o.onceki[k];
      if (on.aktif) o2.aktif[k] = on.aktif; else delete o2.aktif[k];
      delete o2.onceki[k]; P.yaz(o2);
      return {ok: false, neden: 'Haftalık plan kurulamadı; hiçbir şey değiştirilmedi.'};
    }
    const a = W.ar(g, py, sy); if (a) { a.ogyp613 = yeniAktif ? yeniAktif.id : 'hazir'; a.ad613 = yeniAktif ? yeniAktif.ad : ''; a.src = hedef.file || a.src; }
    W.save();
    return {ok: true};
  };
  P.geriAl = function (g, py, sy) {
    const o = kopya(P.oku()), k = anahtar(g, py, sy), b = o.onceki[k], ck = OGRT.ck(g, py); if (!b) return false;
    if (b.aktif) o.aktif[k] = b.aktif; else delete o.aktif[k];
    delete o.onceki[k];
    if (!P.yaz(o)) return false;
    W.d.weeks[ck] = W.d.weeks[ck] || {}; if (b.weeks) W.d.weeks[ck][sy] = b.weeks; else delete W.d.weeks[ck][sy];
    W.d.auto = W.d.auto || {}; W.d.auto[ck] = W.d.auto[ck] || {}; if (b.auto) W.d.auto[ck][sy] = b.auto; else delete W.d.auto[ck][sy];
    W.save(); return true;
  };

  /* ---------- 7. kitaplık işlemleri ---------- */
  const yeniId = () => 'yp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  P.kaydet = function (s, ad, degistirId) {
    const R = s.R; if (!R || !R.plan) return null;
    const o = kopya(P.oku()), simdi = new Date().toISOString();
    const eski = degistirId ? o.planlar[degistirId] : null;
    const id = eski ? eski.id : yeniId();
    o.planlar[id] = {id, ad: String(ad || '').trim().slice(0, 80) || (eski && eski.ad) || R.plan.title || s.dosya || 'Yıllık plan', dosya: s.dosya || '', tur: s.tur || '', g: R.g, py: R.py, sy: R.sy,
      t: eski ? eski.t : simdi, d: simdi, plan: kopya(R.plan), ozet: R.ozet || {}, uyari: (R.uyari || []).slice(0, 40), hata: (R.hata || []).slice(0, 40),
      okunamayan: (s.okunamayan || []).slice(0, 200), eslesmeyen: (s.eslesmeyen || []).slice(0, 200), takvimDisi: (s.takvimDisi || []).slice(0, 60), degisti: eski ? (eski.degisti || 0) + 1 : 0};
    return P.yaz(o) ? o.planlar[id] : null;
  };
  P.adDegistir = function (id, ad) { const o = kopya(P.oku()), p = o.planlar[id]; if (!p) return false; p.ad = String(ad || '').trim().slice(0, 80) || p.ad; p.d = new Date().toISOString(); return P.yaz(o); };
  P.sil = function (id) { const o = kopya(P.oku()); if (!o.planlar[id]) return false; delete o.planlar[id]; return P.yaz(o); };   // haftalık plana ve 'aktif' kopyaya dokunmaz
  P.kullanildigiYer = (id) => Object.entries(P.oku().aktif).filter(([, a]) => a && a.id === id).map(([k]) => k);

  /* ---------- 8. arayüz ---------- */
  P._v = null; P._L = null;
  const baglam = () => { try { const x = W.ctx(); return x && x.c ? {g: x.c.g, py: x.c.py, sy: x.s.sy} : null; } catch (z) { return null; } };
  const kartHTML = (ik, b, s, on, dis) => `<button type="button" class="yp613-sec" ${dis ? 'disabled' : ''} onclick="${on}"><span class="yp613-ik" aria-hidden="true">${ik}</span><span><b>${b}</b><small>${s}</small></span></button>`;
  const SVG = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IK = {
    hazir: SVG('<path d="M4 5.5C6.5 4.5 9 4.5 12 6c3-1.5 5.5-1.5 8-.5v13c-2.5-1-5-1-8 .5-3-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>'),
    ekle: SVG('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/>'),
    yonet: SVG('<rect x="4" y="4" width="16" height="5" rx="1.5"/><rect x="4" y="11" width="16" height="5" rx="1.5"/><path d="M7 20h10"/>'),
    yukle: SVG('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>')
  };
  const durumMetni = (c) => {
    const a = P.aktif(c.g, c.py, c.sy), ar = W.ar(c.g, c.py, c.sy), hz = P.hazir(c.g, c.py, c.sy);
    if (a) return `Haftalık plan şu an <b>kendi yıllık planına</b> göre kurulu: “${e(a.ad)}”${a.dosya ? ` <small>(${e(a.dosya)})</small>` : ''} · ${e(gun(a.t))}.`;
    if (ar && ar.basis === 'yillik-plan' && hz) return `Haftalık plan şu an <b>hazır yıllık plana</b> göre kurulu${ar.edited ? ' (senin düzenlemelerinle)' : ''}.`;
    if (W.hasPlan(c.g, c.py, c.sy)) return 'Haftalık planı sen oluşturdun; şu an bir yıllık plana bağlı değil.';
    return 'Bu sınıf için henüz haftalık plan kurulmadı.';
  };
  P.ac = function (ekran) {
    const c = baglam(); if (!c) { UI.toast('Önce bir sınıf seç.'); return; }
    P._v = {ekran: ekran || 'ana', c};
    if (P._L) { P._L.refresh(); return P._L; }
    const L = P._L = UI.sheet({title: 'Yıllık plan', body: () => P.govde(), footer: () => P.alt(), onClose: () => { if (P._L === L) { P._L = null; P._v = null; } }});
    return L;
  };
  P.git = function (ekran, ek) { if (!P._v) return; Object.assign(P._v, {ekran, hata: ''}, ek || {}); if (P._L) { P._L.refresh(); try { P._L.body.scrollTop = 0; } catch (x) {} } };
  P.govde = function () {
    const v = P._v; if (!v) return '';
    return `<div class="yp613">${({ana: P.anaHTML, ekle: P.ekleHTML, onizle: P.onizleHTML, esle: P.esleHTML, yonet: P.yonetHTML, uygula: P.uygulaHTML, sil: P.silHTML, adlandir: P.adHTML, geri: P.geriHTML}[v.ekran] || P.anaHTML)()}</div>`;
  };
  P.alt = function () {
    const v = P._v; if (!v) return '';
    const geri = (h) => `<button type="button" onclick="V62.OgYP.git('${h}')">Geri</button>`;
    switch (v.ekran) {
      case 'ekle': return `${geri(v.degistir ? 'yonet' : 'ana')}`;
      case 'esle': return `${geri('ekle')}<button type="button" class="p" onclick="V62.OgYP.esleUygula()">Önizlemeyi güncelle</button>`;
      case 'onizle': {
        if (v.salt) return `${geri('yonet')}<button type="button" class="p" onclick="V62.OgYP.uygulaHazirla({tur:'ogretmen',id:'${e(v.salt)}'})">Haftalık plana uygula…</button>`;
        const R = v.s && v.s.R; if (!R || !R.plan) return `${geri('ekle')}`;
        return `<button type="button" onclick="V62.OgYP.git('esle')">Sütunları düzelt</button><button type="button" onclick="V62.OgYP.kaydetTikla(false)">${v.degistir ? 'Planı değiştir' : 'Planı kaydet'}</button><button type="button" class="p" onclick="V62.OgYP.kaydetTikla(true)">Kaydet ve uygula…</button>`;
      }
      case 'yonet': return `${geri('ana')}<button type="button" class="p" onclick="V62.OgYP.git('ekle',{degistir:''})">Yeni plan ekle</button>`;
      case 'uygula': return `<button type="button" onclick="V62.OgYP.git('${v.donus || 'ana'}')">Vazgeç</button><button type="button" class="p" onclick="V62.OgYP.uygulaOnay()">${e(v.onayMetni || 'Evet, uygula')}</button>`;
      case 'adlandir': return `<button type="button" onclick="V62.OgYP.git('yonet')">Vazgeç</button><button type="button" class="p" onclick="V62.OgYP.adKaydet()">Kaydet</button>`;
      case 'geri': return `<button type="button" onclick="V62.OgYP.git('ana')">Vazgeç</button><button type="button" class="p" onclick="V62.OgYP.geriAlOnay()">Evet, önceki yerleşime dön</button>`;
      case 'sil': return `<button type="button" onclick="V62.OgYP.git('yonet')">Vazgeç</button><button type="button" class="p yp613-tehlike" onclick="V62.OgYP.silOnay()">Planı kitaplıktan sil</button>`;
      default: return `<button type="button" onclick="UI.close()">Kapat</button>`;
    }
  };
  const hata = () => (P._v && P._v.hata ? `<p class="yp613-hata" role="alert">${e(P._v.hata)}</p>` : '');

  P.anaHTML = function () {
    const c = P._v.c, hz = P.hazir(c.g, c.py, c.sy), n = P.liste().length, uy = P.liste().filter((p) => +p.g === +c.g && p.py === c.py && p.sy === c.sy).length, b = P.oku().onceki[anahtar(c.g, c.py, c.sy)];
    return `<p class="yp613-bas"><b>${c.g}. sınıf · ${e(PY(c.py))} · ${e(c.sy)}</b></p>
<p class="yp613-durum">${durumMetni(c)}</p>${hata()}
<div class="yp613-secler">
${kartHTML(IK.hazir, 'Hazır yıllık planı kullan', hz ? `Uygulamadaki çerçeve yıllık plan${hz.file ? ` (${e(hz.file)})` : ''}. Önce değişecek haftaları görürsün.` : 'Bu sınıf, program ve eğitim yılı için hazır plan yok.', "V62.OgYP.uygulaHazirla({tur:'hazir'})", !hz)}
${kartHTML(IK.ekle, 'Kendi yıllık planımı ekle', 'Telefon ya da tabletteki Excel (.xlsx) veya CSV dosyanı seç. Eklemek haftalık planını değiştirmez.', "V62.OgYP.git('ekle',{degistir:''})")}
${kartHTML(IK.yonet, 'Eklediğim planları yönet', n ? `${n} plan kayıtlı${uy ? ` · bu sınıf ve yıl için ${uy}` : ''}. Seç, değiştir, adlandır, sil.` : 'Henüz plan eklemedin.', "V62.OgYP.git('yonet')")}
</div>
${b ? `<p class="yp613-not">Son uygulamadan önceki haftalık yerleşimin saklı (${e(gun(b.t))}). <button type="button" class="ogw-lnk" onclick="V62.OgYP.git('geri')">Önceki yerleşime dön</button></p>` : ''}
<p class="yp613-not">Haftalık notların ve kazanım durumların yıllık plan değişince silinmez. Planlar yalnız bu cihazda saklanır; kişisel yedeğe girer.</p>`;
  };
  P.ekleHTML = function () {
    const v = P._v, p = v.degistir ? P.oku().planlar[v.degistir] : null;
    return `${p ? `<p class="yp613-bas"><b>“${e(p.ad)}” planını yeni dosyayla değiştir</b></p><p class="yp613-not">Yeni dosya önizlenir; kaydedince kitaplıktaki plan değişir. Haftalık planın, sen yeniden uygulayana kadar değişmez.</p>` : '<p class="yp613-bas"><b>Kendi yıllık planını ekle</b></p>'}
<label class="yp613-yukle"><input type="file" accept=".xlsx,.csv,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,application/vnd.ms-excel" onchange="V62.OgYP.dosyaSec(this)">
<span class="yp613-ik" aria-hidden="true">${IK.yukle}</span><b>${v.okunuyor ? 'Dosya okunuyor…' : 'Dosya seç'}</b><small>Excel (.xlsx) önerilir · CSV (.csv) de okunur · en çok 5 MB</small></label>
${hata()}
<ul class="yp613-lst">
<li>Dosya bu cihazda okunur; internete yüklenmez.</li>
<li>MEB çerçeve yıllık plan biçimindeki dosyalar (AY / HAFTA / DERS SAATİ / ÜNİTE / KONU / KAZANIM ya da ÖĞRENME ÇIKTILARI sütunları) kendiliğinden tanınır. Sütunlar farklıysa sonraki adımda eşleştirebilirsin.</li>
<li>Kaydetmeden önce sınıf, program, eğitim yılı ve bütün haftalar gösterilir. Okunamayan satırlar listelenir.</li>
<li>Eski Excel 97-2003 (.xls) dosyalarını önce .xlsx olarak kaydet.</li>
</ul>`;
  };
  P.dosyaSec = async function (inp) {
    const f = inp && inp.files && inp.files[0]; if (!f || !P._v) return;
    const v = P._v; v.okunuyor = true; v.hata = ''; P._L && P._L.refresh();
    try {
      if (f.size > P.ENBUYUK) throw new Error('Dosya çok büyük (en çok 5 MB). Yıllık plan dosyası olduğundan emin olun.');
      const buf = await f.arrayBuffer();
      const t = await P.tabloOku(buf, f.name);
      if (P._v !== v) return;
      v.okunuyor = false; v.T = t.T; v.dosya = f.name; v.tur = t.tur;
      const s = P.cozumle(t.T, f.name, null); s.dosya = f.name; s.tur = t.tur; v.s = s;
      v.k = P.tahmin(t.T); if (!v.k.g) v.k.g = v.c.g; if (!v.k.py) v.k.py = v.c.py; if (!v.k.sy) v.k.sy = v.c.sy;
      if (s.R.plan) { v.k.g = +s.R.g || v.k.g; v.k.py = s.R.py || v.k.py; v.k.sy = s.R.sy || v.k.sy; }   // dosya okunduysa sınıf/program/yıl okunan plandan
      const eskiAd = v.degistir && P.oku().planlar[v.degistir] ? P.oku().planlar[v.degistir].ad : '';
      if (!s.R.plan) { v.ekran = 'esle'; v.hata = ''; v.oto = s.R.hata || []; v.ad = eskiAd; } else { v.ekran = 'onizle'; v.salt = ''; v.ad = eskiAd || f.name.replace(/\.[^.]+$/, '') || s.R.plan.title; }
      v.onay = false;
    } catch (x) { v.okunuyor = false; v.hata = (x && x.message) || 'Dosya okunamadı.'; }
    P._L && P._L.refresh();
  };
  P.esleHTML = function () {
    const v = P._v, T = v.T, k = v.k || {}; if (!T) return '<p>Önce bir dosya seç.</p>';
    const ust8 = Math.min(T.maxR, Math.max(8, (k.bas || 0) + 3)), sut = Math.min(T.maxC, 12);
    const secS = (ad, val, bosAd) => `<select data-k="${ad}" onchange="V62.OgYP.esleDeg(this)"><option value="0">${bosAd || '—'}</option>${Array.from({length: T.maxC}, (_, i) => i + 1).map((c) => `<option value="${c}" ${+val === c ? 'selected' : ''}>${harf(c)}${k.bas && T.hucre(k.bas, c) ? ' · ' + e(String(T.hucre(k.bas, c)).replace(/\s+/g, ' ').slice(0, 28)) : ''}</option>`).join('')}</select>`;
    const y = +String(v.c.sy).slice(0, 4) || new Date().getFullYear(), yillar = [y - 1, y, y + 1].map((a) => a + '-' + (a + 1));
    if (k.sy && !yillar.includes(k.sy)) yillar.push(k.sy);
    return `<p class="yp613-bas"><b>Sütunları ve plan bilgilerini eşleştir</b> <small>${e(v.dosya || '')}</small></p>
${v.oto && v.oto.length ? `<div class="yp613-uy" role="alert"><b>Dosya kendiliğinden tanınamadı:</b><ul>${v.oto.map((x) => `<li>${e(x)}</li>`).join('')}</ul></div>` : ''}${hata()}
<div class="yp613-tb" role="region" aria-label="Dosyanın ilk satırları" tabindex="0"><table><thead><tr><th></th>${Array.from({length: sut}, (_, i) => `<th>${harf(i + 1)}</th>`).join('')}</tr></thead><tbody>${Array.from({length: ust8}, (_, i) => i + 1).map((r) => `<tr class="${r === +k.bas ? 'on' : ''}"><th>${r}</th>${Array.from({length: sut}, (_, j) => `<td>${e(String(T.hucre(r, j + 1)).replace(/\s+/g, ' ').slice(0, 40))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="yp613-esle">
<label>Başlık satırı<select data-k="bas" onchange="V62.OgYP.esleDeg(this)">${Array.from({length: Math.min(T.maxR, 20)}, (_, i) => i + 1).map((r) => `<option value="${r}" ${+k.bas === r ? 'selected' : ''}>${r}. satır</option>`).join('')}</select></label>
<label>Hafta <small>(zorunlu)</small>${secS('hafta', k.hafta)}</label>
<label>Tarih <small>(hafta sütununda tarih yoksa)</small>${secS('tarih', k.tarih, 'Hafta sütununda')}</label>
<label>Ders saati${secS('saat', k.saat)}</label>
<label>Ünite / tema <small>(zorunlu)</small>${secS('unite', k.unite)}</label>
<label>Konu${secS('konu', k.konu)}</label>
<label>Kazanım / öğrenme çıktısı <small>(zorunlu)</small>${secS('kaz', k.kaz)}</label>
<label>Açıklama / süreç bileşenleri${secS('ac', k.ac)}</label>
<label>Sınıf<select data-k="g" onchange="V62.OgYP.esleDeg(this)">${[4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => `<option value="${g}" ${+k.g === g ? 'selected' : ''}>${g}. sınıf</option>`).join('')}</select></label>
<label>Öğretim programı<select data-k="py" onchange="V62.OgYP.esleDeg(this)"><option value="2026" ${k.py === '2026' ? 'selected' : ''}>2026 Türkiye Yüzyılı Maarif Modeli (TYMM)</option><option value="2018" ${k.py === '2018' ? 'selected' : ''}>2018 programı</option></select></label>
<label>Eğitim yılı<select data-k="sy" onchange="V62.OgYP.esleDeg(this)">${yillar.map((x) => `<option ${k.sy === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
</div>
<p class="yp613-not">Kazanım kodları dosyadaki gibi okunur (2026: “DKAB.5.1.1.”; 2018: ünite numarası + kazanım numarası). 2018 ve 2026 programları karıştırılmaz: seçtiğin programda karşılığı olmayan kodlar önizlemede listelenir.</p>`;
  };
  P.esleDeg = function (el) { const v = P._v; if (!v) return; v.k = v.k || {}; const a = el.dataset.k; v.k[a] = (a === 'py' || a === 'sy') ? el.value : +el.value; if (a === 'bas') P._L && P._L.refresh(); };
  P.esleUygula = function () {
    const v = P._v; if (!v || !v.T) return; const k = v.k || {};
    if (!k.hafta || !k.unite || !k.kaz) { v.hata = 'Hafta, ünite ve kazanım sütunlarını seç.'; P._L && P._L.refresh(); return; }
    const s = P.cozumle(v.T, v.dosya, k); s.dosya = v.dosya; s.tur = v.tur; v.s = s; v.onay = false;
    if (!s.R.plan) { v.hata = (s.R.hata || ['Plan okunamadı.']).join(' '); P._L && P._L.refresh(); return; }
    v.ad = v.ad || s.R.plan.title; P.git('onizle', {salt: ''});
  };
  // önizleme (yeni dosya ya da kayıtlı plan)
  P.onizleHTML = function () {
    const v = P._v;
    let R, s, ad, kayitli = null;
    if (v.salt) { kayitli = P.oku().planlar[v.salt]; if (!kayitli) return '<p>Plan bulunamadı.</p>'; R = {plan: kayitli.plan, g: kayitli.g, py: kayitli.py, sy: kayitli.sy, ozet: kayitli.ozet, uyari: kayitli.uyari, hata: kayitli.hata}; s = kayitli; ad = kayitli.ad; }
    else { s = v.s; R = s && s.R; ad = v.ad; }
    if (!R || !R.plan) return '<p>Önizlenecek plan yok.</p>';
    const pl = R.plan, oz = R.ozet || {}, sorun = (R.hata || []).length + (s.okunamayan || []).length + (s.eslesmeyen || []).length + (s.takvimDisi || []).length;
    const sinifUyumsuz = !v.salt && (+R.g !== +v.c.g || R.py !== v.c.py || R.sy !== v.c.sy);
    const ad8 = (id) => { const o = Store.get('outcomes', id); return o ? W.short(o.code) : id; };
    return `${v.salt ? '' : `<label class="yp613-ad">Planın adı<input type="text" maxlength="80" value="${e(ad || '')}" oninput="V62.OgYP._v.ad=this.value"></label>`}
<dl class="yp613-bilgi">
<div><dt>Dosya</dt><dd>${e(s.dosya || pl.file || '')}${s.tur ? ` <small>(${e(s.tur)})</small>` : ''}</dd></div>
<div><dt>Sınıf</dt><dd>${e(R.g)}. sınıf</dd></div>
<div><dt>Program</dt><dd>${e(PY(R.py))}</dd></div>
<div><dt>Eğitim yılı</dt><dd>${e(R.sy)}</dd></div>
${kayitli ? `<div><dt>Eklenme</dt><dd>${e(gun(kayitli.t))}${kayitli.degisti ? ` · son değişiklik ${e(gun(kayitli.d))}` : ''}</dd></div>` : ''}
<div><dt>İçerik</dt><dd>${oz.hafta || pl.weeks.length} hafta · ${oz.kazanimli || 0} haftada kazanım · ${oz.kazanim || 0} kazanım${oz.tatil ? ` · ${oz.tatil} tatil` : ''}${oz.ozel ? ` · ${oz.ozel} özel hafta` : ''}</dd></div>
</dl>
${pl.title ? `<p class="yp613-not">Başlık: ${e(pl.title)}</p>` : ''}
${sinifUyumsuz ? `<p class="yp613-uy">Bu dosya <b>${e(R.g)}. sınıf · ${e(PY(R.py))} · ${e(R.sy)}</b> için. Şu an açık sınıf ${v.c.g}. sınıf · ${e(PY(v.c.py))} · ${e(v.c.sy)}. Kaydedebilirsin; uygulamak için ilgili sınıf ve yılı seçmen gerekir. Bilgiler yanlışsa “Sütunları düzelt”.</p>` : ''}
${sorun ? `<details class="yp613-uy" open><summary><b>Kontrol etmen gerekenler (${sorun})</b></summary>
${(R.hata || []).length ? `<p><b>Okunamayan haftalar</b> (plana alınmadı):</p><ul>${R.hata.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : ''}
${(s.okunamayan || []).length ? `<p><b>Hafta bilgisi olmayan dolu satırlar</b> (plana alınmadı):</p><ul>${s.okunamayan.slice(0, 30).map((x) => `<li>${e(x.r)}. satır: ${e(x.metin)}</li>`).join('')}${s.okunamayan.length > 30 ? `<li>… ve ${s.okunamayan.length - 30} satır daha</li>` : ''}</ul>` : ''}
${(s.eslesmeyen || []).length ? `<p><b>Uygulamada karşılığı bulunamayan kazanım kodları</b> (${e(PY(R.py))}; bu kazanımlar haftaya eklenmez, metinleri plan görünümünde kalır):</p><p class="yp613-kod">${s.eslesmeyen.map(e).join(', ')}</p>` : ''}
${(s.takvimDisi || []).length ? `<p><b>Eğitim yılı takviminde karşılığı olmayan haftalar:</b> ${s.takvimDisi.map((n) => n + '.').join(', ')} hafta. Takvim ayarını kontrol et.</p>` : ''}
</details>` : '<p class="yp613-ok">Bütün haftalar okundu; kazanım kodlarının hepsi uygulamada bulundu.</p>'}
${(R.uyari || []).filter((x) => !/karşılığı bulunmayan/.test(x)).length ? `<ul class="yp613-lst">${R.uyari.filter((x) => !/karşılığı bulunmayan/.test(x)).map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : ''}
<div class="yp613-hf" role="list" aria-label="Plandaki haftalar">${pl.weeks.map((w) => { const tw = W.weekOf(w.start); return `<div class="yp613-w${w.ozel ? ' oz' : ''}" role="listitem"><div class="yp613-wb"><b>${w.no}. hafta</b><small>${e(kisa(w.start))} – ${e(kisa(w.end))}${w.saat ? ` · ${e(w.saat)} saat` : ''}${tw ? '' : ' · takvimde yok'}</small></div>
${w.unite ? `<p><span>Ünite</span>${e(w.unite)}</p>` : ''}${w.konu && w.konu !== w.unite ? `<p><span>Konu</span>${e(w.konu)}</p>` : ''}
${w.oids.length ? w.oids.map((id, i) => `<p><span>${e(ad8(id))}</span>${e(w.kt[i] || '')}</p>`).join('') : `<p class="mut">${w.ozel ? 'Bu haftaya kazanım verilmemiş (özel hafta).' : 'Bu haftada eşleşen kazanım yok.'}</p>`}</div>`; }).join('')}
${(pl.hols || []).map((h) => `<div class="yp613-w tt" role="listitem"><div class="yp613-wb"><b>${e(h.label)}</b><small>${e(kisa(h.start))} – ${e(kisa(h.end))}</small></div></div>`).join('')}</div>
${!v.salt && sorun ? `<label class="yp613-onay"><input type="checkbox" ${v.onay ? 'checked' : ''} onchange="V62.OgYP._v.onay=this.checked"> Yukarıdaki okunamayan satırları ve eşleşmeyen kodları gördüm.</label>` : ''}${hata()}`;
  };
  P.kaydetTikla = function (uygula) {
    const v = P._v; if (!v || !v.s || !v.s.R || !v.s.R.plan) return;
    const s = v.s, sorun = (s.R.hata || []).length + (s.okunamayan || []).length + (s.eslesmeyen || []).length + (s.takvimDisi || []).length;
    if (sorun && !v.onay) { v.hata = 'Kaydetmeden önce “okunamayan satırları gördüm” kutusunu işaretle.'; P._L && P._L.refresh(); return; }
    const p = P.kaydet(s, v.ad, v.degistir || '');
    if (!p) { v.hata = 'Plan kaydedilemedi.'; P._L && P._L.refresh(); return; }
    UI.toast(v.degistir ? 'Plan değiştirildi. Haftalık planın değişmedi.' : 'Plan kaydedildi. Haftalık planın değişmedi.');
    v.degistir = ''; v.s = null; v.T = null;
    if (uygula) { v.c = baglam() || v.c; return P.uygulaHazirla({tur: 'ogretmen', id: p.id}, 'yonet'); }
    P.git('yonet');
  };
  P.yonetHTML = function () {
    const L = P.liste(), c = P._v.c;
    if (!L.length) return `<p class="yp613-bas"><b>Eklediğim planlar</b></p><p class="yp613-bos">Henüz yıllık plan dosyası eklemedin.</p>${hata()}`;
    return `<p class="yp613-bas"><b>Eklediğim planlar</b> <small>${L.length} plan</small></p>${hata()}
<ul class="yp613-pl">${L.map((p) => { const yer = P.kullanildigiYer(p.id), bu = +p.g === +c.g && p.py === c.py && p.sy === c.sy; return `<li class="${yer.length ? 'akt' : ''}">
<div class="yp613-pb"><b>${e(p.ad)}</b>${yer.length ? '<span class="yp613-rz">Haftalık planda kullanılıyor</span>' : ''}</div>
<small>${e(p.dosya)} · ${e(p.g)}. sınıf · ${e(PY(p.py))} · ${e(p.sy)}</small>
<small>Eklendi: ${e(gun(p.t))}${p.degisti ? ` · değiştirildi: ${e(gun(p.d))}` : ''} · ${(p.ozet && p.ozet.hafta) || p.plan.weeks.length} hafta${(p.okunamayan || []).length + (p.eslesmeyen || []).length ? ` · ${(p.okunamayan || []).length + (p.eslesmeyen || []).length} kontrol notu` : ''}</small>
<div class="yp613-pa"><button type="button" onclick="V62.OgYP.git('onizle',{salt:'${e(p.id)}'})">Önizle</button>
<button type="button" ${bu ? '' : 'disabled title="Bu planı uygulamak için ilgili sınıf ve eğitim yılını seç"'} onclick="V62.OgYP.uygulaHazirla({tur:'ogretmen',id:'${e(p.id)}'},'yonet')">${bu ? 'Haftalık plana uygula' : 'Başka sınıf/yıl'}</button>
<button type="button" onclick="V62.OgYP.git('adlandir',{adId:'${e(p.id)}'})">Yeniden adlandır</button>
<button type="button" onclick="V62.OgYP.git('ekle',{degistir:'${e(p.id)}'})">Yeni dosyayla değiştir</button>
<button type="button" class="yp613-tehlike" onclick="V62.OgYP.git('sil',{silId:'${e(p.id)}'})">Sil</button></div></li>`; }).join('')}</ul>
<p class="yp613-not">Bir planı silmek ya da değiştirmek haftalık planını değiştirmez; haftalık plan son uyguladığın hâliyle kalır.</p>`;
  };
  P.adHTML = function () {
    const p = P.oku().planlar[P._v.adId]; if (!p) return '<p>Plan bulunamadı.</p>';
    return `<p class="yp613-bas"><b>Planı yeniden adlandır</b></p><p class="yp613-not">${e(p.dosya)} · ${e(p.g)}. sınıf · ${e(PY(p.py))} · ${e(p.sy)}</p>
<label class="yp613-ad">Yeni ad<input id="yp613-ad" type="text" maxlength="80" value="${e(p.ad)}"></label>${hata()}`;
  };
  P.adKaydet = function () {
    const v = P._v, i = document.getElementById('yp613-ad'), ad = i ? i.value : '';
    if (!String(ad).trim()) { v.hata = 'Ad boş olamaz.'; P._L && P._L.refresh(); return; }
    if (P.adDegistir(v.adId, ad)) { UI.toast('Planın adı değiştirildi.'); P.git('yonet', {adId: ''}); }
  };
  P.silHTML = function () {
    const p = P.oku().planlar[P._v.silId]; if (!p) return '<p>Plan bulunamadı.</p>';
    const yer = P.kullanildigiYer(p.id);
    return `<p class="yp613-bas"><b>“${e(p.ad)}” silinsin mi?</b></p><p>${e(p.dosya)} · ${e(p.g)}. sınıf · ${e(PY(p.py))} · ${e(p.sy)}</p>
<p class="yp613-not">Plan yalnız kitaplıktan silinir. ${yer.length ? 'Bu plan şu an haftalık planında kullanılıyor; haftalık plan, notların ve kazanım durumların <b>değişmez</b> (son uygulanan hâli saklı kalır).' : 'Haftalık planın, notların ve kazanım durumların değişmez.'} Hazır yıllık plan silinmez.</p>${hata()}`;
  };
  P.silOnay = function () { const id = P._v && P._v.silId; if (id && P.sil(id)) { UI.toast('Plan kitaplıktan silindi.'); P.git('yonet', {silId: ''}); } };

  // uygulama önizlemesi: hangi haftalar değişecek, uyarılar, onay
  P.uygulaHazirla = function (kaynak, donus) {
    const v = P._v; if (!v) return;
    v.c = baglam() || v.c;
    let g = v.c.g, py = v.c.py, sy = v.c.sy, plan, ad;
    if (kaynak.tur === 'ogretmen') {
      const p = P.oku().planlar[kaynak.id]; if (!p) return;
      if (+p.g !== +g || p.py !== py || p.sy !== sy) { P.git('yonet', {hata: `Plan kaydedildi. Bu plan ${p.g}. sınıf · ${PY(p.py)} · ${p.sy} için; uygulamak için haftalık planda o sınıfı ve eğitim yılını seç.`}); return; }
      plan = p.plan; ad = `“${p.ad}”`;
    } else { plan = P.hazir(g, py, sy); ad = 'hazır yıllık plan'; if (!plan) { P.git('ana', {hata: 'Bu sınıf ve yıl için hazır yıllık plan yok.'}); return; } }
    v.kaynak = kaynak; v.donus = donus || 'ana'; v.onayMetni = `Evet, haftalık planı ${kaynak.tur === 'hazir' ? 'hazır plana' : 'bu plana'} göre kur`;
    v.F = P.fark(g, py, sy, plan); v.planAd = ad; v.plan = plan;
    P.git('uygula');
  };
  P.uygulaHTML = function () {
    const v = P._v, c = v.c, F = v.F || {degisen: []}, a = W.ar(c.g, c.py, c.sy), has = W.hasPlan(c.g, c.py, c.sy), n = Object.keys(F.yeni || {}).length;
    const kod = (L) => L.map((id) => { const o = Store.get('outcomes', id); return o ? W.short(o.code) : id; }).join(', ') || '—';
    const no = (n2) => W.no(c, c.sy, n2) || n2;
    return `<p class="yp613-bas"><b>${c.g}. sınıf · ${e(PY(c.py))} · ${e(c.sy)}</b></p>
<p>Haftalara kazanımlar ${e(v.planAd)} dağılımıyla yerleştirilecek: <b>${n}</b> haftada kazanım var.</p>
${F.degisen.length ? `<p><b>${F.degisen.length} haftada yerleşim değişecek.</b></p><div class="yp613-fk">${F.degisen.slice(0, 40).map((x) => `<div><b>Takvim haftası ${x}</b><small>Şimdi: ${e(kod(F.eski[x] || []))}</small><small>Sonra: ${e(kod(F.yeni[x] || []))}</small></div>`).join('')}${F.degisen.length > 40 ? `<p class="yp613-not">… ve ${F.degisen.length - 40} hafta daha</p>` : ''}</div>` : '<p class="yp613-ok">Kazanım yerleşimin bu planla zaten aynı.</p>'}
${has && (!a || a.edited) ? `<p class="yp613-uy"><b>Dikkat:</b> Bu sınıfın ${e(c.sy)} haftalık yerleşiminde senin yaptığın taşıma, ekleme ve çıkarmalar bu planın dağılımıyla değiştirilecek. Önceki yerleşim saklanır; “Önceki yerleşime dön” ile geri alabilirsin.</p>` : ''}
<ul class="yp613-lst"><li>Haftalık notların, kazanım durumların ve ders planların silinmez.</li><li>Diğer sınıfların planı değişmez.</li><li>Onaylamazsan hiçbir şey değişmez.</li></ul>${hata()}`;
  };
  P.uygulaOnay = function () {
    const v = P._v; if (!v || !v.kaynak) return;
    const r = P.uygula(v.c.g, v.c.py, v.c.sy, v.kaynak);
    if (!r.ok) { v.hata = r.neden; P._L && P._L.refresh(); return; }
    UI.close(); UI.toast(v.kaynak.tur === 'hazir' ? 'Haftalık plan hazır yıllık plana göre kuruldu.' : 'Haftalık plan kendi yıllık planına göre kuruldu.');
    try { W.render(true); } catch (x) {}
  };
  P.geriHTML = function () {
    const c = P._v.c, b = P.oku().onceki[anahtar(c.g, c.py, c.sy)];
    if (!b) return '<p>Saklı önceki yerleşim yok.</p>';
    return `<p class="yp613-bas"><b>Önceki haftalık yerleşime dön</b></p><p>${c.g}. sınıf · ${e(PY(c.py))} · ${e(c.sy)} haftalık yerleşimi, ${e(gun(b.t))} tarihindeki yıllık plan uygulamasından önceki hâline döner${b.aktif ? ` (“${e(b.aktif.ad)}” planı)` : ''}.</p>
<ul class="yp613-lst"><li>Notların, kazanım durumların ve ders planların değişmez.</li><li>Eklediğin plan dosyaları silinmez.</li></ul>${hata()}`;
  };
  P.geriAlOnay = function () {
    const c = P._v && P._v.c; if (!c) return;
    if (P.geriAl(c.g, c.py, c.sy)) { UI.close(); UI.toast('Önceki haftalık yerleşime dönüldü.'); try { W.render(true); } catch (x) {} }
    else { P._v.hata = 'Geri alınamadı.'; P._L && P._L.refresh(); }
  };

  /* ---------- 9. haftalık ekrana bağlama ---------- */
  W.regenSheet = function () { return P.ac('ana'); };
  const pn0 = W.planNote;
  W.planNote = function (c, sy) {
    const a = W.ar(c.g, c.py, sy), ak = P.aktif(c.g, c.py, sy);
    if (a && a.basis === 'yillik-plan' && ak) return `<p class="ogw-auto"><b>Kendi yıllık planına göre${a.edited ? ' · senin düzenlemelerinle' : ''}.</b> Haftalar “${e(ak.ad)}”${ak.dosya ? ` (${e(ak.dosya)})` : ''} planından dağıtıldı. <button class="ogw-lnk" onclick="OGRT.W.regenSheet()">Yıllık plan seçenekleri</button></p>`;
    return String(pn0.apply(this, arguments)).replace('>Yıllık plana göre oluştur</button>', '>Yıllık plan seçenekleri</button>');
  };
  const v0 = W.view;
  W.view = function () {
    let h = v0.apply(this, arguments);
    try {
      const btn = '<button class="ogw-lnk yp613-ac" onclick="OGRT.W.regenSheet()">Yıllık plan: hazır plan ya da kendi planın</button>';
      if (/<button class="ogw-lnk" onclick="OGRT\.W\.regenSheet\(\)">[^<]*<\/button>/.test(h)) h = h.replace(/<button class="ogw-lnk" onclick="OGRT\.W\.regenSheet\(\)">[^<]*<\/button>/, btn);
      else if (h.includes('<div class="ogw-foot">')) h = h.replace('<div class="ogw-foot">', '<div class="ogw-foot">' + btn);
    } catch (x) {}
    return h;
  };

  /* ---------- 10. Ayarlar › Verilerim: silinecekler metni ---------- */
  try {
    const A4 = V62.Ayar4;
    if (A4 && Array.isArray(A4.SILINIR)) {
      const i = A4.SILINIR.findIndex((x) => /^Öğretmen kayıtları/.test(x[0]));
      if (i >= 0) A4.SILINIR[i] = ['Öğretmen kayıtları (varsa)', 'Bu cihazdaki öğretmen planları, notları ve eklediğin yıllık plan dosyaları.'];
    }
  } catch (x) {}
})();
