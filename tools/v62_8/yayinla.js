#!/usr/bin/env node
/* V62.8 merkezi içerik yayını — editörün bilgisayarında çalışır (imza anahtarı burada; uygulamada ve depoda YOK).

   Kullanım (depo kökünden):
     node tools/v62_8/yayinla.js istek.json --anahtar /güvenli/yer/icerik628_ozel.pem
         Uygulamanın “Yayın isteğini indir” dosyasını denetler (uygulamanın kendisiyle AYNI denetim + daha sıkı), imzalar,
         icerik/v/<n>.json ve icerik/manifest.json yazar. Hata varsa hiçbir dosya yazılmaz.
     node tools/v62_8/yayinla.js geri-istegi.json --anahtar …   (ya da: --geri <n>)
         Sürüm n'nin içeriğini YENİ bir sürüm olarak yeniden yayınlar (sürüm numarası hep artar; eski sürümler silinmez).
     node tools/v62_8/yayinla.js --dogrula            icerik/ klasörünü denetler (imza, özet, sürüm zinciri)
     node tools/v62_8/yayinla.js --anahtar-uret <dosya.pem>   yeni anahtar çifti; GENEL anahtarı tools/v62_8/icerik_ayar.json'a
                                                           ekleyip uygulamayı yeniden derlemek gerekir.
   Seçenekler: --klasor <icerik klasörü> (varsayılan <depo>/icerik), --html <uygulama html> (varsayılan <depo>/index.html),
               --ayar <icerik_ayar.json>, --not "açıklama".
   Yayın: icerik/ klasörünü GitHub Pages'in yayınladığı dala gönder (git add icerik && git commit && git push). */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const KOK = path.resolve(__dirname, '..', '..');
const D = require('./v628_denetim.js');
const ac = require(path.join(KOK, 'tests', 'v51_3', 'ac513.js'));

const arg = process.argv.slice(2), sec = (a, v) => { const i = arg.indexOf(a); return i >= 0 ? (arg[i + 1] || '') : v; };
const KLASOR = path.resolve(sec('--klasor', path.join(KOK, 'icerik')));
const HTML = path.resolve(sec('--html', path.join(KOK, 'index.html')));
const AYAR = path.resolve(sec('--ayar', path.join(__dirname, 'icerik_ayar.json')));
const dur = (m) => { console.error('YAYIN DURDU: ' + m); process.exit(2); };
const sha = (s) => crypto.createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const okuJ = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

if (arg.includes('--anahtar-uret')) {
  const f = sec('--anahtar-uret'); if (!f) dur('dosya adı ver');
  if (fs.existsSync(f)) dur('dosya zaten var: ' + f);
  const {privateKey, publicKey} = crypto.generateKeyPairSync('ec', {namedCurve: 'P-256'});
  fs.writeFileSync(f, privateKey.export({type: 'pkcs8', format: 'pem'}), {mode: 0o600});
  const j = publicKey.export({format: 'jwk'}), kid = crypto.createHash('sha256').update(j.x + j.y).digest('hex').slice(0, 12);
  console.log('Özel anahtar yazıldı (GİZLİ tut, yedekle, depoya koyma): ' + f);
  console.log('GENEL anahtar (icerik_ayar.json › anahtarlar listesine ekle, sonra uygulamayı yeniden derle):');
  console.log(JSON.stringify({kty: j.kty, crv: j.crv, x: j.x, y: j.y, kid}));
  process.exit(0);
}

const ayar = okuJ(AYAR);
const genel = new Map((ayar.anahtarlar || []).map((a) => [a.kid, a]));
const imzaDogrula = (man) => {
  const j = genel.get(man.anahtar); if (!j) return false;
  const k = crypto.createPublicKey({key: {kty: 'EC', crv: 'P-256', x: j.x, y: j.y}, format: 'jwk'});
  return crypto.verify('sha256', Buffer.from(man.govde, 'utf8'), {key: k, dsaEncoding: 'ieee-p1363'}, Buffer.from(man.imza, 'base64'));
};
const manOku = () => { const f = path.join(KLASOR, 'manifest.json'); if (!fs.existsSync(f)) return null; const m = okuJ(f); if (!imzaDogrula(m)) dur('mevcut manifest imzası doğrulanamadı (yanlış anahtar ya da değiştirilmiş dosya)'); return {m, g: JSON.parse(m.govde)}; };
const paketOku = (n, g) => {
  const f = path.join(KLASOR, 'v', n + '.json'); if (!fs.existsSync(f)) dur('paket yok: v/' + n + '.json');
  const t = fs.readFileSync(f, 'utf8'); if (g && sha(t) !== g.sha256) dur('v/' + n + '.json özeti manifestle tutmuyor');
  const p = JSON.parse(t); if (p.tur !== 'dkab-icerik-paketi' || p.surum !== n) dur('v/' + n + '.json biçimi'); return {p, t};
};

