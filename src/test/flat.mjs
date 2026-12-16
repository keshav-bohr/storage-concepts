// Flat (2D) view of one tab after its last step, at desktop and phone width. node test/flat.mjs <tab>
import P from 'puppeteer-core';const here=new URL('.',import.meta.url).pathname;const T=process.argv[2];
const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const e=[];
for(const w of[1360,390]){const p=await b.newPage();p.on('pageerror',x=>e.push(x.message));await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('view','2d')}catch{}});await p.setViewport({width:w,height:w<500?844:1000});
await p.goto('file://'+here+'../../index.html#'+T);await new Promise(r=>setTimeout(r,900));
for(const i of[3,9]){await p.evaluate(i=>{speed=8;goStep(i)},i);await p.waitForFunction(i=>P.i===i&&P.done,{timeout:30000},i).catch(()=>e.push('timeout '+i));await new Promise(r=>setTimeout(r,300));
const el=await p.$('#stage svg, svg.stage, #stage')||await p.$('svg');await el.screenshot({path:`${here}out/flat-${T}-${w}-${i}.png`});}
console.log(w,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth));}
console.log('ERR',e);await b.close();
