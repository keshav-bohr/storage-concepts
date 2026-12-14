// Screenshots of the stage after each step. node test/shots.mjs <tab,tab> [all | 0,1,3] [width]
import P from 'puppeteer-core';import {mkdirSync} from 'fs';
const here=new URL('.',import.meta.url).pathname;mkdirSync(here+'out',{recursive:true});
const [tab,st,w]=[process.argv[2],process.argv[3],+(process.argv[4]||1360)];
const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});const p=await b.newPage();const e=[];p.on('pageerror',x=>e.push(x.message+' '+(x.stack||'').split('\n').slice(1,6).join(' < ')));p.on('console',m=>/error|warn/.test(m.type())&&e.push(m.text()));
const W=ms=>new Promise(r=>setTimeout(r,ms));
await p.setViewport({width:w,height:w<500?844:1000});if(process.env.SPEED)await p.evaluateOnNewDocument(()=>{});
for(const T of tab.split(',')){await p.goto('about:blank');await p.goto((process.env.U||'file://'+here+'../../index.html')+'#'+T);await W(900);if(process.env.SPEED)await p.evaluate(s=>{speed=+s;},process.env.SPEED);
const n=await p.evaluate(()=>plan(TOPICS[cur]).steps.length);const list=st&&st!=='all'?st.split(',').map(Number):[...Array(n+1).keys()];
const el=await p.$('#s3');
for(const i of list){if(i>0){await p.evaluate(i=>{goStep(i-1);},i);await p.waitForFunction(i=>P.i===i-1&&P.done,{timeout:25000},i).catch(()=>e.push('timeout '+T+' '+i));await W(450);}
await el.screenshot({path:`${here}out/${T}-${w<500?'m-':''}${String(i).padStart(2,'0')}.png`});}}
console.log(tab,'ERR',[...new Set(e)].slice(0,8));await b.close();
