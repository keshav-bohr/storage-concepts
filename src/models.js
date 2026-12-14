// Storage hardware drawn from code. 1 unit = 10 cm. Proportions follow IBM's hardware guides; the artwork is original and simplified.
import {T,V,KIND,kind,std,glow,glass,box,mesh,group,edges,cylG,boxG,canvasTex,memo,gc,mc,keep,text,rnd,dot} from './engine.js';

const M={
  black:()=>std(0x14171d,.55,.5),char:()=>std(0x22272f,.6,.45),steel:()=>std(0x7f8998,.8,.45),bright:()=>std(0x98a2b0,.8,.42),galv:()=>std(0x6d7684,.85,.42),
  pcb:()=>std(0x0d3b2c,.25,.6),pcbBlue:()=>std(0x10284a,.25,.6),chip:()=>std(0x0c0e12,.3,.38),gold:()=>std(0xd8a748,1,.3),blue:()=>std(0x2f5fd8,.3,.45),hole:()=>std(0x030406,.2,.9),
};
export const mat=M;
const put=(o,f)=>{o.userData=Object.assign(o.userData,f);return o;};
// LEDs that flicker when there is work to do
export function led(x,y,z,par,color=0x3dff8a,s=.028){const m=new T.MeshBasicMaterial({color});m.color.multiplyScalar(2);const o=mesh(boxG(s*1.6,s,s*.5),m,x,y,z,par);o.castShadow=false;o.base=m.color.clone();return o;}
const hex=memo.bind(null,mc,'tex:hexmat',()=>{const t=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#2b3038';g.fillRect(0,0,w,h);g.fillStyle='#030406';for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.beginPath();g.arc(c*16+(r%2?12:4),r*16+8,5.4,0,7);g.fill();}},'hex');t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshStandardMaterial({map:t,metalness:.6,roughness:.5});});
const vent=(w,h,x,y,z,par,ry=0)=>{const k='v'+w.toFixed(3)+','+h.toFixed(3),G=memo(gc,k,()=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*3,u.getY(i)*h*3);return g;});const o=mesh(G,hex(),x,y,z,par);o.rotation.y=ry;return o;};

/* ---- drives ---- */
// the part you see from outside: carrier with latch, vents and lights. Front faces +z, the drive stands upright or lies flat.
export function driveBay(w,h,{flat=false,type='fcm'}={}){const g=group();const a=flat?h:w,b=flat?w:h; // a = thin side, b = long side
  const q=group(0,0,0,g);if(flat)q.rotation.z=Math.PI/2;
  box(a*.8,b*.94,.95,type==='fcm'?M.char():M.galv(),0,0,-.56,q);box(a*.93,b*.98,.08,M.black(),0,0,-.02,q,.012);
  vent(a*.62,b*.5,0,-b*.06,.0225,q);box(a*.74,b*.2,.035,type==='fcm'?M.char():M.steel(),0,b*.34,.03,q,.01);box(a*.4,.018,.02,type==='fcm'?M.blue():M.bright(),0,b*.26,.05,q);
  const l1=led(-a*.18,-b*.41,.03,q,0x3dff8a,Math.min(.03,a*.12)),l2=led(a*.18,-b*.41,.03,q,0x62a8ff,Math.min(.03,a*.12));
  return put(g,{leds:[l1,l2],type});}

