// Shared 3D stage: renderer, camera, glow, labels, tweens and effects.
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const KIND={b:0x7ea6ff,r:0x35dcc8,w:0xff9650,p:0xa88bff,f:0xff3f5e,s:0x93a0b4,o:0x8fb0ff,o2:0x6f8be0,empty:0x56657c};
export const kind=k=>KIND[(k||'b').split(' ')[0]]??KIND.b;
export const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
export const out=k=>1-Math.pow(1-k,3);
const lerp=(a,b,k)=>a+(b-a)*k;
export const rnd=(a=1,b=0)=>b+Math.random()*(a-b);

/* ---- cached materials and geometries (never thrown away) ---- */
const keep=new Set(),mc=new Map(),gc=new Map();
const memo=(m,k,f)=>{if(!m.has(k)){const v=f();keep.add(v);m.set(k,v);}return m.get(k);};
export const std=(color,metalness=.5,roughness=.5,o={})=>memo(mc,['s',color,metalness,roughness,JSON.stringify(o)].join(),()=>new T.MeshStandardMaterial({color,metalness,roughness,...o}));
export const glow=(color,power=2.2,o={})=>memo(mc,['g',color,power,JSON.stringify(o)].join(),()=>{const m=new T.MeshBasicMaterial({color,...o});m.color.multiplyScalar(power);return m;});
export const glass=(color,opacity=.14)=>memo(mc,['t',color,opacity].join(),()=>new T.MeshStandardMaterial({color,metalness:.1,roughness:.15,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,emissive:color,emissiveIntensity:.12}));
export const boxG=(w,h,d,r=0)=>memo(gc,['b',w,h,d,r].map(x=>typeof x==='number'?+x.toFixed(4):x).join(),()=>r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d));
export const cylG=(r1,r2,h,n=24,open=false)=>memo(gc,['c',r1,r2,h,n,open].join(),()=>new T.CylinderGeometry(r1,r2,h,n,1,open));
export const mesh=(g,m,x=0,y=0,z=0,par)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=!m.transparent;if(par)par.add(o);return o;};
export const box=(w,h,d,m,x,y,z,par,r=0)=>mesh(boxG(w,h,d,r),m,x,y,z,par);
export const group=(x=0,y=0,z=0,par)=>{const g=new T.Group();g.position.set(x,y,z);if(par)par.add(g);return g;};
export const edges=(w,h,d,color,power=1.5,par)=>{const g=memo(gc,['e',w,h,d].map(x=>typeof x==='number'?+x.toFixed(3):x).join(),()=>new T.EdgesGeometry(new T.BoxGeometry(w,h,d)));const m=new T.LineBasicMaterial({color,transparent:true});m.color.multiplyScalar(power);const l=new T.LineSegments(g,m);if(par)par.add(l);return l;};

/* ---- text and drawn textures ---- */
const FONT='"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif';
export function canvasTex(w,h,draw,cacheKey){const f=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};return cacheKey?memo(mc,'tex:'+cacheKey,f):f();}
const measure=document.createElement('canvas').getContext('2d');
// a flat text label; w and h are in world units, size is the letter height
export function text(s,{size=.36,color='#f2f6ff',weight=600,max=99,align='center',sub,subColor='#b9c6db',fit}={}){
  const R=Math.max(96,Math.min(1400,60/size)),lines=[[String(s??''),weight,size,color]];if(sub)lines.push([String(sub),500,size*.8,subColor]);
  const width=l=>{measure.font=`${l[1]} ${l[2]*R}px ${FONT}`;return measure.measureText(l[0]).width/R;};
  let w=Math.max(.05,...lines.map(width));const k=w>max?max/w:1;lines.forEach(l=>l[2]*=k);w=Math.max(.05,...lines.map(width));
  const h=lines.reduce((a,l)=>a+l[2]*1.28,0);
  const tx=canvasTex(Math.ceil((w+.1)*R),Math.ceil(h*R),(g,W)=>{let y=0;g.textAlign=align==='start'?'left':align==='end'?'right':'center';g.textBaseline='middle';const x=align==='start'?.05*R:align==='end'?W-.05*R:W/2;for(const l of lines){g.font=`${l[1]} ${l[2]*R}px ${FONT}`;g.fillStyle=l[3];g.fillText(l[0],x,(y+l[2]*.64)*R);y+=l[2]*1.28;}});
  const m=new T.Mesh(new T.PlaneGeometry(w+.1,h),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));m.renderOrder=5;m.tw=w+.1;m.th=h;return m;}

