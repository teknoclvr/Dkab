// V62.9 içerik havuzu envanteri: node tools/v62_9/envanter.js <html> [çıktı.json]
// Uygulamanın kendi kurallarıyla (Store, V38.ED, V45.KD) sayar; boş/eksik kayıtları listeler. Cihazdaki editör kararları YOK (temiz cihaz).
const {chromium} = require('playwright'); const fs = require('fs'), path = require('path');
const F = path.resolve(process.argv[2] || 'index.html'), OUT = process.argv[3];
(async () => {
  const br = await chromium.launch(); const c = await br.newContext(); const p = await c.newPage();
  await c.route('https://dkab.test/**', (r) => r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: fs.readFileSync(F)}));
  await c.route(/^https?:\/\/(?!dkab\.test)/, (r) => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('dk-rehber517', JSON.stringify({v: 1, otomatik: false})); } catch (e) {} });
  await p.goto('https://dkab.test/'); await p.waitForFunction(() => typeof Store !== 'undefined' && typeof V38 !== 'undefined' && V38.ED, null, {timeout: 60000}); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => {
    const ED = V38.ED, o = {koleksiyon: {}, sorunlu: [], toplam: 0};
    const bos = (v) => v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
    const eksik = (c, r) => {
      const n = [];
      if (c === 'topics') { if (bos(r.title)) n.push('başlık yok'); if (bos(r.sections)) n.push('anlatım bölümü yok'); }
      if (c === 'questions') { if (bos(r.text)) n.push('soru metni yok'); if (r.options !== undefined && bos(r.options)) n.push('seçenek yok'); if (bos(r.answer) && r.answer !== 0) n.push('cevap yok'); if (Array.isArray(r.options) && typeof r.answer === 'number' && !(r.answer >= 0 && r.answer < r.options.length)) n.push('cevap seçenek dışında'); }
      if (c === 'flashcards') { if (bos(r.question)) n.push('ön yüz yok'); if (bos(r.answer)) n.push('arka yüz yok'); }
      if (c === 'outcomeLinks') { if (!Store.get('outcomes', r.outcomeId)) n.push('kazanım bulunamadı'); }
      if (c !== 'outcomeLinks' && c !== 'topics' && r.topicId && !Store.get('topics', r.topicId)) n.push('konu bulunamadı');
      return n;
    };
    ED.COLS.forEach((c) => {
      const L = Store.all(c), k = {toplam: L.length, status: {}, kuyruk: {}, kd: {}, eksik: 0, kaynaksiz: 0};
      L.forEach((r) => {
        k.status[r.status || '(yok)'] = (k.status[r.status || '(yok)'] || 0) + 1;
        const q = ED.cat(c, r) || 'kuyrukta değil'; k.kuyruk[q] = (k.kuyruk[q] || 0) + 1;
        let kd = ''; try { kd = c === 'topics' ? (() => { const x = V45.KD.konu(r); return x ? (x.C ? 'C içeriyor' : 'A/B') : '-'; })() : (V45.KD.kayit(c, r) || {}).kat || '-'; } catch (e) { kd = 'hata'; }
        k.kd[kd] = (k.kd[kd] || 0) + 1;
        if (ED.needSrc(c, r)) k.kaynaksiz++;
        const e = eksik(c, r); if (e.length) { k.eksik++; o.sorunlu.push({c, id: r.id, status: r.status, neden: e, baslik: String(ED.title(c, r)).slice(0, 90)}); }
      });
      o.koleksiyon[c] = k; o.toplam += L.length;
    });
    o.counts = ED.counts();
    return o;
  });
  console.log(JSON.stringify(Object.assign({}, R, {sorunlu: R.sorunlu.length}), null, 1));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
  await br.close();
})();
