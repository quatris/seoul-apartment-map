/* measures how smoothly the map moves: made-up fingers turn, pinch and drag it, and the time of every frame is noted.
   Work on the page is slowed to 1/N by waiting after each piece of work, to stand in for a slower phone. Results are written on the page */
(()=>{const q=new URLSearchParams(location.hash.slice(1)),N=+(q.get('slow')||1),out=document.createElement('pre');out.id='speed';out.style.cssText='position:fixed;left:0;top:0;right:0;z-index:99;margin:0;background:#fff;color:#000;font:13px/1.4 monospace;padding:8px;white-space:pre-wrap;pointer-events:none';
const R=window.requestAnimationFrame.bind(window);
/* every frame the map asks for goes through here, so its own work is timed and stretched */
const real=performance.now.bind(performance);let rec=null;window.requestAnimationFrame=f=>R(t=>{const a=real();/* the map's own clock runs N times as fast while it works, as it would on a slower phone */if(N>1)performance.now=()=>a+(real()-a)*N;f(t);const w=real()-a;performance.now=real;if(N>1){const end=a+w*N;while(real()<end);}if(rec)rec.work.push(w*N)});
addEventListener('load',()=>setTimeout(go,9000));
async function go(){document.body.append(out);const t=window.__t,m=t.map,cv=document.querySelector('#map canvas'),B=cv.getBoundingClientRect();document.querySelector('[data-act=hello]')?.click();const lines=[`screen ${innerWidth}x${innerHeight} at ${devicePixelRatio}, slowed ${N} times`];out.textContent=lines[0]+' measuring';
 const ev=(type,id,x,y)=>cv.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:B.left+x,clientY:B.top+y,bubbles:true,cancelable:true,isPrimary:id===11}));
 const W=B.width,H=B.height,X=W/2,Y=H*.55,wait=ms=>new Promise(r=>setTimeout(r,ms));
 const run=async(name,secs,step,start,end)=>{start();rec={gap:[],work:[]};let last=0,t0=0;await new Promise(done=>{const f=t=>{if(!t0)t0=t;if(last)rec.gap.push(t-last);last=t;const p=(t-t0)/1000/secs;if(p>=1)return done();step(p);R(f)};R(f)});end();const r=rec;rec=null;await wait(900);const s=a=>[...a].sort((x,y)=>x-y),g=s(r.gap),w=s(r.work),at=(a,p)=>a.length?a[Math.min(a.length-1,a.length*p|0)]:0;lines.push(`${name}: ${(1000*r.gap.length/r.gap.reduce((a,b)=>a+b,0)).toFixed(0)} frames a second, slowest 5% of frames ${at(g,.95).toFixed(0)} ms, worst ${g[g.length-1].toFixed(0)} ms. Map work a frame: middle ${at(w,.5).toFixed(1)}, slowest 5% ${at(w,.95).toFixed(1)}, worst ${(w[w.length-1]||0).toFixed(1)} ms`);out.textContent=lines.join('\n')};
 const pair=(an,r,cx=X,cy=Y)=>[[cx-Math.cos(an)*r,cy-Math.sin(an)*r],[cx+Math.cos(an)*r,cy+Math.sin(an)*r]],put=(ty,p)=>{ev(ty,11,...p[0]);ev(ty,12,...p[1])};
 const spots=[['whole area',10.6,t.byId.AlA001.xy],['one district',12.6,t.byId.AlA001.xy],['streets',14.6,t.byId.AlA001.xy],['one complex',16.2,t.byId.AlA001.xy]];
 for(const[n,z,xy]of spots){m.jump({x:xy[0],y:xy[1],z,b:0});await wait(1500);
  let p;await run(n+', turning',3,k=>{p=pair(k*Math.PI*1.6,W*.3);put('pointermove',p)},()=>put('pointerdown',pair(0,W*.3)),()=>put('pointerup',p));
  await run(n+', pinch and turn',3,k=>{p=pair(Math.sin(k*6.3)*1.1,W*(.16+.2*Math.abs(Math.sin(k*3.14))),X+Math.sin(k*6)*40,Y);put('pointermove',p)},()=>put('pointerdown',pair(0,W*.16)),()=>put('pointerup',p));
  let d;await run(n+', dragging',3,k=>{d=[X+Math.sin(k*9)*W*.35,Y+Math.cos(k*7)*H*.25];ev('pointermove',11,...d)},()=>ev('pointerdown',11,X,Y+H*.25),()=>ev('pointerup',11,...d))}
 lines.push('finished');out.textContent=lines.join('\n');document.title='finished'}})();