// camera position and target that fit a box [x0,x1,y0,y1,z0,z1] on the screen, whatever its shape
const fc=new T.PerspectiveCamera();
export function fit(cam,b,el=.55,az=0,pad=.9){fc.fov=cam.fov;fc.aspect=cam.aspect;fc.updateProjectionMatrix();const t=V((b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2),dir=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));const C=[];for(const x of[b[0],b[1]])for(const y of[b[2],b[3]])for(const z of[b[4],b[5]])C.push(V(x,y,z));let d=10;
  for(let n=0;n<14;n++){fc.position.copy(t).addScaledVector(dir,d);fc.lookAt(t);fc.updateMatrixWorld();let x0=9,x1=-9,y0=9,y1=-9;for(const c of C){const p=c.clone().project(fc);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}const h=d*Math.tan(fc.fov*Math.PI/360),r=V(1,0,0).applyQuaternion(fc.quaternion),u=V(0,1,0).applyQuaternion(fc.quaternion);t.addScaledVector(r,(x0+x1)/2*h*fc.aspect*.9).addScaledVector(u,(y0+y1)/2*h*.9);d*=1+(Math.max((x1-x0)/2,(y1-y0)/2)/pad-1)*.85;}
  return[t.clone().addScaledVector(dir,d),t];}