if (arg.includes('--dogrula')) {
  const r = manOku(); if (!r) { console.log('icerik/manifest.json yok: henüz yayın yapılmamış.'); process.exit(0); }
  const {g} = r; paketOku(g.surum, g);
  const S = (g.gecmis || []).map((x) => x.surum);
  for (let i = 1; i < S.length; i++) if (!(S[i - 1] > S[i])) dur('geçmişte sürüm sırası bozuk');
  (g.gecmis || []).forEach((x) => { if (!fs.existsSync(path.join(KLASOR, 'v', x.surum + '.json'))) dur('geçmişteki sürüm dosyası eksik: v/' + x.surum + '.json'); if (x.sha256) paketOku(x.surum, x); });
  console.log('Tamam: imza geçerli, yayında sürüm ' + g.surum + ' (' + g.adet + ' kayıt), geçmişte ' + S.length + ' sürüm.');
  process.exit(0);
}

/* ---------- uygulamanın içerik havuzu (denetim için) ---------- */
const h = ac(fs.readFileSync(HTML, 'utf8'));
const CUR = JSON.parse(/<script type="application\/json" id="seed-curriculum">([\s\S]*?)<\/script>/.exec(h)[1]);
const HAVUZ = {topics: CUR.topicsV2, questions: CUR.questionsV2, flashcards: CUR.flashcardsV2, outcomeLinks: CUR.outcomeLinks, units: CUR.units, outcomes: CUR.outcomes};
const IDX = {}; Object.entries(HAVUZ).forEach(([c, L]) => { IDX[c] = new Map((L || []).map((x) => [x.id, x])); });
// SEED bloğundaki birkaç satır içi kayıt (base(sınıf,…), id, topicId)
const sb = h.slice(h.indexOf('const SEED={'), h.indexOf('const CUR=JSON.parse'));
for (const m of sb.matchAll(/\{\.\.\.base\((\d+),[A-Z]+\),id:"([^"]+)"([^\n]*)/g)) {
  const c = m[2].startsWith('Q-') ? 'questions' : m[2].startsWith('FC-') ? 'flashcards' : m[2].startsWith('TPC') ? 'topics' : null; if (!c) continue;
  const t = /topicId:"([^"]+)"/.exec(m[3]); if (!IDX[c].has(m[2])) IDX[c].set(m[2], {id: m[2], grade: +m[1], topicId: t ? t[1] : null, sourceIds: ['satir-ici']});
}
const ctxTaban = (c, id) => (IDX[c] && IDX[c].get(id)) || null;

/* ---------- istek ---------- */
let ist = null, geri = sec('--geri', null);
const dosya = arg.find((a, i) => !a.startsWith('--') && !(i > 0 && ['--anahtar', '--klasor', '--html', '--ayar', '--geri', '--not'].includes(arg[i - 1])));
if (dosya) { ist = okuJ(dosya); if (!ist || ist.tur !== 'dkab-icerik-istegi' || ist.v !== 1) dur('istek dosyası tanınmıyor'); if (ist.islem === 'geri') geri = String(ist.geri); }
if (!ist && geri == null) dur('istek dosyası ya da --geri <n> ver (yardım: dosyanın başındaki açıklama)');
const anahtarF = sec('--anahtar', ''); if (!anahtarF || !fs.existsSync(anahtarF)) dur('--anahtar ile özel anahtar dosyasını ver');
const ozel = crypto.createPrivateKey(fs.readFileSync(anahtarF, 'utf8'));
const pj = crypto.createPublicKey(ozel).export({format: 'jwk'}), kid = crypto.createHash('sha256').update(pj.x + pj.y).digest('hex').slice(0, 12);
if (!genel.has(kid)) dur('bu özel anahtarın genel anahtarı uygulamada (icerik_ayar.json) yok; öğrenciler paketi kabul etmez');

