/* A small 3D model of one complex, drawn on a plain canvas: real building outlines and floor counts, real sun angles.
   Metres everywhere. x runs east, y runs south, z up. The ground is taken as flat. */
(g=>{'use strict';
const U=.948,FH=2.9,R=Math.PI/180,LAT=37.53*R;
const DAYS={dec:{n:'Shortest day',d:'22 December',dec:-23.44,eq:1.6,a:8,b:17},mar:{n:'March',d:'20 March',dec:0,eq:-7.5,a:7,b:18},jun:{n:'Longest day',d:'21 June',dec:23.44,eq:-1.8,a:6,b:19}};
/* where the sun is at a clock time in Seoul: height above the horizon, and the direction towards it on the ground */
function sun(day,h){const D=DAYS[day],s=D.dec*R,st=h-(135-127)*4/60+D.eq/60,H=15*(st-12)*R,alt=Math.asin(Math.sin(LAT)*Math.sin(s)+Math.cos(LAT)*Math.cos(s)*Math.cos(H)),az=Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(LAT)-Math.tan(s)*Math.cos(LAT));return{alt,x:-Math.sin(az),y:Math.cos(az),t:Math.tan(alt)}}
const AB=new Uint8Array(128);[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'].forEach((c,i)=>AB[c.charCodeAt(0)]=i);
function ring(s){const n=[];let v=0,sh=0;for(let i=0;i<s.length;i++){const d=AB[s.charCodeAt(i)];v|=(d&31)<<sh;if(d&32){sh+=5;continue}n.push(v&1?-((v+1)>>1):v>>1);v=sh=0}
 const p=[];let x=0,y=0;for(let i=0;i+1<n.length;i+=2){x+=n[i];y+=n[i+1];p.push([x/2*U,y/2*U])}
 let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}if(a<0)p.reverse();return[p,Math.abs(a)/2]}
function body(f,s,n,own){const[p,a]=ring(s);let x=0,y=0,k=0;for(const q of p){x+=q[0];y+=q[1]}x/=p.length;y/=p.length;for(const q of p)k=Math.max(k,Math.hypot(q[0]-x,q[1]-y));
 const W=p.map((q,i)=>{const r=p[(i+1)%p.length],dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy)||1e-6;return{a:q,b:r,l,nx:dy/l,ny:-dx/l}});return{p,W,x,y,r:k,f,n:n||'',own,h:f*FH+1,a}}
/* homes that joined the list later keep their shapes in data/more.js */
const shape=id=>(g.TOWERS||{})[id]||g.MORE&&g.MORE[id]&&g.MORE[id].tw,cache={};
function model(id){if(cache[id])return cache[id];const t=shape(id);if(!t)return null;const B=[];for(let i=0;i<t.m.length;i+=3)B.push(body(t.m[i],t.m[i+1],t.m[i+2],1));for(let i=0;i<t.c.length;i+=2)B.push(body(t.c[i],t.c[i+1],'',0));
 const own=B.filter(b=>b.own);let r=60;for(const b of own)r=Math.max(r,Math.hypot(b.x,b.y)+b.r);return cache[id]={B,own,o:t.o,r,top:Math.max(...own.map(b=>b.h)),H:Math.max(...B.map(b=>b.h))}}
/* how far a ray from (x,y) towards the sun runs before it meets a building; -1 for never */
function hit(b,x,y,dx,dy){const cx=b.x-x,cy=b.y-y,t=cx*dx+cy*dy;if(t<-b.r||Math.abs(cx*dy-cy*dx)>b.r)return-1;let best=-1;
 for(const w of b.W){const ex=w.b[0]-w.a[0],ey=w.b[1]-w.a[1],d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const fx=w.a[0]-x,fy=w.a[1]-y,u=(fx*ey-fy*ex)/d,v=(fx*dy-fy*dx)/d;if(v>=0&&v<=1&&u>1e-6&&(best<0||u<best))best=u}return best}