// 2.5-inch flash module that opens up: case, circuit board, controller and flash chips. Lies flat, front faces +z.
export function flashModule({type='fcm',chips=8,label,big}={}){const g=group(),fcm=type==='fcm';const W=.7,H=.15,L=1.0;
  const base=group(0,0,0,g);box(W,.02,L,fcm?M.char():M.galv(),0,-H/2,0,base,.01);box(.02,H*.8,L,fcm?M.char():M.galv(),-W/2+.01,-.012,0,base);box(.02,H*.8,L,fcm?M.char():M.galv(),W/2-.01,-.012,0,base);
  const pcb=group(0,-.02,0,g);box(W*.92,.014,L*.95,fcm?M.pcbBlue():M.pcb(),0,0,0,pcb);
  const list=[];const cols=2,rows=chips/cols;for(let i=0;i<chips;i++){const c=nand(.2,.028,.15);c.position.set((i%cols?1:-1)*.2,.021,-.36+Math.floor(i/cols)*(.5/(rows-1||1)));pcb.add(c);list.push(c);}
  const ctl=group(0,.02,.3,pcb);box(.2,.026,.2,M.steel(),0,0,0,ctl,.006);const t=text(fcm?'FPGA':'CTRL',{size:.045,color:'#1a2230'});t.rotation.x=-Math.PI/2;t.position.y=.0145;ctl.add(t);
  for(let i=0;i<2;i++)box(.1,.02,.07,M.chip(),(i?1:-1)*.23,.017,.32,pcb);for(let i=0;i<7;i++)box(.022,.02,.034,M.gold(),-.27+i*.09,.014,.445,pcb);
  for(let i=0;i<5;i++)mesh(cylG(.016,.016,.035,10),M.black(),-.06+i*.03,.022,-.12+i*0,pcb);
  box(.42,.05,.05,M.black(),0,.01,-L/2-.005,pcb);for(let i=0;i<14;i++)box(.012,.004,.05,M.gold(),-.18+i*.028,.038,-L/2-.005,pcb);
  const lid=group(0,H/2,0,g);box(W,.02,L,fcm?M.char():M.steel(),0,0,0,lid,.01);const tag=box(W*.78,.003,L*.5,std(fcm?0x1c3f9e:0xb9c0cb,.0,.8),0,.0115,-.1,lid);tag.castShadow=false;const tt=text(label||(fcm?'FlashCore Module':'NVMe SSD'),{size:big?.17:.07,color:fcm?'#fff':'#17202c',max:W*.74,sub:big?'':fcm?'flash + compression':'flash',subColor:fcm?'#bcd0ff':'#526079'});tt.rotation.x=-Math.PI/2;tt.position.set(0,.0145,-.1);lid.add(tt);
  const face=group(0,0,L/2+.02,g);box(W*1.02,H*1.1,.05,M.black(),0,0,0,face,.01);vent(W*.5,H*.7,-.05,0,.0265,face);box(W*.2,H*.75,.02,M.char(),.23,0,.03,face,.008);box(.02,H*.5,.02,M.blue(),.12,0,.035,face);const l=[led(-.31,.02,.03,face),led(-.31,-.03,.03,face,0x62a8ff)];
  return put(g,{lid,pcb,base,chips:list,ctl,leds:l,type});}
// one flash chip whose top can fade away, showing stacked layers
export function nand(w,h,d){const g=group();const top=box(w,h,d,M.chip().clone(),0,0,0,g,.004);top.material.transparent=true;const t=text('NAND',{size:d*.3,color:'#7f8a9c'});t.rotation.x=-Math.PI/2;t.position.y=h/2+.0006;g.add(t);return put(g,{top,t,w,h,d});}

// hard disk that opens up: platters, arm, motor
export function hardDisk({label='Hard disk'}={}){const g=group(),W=1.02,H=.26,L=1.47;const R=.46,pz=-.2;
  box(W,.05,L,M.galv(),0,-H/2+.025,0,g,.015);for(const s of[-1,1]){box(.03,H*.8,L,M.galv(),s*(W/2-.015),-.02,0,g);box(W,H*.8,.03,M.galv(),0,-.02,s*(L/2-.015),g);}
  const spin=group(0,0,pz,g),pl=std(0x8f9aaa,1,.3);for(let i=0;i<3;i++){const p=mesh(cylG(R,R,.012,72),pl,0,-.07+i*.055,0,spin);p.castShadow=i===2;}mesh(cylG(.12,.12,.16,32),M.steel(),0,-.02,0,spin);mesh(cylG(.085,.085,.012,32),M.bright(),0,.068,0,spin);for(let i=0;i<6;i++)mesh(cylG(.01,.01,.008,8),M.black(),Math.cos(i*1.047)*.06,.076,Math.sin(i*1.047)*.06,spin);
  // a faint mark, so that you can see the platter turning
  const ring=new T.Mesh(new T.RingGeometry(.14,R-.01,72,1,0,1.1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.047;spin.add(ring);
  const arm=group(.36,0,.45,g);mesh(cylG(.07,.07,.2,24),M.steel(),0,-.02,0,arm);for(let i=0;i<3;i++){const a=box(.045,.01,.56,M.bright(),0,-.045+i*.055,-.3,arm);a.geometry=memo(gc,'arm',()=>{const G=new T.BoxGeometry(.07,.01,.58);const p=G.attributes.position;for(let j=0;j<p.count;j++)if(p.getZ(j)<0)p.setX(j,p.getX(j)*.3);return G;});box(.03,.014,.03,M.black(),0,-.045+i*.055,-.58,arm);}box(.2,.12,.14,M.gold(),0,-.02,.12,arm,.02);box(.34,.16,.22,M.steel(),.28,-.02,.56,g,.03);arm.rotation.y=.42;
  const head=group(0,.065,-.58,arm);
  const lid=group(0,H/2,0,g);box(W,.03,L,M.steel(),0,0,0,lid,.015);mesh(cylG(R+.02,R+.02,.008,64),M.bright(),0,.016,pz,lid);const tag=box(W*.72,.004,L*.4,std(0xb9c0cb,.0,.8),0,.022,pz,lid);tag.castShadow=false;const tt=text(label,{size:.12,color:'#17202c',max:.66,sub:'spinning platters',subColor:'#526079'});tt.rotation.x=-Math.PI/2;tt.position.set(0,.026,pz);lid.add(tt);for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])mesh(cylG(.025,.025,.012,12),M.black(),x*(W/2-.06),.018,z*(L/2-.06),lid);
  return put(g,{lid,spin,arm,head,R,pz,type:'hdd'});}

