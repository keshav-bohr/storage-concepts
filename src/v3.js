// Entry point: connects the 3D stage to the page. Everything is created the first time it is needed.
import {Stage,V,ease,T} from './engine.js';
import {makeBoard} from './board.js';
import {TOURS,SHOTS,HERO,CUTS,makeKit} from './cine.js';
let S=null;
const V3=window.V3={TOURS,HERO,CUTS,
  ok(host,env){if(S)return true;if(V3.bad)return false;try{S=new Stage(host,env);V3.S=S;return true;}catch(e){V3.bad=true;return false;}},
  on(){S.start();},off(){if(S)S.stop();},
  wipe(){S.clear();},
  // a guided tour (core ideas)
  async tour(c,id){S.clear();const k=makeKit(c,S);await TOURS[id].init(k);S.resized=null;return k;},
  // the real hardware before a walkthrough starts
  async hero(c,id){S.clear();S.resized=null;const k=makeKit(c,S);const was=c.instant;c.instant=true;await SHOTS[HERO[id]||'front'](k);c.instant=was;return k;},
  // fly into the hardware; the diagram table is found inside
  async dive(c,k){const b=k.s&&k.s.box,g=k.s&&k.s.g;if(!b&&!g)return;if(S.env.reduced)return;const p=b?k.at(b,V(0,.1,0)):V();const d=S.cp.clone().sub(p);const a=S.cp.clone(),t=S.ct.clone(),e=p.clone().add(d.multiplyScalar(.1));const fov=S.cam.fov;await Promise.all([c.frames(850,u=>{const q=u*u*u;S.cp.lerpVectors(a,e,q);S.ct.lerpVectors(t,p,Math.min(1,u*1.5));S.flashEl.style.background='radial-gradient(circle,#e8f4ff,#4f8dff 60%,#0b1a38)';S.flashEl.style.opacity=Math.max(0,(u-.62)/.38);})].map(x=>x));},
  board(c,id){S.clear();return makeBoard(c,S,id);},
  async arrive(c,w){const[p,q]=w.view(true);S.ct.copy(q);if(S.env.reduced){S.cp.copy(p);S.flashEl.style.opacity=0;return;}const a=q.clone().add(p.clone().sub(q).multiplyScalar(.45));await c.frames(800,u=>{S.flashEl.style.opacity=Math.max(0,1-u*2.2);S.cp.lerpVectors(a,p,1-Math.pow(1-u,3));});},
  // short look at the real thing, then back to the table
  async cut(c,name){if(c.instant||S.env.reduced)return;const keep={root:S.root,ticks:S.ticks,labels:S.labels,cp:S.cp.clone(),ct:S.ct.clone(),sway:S.sway,pan:S.pan,res:S.resized};const fade=async(a,b,ms)=>c.frames(ms,u=>{S.flashEl.style.background='#070c17';S.flashEl.style.opacity=a+(b-a)*u;});
    await fade(0,1,180);S.root.removeFromParent();S.ticks=new Set();S.labels=new Set();S.root=new T.Group();S.scene.add(S.root);S.unorbit();S.resized=null;S.stash=keep;const k=makeKit(c,S);
    const inn=fade(1,0,320).catch(c.swallow);await SHOTS[name](k);await inn;
    await fade(0,1,220);for(const l of S.labels)l.el.remove();S.kill(S.root);Object.assign(S,{root:keep.root,ticks:keep.ticks,labels:keep.labels,sway:keep.sway,pan:keep.pan,resized:keep.res,stash:null});S.scene.add(S.root);S.scene.fog.near=40;S.scene.fog.far=95;S.cp.copy(keep.cp);S.ct.copy(keep.ct);S.resized&&S.resized();await fade(1,0,260);},
};
const clear=Stage.prototype.clear;Stage.prototype.clear=function(){if(this.stash){const s=this.stash;this.stash=null;this.kill(s.root);}clear.call(this);};