const onc = manOku(), simdi = onc ? onc.g.surum : 0;
const oncekiKayitlar = onc ? paketOku(simdi, onc.g).p.kayitlar : [];
if (ist && ist.taban && ist.taban.surum !== simdi) dur(`istek sürüm ${ist.taban.surum} üzerine hazırlanmış, yayında sürüm ${simdi} var. Editör telefonunda önce içeriği güncelleyip (Ayarlar › Verilerim › Şimdi denetle) isteği yeniden indirmeli.`);
let kayitlar, islem = 'yayin', kaldir = [], hedef = null;
if (geri != null) {
  hedef = +geri; if (!Number.isInteger(hedef) || hedef < 1 || hedef >= simdi) dur('geri alınacak sürüm geçersiz: ' + geri + ' (yayında ' + simdi + ')');
  const gg = (onc.g.gecmis || []).find((x) => x.surum === hedef); if (!gg) dur('sürüm ' + hedef + ' geçmişte yok');
  // geçmiş satırı paketin özetini taşır (V62.8 ilk sürümlerinde yoksa yalnız biçim denetlenir ve uyarılır)
  if (!gg.sha256) console.warn('uyarı: geçmişte sürüm ' + hedef + ' için özet yok; paket yalnız biçim olarak denetlendi');
  kayitlar = paketOku(hedef, gg.sha256 ? gg : null).p.kayitlar; islem = 'geri';
} else {
  kayitlar = ist.kayitlar; kaldir = ist.kaldir || [];
  if (!Array.isArray(kayitlar) || sha(D.kararli(kayitlar)) !== ist.sha256) dur('istek dosyasının özeti tutmuyor (dosya değişmiş ya da bozulmuş)');
}
const d = D.denetle(kayitlar, {taban: ctxTaban, var: (c, id) => !!ctxTaban(c, id), onceki: oncekiKayitlar, kaldir, islem});
d.uyari.slice(0, 20).forEach((x) => console.warn('uyarı:', x.cid, x.m));
if (d.hata.length) { d.hata.slice(0, 60).forEach((x) => console.error('HATA:', x.cid, x.m)); dur(d.hata.length + ' denetim hatası; hiçbir dosya yazılmadı.'); }

/* ---------- paket + manifest ---------- */
const surum = simdi + 1, t = new Date().toISOString();
const paket = {tur: 'dkab-icerik-paketi', v: 1, surum, tarih: t, onceki: simdi, islem, hedef: islem === 'geri' ? hedef : undefined, not: sec('--not', ''),
  aciklama: 'Din Kültürü ve Ahlak Bilgisi uygulaması merkezi eğitim içeriği. Kullanıcı verisi içermez.',
  ozet: d.ozet, degisim: d.degisim, kayitlar};
const metin = JSON.stringify(paket);
if (Buffer.byteLength(metin) > (ayar.enBuyukBayt || 3e6)) dur('paket çok büyük: ' + Buffer.byteLength(metin) + ' bayt');
const gecmis = [{surum, tarih: t, islem, hedef: islem === 'geri' ? hedef : undefined, sha256: sha(metin), boyut: Buffer.byteLength(metin), adet: kayitlar.length, eklenen: d.degisim.eklenen.length, duzenlenen: d.degisim.duzenlenen.length, kaldirilan: d.degisim.kaldirilan.length, not: sec('--not', '') || undefined}]
  .concat(onc ? onc.g.gecmis || [] : []).slice(0, 200);
const govde = JSON.stringify({surum, tarih: t, paket: 'v/' + surum + '.json', sha256: sha(metin), boyut: Buffer.byteLength(metin), adet: kayitlar.length, gecmis});
const imza = crypto.sign('sha256', Buffer.from(govde, 'utf8'), {key: ozel, dsaEncoding: 'ieee-p1363'}).toString('base64');
const man = {tur: 'dkab-icerik-manifest', v: 1, anahtar: kid, govde, imza};
if (!imzaDogrula(man)) dur('imza kendi denetiminden geçmedi');
fs.mkdirSync(path.join(KLASOR, 'v'), {recursive: true});
const pf = path.join(KLASOR, 'v', surum + '.json');
if (fs.existsSync(pf)) dur('v/' + surum + '.json zaten var; eski sürüm dosyası üzerine yazılmaz');
fs.writeFileSync(pf, metin);
fs.writeFileSync(path.join(KLASOR, 'manifest.json'), JSON.stringify(man, null, 1) + '\n');
console.log(`Yayın hazır: sürüm ${surum} (${islem === 'geri' ? 'sürüm ' + hedef + ' içeriğine geri dönüş' : 'yayın'}), ${kayitlar.length} kayıt · eklenen ${d.degisim.eklenen.length} · düzenlenen ${d.degisim.duzenlenen.length} · kaldırılan ${d.degisim.kaldirilan.length}`);
console.log('Şimdi icerik/ klasörünü barındırmaya gönder (GitHub Pages dalı). Öğrenciler bir sonraki denetimde alır.');