/* ---- ports and cards; the face looks towards +z ---- */
export function rj45(x,y,z,par){const g=group(x,y,z,par);box(.145,.125,.05,M.steel(),0,0,0,g);box(.115,.085,.02,M.hole(),0,-.005,.02,g);led(-.045,.052,.026,g,0x3dff8a,.013);led(.045,.052,.026,g,0xffb347,.013);return put(g,{port:1});}
export function sfp(x,y,z,par,blue){const g=group(x,y,z,par);box(.15,.105,.06,M.bright(),0,0,0,g);box(.12,.075,.02,M.hole(),0,0,.024,g);if(blue)box(.1,.02,.06,M.blue(),0,-.05,.04,g);const l=led(0,.07,.02,g,0x3dff8a,.013);return put(g,{port:1,leds:[l]});}
export function usb(x,y,z,par){const g=group(x,y,z,par);box(.12,.055,.04,M.steel(),0,0,0,g);box(.1,.035,.01,M.blue(),0,0,.018,g);return g;}
// Back plate of a node canister. Port order follows the photos in IBM's hardware guides (T is the technician port).
const ONB={fs7300:[['t',-.17],['e',-.1],['e',-.055],['e',.18],['e',.225],['u',.33],['u',.39]],fs5300:[['s',-.43],['s',-.35],['u',-.06],['e',.28],['t',.4]],fs9500:[['e',-.17],['e',-.125],['u',-.06],['t',.06]]};
function canisterFace(W,H,spec){const g=group(),ports={eth:[],hba:[]};let tp;box(W,H,.04,M.galv(),0,0,-.02,g);const id=spec.id||'fs7300',X=x=>x*W,tall=spec.tall;
  const y1=tall?-H*.27:-H*.27,y2=H*.2;for(const[k,x]of ONB[id]){if(k==='u'){usb(X(x),y1,.01,g);continue;}const p=(k==='s'?sfp:rj45)(X(x),y1,.01,g,true);if(k==='t'){tp=p;box(.15,.02,.02,glow(0xffb347,1.1),0,-.075,.02,p);}else ports.eth.push(p);}
  if(tall){const cw=.2;for(const s of[-1,1])for(let i=0;i<4;i++){const x=s*(W*.265+i*(cw+.03));box(cw,H*.92,.03,M.steel(),x,0,.01,g);vent(cw*.5,H*.8,x-.03,0,.027,g);if(s<0||i>1){const L=[];for(let j=0;j<4;j++){const p=sfp(x+.03,H*(.3-j*.2),.035,g);p.scale.setScalar(.8);p.rotation.z=Math.PI/2;L.push(p);}ports.hba.push(L);}}for(const s of[-1,1]){box(W*.2,H*.36,.04,M.char(),s*W*.105,H*.26,.01,g);vent(W*.16,H*.12,s*W*.105,H*.3,.031,g);}vent(W*.4,H*.16,0,-H*.02,.002,g);}
  else{vent(W*.13,H*.34,X(.06),y1,.002,g);vent(W*.07,H*.5,X(.0),y2*.4,.002,g);const n=spec.slots||3;for(let i=0;i<n;i++){const cx=n===3?X([-.33,-.1,.26][i]):X(i?.23:-.23),cw=n===3?W*.21:W*.4;box(cw,H*.42,.02,M.steel(),cx,y2,.01,g);const c=n===3&&i===2?2:4,L=[];for(let j=0;j<c;j++)L.push(sfp(cx+(j-(c-1)/2)*cw/(c+.2),y2,.03,g,n!==3||i<2));ports.hba.push(L);}}
  led(X(tall?.02:.02),y1,.01,g);led(X(tall?.02:.02),y1-.05,.01,g,0x62a8ff);for(const s of[-1,1])box(.05,H*.5,.05,M.blue(),s*(W/2-.04),0,.03,g,.01);
  return put(g,{ports,tp});}
