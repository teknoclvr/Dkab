// Düzeltme listesini (iç belge) tek PDF yapar.
// node tools/duzeltme/liste_pdf.js  → docs/duzeltme/dkab-duzeltme-listesi.pdf
// Kaynak: docs/DUZELTME_LISTESI.md, docs/duzeltme/SORU_INCELEME.md, docs/duzeltme/TANIM_KAYNAKLARI.md (aynen);
// konu adları index.html'den. Belgeler değişince yeniden çalıştır; ilk sayfadaki özet (OZET) elle yazılır.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const KOK = path.resolve(__dirname, '../..');
const oku = (p) => fs.readFileSync(path.join(KOK, p), 'utf8');
const ac = require(path.join(KOK, 'tests/v51_3/ac513.js'));
const CIKTI = path.join(KOK, 'docs/duzeltme/dkab-duzeltme-listesi.pdf');

/* ---- konu adları ---- */
const html = ac(oku('index.html'));
const cur = JSON.parse(html.match(/<script[^>]*id="seed-curriculum"[^>]*>([\s\S]*?)<\/script>/)[1]);
const KONU = new Map();
(function gez(x) { if (Array.isArray(x)) x.forEach(gez); else if (x && typeof x === 'object') { if (typeof x.id === 'string' && /^TPC/.test(x.id) && x.title && !KONU.has(x.id)) KONU.set(x.id, x.title); Object.values(x).forEach(gez); } })(cur);
if (KONU.size < 150) throw new Error('konu adları okunamadı: ' + KONU.size);

