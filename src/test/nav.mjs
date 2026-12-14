// The menu: section bands on wide screens, section buttons on phones. node test/nav.mjs
import P from 'puppeteer-core';
import {mkdirSync} from 'fs';
const here=new URL('.',import.meta.url).pathname;
mkdirSync(here+'out',{recursive:true});
const U=process.env.U||'file://'+here+'../../index.html';
const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage();
const e=[];
p.on('pageerror',x=>e.push(x.message));
const W=ms=>new Promise(r=>setTimeout(r,ms));
const state=()=>p.evaluate(()=>[$('title').textContent,document.querySelector('#secs [aria-current]').textContent,[...document.querySelectorAll('[role=tab]')].filter(x=>x.offsetWidth).length+' tabs',document.documentElement.scrollWidth]);
for(const c of ['light','dark']){
  await p.emulateMediaFeatures([{name:'prefers-color-scheme',value:c}]);
  for(const [w,h] of [[1280,820],[390,700]]){
    await p.setViewport({width:w,height:h});
    await p.goto('about:blank');
    await p.goto(U+'#f-ports');
    await W(900);
    await p.screenshot({path:`${here}out/nav-${w}-${c}.png`});
    if(c==='dark')continue;
    if(w<500){
      console.log(await state());
      for(let i=0;i<4;i++){await (await p.$$('#secs button'))[i].click();await W(300);console.log(await state());}
      await p.evaluate(()=>$('next').click());await W(300);console.log('next',await state());
      await p.click('#lookup');await W(300);console.log('look up',await state());
      console.log('selected tab in view',await p.evaluate(()=>{const r=document.querySelector('[aria-selected=true]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;}));
    }else{
      console.log('tabs hidden behind a band:',await p.evaluate(()=>TOPICS.filter((T,i)=>{show(i);const t=document.querySelector('[aria-selected=true]').getBoundingClientRect(),n=$('tabs').getBoundingClientRect();return !(t.top>=n.top+30&&t.bottom<=n.bottom);}).length));
    }
  }
}
console.log('ERR',e);
await b.close();