// node canister with the cover off: two processors, memory, fans, battery, adapters. Its ports look towards +z.
export function canister(W=3.4,H=.4,D=4.6,spec={}){const g=group();const b=group(0,0,0,g);box(W,.025,D,M.galv(),0,-H/2+.012,0,b);for(const s of[-1,1])box(.025,H,D,M.galv(),s*(W/2-.012),0,0,b);box(W*.97,.02,D*.97,M.pcb(),0,-H/2+.035,0,b);
  const face=canisterFace(W,H,spec);face.position.z=D/2+.02;g.add(face);const fans=[];for(let i=0;i<6;i++){const f=group((i-2.5)*W/6.3,0,-D/2+.18,g);box(W/6.8,H*.86,.2,M.black(),0,0,0,f,.02);const r=group(0,0,-.105,f);mesh(cylG(.05,.05,.02,16),M.char(),0,0,0,r).rotation.x=Math.PI/2;for(let j=0;j<7;j++){const p=box(.045,H*.3,.008,M.char(),0,H*.2,0,group(0,0,0,r));p.parent.rotation.z=j*.8976;p.rotation.y=.6;}fans.push(r);}
  const cpus=[],dimms=[];const nc=spec.cpus||2;for(let k=0;k<nc;k++){const z=nc===1?-.55:-1.15+k*1.45,x=nc===1?-.2:(k?.35:-.55);const c=group(x,0,z,g);box(.78,.03,.78,M.bright(),0,-H/2+.07,0,c);for(let i=0;i<13;i++)box(.028,H*.62,.74,M.bright(),-.36+i*.06,-.005,0,c);cpus.push(c);
    for(const s of[-1,1])for(let i=0;i<6;i++){const dx=x+s*(.56+i*.085);if(Math.abs(dx)>W/2-.06)continue;const d=group(dx,-.02,z,g);box(.02,H*.6,.9,std(0x146a45,.2,.5),0,0,0,d);for(let j=0;j<6;j++)box(.034,H*.36,.1,M.chip(),0,.015,-.36+j*.145,d);box(.024,.02,.9,M.gold(),0,-H*.28,0,d);dimms.push(d);}}
  const ad=[];const n=spec.slots||3;for(let i=0;i<n;i++){const a=group(W*(-.31+i*(.62/(n-1||1))),-.05,D/2-.55,g);box(W*Math.min(.25,.7/n),.015,.95,M.pcbBlue(),0,0,0,a);box(.22,.06,.22,M.steel(),0,.035,.02,a);ad.push(a);}
  const bat=box(.5,H*.55,.75,std(0x1d2f66,.2,.5),W/2-.34,-.03,D/2-1.6,g,.02);const bt=text('battery',{size:.1,color:'#cfe0ff'});bt.rotation.x=-Math.PI/2;bt.position.set(W/2-.34,H*.25+.0,D/2-1.6);g.add(bt);
  return put(g,{face,fans,cpus,dimms,adapters:ad,battery:bat,ports:face.userData.ports,tp:face.userData.tp,W,H,D});}
function psu(W,H,par,x,y,z){const g=group(x,y,z,par);box(W,H,.9,M.galv(),0,0,-.45,g);const R=Math.min(W,H)*.36,fy=H>W*1.3?H*.14:0;mesh(cylG(R,R,.02,28),M.hole(),0,fy,.005,g).rotation.x=Math.PI/2;const r=group(0,fy,.016,g);for(let j=0;j<7;j++){const p=group(0,0,0,r);p.rotation.z=j*.8976;box(R*.42,R*.8,.006,M.char(),0,R*.5,0,p).rotation.y=.5;}mesh(cylG(R*.26,R*.26,.014,16),M.char(),0,0,.002,r).rotation.x=Math.PI/2;for(const s of[.55,1])mesh(memo(gc,'tor'+(R*s).toFixed(3),()=>new T.TorusGeometry(R*s,.007,6,32)),M.bright(),0,fy,.022,g);box(W*.5,.05,.06,M.blue(),0,-H*.38,.03,g,.01);led(W*.34,-H*.38,.02,g);return put(g,{fans:[r]});}

