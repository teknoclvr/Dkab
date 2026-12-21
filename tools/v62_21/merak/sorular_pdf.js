// DKAB Merak Köşesi soru havuzunu PDF olarak yazar (iç belge; uygulamaya girmez).
// node tools/v62_21/merak/sorular_pdf.js [--onizle]
//  → docs/merak/dkab-merak-kosesi-sorulari-v62.21.pdf
// Havuz: index.html içindeki <script id="seed-merak627"> (uygulamanın kullandığı blok, aynen).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const KOK = path.resolve(__dirname, '../../..');
const CIKTI = path.join(KOK, 'docs/merak/dkab-merak-kosesi-sorulari-v62.21.pdf');
const h = fs.readFileSync(path.join(KOK, 'index.html'), 'utf8');
const m = h.match(/<script[^>]*id="seed-merak627"[^>]*>([\s\S]*?)<\/script>/);
if (!m) throw new Error('seed-merak627 bulunamadı');
const H = JSON.parse(m[1]);
const L = H.liste;
const es = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KUC = new Set(['ve', 'ile', 'ya', 'da', 'de', 'ki', 'mi', 'için']);
const bas = (s) => {
  if (!s) return '';
  if (s !== s.toLocaleUpperCase('tr-TR')) return s; // zaten düzgün yazılmış
  return s.toLocaleLowerCase('tr-TR').split(/(\s+)/).map((w, i) => KUC.has(w) && i ? w :
    w.replace(/^([(“"]?)(\p{L})/u, (a, b, c) => b + c.toLocaleUpperCase('tr-TR'))).join('');
};

// Yazı tipleri (OFL, depoda)
const YZ = path.join(KOK, 'tools/v62_5/yazi');
const fontCSS = JSON.parse(fs.readFileSync(path.join(YZ, 'yazi.json'), 'utf8')).map((f) =>
  `@font-face{font-family:'${f.aile}';font-style:${f.stil};font-weight:${f.agirlik};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(YZ, f.dosya)).toString('base64')}) format('woff2');unicode-range:${f.unicodeRange}}`).join('\n');

// Gruplama: sınıf → ünite (ilk görünüş sırası korunur, ünite içinde günlük sıra)
const SIRA = ['4. Sınıf','5. Sınıf','6. Sınıf','7. Sınıf','8. Sınıf','9. Sınıf','10. Sınıf','11. Sınıf','12. Sınıf','Genel Bilgi'];
const gun = new Map(L.map((x, i) => [x.id, i + 1]));
const gruplar = SIRA.map((sl) => {
  const xs = L.filter((x) => x.sl === sl);
  const un = new Map();
  for (const x of xs) {
    const u = x.k && x.k.tur === 'sd' ? 'Sureler ve Dualar' : (x.k && x.k.unite) || 'Ünite bilgisi yok';
    if (!un.has(u)) un.set(u, []);
    un.get(u).push(x);
  }
  return { sl, xs, un };
}).filter((g) => g.xs.length);

let no = 0;
const kart = (x) => {
  no++;
  const k = x.k || {};
  const yay = x.y === 1;
  const prog = x.py === '2018' ? '2018 programı' : x.py === '2026' ? 'TYMM 2026' : '';
  const yer = k.tur === 'sd'
    ? `${es(k.ayet || k.sure || '')}`
    : `${es(bas(k.konu))}${x.h ? ' › ' + es(x.h) : ''}`;
  const kay = k.tur === 'sd'
    ? `${es(k.pdf || '')}`
    : `${es(k.kitap || '')}${prog ? ' · ' + prog : ''}`;
  return `<article class="q${yay ? '' : ' yok'}">
  <div class="ust"><span class="no">${no}</span><span class="id">${es(x.id)}</span><span class="alan">${es(x.a)}</span><span class="gun">Sıra ${gun.get(x.id)}</span>${yay ? '' : '<span class="dur">Yayında değil</span>'}</div>
  <h3>${es(x.s)}</h3>
  <div class="cvp">${x.c.map((c) => `<p>${es(c)}</p>`).join('')}</div>
  <div class="alt"><span><b>Konu:</b> ${yer}</span><span><b>Kaynak:</b> ${kay}</span></div>
  ${yay ? '' : `<div class="neden"><b>Neden yayında değil:</b> ${es((x.sorun || []).join('; ') || 'Kaynakta veri bulunmuyor.')}</div>`}
</article>`;
};

const yayinda = L.filter((x) => x.y === 1).length;
const alanSay = {};
L.forEach((x) => { alanSay[x.a] = (alanSay[x.a] || 0) + 1; });
const ozet = gruplar.map((g) => `<tr><td>${g.sl}</td><td>${g.xs.length}</td><td>${g.xs.filter((x) => x.y === 1).length}</td><td>${g.un.size}</td></tr>`).join('');
const alanTab = Object.entries(alanSay).sort((a, b) => b[1] - a[1]).map(([a, n]) => `<tr><td>${es(a)}</td><td>${n}</td></tr>`).join('');

const govde = gruplar.map((g) => `<section class="sinif">
  <h2><span>${g.sl}</span><small>${g.xs.length} soru</small></h2>
  ${[...g.un].map(([u, xs]) => `<div class="unite"><h4>${es(bas(u))}</h4>${xs.map(kart).join('')}</div>`).join('')}
</section>`).join('');

const tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>DKAB Merak Köşesi Soruları</title><style>
${fontCSS}
@page{size:A4;margin:16mm 15mm 16mm 15mm}
*{box-sizing:border-box}
body{margin:0;font-family:Inter,sans-serif;color:#22303f;font-size:9.6pt;line-height:1.45}
.kapak{height:262mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always;padding:0 6mm}
.kapak .ust1{font-size:10pt;letter-spacing:.16em;text-transform:uppercase;color:#a7761c;font-weight:700}
.kapak h1{font-family:Literata,serif;font-size:34pt;line-height:1.1;margin:8mm 0 4mm;color:#173250}
.kapak .alt1{font-size:12pt;color:#4b5b6b;max-width:150mm}
.kapak .cizgi{width:40mm;height:2px;background:#c9a24a;margin:10mm 0}
.kapak .bilgi{font-size:10pt;color:#4b5b6b}
.kapak .bilgi b{color:#173250}
.sayilar{display:flex;gap:6mm;margin:8mm 0 0}
.sayilar div{border:1px solid #e2d6b8;border-radius:3mm;padding:4mm 6mm;background:#fbf7ec}
.sayilar b{display:block;font-family:Literata,serif;font-size:22pt;color:#173250}
.sayilar span{font-size:9pt;color:#6b5a33}
.giris{page-break-after:always}
.giris h2{font-family:Literata,serif;font-size:17pt;color:#173250;margin:0 0 4mm}
.giris p{margin:0 0 3mm;max-width:165mm}
table{border-collapse:collapse;width:100%;margin:2mm 0 6mm;font-size:9pt}
th,td{border-bottom:1px solid #e3e7ec;padding:1.6mm 2.4mm;text-align:left}
th{background:#f1f4f7;color:#173250}
td:not(:first-child),th:not(:first-child){text-align:right}
.iki{display:flex;gap:8mm}.iki>div{flex:1}
.sinif h2{font-family:Literata,serif;font-size:18pt;color:#fff;background:#173250;margin:0 0 4mm;padding:3mm 5mm;border-radius:2.5mm;display:flex;justify-content:space-between;align-items:baseline;page-break-after:avoid}
.sinif h2 small{font-family:Inter,sans-serif;font-size:9.5pt;color:#e7cf8f;font-weight:600}
.sinif{page-break-before:always}
.unite h4{font-size:10.5pt;color:#a7761c;margin:5mm 0 2.5mm;padding-bottom:1mm;border-bottom:1.5px solid #ecdcb4;page-break-after:avoid}
.q{border:1px solid #e3e7ec;border-left:3px solid #c9a24a;border-radius:2mm;padding:2.6mm 3.6mm;margin:0 0 2.6mm;page-break-inside:avoid;background:#fff}
.q.yok{border-left-color:#b9482f;background:#fdf6f4}
.ust{display:flex;gap:2.5mm;align-items:center;font-size:7.8pt;color:#6b7785;margin-bottom:1mm}
.ust .no{background:#173250;color:#fff;border-radius:1.2mm;padding:.2mm 1.6mm;font-weight:700}
.ust .id{font-weight:600;color:#173250}
.ust .alan{background:#f4ecd6;color:#7a5a17;border-radius:1.2mm;padding:.2mm 1.6mm}
.ust .gun{margin-left:auto}
.ust .dur{background:#b9482f;color:#fff;border-radius:1.2mm;padding:.2mm 1.6mm;font-weight:700}
.q h3{font-family:Literata,serif;font-size:11pt;line-height:1.35;margin:0 0 1.4mm;color:#173250;font-weight:600}
.cvp p{margin:0 0 1mm}
.alt{display:flex;flex-direction:column;gap:.4mm;font-size:7.8pt;color:#6b7785;margin-top:1.4mm;border-top:1px dashed #e3e7ec;padding-top:1.2mm}
.alt b{color:#4b5b6b}
.neden{font-size:8pt;color:#8a3220;margin-top:1mm}
</style></head><body>
<div class="kapak">
  <div class="ust1">Din Kültürü Öğrenme Platformu · V62.21</div>
  <h1>DKAB Merak Köşesi<br>Soru ve Cevapları</h1>
  <div class="alt1">Uygulamanın her gün bir soru gösterdiği Merak Köşesi'nin bütün soru havuzu. Cevaplar ders kitabı anlatımından ya da Sureler ve Dualar metninden birebir alınmış parçalardır.</div>
  <div class="cizgi"></div>
  <div class="sayilar"><div><b>${L.length}</b><span>soru</span></div><div><b>${yayinda}</b><span>yayında</span></div><div><b>${L.length - yayinda}</b><span>yayında değil</span></div><div><b>${gruplar.length}</b><span>bölüm (4–12 + Genel)</span></div></div>
  <div class="cizgi"></div>
  <div class="bilgi"><b>Havuz sürümü:</b> ${es(H.surum || '')} · <b>Hazırlanma:</b> ${tarih}<br>İç çalışma belgesidir; öğrenci ekranı değildir.</div>
</div>
<div class="giris">
  <h2>Bu belge nasıl okunur?</h2>
  <p>Sorular sınıfa, sınıf içinde üniteye göre gruplandı. Her kartta: sıra numarası, soru kimliği (MK-…), alan, uygulamadaki <b>günlük sıra</b> (“Sıra N” = havuzun N. günü; havuz bitince başa döner), soru, cevap, konu ve kaynak bulunur.</p>
  <p>Kırmızı kenarlı kartlar uygulamada <b>gösterilmeyen</b> sorulardır; nedenleri kartın altında yazılıdır (derleme denetimi yayınlamadı).</p>
  <p>Kaynak sayfa aralıkları derlemenin otomatik eşleştirmesine dayanır (sözcük kökü örtüşmesi); anlam doğrulaması değildir.</p>
  <div class="iki"><div><h2 style="font-size:13pt">Sınıflara göre</h2><table><tr><th>Bölüm</th><th>Soru</th><th>Yayında</th><th>Ünite</th></tr>${ozet}</table></div>
  <div><h2 style="font-size:13pt">Alanlara göre</h2><table><tr><th>Alan</th><th>Soru</th></tr>${alanTab}</table></div></div>
</div>
${govde}
</body></html>`;

(async () => {
  fs.mkdirSync(path.dirname(CIKTI), { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: CIKTI, format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;font:7pt Arial,sans-serif;color:#8a96a3;padding:0 15mm;display:flex;justify-content:space-between"><span>DKAB Merak Köşesi · Soru ve Cevaplar · V62.21</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
    margin: { top: '14mm', bottom: '16mm', left: '15mm', right: '15mm' } });
  await b.close();
  console.log('yazıldı', CIKTI, 'soru', L.length, 'kart', no);
})();
