/* The map engine. One canvas that moves, zooms and turns with fingers, a mouse, a trackpad or keys.
   The ground is painted once in squares, and a move only places those squares, so turning costs little.
   Signs (price tags, names) are small pictures drawn on top, always upright.
   Places are in the page's own units: pixels at zoom 17, from the map's origin. Turn is in radians, clockwise. */
(()=>{'use strict';
const TAU=Math.PI*2,D2R=Math.PI/180,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<=-Math.PI?a+TAU:a},now=()=>performance.now();
window.TurnMap=function(cv,o){
 const calm=o.calm||(()=>false),raf=window.requestAnimationFrame?f=>requestAnimationFrame(f):f=>setTimeout(()=>f(now()),16);
 let ctx=null;const DPR=()=>Math.min(3,window.devicePixelRatio||1);
 const RES=clamp(DPR()*1.1,1.5,2.5),PAD=1,TPX=Math.round(256*RES),KEEP=Math.round(112e6/(4*(TPX+2)**2));
 let W=0,H=0,q=DPR(),cos=1,sin=0,k=1;const c={x:0,y:0,z:10,b:0};
 const M={cam:c,signs:[],dirty,draw:kick,size:()=>[W,H],stats:null};
 /* ---------- camera ---------- */
 function set(n){c.z=clamp(n.z??c.z,o.min,o.max);c.b=wrap(n.b??c.b);c.x=clamp(n.x??c.x,o.box[0],o.box[2]);c.y=clamp(n.y??c.y,o.box[1],o.box[3]);k=2**(c.z-17);cos=Math.cos(c.b);sin=Math.sin(c.b);kick()}
 const at=(x,y)=>{const a=(x-c.x)*k,b=(y-c.y)*k;return[W/2+a*cos-b*sin,H/2+a*sin+b*cos]},world=(x,y)=>{const a=(x-W/2)/k,b=(y-H/2)/k;return[c.x+a*cos+b*sin,c.y-a*sin+b*cos]};
 /* puts a place under a point of the screen, at a zoom and a turn */
 function pin(w,x,y,z=c.z,b=c.b){z=clamp(z,o.min,o.max);const kk=2**(z-17),cs=Math.cos(b),sn=Math.sin(b),a=(x-W/2)/kk,d=(y-H/2)/kk;set({x:w[0]-(a*cs+d*sn),y:w[1]-(-a*sn+d*cs),z,b})}
 /* the camera that shows all of these places inside the free part of the screen, at the turn the map has now */
 function fit(pts,p,maxZ=o.max,b=c.b){const cs=Math.cos(b),sn=Math.sin(b);let x0=1e12,y0=1e12,x1=-1e12,y1=-1e12;for(const[x,y]of pts){const a=x*cs-y*sn,d=x*sn+y*cs;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,d);y1=Math.max(y1,d)}
  const w=Math.max(40,W-p[1]-p[3]),h=Math.max(40,H-p[0]-p[2]),kk=Math.min(w/Math.max(1e-6,x1-x0),h/Math.max(1e-6,y1-y0)),z=clamp(Math.min(maxZ,17+Math.log2(kk)),o.min,o.max),s=2**(z-17),a=(x0+x1)/2+(p[1]-p[3])/2/s,d=(y0+y1)/2+(p[2]-p[0])/2/s;return{x:a*cs+d*sn,y:-a*sn+d*cs,z,b}}
 /* ---------- the ground, in squares ---------- */
 const T=new Map,pool=[];let ver=0,order=[],frameNo=0;
 const key=(z,x,y)=>z*1e8+(x+2e3)*1e4+y+2e3;
 function start(t){const e=pool.pop()||document.createElement('canvas'),n=TPX+2*PAD;if(e.width!==n){e.width=n;e.height=n}const g=e.getContext?.('2d',{alpha:false});if(!g)return false;
  const s=256*2**(17-t.z),kk=TPX/s;t.next=e;t.nver=ver;t.gen=o.paint(g,t.x*s-o.org[0]-PAD/kk,t.y*s-o.org[1]-PAD/kk,kk,n,n,t.z,TPX/256);return true}
 function finish(t){if(t.cv)pool.push(t.cv);else t.born=calm()?0:now();t.cv=t.next;t.ver=t.nver;t.next=t.gen=null}
 function drop(t){if(t.next)pool.push(t.next);if(t.cv)pool.push(t.cv);if(pool.length>6)pool.length=6;T.delete(t.k)}
 function dirty(){ver++;kick()}
 /* helpers: workers that paint squares beside the page. Until one says it is ready, or where none is allowed, the page paints them itself */
 const HP=[],got=[];
 const hire=()=>{let w=null;try{w=o.worker?.()}catch{}if(!w)return;const h={w,ok:false,n:0};w.onmessage=e=>{const m=e.data;if('ok'in m){if(m.ok){h.ok=true;HP.push(h);if(late_)w.postMessage({add:late_});kick()}else w.terminate();return}h.n--;const t=T.get(m.id);if(!t){m.b?.close();return}t.away=0;if(m.b)got.push([t,m]);else{fire(h);return}kick()};w.onerror=()=>fire(h)};
 function fire(h){const i=HP.indexOf(h);if(i>=0)HP.splice(i,1);h.w.terminate();for(const t of T.values())t.away=0;kick()}
 let late_=null;M.layers=l=>{late_=l;for(const h of HP)h.w.postMessage({add:l});dirty()};M.helped=()=>HP.length;
 function ask(){for(const t of order){if(t.away||t.cv&&t.ver===ver)continue;const h=HP.reduce((a,b)=>b.n<a.n?b:a);if(h.n>=3)return;const s=256*2**(17-t.z),kk=TPX/s;t.away=1;h.n++;h.w.postMessage({jobs:[{id:t.k,ver,z:t.z,x0:t.x*s-o.org[0]-PAD/kk,y0:t.y*s-o.org[1]-PAD/kk,k:kk,n:TPX+2*PAD,res:TPX/256,dark:!!o.dark?.()}]})}}
 /* puts painted squares on their own canvases: one a frame while the map moves */
 function take(){for(let i=moving()?1:4;i&&got.length;i--){const[t,m]=got.shift();if(T.get(t.k)!==t){m.b.close();i++;continue}const e=pool.pop()||document.createElement('canvas'),n=TPX+2*PAD;if(e.width!==n){e.width=n;e.height=n}e.getContext('2d',{alpha:false}).drawImage(m.b,0,0);m.b.close();if(t.next){pool.push(t.next);t.gen=null}t.next=e;t.nver=m.ver;finish(t)}return got.length>0}
 /* which squares the screen needs now, nearest to the middle first */
 function want(z,grow){const s=256*2**(17-z),half=s*k/2*(Math.abs(cos)+Math.abs(sin))+(grow||0),L=[],cs=[world(0,0),world(W,0),world(0,H),world(W,H)],lo=i=>Math.floor((Math.min(...cs.map(p=>p[i]))-(grow||0)/k+o.org[i])/s),hi=i=>Math.floor((Math.max(...cs.map(p=>p[i]))+(grow||0)/k+o.org[i])/s);
  for(let x=lo(0),x1=hi(0);x<=x1;x++)for(let y=lo(1),y1=hi(1);y<=y1;y++){const[a,b]=at((x+.5)*s-o.org[0],(y+.5)*s-o.org[1]);if(a+half<0||b+half<0||a-half>W||b-half>H)continue;const kk=key(z,x,y);let t=T.get(kk);if(!t)T.set(kk,t={k:kk,z,x,y,cv:null,ver:-1,next:null,gen:null,born:0,used:0});t.used=frameNo;t.d=Math.hypot(a-W/2,b-H/2);L.push(t)}
  return L.sort((a,b)=>a.d-b.d)}
 /* paints for a few milliseconds, a layer at a time, and leaves the rest for the next frame */
 function work(ms){const t0=now();let done=0;for(const t of order){if(t.cv&&t.ver===ver)continue;if(t.gen&&t.nver!==ver){pool.push(t.next);t.gen=t.next=null}if(!t.gen&&!start(t))return false;
   for(;;){if(t.gen.next().done){finish(t);done++;break}if(now()-t0>ms)return true}
   if(now()-t0>ms||(moving()&&done>=1))return true}
  return false}
 function ground(t){const z=clamp(Math.round(c.z+.15),o.min,o.max),L=want(z),put=[],up=new Set;let fade=false;
  for(const e of L){const a=e.cv?e.born?Math.min(1,(t-e.born)/160):1:0;if(a<1){if(e.cv)fade=true;let x=e.x,y=e.y,f=0;for(let u=z-1;u>=o.min;u--){x>>=1;y>>=1;const p=T.get(key(u,x,y));if(p?.cv){up.add(p);p.used=frameNo;f=1;break}}
    if(z<o.max)for(let i=0;i<4;i++){const p=T.get(key(z+1,e.x*2+(i&1),e.y*2+(i>>1)));if(p?.cv){p.used=frameNo;put.push([p,1])}}}
   if(e.cv)put.push([e,a])}
  const all=[...[...up].sort((a,b)=>a.z-b.z).map(p=>[p,1]),...put.sort((a,b)=>(a[0].z===z)-(b[0].z===z))];
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle=o.land();ctx.fillRect(0,0,cv.width,cv.height);ctx.imageSmoothingEnabled=true;ctx.setTransform(q*cos,q*sin,-q*sin,q*cos,q*W/2,q*H/2);
  for(const[e,a]of all){const s=256*2**(17-e.z)*k,p=s/TPX*PAD;ctx.globalAlpha=a;ctx.drawImage(e.cv,((e.x*256*2**(17-e.z))-o.org[0]-c.x)*k-p,((e.y*256*2**(17-e.z))-o.org[1]-c.y)*k-p,s+2*p,s+2*p)}
  ctx.globalAlpha=1;
  /* the whole area at the widest zoom is always kept, so a quick zoom out never shows an empty screen. At rest, one ring around the screen is painted too */
  const base=[];if(!M.base){M.base=[];const s=256*2**(17-o.min);for(let x=Math.floor((o.box[0]+o.org[0])/s);x<=Math.floor((o.box[2]+o.org[0])/s);x++)for(let y=Math.floor((o.box[1]+o.org[1])/s);y<=Math.floor((o.box[3]+o.org[1])/s);y++)M.base.push([x,y])}
  for(const[x,y]of M.base){const kk=key(o.min,x,y);let b=T.get(kk);if(!b)T.set(kk,b={k:kk,z:o.min,x,y,cv:null,ver:-1,next:null,gen:null,born:0,used:0});b.used=frameNo;base.push(b)}
  const have=new Set(L);order=[...L,...base.filter(b=>!have.has(b))];if(!moving()){for(const e of order)have.add(e);order.push(...want(z,130).filter(e=>!have.has(e)))}
  if(T.size>KEEP){const old=[...T.values()].filter(e=>e.used<frameNo-1&&e.cv).sort((a,b)=>a.used-b.used);for(const e of old){if(T.size<=KEEP)break;drop(e)}}for(const e of T.values())if(!e.cv&&!e.gen&&e.used<frameNo-60)T.delete(e.k);
  return fade}
 /* ---------- signs ---------- */
 const S=new Map;
 /* list of {k,x,y,s:{c,w,h},dx,dy,a}: a picture s placed with its corner dx,dy from the place, at strength a */
 M.show=l=>{const t=now(),still=calm();const seen=new Set;for(const e of l){seen.add(e.k);const p=S.get(e.k);if(p){Object.assign(p,e);p.go=e.a??1}else S.set(e.k,{...e,go:e.a??1,v:still?e.a??1:0})}for(const[i,p]of S)if(!seen.has(i)){if(still||p.v<=.02)S.delete(i);else p.go=0}M.signs=l;M.list=[...S.values()].sort((a,b)=>(a.o||0)-(b.o||0));M.t=t;kick()};
 M.list=[];
 function signs(dt){let live=false;ctx.setTransform(1,0,0,1,0,0);const snap=!moving()||q>=2,f=dt/130;for(const e of M.list){if(e.v!==e.go){e.v=calm()?e.go:e.v<e.go?Math.min(e.go,e.v+f):Math.max(e.go,e.v-f);live=true;if(!e.v&&!e.go){S.delete(e.k);e.gone=1;continue}}
   const[x,y]=at(e.x,e.y),X=x+e.dx,Y=y+e.dy;if(X>W||Y>H||X+e.s.w<0||Y+e.s.h<0||!e.s.c)continue;ctx.globalAlpha=e.v;const a=X*q,b=Y*q;ctx.drawImage(e.s.c,snap?Math.round(a):a,snap?Math.round(b):b,e.s.w*q,e.s.h*q)}
  ctx.globalAlpha=1;if(M.list.some(e=>e.gone))M.list=M.list.filter(e=>!e.gone);return live}
 /* ---------- one frame ---------- */
 let goal=null,due=0,last=0,anim=null,glide=null,wheel=null,rest=true,seen=0;
 const P=new Map,moving=()=>!!(anim||glide||wheel||G.on);
 function kick(){if(!due){due=1;raf(frame)}}
 function frame(t0){due=0;const t=now(),dt=last?Math.min(64,t-last):16;last=t;frameNo++;let more=false;
  if(anim)anim(t);if(glide)glide(t,dt);if(wheel)wheel(dt);
  const mv=moving();if(mv&&t-seen>220)seen=o.live?.()?t-170:t;if(!mv&&!rest){rest=true;o.rest?.()}if(mv)rest=false;
  if(W&&ctx){const f=ground(t);o.over?.(ctx,at,q,k);more=signs(dt)||f;if(HP.length){if(take())more=true;ask()}else if(work(mv?5:14))more=true}o.frame?.(c);
  if(M.stats)M.stats(t0,now()-t);if(more||anim||glide||wheel)kick();else last=0}
 function stop(){anim=glide=wheel=goal=null}
 const ended=()=>{kick()};
 /* a flight between two cameras, wide and smooth over long distances (van Wijk and Nuij) */
 M.fly=(n,ms=700)=>{stop();const to={x:clamp(n.x??c.x,o.box[0],o.box[2]),y:clamp(n.y??c.y,o.box[1],o.box[3]),z:clamp(n.z??c.z,o.min,o.max),b:n.b??c.b},f={...c},db=wrap(to.b-f.b);rest=false;if(calm()||!W){set(to);ended();return}
  const R=1.42,R2=R*R,w0=Math.max(W,H)/k,w1=w0*2**(f.z-to.z),dx=to.x-f.x,dy=to.y-f.y,u1=Math.hypot(dx,dy)||1e-6,far=u1>w0*.02,rr=i=>{const s=i?-1:1,b=(w1*w1-w0*w0+s*R2*R2*u1*u1)/(2*(i?w1:w0)*R2*u1);return Math.log(Math.sqrt(b*b+1)-b)},r0=rr(0),r1=rr(1),SS=(r1-r0)/R,t0=now();
  if(far)ms=clamp(ms*(.55+Math.abs(SS)*.32),300,1100);
  anim=t=>{const p=Math.min(1,(t-t0)/ms),v=1-(1-p)**2.4;if(p>=1){anim=null;set(to);return}
   const b=f.b+db*v;if(!far){set({x:f.x+dx*v,y:f.y+dy*v,z:f.z+(to.z-f.z)*v,b});return}
   const s=v*SS,u=w0*(Math.cosh(r0)*Math.tanh(r0+R*s)-Math.sinh(r0))/R2,w=w0*Math.cosh(r0)/Math.cosh(r0+R*s),g=clamp(u/u1,0,1);set({x:f.x+dx*g,y:f.y+dy*g,z:f.z-Math.log2(w/w0),b})};kick()};
 M.jump=n=>{stop();set(n);rest=false;kick()};
 M.zoomBy=(d,x=W/2,y=H/2)=>{const w=world(x,y),z=clamp((anim&&goal!==null?goal:c.z)+d,o.min,o.max),f=c.z,t0=now();stop();goal=z;rest=false;if(calm()){pin(w,x,y,z);return}anim=t=>{const p=Math.min(1,(t-t0)/260),v=1-(1-p)**2.4;if(p>=1)anim=null;pin(w,x,y,f+(z-f)*v)};kick()};
 M.turnTo=(b,ms=320)=>{const f=c.b,d=wrap(b-f),t0=now();stop();rest=false;if(calm()){set({b});return}anim=t=>{const p=Math.min(1,(t-t0)/ms),v=1-(1-p)**2.6;if(p>=1)anim=null;set({b:p>=1?b:f+d*v})};kick()};
 M.stop=stop;M.at=at;M.world=world;M.fit=fit;M.set=set;M.moving=moving;M.sign=id=>S.get(id);
 M.resize=()=>{const r=cv.parentElement.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height),n=DPR();if(w===W&&h===H&&n===q)return;W=w;H=h;q=n;cv.width=Math.round(W*q);cv.height=Math.round(H*q);cv.style.width=W+'px';cv.style.height=H+'px';ctx=cv.getContext?.('2d',{alpha:false})||null;
  /* a change of size empties the canvas, so it is drawn again before the browser shows it */
  if(W&&!due){due=1;frame(now())}};
 /* ---------- fingers and mouse ---------- */
 const G={on:false,mode:0,id:0,w:null,x:0,y:0,sx:0,sy:0,t:0,slop:true,log:[],tap:null,wait:0,d0:1,a0:0,z0:0,b0:0,turn:false,spun:0,pair:null,right:false};
 const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 const two=()=>{const[a,b]=[...P.values()],x=(a.x+b.x)/2,y=(a.y+b.y)/2;return{x,y,d:Math.max(12,Math.hypot(b.x-a.x,b.y-a.y)),a:Math.atan2(b.y-a.y,b.x-a.x)}};
 const note=(x,y)=>{const t=now();G.log.push({t,x,y,z:c.z,b:c.b});while(G.log.length>2&&t-G.log[0].t>110)G.log.shift()};
 /* how fast the fingers were moving when they let go. A finger that rested first gives no throw */
 const speed=()=>{const l=G.log,n=l.length;if(n<2)return null;const a=l[0],b=l[n-1],dt=b.t-a.t;if(dt<12||now()-b.t>60)return null;return{x:(b.x-a.x)/dt,y:(b.y-a.y)/dt,z:(b.z-a.z)/dt,b:wrap(b.b-a.b)/dt}};
 function begin(){const n=P.size;G.log=[];if(n===1){const p=[...P.values()][0];G.mode=1;G.x=G.sx=p.x;G.y=G.sy=p.y;G.w=world(p.x,p.y)}
  else if(n>=2){const g=two();G.mode=2;G.w=world(g.x,g.y);G.d0=g.d;G.a0=g.a;G.a=g.a;G.z0=c.z;G.b0=c.b;G.turn=false;G.spun=0;G.x=G.sx=g.x;G.y=G.sy=g.y;G.pin=false}}
 function throwIt(v){const near=()=>Math.abs(c.b)<7*D2R&&c.b!==0;if(!v||calm()){if(near())M.turnTo(0,220);return}
  let{x,y,z,b}=v;const sp=Math.hypot(x,y);if(sp<.05)x=y=0;if(sp>4){x*=4/sp;y*=4/sp}z=clamp(z,-.012,.012);b=clamp(b,-.012,.012);if(Math.abs(z)<.0006)z=0;if(Math.abs(b)<.0004)b=0;if(!x&&!y&&!z&&!b){if(near())M.turnTo(0,220);return}
  let px=G.x,py=G.y;const w=world(px,py);const tz=140,tb=170,tp=320;glide=(t,dt)=>{const ez=Math.exp(-dt/tz),eb=Math.exp(-dt/tb),ep=Math.exp(-dt/tp);px+=x*tp*(1-ep);py+=y*tp*(1-ep);const nz=c.z+z*tz*(1-ez),nb=c.b+b*tb*(1-eb);x*=ep;y*=ep;z*=ez;b*=eb;const bx=c.x,by=c.y;pin(w,px,py,nz,nb);
   if(Math.hypot(x,y)<.02&&Math.abs(z)<.0002&&Math.abs(b)<.00015||(bx===c.x&&by===c.y&&!z&&!b&&(c.x===o.box[0]||c.x===o.box[2]||c.y===o.box[1]||c.y===o.box[3]))){glide=null;if(near())M.turnTo(0,220)}};kick()}
 function down(e){if(e.pointerType==='mouse'&&e.button!==0&&e.button!==2)return;const was=moving()&&(anim||glide||wheel),[x,y]=pos(e);stop();try{cv.setPointerCapture(e.pointerId)}catch{}
  if(P.size>=2)return;if(e.pointerType==='mouse')e.preventDefault?.();P.set(e.pointerId,{x,y,sx:x,sy:y,t:now(),touch:e.pointerType!=='mouse'});
  if(P.size===1){const again=G.tap&&now()-G.tap.t<320&&Math.hypot(x-G.tap.x,y-G.tap.y)<44;clearTimeout(G.wait);G.t=now();G.slop=true;G.many=false;G.caught=!!was;G.right=e.button===2||e.ctrlKey||e.shiftKey;G.dbl=again;G.tap=null;G.pair=null;begin();if(G.dbl)G.mode=3;if(G.right)G.mode=4;G.z0=c.z;G.b0=c.b}
  else{G.many=true;G.still=G.slop;begin()}
  G.on=true;rest=false;kick()}
 function move(e){const p=P.get(e.pointerId);if(!p)return;[p.x,p.y]=pos(e);G.new=1;
  if(G.mode===1){if(G.slop){if(Math.hypot(p.x-G.sx,p.y-G.sy)<(p.touch?7:3))return;G.slop=false;o.hand?.();G.w=world(p.x,p.y)}G.x=p.x;G.y=p.y;pin(G.w,p.x,p.y);note(p.x,p.y)}
  else if(G.mode===2){const g=two();G.spun=wrap(g.a-G.a0);const dz=Math.log2(g.d/G.d0);
   if(G.slop){if(Math.hypot(g.x-G.sx,g.y-G.sy)<5&&Math.abs(g.d-G.d0)<7&&Math.abs(G.spun)*g.d/2<7)return;G.slop=false;o.hand?.()}
   /* a pinch alone doesn't turn the map: turning starts once the fingers have clearly gone round, and then follows them exactly */
   if(!G.turn&&Math.abs(G.spun)>(Math.abs(dz)>.35?11:5)*D2R&&Math.abs(G.spun)*g.d/2>9){G.turn=true;G.a0=g.a;G.b0=c.b}
   G.x=g.x;G.y=g.y;pin(G.w,g.x,g.y,G.z0+dz,G.turn?G.b0+wrap(g.a-G.a0):c.b);note(g.x,g.y)}
  else if(G.mode===3){const d=p.y-G.sy;if(G.slop){if(Math.abs(d)<8)return;G.slop=false;G.sy=p.y;o.hand?.();return}G.x=G.sx;G.y=G.sy;pin(G.w,G.sx,G.sy,G.z0+d/110);note(G.sx,G.sy)}
  else if(G.mode===4){const d=p.x-G.sx;if(G.slop){if(Math.abs(d)<3)return;G.slop=false;G.sx=p.x;o.hand?.();return}G.x=W/2;G.y=H/2;set({b:G.b0+d*.6*D2R});note(W/2,H/2)}}
 function up(e){const p=P.get(e.pointerId);if(!p)return;P.delete(e.pointerId);const t=now(),gone=e.type==='pointercancel';
  if(P.size){/* one finger left: it goes on moving the map from where it is. The speed is kept in case both were let go together */
   G.pair=G.mode===2&&!G.slop?{v:speed(),t}:null;const s=G.slop;begin();G.slop=true;G.twotap=G.still&&s&&t-G.t<320;return}
  G.on=false;const x=p.x,y=p.y;
  if(gone){throwIt(null);kick();return}
  if(G.slop&&G.many){if(G.pair&&t-G.pair.t<140)throwIt(G.pair.v);else if(G.twotap&&t-G.t<380)M.zoomBy(-1,(x+p.sx)/2,(y+p.sy)/2),o.hand?.();else throwIt(null);G.twotap=false}
  else if(G.mode===3&&G.slop){o.hand?.();M.zoomBy(1,x,y)}
  else if(G.slop){if(!G.right&&t-p.t<600){const hit=o.hit?.(x,y);if(G.caught&&!hit){G.tap={t,x,y}}else if(hit||e.pointerType==='mouse'){G.tap=hit?null:{t,x,y};o.tap?.(x,y)}else{G.tap={t,x,y};G.wait=setTimeout(()=>{if(!G.on)o.tap?.(x,y)},300)}}if(!glide&&!anim)throwIt(null)}
  else throwIt(speed());
  kick()}
 const on=(n,f,x)=>cv.addEventListener(n,f,x);on('pointerdown',down);on('pointermove',move);on('pointerup',up);on('pointercancel',up);on('contextmenu',e=>e.preventDefault());
 on('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 on('wheel',e=>{e.preventDefault();const[x,y]=pos(e),u=e.deltaMode===1?33:e.deltaMode===2?300:1;if(e.shiftKey&&!e.ctrlKey){stop();o.hand?.();set({b:c.b+(e.deltaY||e.deltaX)*u*.25*D2R});rest=false;kick();return}
  const d=-e.deltaY*u*(e.ctrlKey?.012:.0042);anim=glide=null;G.wz=clamp((wheel?G.wz:c.z)+clamp(d,-1.2,1.2),o.min,o.max);o.hand?.();const w=world(x,y);rest=false;if(calm()){pin(w,x,y,G.wz);return}wheel=dt=>{const g=G.wz-c.z;if(Math.abs(g)<.004){wheel=null;pin(w,x,y,G.wz);return}pin(w,x,y,c.z+g*(1-Math.exp(-dt/55)))};kick()},{passive:false});
 /* a Mac trackpad in Safari sends its own turn and pinch events */
 let gs=null;on('gesturestart',e=>{e.preventDefault();if(P.size)return;stop();const[x,y]=pos(e);gs={w:world(x,y),x,y,z:c.z,b:c.b,t:false}},{passive:false});
 on('gesturechange',e=>{e.preventDefault();if(!gs||P.size)return;if(!gs.t&&Math.abs(e.rotation)>6){gs.t=true;gs.r=e.rotation}o.hand?.();pin(gs.w,gs.x,gs.y,gs.z+Math.log2(e.scale||1),gs.t?gs.b+(e.rotation-gs.r)*D2R:gs.b);rest=false},{passive:false});on('gestureend',e=>{e.preventDefault();gs=null;throwIt(null);kick()},{passive:false});
 /* keys: arrows move, plus and minus zoom, Shift with an arrow turns, N points north again */
 on('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(a){e.preventDefault();o.hand?.();if(e.shiftKey&&a[0])M.turnTo(c.b-a[0]*15*D2R,180);else{const w=world(W/2+a[0]*110,H/2+a[1]*110);M.fly({x:w[0],y:w[1]},220)}}else if(e.key==='+'||e.key==='='){o.hand?.();M.zoomBy(1)}else if(e.key==='-'||e.key==='_'){o.hand?.();M.zoomBy(-1)}else if(/^n$/i.test(e.key))M.turnTo(0)});
 set({});M.resize();hire();if((navigator.hardwareConcurrency||2)>=6)hire();return M}})();