/* ---- enclosures ---- */
export const MODELS={
  fs5300:{name:'FlashSystem 5300',u:1,rows:2,cols:6,flat:true,side:true,id:'fs5300',slots:2,cpus:1,depth:6.6,sub:'1U, up to 12 drives'},
  fs7300:{name:'FlashSystem 7300',u:2,rows:1,cols:24,id:'fs7300',slots:3,cpus:2,depth:7,sub:'2U, up to 24 drives'},
  fs9500:{name:'FlashSystem 9500',u:4,rows:2,cols:24,id:'fs9500',tall:true,slots:6,cpus:2,depth:7.6,sub:'4U, up to 48 drives'},
  exp24:{name:'2U expansion',u:2,rows:1,cols:24,expansion:true,depth:5,sub:'24 more SAS drives'},
};
export function enclosure(id='fs7300',{drives=true,inside=true}={}){const s=MODELS[id],g=group(),W=4.3,H=s.u*.4445-.02,D=s.depth;const body=group(0,0,0,g);
  box(W,.025,D,M.char(),0,-H/2+.012,0,body);for(const k of[-1,1])box(.025,H,D,M.char(),k*(W/2-.012),0,0,body);const lid=group(0,H/2,0,g);box(W,.025,D,M.char(),0,-.012,0,lid);for(let i=0;i<3;i++)box(W*.9,.006,.02,M.black(),0,.002,-D*.3+i*D*.3,lid);
  for(const k of[-1,1]){const c=group(k*(W/2+.12),0,D/2-.02,g);box(.24,H,.14,M.black(),0,0,0,c,.03);if(k<0){led(0,H*.5-.1,.075,c,0x3dff8a,.03);led(0,H*.5-.17,.075,c,0x62a8ff,.03);led(0,H*.5-.24,.075,c,0xffb347,.02);}else box(.12,.04,.01,M.steel(),0,H*.5-.11,.072,c);}
  const bays=[],uw=W-.1,uh=H-.04;if(drives)for(let r=0;r<s.rows;r++)for(let c=0;c<s.cols;c++){const w=uw/s.cols,h=uh/s.rows;const d=driveBay(w,h,{flat:s.flat,type:s.expansion?'ssd':'fcm'});d.position.set(-uw/2+w*(c+.5),uh/2-h*(r+.5),D/2);d.home=d.position.clone();g.add(d);bays.push(d);}
  if(!drives)vent(uw,uh,0,0,D/2-.05,g);
  const mid=box(W-.06,H-.04,.04,M.pcb(),0,0,D/2-1.25,g);const cans=[],fans=[];
  if(inside){if(s.expansion){for(const k of[-1,1]){const c=group(k*W*.12,0,-D/2,g);c.rotation.y=Math.PI;box(W*.2,H*.9,.05,M.galv(),0,0,0,c);for(let i=0;i<2;i++)sfp(-.2+i*.4,0,.04,c);psu(W*.18,H*.9,g,0,0,0).position.set(k*W*.36,0,-D/2);g.children.at(-1).rotation.y=Math.PI;}}
   else if(s.side){for(const k of[-1,1]){const c=canister(W*.36,H*.92,D-2.3,s);c.rotation.y=Math.PI;c.position.set(k*W*.185,0,-D/2+(D-2.3)/2+.02);g.add(c);cans.push(c);const p=psu(W*.115,H*.9,g,k*W*.43,0,-D/2);p.rotation.y=Math.PI;fans.push(...p.userData.fans);}cans.reverse();}
   else{const ch=H*.47,cw=W*(s.tall?.85:.8),ox=s.tall?-W*.065:0;for(const k of[1,-1]){const c=canister(cw,ch,D-2.5,s);c.rotation.y=Math.PI;if(k>0&&!s.tall)c.rotation.z=Math.PI;c.position.set(ox,k*H*.24,-D/2+(D-2.5)/2+.02);g.add(c);cans.push(c);}
     if(s.tall)for(let i=0;i<4;i++){const p=psu(W*.125,H*.235,g,W*.43,H*(.37-i*.245),-D/2);p.rotation.y=Math.PI;fans.push(...p.userData.fans);}else for(const k of[-1,1]){const p=psu(W*.095,H*.94,g,k*W*.45,0,-D/2);p.rotation.y=Math.PI;fans.push(...p.userData.fans);}}
   cans.forEach(c=>{c.home=c.position.clone();c.homeR=c.rotation.clone();fans.push(...c.userData.fans);});}
  return put(g,{lid,bays,cans,fans,mid,W,H,D,spec:s,busy(t){bays.forEach((b,i)=>{const l=b.userData.leds[1];l.material.color.copy(l.base).multiplyScalar(Math.sin(t*(6+i%5)+i*1.7)>.1?1:.12);});fans.forEach(f=>f.rotation.z=t*14);}});}

