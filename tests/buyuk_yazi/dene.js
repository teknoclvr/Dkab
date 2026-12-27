// Büyük yazıda dört hatalı ekran (ayar, zirve, harita, avi) — önce yap.py. node tests/buyuk_yazi/dene.js <1|1.3|1.6|1.8> [genişlik]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'.cikti'),Z=process.argv[2],W=+(process.argv[3]||360);
const srv=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(fs.readFileSync(path.join(D,'z'+Z+'.html')))}).listen(0);
const bek=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();
async function ac(mod){const c=await b.newContext({viewport:{width:W,height:710},deviceScaleFactor:1.5,isMobile:true,hasTouch:true,locale:'tr-TR'});
 await c.addInitScript(mod=>{const L={'dk-lite':'1','dk-theme':'light','dk-ptema43':'gunduz','dk-rehber517':'{"v":1,"otomatik":false}','dk-deneyim39':JSON.stringify({son:mod,hatirla:true}),'dk-ilerleme39':'{"ipucu40":1}','dk-gorunum54':'{"v":1,"altin":1}','dk-profil53':'{"v":1,"h":{"misafir":{"takma":"Elif","sinif":4,"t":1}}}'};for(const k in L)localStorage.setItem(k,L[k]);
 setInterval(()=>{if(window.V61&&V61.Odul)V61.Odul.kutla=()=>{}},5)},mod);
 const p=await c.newPage();p.on('pageerror',e=>console.log('HATA',e.message));await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(2300);return p}
const olc=p=>p.evaluate(()=>{const v=visualViewport,s=document.scrollingElement;return `icerik ${s.scrollWidth} / ekran ${s.clientWidth} innerW ${innerWidth} vv ${Math.round(v.width)} x${v.scale.toFixed(2)}`});
const cek=async(p,ad)=>{await p.screenshot({path:D+`/g_${ad}_${Z}.png`});console.log(Z,ad,await olc(p))};
const e=(p,k)=>p.evaluate(k=>(0,eval)('(async()=>{'+k+'})')(),k);
const is=[
async()=>{const p=await ac('normal');await e(p,"go('ayar47');G.at='hareket';V47.Ayar.sekme()");await bek(600);await cek(p,'ayar');
  const o=await p.evaluate(()=>[...document.querySelectorAll('.a47-sek button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.innerText));console.log('  tasan sekme:',o.join(', '))},
async()=>{const p=await ac('premium');await e(p,"V54.Oyun.git('zirve')");await bek(900);await cek(p,'zirve')},
async()=>{const p=await ac('premium');await e(p,"const c=Store.all('concepts').find(c=>c.term==='abdest');go('links',{lk:{tab:'harita'}});V34.sel&&V34.sel('concept',c.id)");await bek(1500);await e(p,"const h=document.querySelector('.kmph');if(h)h.scrollIntoView({block:'center'})");await bek(300);await cek(p,'harita');
  console.log('  ',await p.evaluate(()=>[...document.querySelectorAll('.kmph,.kmth,.kmn,.kmz-h')].filter(x=>x.scrollHeight>x.clientHeight+1).map(x=>x.className+':'+x.scrollHeight+'>'+x.clientHeight).slice(0,6).join(' | ')))},
async()=>{const p=await ac('premium');const id=await p.evaluate(()=>{const g=Store.all('games').find(g=>g.gameType==='wordsearch'&&/Surelerin bölümlerinden/.test(JSON.stringify(g)))||Store.all('games').find(g=>g.gameType==='wordsearch'&&g.grade==4);playGame(g.id);return g.id});await bek(1000);
  const bas=await p.evaluate(()=>{const b=[...document.querySelectorAll('#app button')].find(x=>/^(Başla|Oyna)/.test(x.innerText.trim()));if(b)b.click();return b&&b.innerText});await bek(900);
  console.log('  oyun',id,bas);
  const say=await p.evaluate(()=>{const g=document.getElementById('ws-grid');if(!g)return 'YOK';g.scrollIntoView({block:'center'});const r=g.getBoundingClientRect(),c=g.querySelector('.wsc').getBoundingClientRect();return `grid ${Math.round(r.left)}-${Math.round(r.right)} hucre ${c.width.toFixed(1)}x${c.height.toFixed(1)}`});await bek(300);console.log('  ',say);await cek(p,'avi');
  // gerçek dokunma
  const cdp=await p.context().newCDPSession(p);
  const yer=(r,c)=>p.evaluate(([r,c])=>{const q=document.querySelector(`#ws-grid .wsc[data-r="${r}"][data-c="${c}"]`).getBoundingClientRect();const x=q.left+q.width/2,y=q.top+q.height/2;const el=document.elementFromPoint(x,y);return {x,y,ust:el&&(el.className||el.tagName)}},[r,c]);
  const dok=async(a)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x,y:a.y}]});await bek(60);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await bek(200)};
  const pl=await p.evaluate(()=>GP.st.placed.map(p=>({...p,w:[...p.w].length})));console.log('  ',JSON.stringify(pl[0]));
  let ok=0;for(const x of pl.slice(0,7)){const dr=x.dr??(x.d&&x.d[0]),dc=x.dc??(x.d&&x.d[1]);const A=await yer(x.r,x.c),B=await yer(x.r+dr*(x.w-1),x.c+dc*(x.w-1));const n0=await p.evaluate(()=>Object.keys(GP.st.found).length);await dok(A);const s=await p.evaluate(()=>JSON.stringify(GP.st.sel));if(ok===0&&n0===0)await p.screenshot({path:D+`/g_avisec_${Z}.png`});await dok(B);const n1=await p.evaluate(()=>Object.keys(GP.st.found).length);if(n1>n0)ok++;else console.log('   bulunamadi',JSON.stringify(x),A.ust,B.ust,'sel',s,await p.evaluate(()=>document.getElementById('gx-msg').innerText))}
  console.log('  dokunarak bulunan',ok,'/',Math.min(7,pl.length))}
];
await Promise.all(is.map(f=>f().catch(x=>console.log('X',x.message.slice(0,300)))));await b.close();srv.close()})();
