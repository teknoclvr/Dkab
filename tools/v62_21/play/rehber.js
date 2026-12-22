// Google Play adım adım rehberi: node tools/v62_21/play/rehber.js → docs/play/Google_Play_Adim_Adim.pdf
const {chromium} = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'rehber.html'));
  const out = path.resolve(__dirname, '..', '..', '..', 'docs', 'play', 'Google_Play_Adim_Adim.pdf');
  await p.pdf({path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'});
  await b.close(); console.log('✓', out);
})();