/* ---- things around the storage ---- */
export function server({u=1,W=4.3,D=5,name}={}){const g=group(),H=u*.4445-.02;box(W,H,D,M.galv(),0,0,0,g,.02);const f=group(0,0,D/2,g);box(W+.46,H,.08,M.black(),0,0,.02,f,.02);vent(W*.5,H*.7,-W*.18,0,.064,f);for(let i=0;i<4;i++){box(.42,H*.66,.03,M.char(),W*.14+i*.44,0,.06,f,.01);led(W*.14+i*.44-.16,-H*.2,.08,f,0x62a8ff,.02);}const l=led(-W/2-.05,0,.07,f);const l2=led(-W/2-.05,-.07,.07,f,0xffb347,.02);
  const ports=[];const bk=group(0,0,-D/2,g);bk.rotation.y=Math.PI;for(let i=0;i<2;i++)ports.push(sfp(-.9+i*.3,0,.03,bk,true));for(let i=0;i<2;i++)ports.push(rj45(.1+i*.25,0,.02,bk));return put(g,{leds:[l,l2],ports,W,H,D});}
export function netSwitch({W=4.3,D=3,n=24,fc=true}={}){const g=group(),H=.42;box(W,H,D,M.char(),0,0,0,g,.02);const f=group(0,0,D/2,g);box(W+.46,H,.06,M.black(),0,0,.01,f,.02);const ports=[],leds=[];for(let i=0;i<n;i++){const p=(fc?sfp:rj45)(-W*.44+(i%(n/2))*(W*.8/(n/2)),i<n/2?.085:-.085,.05,f,fc);ports.push(p);const l=led(p.position.x,i<n/2?.172:-.172,.045,f,0x3dff8a,.016);leds.push(l);}box(.5,.2,.02,M.blue(),W*.43,0,.05,f,.02);return put(g,{ports,leds,W,H,D,busy(t){leds.forEach((l,i)=>l.material.color.copy(l.base).multiplyScalar(Math.sin(t*(5+i%7)+i*2.1)>0?1:.1));}});}
export function rack(H=9){const g=group();for(const x of[-2.55,2.55])for(const z of[-3.9,3.9]){box(.22,H,.22,M.black(),x,H/2,z,g);}for(const z of[-3.9,3.9]){box(5.3,.2,.25,M.black(),0,H,z,g);box(5.3,.2,.25,M.black(),0,.1,z,g);}for(const x of[-2.55,2.55]){box(.25,.2,7.8,M.black(),x,H,0,g);box(.25,.2,7.8,M.black(),x,.1,0,g);box(.04,H-.2,7.5,std(0x1a1f28,.5,.6),x*1.04,H/2,0,g);}box(5.2,.06,7.8,M.black(),0,H+.08,0,g);return g;}
export function laptop(app){const g=group();box(1.5,.06,1.05,M.galv(),0,.03,0,g,.03);box(1.3,.01,.5,M.black(),0,.064,-.14,g);box(.45,.01,.28,M.steel(),0,.064,.33,g);const s=group(0,.06,-.52,g);s.rotation.x=-.32;box(1.5,1,.05,M.galv(),0,.5,0,s,.03);const tx=canvasTex(512,330,(c,w,h)=>{c.fillStyle='#0b1420';c.fillRect(0,0,w,h);c.font='22px ui-monospace,Menlo,monospace';(app?['Photo app','','opening photo.jpg …','','','']:['$ ssh superuser@10.0.0.10','FS-A> lsvdisk','id name  status  capacity','0  db01  online  100.00GB','1  web01 online  500.00GB','FS-A> _']).forEach((l,i)=>{c.fillStyle=i===0||i===1||i===5?'#7dffb5':'#cfe0ff';c.fillText(l,20,42+i*42);});},'lap'+!!app);const m=new T.MeshBasicMaterial({map:tx});const p=mesh(new T.PlaneGeometry(1.36,.86),m,0,.5,.027,s);p.castShadow=false;return put(g,{screen:s});}