/* the height up to which other buildings shade a point on a wall */
function shade(M,x,y,s){let z=0;for(const b of M.B){const d=hit(b,x,y,s.x,s.y);if(d>=0){const k=b.h-d*s.t;if(k>z)z=k}}return z}
const SUNS=Array.from({length:33},(_,k)=>sun('dec',8+k/4));
/* hours of direct sun on the shortest day, 8 to 4, on walls that face within 60 degrees of south: fifth floor, halfway up, near the top */
function hours(M,b){const S=[0,0,0];let W=0;if(b.f<5)return null;const z=[FH*4+1.2,Math.max(FH*4+1.2,b.f*FH/2),Math.max(FH*4+1.2,(b.f-1)*FH)];
 for(const w of b.W){if(w.l<5||w.ny<.5)continue;const m=Math.max(1,Math.floor(w.l/12));for(let q=0;q<m;q++){const t=(q+.5)/m,x=w.a[0]+(w.b[0]-w.a[0])*t+w.nx*.57,y=w.a[1]+(w.b[1]-w.a[1])*t+w.ny*.57,k=w.l/m;W+=k;for(const s of SUNS){if(s.alt<3*R||w.nx*s.x+w.ny*s.y<=.05)continue;const c=shade(M,x,y,s);for(let i=0;i<3;i++)if(z[i]>=c)S[i]+=.25*k}}}
 return W?S.map(v=>v/W):null}
/* the same for a whole complex, weighted by wall length */
function total(M){const S=[0,0,0];let n=0;for(const b of M.own){if(b.f<5)continue;const h=hours(M,b);if(!h)continue;const w=b.W.filter(w=>w.l>=5&&w.ny>=.5).reduce((a,w)=>a+w.l,0);n+=w;for(let i=0;i<3;i++)S[i]+=h[i]*w}return n?S.map(v=>v/n):null}
const hex=(a,b,t)=>'rgb('+[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t)).join()+')';
const LOOK={l:{sky:'#eef2f7',edge:'rgba(60,70,90,.28)',sh:'rgba(28,38,66,.30)',lit:[255,250,240],dim:[150,162,186],roof:'#ffffff',rl:'rgba(40,52,78,.35)',fl:'rgba(40,52,78,.13)',cl:[226,230,236],cd:[176,185,200],cr:'#e9ecf1',ink:'#12161d',pick:[10,92,255],pickd:[20,60,150],chip:'rgba(255,255,255,.9)'},
 d:{sky:'#181c23',edge:'rgba(190,205,230,.25)',sh:'rgba(0,0,0,.45)',lit:[240,226,200],dim:[84,97,124],roof:'#c9d1de',rl:'rgba(10,14,22,.5)',fl:'rgba(10,14,22,.2)',cl:[92,101,116],cd:[52,59,72],cr:'#5d6777',ink:'#12161d',pick:[110,155,255],pickd:[40,72,150],chip:'rgba(240,244,250,.92)'}};