/* ---- küçük markdown çevirici (bu belgelerde kullanılan biçimler) ---- */
const es = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ic = (s) => { const K = []; return es(s).replace(/`([^`]+)`/g, (_, c) => '\u0001' + (K.push(c) - 1) + '\u0002')
  .replace(/\*\*([\s\S]+?)\*\*/g, '<b>$1</b>').replace(/\u0001(\d+)\u0002/g, (_, i) => `<code>${K[i]}</code>`); };
function md(src, tasi) {
  const L = src.split('\n'), out = [], yig = []; let para = [];
  const pKapat = () => { if (para.length) { out.push(`<p>${para.map(ic).join('<br>')}</p>`); para = []; } };
  const lKapat = (n) => { while (yig.length && yig[yig.length - 1].n >= n) out.push(`</li></${yig.pop().t}>`); };
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; let m;
    if (!l.trim()) { pKapat(); if (!/^\s*(-|\d+\.)\s/.test(L[i + 1] || '')) lKapat(0); continue; }
    if ((m = l.match(/^(#{1,4}) (.*)/))) { pKapat(); lKapat(0); const d = Math.min(6, m[1].length + tasi); out.push(`<h${d}>${ic(m[2])}</h${d}>`); continue; }
    if (/^\|/.test(l)) { pKapat(); lKapat(0); const R = []; while (/^\|/.test(L[i] || '')) R.push(L[i++]); i--;
      const h = (r) => r.replace(/^\|\s?|\s?\|$/g, '').split(' | ').map((x) => ic(x.trim())); const b = h(R[0]);
      const g = R.slice(2).map(h); if (g.some((r) => r.length !== b.length)) throw new Error('tablo sütunu tutmuyor: ' + R[0]);
      out.push(`<table class="t${b.length}"><thead><tr>${b.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${g.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`); continue; }
    if ((m = l.match(/^(\s*)(-|(\d+)\.)\s+(.*)/))) { pKapat(); const n = m[1].length, t = m[3] ? 'ol' : 'ul'; const son = () => yig[yig.length - 1];
      while (yig.length && son().n > n) out.push(`</li></${yig.pop().t}>`);
      if (yig.length && son().n === n && son().t === t) out.push('</li>'); else { if (yig.length && son().n === n) out.push(`</li></${yig.pop().t}>`); yig.push({ n, t }); out.push(`<${t}>`); }
      out.push(`<li${m[3] ? ` value="${m[3]}"` : ''}>${ic(m[4])}`); continue; }
    if (yig.length) { out.push('<br>' + ic(l.trim())); continue; }
    para.push(l);
  }
  pKapat(); lKapat(0); return out.join('\n');
}

const OZET = [
  ['Merak Köşesi bildirimi', 'İzin yalnız ayarlardan açılıyordu. V62.22 ilk açılışta soruyor; gerçek telefonda denenecek.'],
  ['Zihin Sandığı nasıl oynanıyor, belli değil', 'İlk harfe, sonra son harfe dokunulacağı açık yazılacak.'],
  ['Büyük yazıda ekranlar bozuluyor', 'Ayarlar sekmeleri, Kavram Haritası, Zirve Yarışı, üst çubuk ve alt menü. Nedeni telefonun yazı boyutu ayarı.'],
  ['İpuçları kelimeyi anlatmıyor', 'Zihin Sandığı\'nda 90 ipucunun 29\'u (ör. “Hicret” → MEDİNE); Harf Halkası ve Beni Bul!\'da da var.'],
  ['Harf Avı\'nda ipucu yarıda kesiliyor', '477 ipucunun 143\'ü kesik. 14\'ünde cevap ipucunun içinde yazıyor.'],
  ['Doğru cevabı yanlış sayan oyunlar', '“Yardımlaşırız” yalnız Komşu kutusunda kabul ediliyor; ders kardeşler için de söylüyor. Benzerleri var.'],
  ['Yanlış ya da bozuk sorular', 'Anlamı ters olan soru, çözülemeyen gruplandırma, yarım cümleler, yazım hataları.'],
  ['Çok kolay sorular', '93 soru. Ayrıca 723 sorunun 493\'ünde doğru cevap en uzun şık.'],
  ['Zamanın İzinde yaş hatası', '“4–6 yaş” ekranda “6 yaş”, “6–8 yaş” ekranda “8 yaş” yazıyor.'],
  ['Notlarda tablolar eksik', '18 tablonun yalnız ilk 3 satırı çıkıyor; “Dört büyük ilahi kitap” notunda Kur\'an-ı Kerim yok.'],
  ['Öğrenciye üretim notu görünüyor', '54 konuda “kodlama gerekmiyor”, 15 konuda “doğrulanmalıdır” türü cümle; bazı oyunlarda da “Kaynak: …” satırı.'],
  ['Öğretmenin bakması gereken bilgiler', 'Hindistan nüfusu, Nepal\'in resmî dini, sünnet orucun kazası, merhamet ile şefkat farkı.'],
  ['Oyun görselleri canlansın (istek)', 'Her oyun kartı, oyunun nasıl oynandığını gösteren renkli ve hareketli küçük bir sahne olacak.'],
];
const FOTO = [['1-harf-tablosu', 'Zihin Sandığı: nasıl oynandığı yazmıyor (madde 2)'], ['2-ayarlar', 'Ayarlar: sekmeler üst üste (madde 3)'], ['3-kavram-haritasi', 'Kavram Haritası: yazılar üst üste (madde 4)'],
  ['4-zirve-yarisi', 'Zirve Yarışı: ekran yana kayıyor (madde 5)'], ['5-zihin-sandigi-ipucu', 'Zihin Sandığı: “Hicret” ipucu yetersiz (madde 8)'], ['6-harf-avi-kesik-ipucu', 'Harf Avı: ipucu yarıda kesiliyor (madde 10)'],
  ['7-oyun-dunyasi-kartlari', 'Oyun Dünyası: durağan, soluk görseller (madde 13)'], ['8-oyun-turleri-kartlari', 'Oyun türleri: yalnız simge var (madde 13)']];

const at = (s) => s.replace(/^# .*\n/, '');
const A = oku('docs/DUZELTME_LISTESI.md'), B = oku('docs/duzeltme/SORU_INCELEME.md'), C = oku('docs/duzeltme/TANIM_KAYNAKLARI.md');
const kod = new Map();
for (const m of (A + B + C).matchAll(/TPC(?:18)?-\d+-\d+-\d+[a-e]?/g)) if (KONU.has(m[0])) kod.set(m[0], KONU.get(m[0]));
const sira = (k) => { const m = k.match(/^TPC(18)?-(\d+)-(\d+)-(\d+)(\w?)/); return [+m[2], m[1] ? 1 : 0, +m[3], +m[4], m[5]]; };
const KOD = [...kod].sort((x, y) => { const a = sira(x[0]), b = sira(y[0]); for (let i = 0; i < 5; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; return 0; });

const YZ = 'tools/v62_5/yazi/';
const font = JSON.parse(oku(YZ + 'yazi.json')).map((f) => `@font-face{font-family:'${f.aile}';font-style:${f.stil};font-weight:${f.agirlik};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(KOK, YZ + f.dosya)).toString('base64')}) format('woff2');unicode-range:${f.unicodeRange}}`).join('\n');
const jpg = (a) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(KOK, 'docs/duzeltme', a + '.jpg')).toString('base64');

const sayfa = `<!doctype html><html lang="tr"><meta charset="utf-8"><title>Düzeltme listesi – Din Kültürü Öğrenme Platformu</title><style>${font}
@page{size:A4;margin:16mm 15mm 17mm}*{box-sizing:border-box}
body{margin:0;font:10pt/1.5 Inter,sans-serif;color:#1d2430}
h1,h2{font-family:Inter,sans-serif;font-weight:700;letter-spacing:-.01em;line-height:1.2}
h1{font-size:25pt;margin:0 0 3mm}h2{font-size:17pt;margin:0 0 4mm;padding-bottom:2mm;border-bottom:.6mm solid #1f5f56;break-before:page}
h3{font-size:12.5pt;margin:7mm 0 2mm;color:#1f5f56}h4{font-size:10.8pt;margin:5mm 0 1.5mm}h3,h4{break-after:avoid;line-height:1.3}
p{margin:0 0 2.5mm}ul,ol{margin:0 0 3mm;padding-left:5.5mm}ol{padding-left:7mm}li{margin:0 0 1.3mm}li>ul,li>ol{margin:1.2mm 0 1mm}ol>li{margin-bottom:3mm}
code{font:8.2pt/1.35 Inter,sans-serif;color:#5a4a1e;background:#f5f0e2;padding:.2mm 1mm;border-radius:1mm;overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse;font-size:8.6pt;line-height:1.4;margin:0 0 5mm;table-layout:fixed}
th{text-align:left;background:#1f5f56;color:#fff;padding:1.5mm 2mm;font-weight:600}td{padding:1.6mm 2mm;border-bottom:.2mm solid #d5dad8;vertical-align:top;overflow-wrap:anywhere}tr{break-inside:avoid}
.t4 th:nth-child(1){width:15%}.t4 th:nth-child(2){width:33%}.t4 th:nth-child(3){width:21%}
.t3 th:nth-child(1){width:17%}.t3 th:nth-child(3){width:19%}.t2 th:nth-child(1){width:20%}.t2 th:nth-child(2){width:80%}
table code{background:none;padding:0;font-size:8pt}
.gir{color:#4b5563;margin-bottom:6mm;font-size:10.5pt}
.oz{list-style:none;padding:0;margin:0 0 6mm;counter-reset:a}.oz li{counter-increment:a;display:grid;grid-template-columns:8mm 1fr;margin:0;padding:2mm 0;border-bottom:.2mm solid #d5dad8;break-inside:avoid}
.oz li:before{content:counter(a);font-weight:700;color:#1f5f56}.oz b{display:block}
.fo{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm 5mm}.fo figure{margin:0;break-inside:avoid}.fo img{width:100%;height:96mm;object-fit:contain;object-position:top;display:block}.fo figcaption{font-size:8.8pt;line-height:1.35;margin-top:2mm;text-align:center}
</style>
<h1>Düzeltme listesi</h1>
<p class="gir">Din Kültürü Öğrenme Platformu · V62.22 · 30 Aralık 2026<br>Kapalı testte bulunan hatalar ve istekler. Hiçbiri henüz düzeltilmedi.</p>
<ol class="oz">${OZET.map(([a, b]) => `<li><span><b>${es(a)}</b>${es(b)}</span></li>`).join('')}</ol>
<p><b>Bu dosyada:</b> 1. Ekran görüntüleri · 2. Ana liste · 3. Soru ve oyun incelemesi · 4. İpuçları için ders tanımları · 5. Kodlar hangi konu? (metindeki <code>TPC-…</code> kodlarının konu adları)<br>Metinde geçen “SORU_INCELEME.md” bu dosyanın 3., “TANIM_KAYNAKLARI.md” 4. bölümüdür. Küçük renkli yazılar bana lazım olan kod notlarıdır, atlayabilirsin.</p>
<h2>1. Ekran görüntüleri</h2><div class="fo">${FOTO.map(([a, b]) => `<figure><img src="${jpg(a)}"><figcaption>${es(b)}</figcaption></figure>`).join('')}</div>
<h2>2. Ana liste</h2>${md(at(A), 1)}
<h2>3. Soru ve oyun incelemesi</h2>${md(at(B), 1)}
<h2>4. İpuçları için ders tanımları</h2>${md(at(C), 1)}
<h2>5. Kodlar hangi konu?</h2><p>Kodun ilk sayısı sınıftır. <code>TPC18-</code> 2018 programı (4, 8 ve 12. sınıf), <code>TPC-</code> 2026 programıdır. Soru, kart ve oyun kodlarının içindeki sayılar da çoğunlukla aynı konuyu gösterir.</p>
<table class="t2"><thead><tr><th>Kod</th><th>Konu</th></tr></thead><tbody>${KOD.map(([k, v]) => `<tr><td><code>${k}</code></td><td>${sira(k)[0]}. sınıf · ${es(v)}</td></tr>`).join('')}</tbody></table></html>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(sayfa, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: CIKTI, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', outline: true, tagged: true,
    footerTemplate: '<div style="width:100%;font:7.5pt sans-serif;color:#6b7280;padding:0 15mm;display:flex;justify-content:space-between"><span>Düzeltme listesi · V62.22</span><span class="pageNumber"></span></div>' });
  await b.close(); console.log(CIKTI, KOD.length, 'konu kodu');
})();