/* ---- blocks: a grid of small cubes that can be coloured one by one ---- */
export function lattice(nx,ny,nz,{cell=.2,gap=.04,color=0x2a3a55,emp=.35}={}){const n=nx*ny*nz,s=cell-gap;const m=new T.MeshStandardMaterial({color:0xffffff,metalness:.15,roughness:.35});m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*max(0.,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-.3)*.95;');};
  const o=new T.InstancedMesh(boxG(1,1,1,.08),m,n);o.castShadow=o.receiveShadow=true;const d=new T.Object3D(),st=[];const P=i=>V((i%nx-(nx-1)/2)*cell,(Math.floor(i/nx)%ny-(ny-1)/2)*cell,(Math.floor(i/nx/ny)-(nz-1)/2)*cell);
  const col=new T.Color();const api={o,n,nx,ny,nz,cell,P,st,
    draw(i){const c=st[i];d.position.copy(P(i));if(c.off)d.position.add(c.off);d.scale.setScalar(Math.max(1e-5,s*c.s));d.updateMatrix();o.setMatrixAt(i,d.matrix);col.set(c.c).multiplyScalar(c.b);o.setColorAt(i,col);},
    set(i,c,b=1,sc){if(i<0||i>=n)return;Object.assign(st[i],{c,b});if(sc!=null)st[i].s=sc;api.draw(i);api.dirty();},
    dirty(){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;},
    world(i){o.updateWorldMatrix(true,false);return P(i).applyMatrix4(o.matrixWorld);}};
  for(let i=0;i<n;i++){st.push({c:color,b:1,s:emp===0?0:1});api.draw(i);}o.frustumCulled=false;return put(o,{api})&&api;}

/* ---- globe ---- */
const LAND='__LAND__';
export const geo=(la,lo,r=1)=>{const a=la*Math.PI/180,b=lo*Math.PI/180;return V(r*Math.cos(a)*Math.sin(b),r*Math.sin(a),r*Math.cos(a)*Math.cos(b));};
export function globe(R=3){const g=group();const core=mesh(new T.SphereGeometry(R*.992,64,48),new T.MeshStandardMaterial({color:0x050e20,metalness:.1,roughness:.75,emissive:0x061228,emissiveIntensity:1}),0,0,0,g);core.castShadow=false;
  const b=atob(LAND),p=[];for(let r=0;r<90;r++){const la=89-r*2,step=Math.max(1,Math.round(1/Math.max(.08,Math.cos(la*Math.PI/180))));for(let c=0;c<180;c+=step){const i=r*180+c;if(b.charCodeAt(i>>3)&(128>>(i&7))){const v=geo(la,-179+c*2,R*1.002);p.push(v.x,v.y,v.z);}}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));const pm=new T.PointsMaterial({color:0x7fc0ff,size:R*.036,map:dot(),transparent:true,alphaTest:.25,depthWrite:false});pm.color.multiplyScalar(1.5);g.add(new T.Points(G,pm));
  const air=new T.Mesh(new T.SphereGeometry(R*1.13,48,32),new T.ShaderMaterial({transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(clamp(-dot(n,v)*1.9,0.,1.),2.6);gl_FragColor=vec4(.18,.5,1.,1.)*f*.95;}'}));g.add(air);
  const grid=new T.Group();g.add(grid);for(let i=1;i<6;i++){const la=-90+i*30,r=R*Math.cos(la*Math.PI/180);const c=new T.LineLoop(new T.BufferGeometry().setFromPoints([...Array(72)].map((_,j)=>V(Math.cos(j/72*6.2832)*r,R*Math.sin(la*Math.PI/180),Math.sin(j/72*6.2832)*r))),new T.LineBasicMaterial({color:0x2f5fa8,transparent:true,opacity:.35}));grid.add(c);}
  return put(g,{R});}