function View(cv,id,o){const M=model(id);if(!M)return null;let th=o.th??-.42,day='dec',h=11,pick=null,W=0,H=0,dpr=1,gr=null,sh=null,order=null,oth=null,drawn=[],raf=0,play=0,dead=false;const SP=Math.sin(40*R),CP=Math.cos(40*R),GR=M.r*1.1+12;
 const fit=()=>Math.min((W-12)/(2*GR),(H-14)/(2*GR*SP+M.top*CP*.75));let s=1,cx=0,cy=0;
 const rot=(x,y)=>[x*Math.cos(th)-y*Math.sin(th),x*Math.sin(th)+y*Math.cos(th)],scr=(X,Y,z)=>[cx+X*s,cy+Y*s*SP-z*s*CP];
 function size(){const b=cv.getBoundingClientRect();W=Math.round(b.width)||o.w||340;H=Math.round(b.height)||o.h||300;dpr=Math.min(3,g.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;s=fit();cx=W/2;cy=(H+M.top*s*CP*.75)/2}
 function sunUp(){sh=null}
 /* shaded height at a few points along each wall that faces the sun */
 function light(){const S=sun(day,h);sh={S,m:new Map()};if(S.alt<=0)return;for(const b of M.own)for(const w of b.W){if(w.l<2||w.nx*S.x+w.ny*S.y<.02)continue;const n=Math.min(8,Math.max(2,Math.ceil(w.l/9)+1)),a=[];for(let i=0;i<n;i++){const t=Math.min(.985,Math.max(.015,i/(n-1)));a.push([i/(n-1),Math.min(b.h,shade(M,w.a[0]+(w.b[0]-w.a[0])*t+w.nx*.4,w.a[1]+(w.b[1]-w.a[1])*t+w.ny*.4,S))])}sh.m.set(w,a)}}
 /* back to front: at a screen column that two footprints share, the one further away goes first */
 function sort(){const c=Math.cos(th),n=Math.sin(th),L=M.B.map(b=>{const q=b.p.map(p=>[p[0]*c-p[1]*n,p[0]*n+p[1]*c]);let a=1e9,d=-1e9;for(const p of q){a=Math.min(a,p[0]);d=Math.max(d,p[0])}return{b,q,a,d}}),mid=(q,x)=>{let lo=1e9,hi=-1e9;for(let i=0;i<q.length;i++){const u=q[i],v=q[(i+1)%q.length];if((u[0]<=x)===(v[0]<=x))continue;const y=u[1]+(v[1]-u[1])*(x-u[0])/(v[0]-u[0]);lo=Math.min(lo,y);hi=Math.max(hi,y)}return(lo+hi)/2};
  const out=[],inn=L.map(()=>0),to=L.map(()=>[]);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=Math.max(L[i].a,L[j].a),d=Math.min(L[i].d,L[j].d);if(d-a<.05)continue;const x=(a+d)/2,u=mid(L[i].q,x),v=mid(L[j].q,x);if(u<v){to[i].push(j);inn[j]++}else{to[j].push(i);inn[i]++}}
  const yy=L.map(l=>l.q.reduce((a,p)=>a+p[1],0)/l.q.length),left=new Set(L.keys());while(left.size){let k=-1;for(const i of left)if(!inn[i]&&(k<0||yy[i]<yy[k]))k=i;if(k<0)for(const i of left)if(k<0||yy[i]<yy[k])k=i;left.delete(k);out.push(L[k].b);for(const j of to[k])inn[j]--}return out}
 function ground(){if(gr||!o.paint)return;const n=Math.min(1100,Math.round(2*GR*s*dpr*1.15));let c;try{c=document.createElement('canvas');c.width=c.height=Math.max(64,n);const q=c.getContext('2d');if(!q)return;const k=n/(2*GR/U);o.paint(q,M.o[0]-GR/U,M.o[1]-GR/U,k,n,n)}catch{return}gr={c,n}}
 function draw(){raf=0;if(dead)return;const c=cv.getContext('2d');if(!c)return;if(!W)size();if(!sh)light();if(oth!==th){order=sort();oth=th}ground();const T=o.dark()?LOOK.d:LOOK.l,S=sh.S,cs=Math.cos(th),sn=Math.sin(th),up=S.alt>0;
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);c.fillStyle=T.sky;c.fillRect(0,0,W,H);
  c.save();c.beginPath();c.ellipse(cx,cy,GR*s,GR*s*SP,0,0,7);c.clip();
  if(gr){const q=2*GR*s/gr.n;c.save();c.transform(cs*q,sn*SP*q,-sn*q,cs*SP*q,cx-(cs-sn)*GR*s,cy-(sn+cs)*GR*s*SP);c.drawImage(gr.c,0,0);c.restore()}
  /* shadows go down as one shape, so where two meet it isn't darker */
  if(up){c.beginPath();const poly=a=>{let k=0;for(let i=0;i<a.length;i++){const q=a[(i+1)%a.length];k+=a[i][0]*q[1]-q[0]*a[i][1]}if(k<0)a.reverse();a.forEach((p,i)=>{const[X,Y]=rot(p[0],p[1]),q=scr(X,Y,0);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath()};
   for(const b of M.B){const l=Math.min(600,b.h/S.t),vx=-S.x*l,vy=-S.y*l;poly(b.p.map(p=>[p[0],p[1]]));poly(b.p.map(p=>[p[0]+vx,p[1]+vy]));for(const w of b.W)poly([w.a,w.b,[w.b[0]+vx,w.b[1]+vy],[w.a[0]+vx,w.a[1]+vy]])}c.fillStyle=T.sh;c.fill()}
  else{c.fillStyle=T.sh;c.fillRect(0,0,W,H)}
  c.restore();c.beginPath();c.ellipse(cx,cy,GR*s,GR*s*SP,0,0,7);c.strokeStyle=T.edge;c.lineWidth=1.2;c.stroke();
  drawn=[];const day_=up?Math.min(1,.55+Math.sin(S.alt)*.6):0;
  for(const b of order){const P=b.p.map(p=>rot(p[0],p[1])),top=P.map(p=>scr(p[0],p[1],b.h)),F=[],sel=b===pick,front=!b.own&&(b.x*sn+b.y*cs)>0,lit=sel?T.pick.map(v=>v+(255-v)*.35):b.own?T.lit:T.cl,dim=sel?T.pickd:b.own?T.dim:T.cd;
   c.globalAlpha=front?.5:1;b.W.forEach((w,i)=>{const ny=w.nx*sn+w.ny*cs;if(ny<=1e-4)return;const j=(i+1)%P.length,A=scr(P[i][0],P[i][1],0),B=scr(P[j][0],P[j][1],0),A2=top[i],B2=top[j],q=[A,B,B2,A2];F.push(q);const face=.16+.2*Math.abs(ny),k=w.nx*S.x+w.ny*S.y,on=up&&k>.02;
    c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...B2);c.lineTo(...A2);c.closePath();c.fillStyle=hex(dim,lit,face);c.fill();
    if(on){const l=sh.m.get(w),x=t=>A[0]+(B[0]-A[0])*t,y=(t,z)=>A[1]+(B[1]-A[1])*t-z*s*CP;c.fillStyle=hex(dim,lit,face+(1-face)*day_*(.55+.45*k));c.beginPath();if(l){l.forEach(([t,z],n)=>n?c.lineTo(x(t),y(t,z)):c.moveTo(x(t),y(t,z)))}else{c.moveTo(...A);c.lineTo(...B)}c.lineTo(...B2);c.lineTo(...A2);c.closePath();c.fill()}
    if(b.own&&s*FH*3*CP>2.6&&Math.abs(B[0]-A[0])>5){c.beginPath();for(let z=FH*3;z<b.h-1;z+=FH*3){c.moveTo(A[0],A[1]-z*s*CP);c.lineTo(B[0],B[1]-z*s*CP)}c.strokeStyle=T.fl;c.lineWidth=.8;c.stroke()}});
   c.beginPath();top.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=sel?hex(T.pick,[255,255,255],.45):b.own?T.roof:T.cr;c.fill();if(!up){c.fillStyle='rgba(20,28,50,.25)';c.fill()}c.strokeStyle=T.rl;c.lineWidth=b.own?.9:.5;c.stroke();c.globalAlpha=1;F.push(top);if(b.own&&b.f>2)drawn.push([b,F])}
  if(o.plain)return;
  /* tower numbers sit on the roofs, only where they fit */
  const fs=M.own.length>34?9.5:11;c.font=`700 ${fs}px Figtree,system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';const box=[];for(const[b]of[...drawn].reverse()){if(!b.n)continue;const[X,Y]=rot(b.x,b.y),p=scr(X,Y,b.h),w=b.n.length*fs*.6+7,u_=fs*.72,r=[p[0]-w/2,p[1]-u_,p[0]+w/2,p[1]+u_];if(b!==pick&&box.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]))continue;box.push(r);c.fillStyle=b===pick?hex(T.pick,[0,0,0],.1):T.chip;c.beginPath();c.roundRect?c.roundRect(r[0],r[1],w,u_*2,u_):c.rect(r[0],r[1],w,u_*2);c.fill();c.fillStyle=b===pick?'#fff':T.ink;c.fillText(b.n,p[0],p[1]+.5)}
  /* a compass, with the sun on its rim */
  const X=W-30,Y=30,n=rot(0,-1),u=rot(S.x,S.y);c.beginPath();c.arc(X,Y,17,0,7);c.fillStyle=T.chip;c.fill();c.strokeStyle='rgba(18,22,29,.35)';c.lineWidth=1;c.stroke();c.fillStyle=T.ink;c.font='800 11px Figtree,system-ui,sans-serif';c.fillText('N',X+n[0]*8.5,Y+n[1]*8.5+.5);c.beginPath();c.moveTo(X,Y);c.lineTo(X-n[0]*11,Y-n[1]*11);c.strokeStyle='rgba(18,22,29,.45)';c.lineWidth=1.6;c.stroke();if(up){c.beginPath();c.arc(X+u[0]*17,Y+u[1]*17,5,0,7);c.fillStyle='#f5a400';c.fill();c.strokeStyle='#fff';c.lineWidth=1.4;c.stroke()}}
 const ask=()=>{if(!raf&&!dead)raf=requestAnimationFrame(draw)};
 const inside=(q,x,y)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])r=!r;return r};
 function at(x,y){for(let i=drawn.length-1;i>=0;i--)if(drawn[i][1].some(q=>inside(q,x,y)))return drawn[i][0];return null}
 const tell=()=>o.on?.(pick,pick?hours(M,pick):null);
 let p0=null;cv.addEventListener('pointerdown',e=>{p0={x:e.clientX,y:e.clientY,t:th,m:0};try{cv.setPointerCapture(e.pointerId)}catch{}});
 cv.addEventListener('pointermove',e=>{if(!p0)return;const d=e.clientX-p0.x;p0.m=Math.max(p0.m,Math.abs(d),Math.abs(e.clientY-p0.y));if(p0.m>6){th=p0.t-d*.011;ask()}});
 cv.addEventListener('pointerup',e=>{if(p0&&p0.m<=6){const b=cv.getBoundingClientRect(),q=at(e.clientX-b.left,e.clientY-b.top);pick=q===pick?null:q;ask();tell()}p0=null});cv.addEventListener('pointercancel',()=>p0=null);
 cv.addEventListener('keydown',e=>{const k=e.key;if(k==='ArrowLeft'||k==='ArrowRight'){th+=(k==='ArrowLeft'?1:-1)*.2;ask();e.preventDefault()}else if(k==='Enter'||k===' '){const l=M.own.filter(b=>b.f>2).sort((a,b)=>(+a.n||9e3)-(+b.n||9e3));pick=l[(l.indexOf(pick)+1)%l.length];ask();tell();e.preventDefault()}});
 size();draw();
 return{M,draw,set(d){if(d.day){day=d.day;const D=DAYS[day];h=Math.min(D.b,Math.max(D.a,h))}if(d.h!=null)h=d.h;if(d.th!=null)th=d.th;if('pick'in d){pick=d.pick;tell()}sunUp();ask()},get h(){return h},get day(){return day},at,resize(){gr=null;size();draw()},redraw(){gr=null;ask()},
  play(cb){clearInterval(play);play=0;if(!cb)return;const D=DAYS[day];if(h>=D.b-.2)h=D.a;play=setInterval(()=>{if(dead||!cv.isConnected){clearInterval(play);return}h=Math.min(D.b,h+.1);sunUp();ask();cb(h,h>=D.b);if(h>=D.b){clearInterval(play);play=0}},66)},playing:()=>!!play,end(){dead=true;clearInterval(play)}}}
g.T3D={View,model,hours,total,sun,DAYS,has:id=>!!shape(id)}})(window);