export class Stage{
  constructor(host,env){
    this.host=host;this.env=env;this.ticks=new Set();this.labels=new Set();this.t=0;
    const r=this.r=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',alpha:false});
    if(!r.capabilities.isWebGL2)throw new Error('no WebGL2');
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.05;
    r.domElement.setAttribute('aria-hidden','true');host.prepend(r.domElement);
    this.over=document.createElement('div');this.over.className='v3labels';this.over.setAttribute('aria-hidden','true');host.append(this.over);
    this.flashEl=document.createElement('div');this.flashEl.className='v3flash';host.append(this.flashEl);
    const s=this.scene=new T.Scene();s.background=canvasTex(8,256,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#05080f');G.addColorStop(.55,'#0c1526');G.addColorStop(1,'#0a101c');g.fillStyle=G;g.fillRect(0,0,w,h);},'bg');
    s.fog=new T.Fog(0x0a1120,40,95);
    const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.42;pm.dispose();
    this.cam=new T.PerspectiveCamera(35,16/9,.05,200);this.cp=V(0,14,14);this.ct=V();this.orb={a:0,e:0,ta:0,te:0,px:0,tpx:0};
    const key=this.key=new T.DirectionalLight(0xe6eeff,1.9);key.position.set(-7,16,9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-15,right:15,top:11,bottom:-11,near:1,far:45});key.shadow.bias=-.0006;key.shadow.normalBias=.02;key.shadow.radius=4;s.add(key,key.target);
    const rim=new T.DirectionalLight(0x5f8dff,.9);rim.position.set(11,9,-10);s.add(rim);
    const warm=new T.DirectionalLight(0xffb27a,.5);warm.position.set(-12,4,-6);s.add(warm);
    this.root=group(0,0,0,s);
    const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});
    this.comp=new EffectComposer(r,rt);this.comp.addPass(new RenderPass(s,this.cam));this.bloom=new UnrealBloomPass(new T.Vector2(4,4),.42,.45,1.25);this.comp.addPass(this.bloom);this.comp.addPass(new OutputPass());
    this.ro=new ResizeObserver(()=>this.size());this.ro.observe(host);this.size();
    this.vis=true;new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;this.kick();}).observe(host);
    document.addEventListener('visibilitychange',()=>this.kick());
    r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();env.lost&&env.lost();});
    this.drag();this.on=false;this.slow=0;
  }
  size(){const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,this.low?1:2);this.r.setPixelRatio(d);this.r.setSize(w,h);this.comp.setPixelRatio(d);this.comp.setSize(w,h);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.narrow=w<620;this.resized&&this.resized();}
  drag(){const c=this.r.domElement;let p=null;c.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY,this.orb.ta,this.orb.te,this.orb.tpx];c.setPointerCapture(e.pointerId);});
    c.addEventListener('pointermove',e=>{if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(this.narrow&&this.pan)this.orb.tpx=T.MathUtils.clamp(p[4]-dx*.03,-12,12);else{this.orb.ta=T.MathUtils.clamp(p[2]-dx*.006,-1.2,1.2);if(e.pointerType==='mouse')this.orb.te=T.MathUtils.clamp(p[3]+dy*.004,-.5,.5);}});
    for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>p=null);c.addEventListener('dblclick',()=>this.unorbit());}
  unorbit(){this.orb.ta=this.orb.te=this.orb.tpx=0;}
  start(){this.on=true;this.kick();}
  stop(){this.on=false;}
  kick(){if(this.raf||!this.on||!this.vis||document.hidden)return;let last=performance.now();const f=n=>{if(!this.on||!this.vis||document.hidden){this.raf=0;return;}this.raf=requestAnimationFrame(f);const ms=Math.max(0,n-last);last=n;this.watch(ms);this.frame(Math.min(.05,ms/1000));};this.raf=requestAnimationFrame(f);}
  // on a slow computer, lower the quality instead of stuttering
  watch(ms){if(this.low>1||ms>400)return;this.slow=this.slow*.97+ms*.03;if(this.slow>38&&(this.warm=(this.warm||0)+1)>60){this.warm=0;this.slow=16;this.low=(this.low||0)+1;if(this.low>1){this.bloom.enabled=false;this.key.castShadow=false;}this.size();}}
  frame(dt){const still=this.env.paused();if(!still)this.t+=dt*this.env.speed();const t=this.t;
    if(!still)for(const f of[...this.ticks])f(t,dt*this.env.speed());
    const o=this.orb;o.a=lerp(o.a,o.ta,.12);o.e=lerp(o.e,o.te,.12);o.px=lerp(o.px,o.tpx,.15);
    const d=this.cp.clone().sub(this.ct),sp=new T.Spherical().setFromVector3(d);const sway=this.env.reduced?0:Math.sin(t*.35)*.018*(this.sway??1);
    sp.theta+=o.a+sway;sp.phi=T.MathUtils.clamp(sp.phi-o.e+(this.env.reduced?0:Math.sin(t*.27)*.008),.05,Math.PI*.94);
    const ct=this.ct.clone();ct.x+=o.px;this.cam.position.setFromSpherical(sp).add(ct);this.cam.lookAt(ct);
    const dist=sp.radius,nr=Math.max(.0004,dist*.02);if(Math.abs(nr-this.cam.near)/nr>.1){this.cam.near=nr;this.cam.far=Math.max(140,dist*8);this.cam.updateProjectionMatrix();}
    this.comp.render(dt);this.place();}
  // put the labels over their objects; labels that would overlap move up
  place(){const w=this.host.clientWidth,h=this.host.clientHeight,v=V(),A=[];for(const l of this.labels){l.at.updateWorldMatrix(true,false);v.setFromMatrixPosition(l.at.matrixWorld).project(this.cam);const hide=!l.o||v.z>1||Math.abs(v.x)>1.05||Math.abs(v.y)>1.05;l.el.style.opacity=hide?0:1;if(hide)continue;if(l.txt!==l.el.textContent){l.txt=l.el.textContent;l.w=l.el.offsetWidth;l.h=l.el.offsetHeight;}A.push([l,Math.min(w-l.w/2-6,Math.max(l.w/2+6,(v.x+1)/2*w)),(1-v.y)/2*h]);}
    A.sort((a,b)=>b[2]-a[2]);const done=[];for(const[l,x,y0]of A){let y=y0;for(const[m,mx,my]of done)if(Math.abs(mx-x)<(m.w+l.w)/2+4&&y>my-m.h-4&&y-l.h<my+4)y=my-m.h-5;y=Math.max(l.h+4,y);const want=y-y0;l.dy=l.dy==null?want:l.dy+(want-l.dy)*.2;done.push([l,x,y]);l.el.style.transform=`translate(${x.toFixed(1)}px,${(y0+l.dy).toFixed(1)}px) translate(-50%,-100%)`;}}
  // throw away everything on the stage
  clear(){this.ticks.clear();for(const l of this.labels)l.el.remove();this.labels.clear();this.kill(this.root);this.root=group(0,0,0,this.scene);this.unorbit();this.sway=1;this.pan=false;this.flashEl.style.opacity=0;this.scene.fog.near=40;this.scene.fog.far=95;}
  kill(o){o.traverse(x=>{if(x.geometry&&!keep.has(x.geometry))x.geometry.dispose();for(const m of[].concat(x.material||[]))if(!keep.has(m)){if(m.map&&!keep.has(m.map))m.map.dispose();m.dispose();}});o.removeFromParent();}

  /* ---- tools used by every scene; c is the page's animation context ---- */
  tools(c){const S=this,fr=(ms,f)=>c.frames(ms,f);const go=f=>{if(!c.instant)f().catch(c.swallow);};
    const t={c,S,root:S.root,wait:ms=>c.wait(ms),all:(...p)=>Promise.all(p),fr,
      cut(p,to){S.cp.copy(p);S.ct.copy(to);},
      fly(p,to,ms=1500,arc=0){if(c.instant||S.env.reduced){S.cp.copy(p);S.ct.copy(to);return Promise.resolve();}const a=S.cp.clone(),b=S.ct.clone();return fr(ms,k=>{k=ease(k);S.cp.lerpVectors(a,p,k);S.cp.y+=Math.sin(k*Math.PI)*arc;S.ct.lerpVectors(b,to,k);});},
      to(o,x,y,z,ms=800,lift=0){if(c.instant||S.env.reduced){o.position.set(x,y,z);return Promise.resolve();}const a=o.position.clone();return fr(ms,k=>{k=ease(k);o.position.set(lerp(a.x,x,k),lerp(a.y,y,k)+Math.sin(k*Math.PI)*lift,lerp(a.z,z,k));});},
      turn(o,x,y,z,ms=800){const a=o.rotation.clone();if(c.instant||S.env.reduced){o.rotation.set(x,y,z);return Promise.resolve();}return fr(ms,k=>{k=ease(k);o.rotation.set(lerp(a.x,x,k),lerp(a.y,y,k),lerp(a.z,z,k));});},
      size(o,s,ms=500){const a=o.scale.x;if(c.instant||S.env.reduced){o.scale.setScalar(s);return Promise.resolve();}return fr(ms,k=>o.scale.setScalar(Math.max(.0001,lerp(a,s,out(k)))));},
      tick(f){S.ticks.add(f);return()=>S.ticks.delete(f);},
      label(at,s,{sub,k='b',dy=0,show=true}={}){const a=at.isVector3?group(at.x,at.y,at.z,S.root):group(0,dy,0,at);const e=document.createElement('div');e.className='v3label k-'+k;const b=document.createElement('b');b.textContent=s;e.append(b);if(sub){const i=document.createElement('span');i.textContent=sub;e.append(i);}S.over.append(e);const l={el:e,at:a,o:show?1:0,set(x,y){b.textContent=x;if(y!=null){let i=e.querySelector('span');if(!i){i=document.createElement('span');e.append(i);}i.textContent=y;}},off(){S.labels.delete(l);e.remove();a.removeFromParent();}};S.labels.add(l);return l;},
      flash(color='#dff1ff',ms=420,peak=.9){if(c.instant||S.env.reduced)return Promise.resolve();S.flashEl.style.background=`radial-gradient(circle,${color},transparent 78%)`;return fr(ms,k=>S.flashEl.style.opacity=peak*(1-k));},
      ring(p,color=KIND.r,r=1.6,ms=700){go(async()=>{const m=new T.Mesh(new T.RingGeometry(.93,1,56),new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));m.material.color.multiplyScalar(2);m.rotation.x=-Math.PI/2;m.position.copy(p);m.position.y+=.03;S.root.add(m);try{await fr(ms,k=>{m.scale.setScalar(.05+r*out(k));m.material.opacity=(1-k)*.9;});}finally{S.kill(m);}});},
      burst(p,color=KIND.r,{n=26,sp=2.4,ms=800,g=-2,size=.09,up=1}={}){if(S.env.reduced)return;go(async()=>{const G=new T.BufferGeometry(),a=new Float32Array(n*3),v=[];for(let i=0;i<n;i++){const th=rnd(6.283),u=rnd(1,-.2);v.push([Math.cos(th)*sp*rnd(1,.3),u*sp*.8*up,Math.sin(th)*sp*rnd(1,.3)]);a.set([p.x,p.y,p.z],i*3);}G.setAttribute('position',new T.BufferAttribute(a,3));const m=new T.PointsMaterial({color,size,map:dot(),transparent:true,depthWrite:false,blending:T.AdditiveBlending});m.color.multiplyScalar(2.4);const o=new T.Points(G,m);o.frustumCulled=false;S.root.add(o);try{await fr(ms,k=>{const s=k*ms/1000;for(let i=0;i<n;i++)a.set([p.x+v[i][0]*s,p.y+v[i][1]*s+g*s*s/2,p.z+v[i][2]*s],i*3);G.attributes.position.needsUpdate=true;m.opacity=1-k;});}finally{S.kill(o);}});},
      smoke(p,n=7,ms=2200,r=1){if(S.env.reduced)return;go(async()=>{const A=[];for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:dot(),color:0x67728a,transparent:true,opacity:0,depthWrite:false}));m.d=[rnd(r,-r)*.5,rnd(r,-r)*.4,rnd(.35)];S.root.add(m);A.push(m);}try{await fr(ms,k=>A.forEach(m=>{const q=Math.max(0,Math.min(1,(k-m.d[2])/(1-m.d[2])));m.position.set(p.x+m.d[0]*(1+q),p.y+q*2.2*r,p.z+m.d[1]);m.scale.setScalar((.3+q*1.5)*r);m.material.opacity=.34*Math.sin(q*Math.PI);}));}finally{A.forEach(m=>S.kill(m));}});},
      boom(p,r=1){t.burst(p,0xff7a3c,{n:60,sp:4.2*r,ms:1000,g:-6,size:.11*r});t.burst(p,0xffe0a0,{n:24,sp:2.2*r,ms:600,size:.16*r});t.ring(p,KIND.f,3.2*r,900);t.smoke(p,9,2600,r);},
      // glowing packet along world points; calls hit() at the end
      async shot(pts,{color=KIND.r,ms=900,size=.12,label,trail=14,arc=0}={}){if(c.instant)return;const q=pts.map(p=>p.isVector3?p:V(...p));let C;if(q.length<3){const m=q[0].clone().lerp(q[1],.5);m.y+=arc;C=new T.QuadraticBezierCurve3(q[0],m,q[1]);}else C=new T.CatmullRomCurve3(q,false,'catmullrom',.08);const g=group(0,0,0,S.root);const core=mesh(memo(gc,'ico',()=>new T.IcosahedronGeometry(1,2)),glow(color,2.6),0,0,0,g);core.scale.setScalar(size);core.castShadow=false;
        const halo=new T.Sprite(new T.SpriteMaterial({map:dot(),color,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));halo.scale.setScalar(size*7);g.add(halo);if(label){const l=text(label,{size:Math.max(.2,size*2.3),weight:600});const sp=new T.Sprite(new T.SpriteMaterial({map:l.material.map,transparent:true,depthTest:false,depthWrite:false}));sp.scale.set(l.tw,l.th,1);sp.position.y=size*2+l.th*.6;sp.renderOrder=9;l.geometry.dispose();l.material.dispose();g.add(sp);}
        const n=S.env.reduced?0:trail,a=new Float32Array(n*3),G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(a,3));const tm=new T.PointsMaterial({color,size:size*1.5,map:dot(),transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending});const tr=new T.Points(G,tm);tr.frustumCulled=false;S.root.add(tr);
        try{await fr(S.env.reduced?10:ms,k=>{const u=k<1?Math.min(1,Math.max(0,ease(k)*.55+k*.45)):1;C.getPointAt(u,g.position);for(let i=0;i<n;i++){const p=C.getPointAt(Math.max(0,u-(i+1)*.013));a.set([p.x,p.y,p.z],i*3);}G.attributes.position.needsUpdate=true;});}finally{S.kill(g);S.kill(tr);}},
    };return t;}
}
let dotT;export const dot=()=>dotT||(dotT=canvasTex(64,64,(g)=>{const G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'rgba(255,255,255,1)');G.addColorStop(.3,'rgba(255,255,255,.7)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.fillRect(0,0,64,64);},'dot'));
export {T,memo,gc,mc,lerp,keep};
