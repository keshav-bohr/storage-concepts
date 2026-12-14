// Bundles the 3D code and puts it into ../index.html between the V3 markers. Run: npm install && node build.mjs
import {build} from 'esbuild';import {readFileSync,writeFileSync} from 'fs';
const here=new URL('.',import.meta.url).pathname,land=readFileSync(here+'land.txt','utf8').trim();
const r=await build({entryPoints:[here+'v3.js'],bundle:true,minify:true,format:'iife',target:'es2022',write:false,legalComments:'inline',nodePaths:[here+'node_modules'],define:{}});
const js=r.outputFiles[0].text.replace('__LAND__',land).replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--');
const f=here+'../index.html';let s=readFileSync(f,'utf8');
const put=(tag,body,o='/* ',c=' */')=>{const A=`${o}V3-${tag} start${c}`,B=`${o}V3-${tag} end${c}`,i=s.indexOf(A),j=s.indexOf(B);if(i<0||j<0)throw Error('marker '+tag);s=s.slice(0,i)+A+'\n'+body.trim()+'\n'+s.slice(j);};
put('css',readFileSync(here+'style.css','utf8'));put('topic',readFileSync(here+'topic.js','utf8'));put('js',js);
writeFileSync(f,s);console.log('3D code',Math.round(js.length/1024)+' KB, page',Math.round(s.length/1024)+' KB');
