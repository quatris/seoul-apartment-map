/* Paints the ground: land, water, parks, roads, buildings and railways. The page uses it, and so does a worker,
   a helper that paints beside the page so that a finger on the map never has to wait for it */
(self=>{'use strict';
self.GROUND=function(M,plotList){
const LC=Object.fromEntries(M.rail.map(r=>[r[0],r[2]]));
const AB=new Uint8Array(128).fill(255);[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'].forEach((c,i)=>AB[c.charCodeAt(0)]=i);
function dec(s){const xy=[],rs=[0],fs=[0];let v=0,sh=0,px=0,py=0,ax=0;
 for(let i=0;i<=s.length;i++){const c=i<s.length?s.charCodeAt(i):32;
  if(c===32||c===44){if(xy.length/2>rs[rs.length-1])rs.push(xy.length/2);if(c===32&&rs.length-1>fs[fs.length-1])fs.push(rs.length-1);continue}
  const d=AB[c];v|=(d&31)<<sh;if(d&32){sh+=5;continue}const n=v&1?-((v+1)>>1):v>>1;v=sh=0;if(ax){py+=n;xy.push(px,py);ax=0}else{px+=n;ax=1}}
 const n=fs.length-1,b=new Int32Array(n*4),X=Int32Array.from(xy);
 for(let f=0;f<n;f++){let a=1e9,c=1e9,d=-1e9,e=-1e9;for(let i=rs[fs[f]];i<rs[fs[f+1]];i++){const x=X[2*i],y=X[2*i+1];if(x<a)a=x;if(x>d)d=x;if(y<c)c=y;if(y>e)e=y}b.set([a,c,d,e],f*4)}
 return{n,xy:X,rs:Int32Array.from(rs),fs:Int32Array.from(fs),b}}
/* every piece is encoded on its own, so pieces are joined after decoding */
const join=g=>{const xy=[],rs=[0],fs=[0],b=[];for(const p of g){const a=xy.length/2,r0=rs.length-1;for(const v of p.xy)xy.push(v);for(let i=1;i<p.rs.length;i++)rs.push(a+p.rs[i]);for(let i=1;i<p.fs.length;i++)fs.push(r0+p.fs[i]);for(const v of p.b)b.push(v)}return{n:fs.length-1,xy:Int32Array.from(xy),rs,fs,b}};
/* the layers. Some come later: add() takes them, and pieces for homes that joined the list later are joined on */
const SRC={},L_={},NONE={n:0,xy:new Int32Array(0),rs:[0],fs:[0],b:[]},lay=k=>{if(L_[k])return L_[k];const s=SRC[k]||(typeof M[k]==='string'?[M[k]]:null);return s?L_[k]=s.length>1?join(s.map(dec)):dec(s[0]):NONE},ready=()=>!!SRC.r1;
const add=o=>{for(const k in o){SRC[k]=o[k];delete L_[k]}};
const RAIL=M.rail.map(r=>({c:r[2],k:r[0],g:null,s:r[3]})),rg=r=>r.g||(r.g=dec(r.s));
let PL=null;const plots=()=>PL||(PL=join(plotList.map(dec)));
const TH={l:{land:'#f4f2ee',out:'rgba(236,236,236,.5)',water:'#a8d3ee',green:'#d2e8c5',b:'#e2dcd3',bh:'#c9bfb2',bs:'#cfc7bb',mw:'#f6c667',mwc:'#d99a2b',pr:'#fff',prc:'#cfc9bf',se:'#fff',sec:'#dcd6cc',re:'#ffffff',gu:'rgba(90,100,120,.45)',seoul:'#4a5670',plot:'rgba(10,92,255,.13)',plots:'rgba(10,92,255,.55)',halo:'rgba(255,255,255,.85)',sf:'#fff',sb:'#2a313d'},
 d:{land:'#20252d',out:'rgba(14,16,20,.5)',water:'#174a6e',green:'#263f31',b:'#2a3039',bh:'#4a5362',bs:'#333a45',mw:'#7d6430',mwc:'#3a2f18',pr:'#3f4753',prc:'#15181d',se:'#343b46',sec:'#15181d',re:'#2b313a',gu:'rgba(160,172,192,.4)',seoul:'#a3b0c6',plot:'rgba(110,155,255,.2)',plots:'rgba(130,170,255,.7)',halo:'rgba(20,23,28,.85)',sf:'#14171c',sb:'#e8edf4'}};function path(c,g,x0,y0,k,w,h,poly){const x1=x0+w/k,y1=y0+h/k,m=6/k;c.beginPath();let any=0;
 for(let f=0;f<g.n;f++){const b=f*4;if(g.b[b]>x1+m||g.b[b+2]<x0-m||g.b[b+1]>y1+m||g.b[b+3]<y0-m)continue;any=1;
  for(let r=g.fs[f];r<g.fs[f+1];r++){let i=g.rs[r];const e=g.rs[r+1];c.moveTo((g.xy[2*i]-x0)*k,(g.xy[2*i+1]-y0)*k);for(i++;i<e;i++)c.lineTo((g.xy[2*i]-x0)*k,(g.xy[2*i+1]-y0)*k);if(poly)c.closePath()}}
 return any}
/* paints a piece of ground a layer at a time, so that the engine can stop between layers and keep up with a finger */
function*paintG(c,x0,y0,k,w,h,z,res,o={}){const T=o.dark?TH.d:TH.l,fill=(l,s)=>{if(path(c,lay(l),x0,y0,k,w,h,1)){c.fillStyle=s;c.fill('evenodd')}},line=(g,s,lw,dash)=>{if(lw>0&&path(c,g,x0,y0,k,w,h,0)){c.setLineDash(dash?dash.map(d=>d*res):[]);c.strokeStyle=s;c.lineWidth=lw*res;c.stroke()}};
 const fine=z>=12&&ready();
 c.lineCap='round';c.lineJoin='round';c.fillStyle=T.land;c.fillRect(0,0,w,h);
 fill(fine?'g1':'g0',T.green);yield;fill(fine?'w1':'w0',T.water);yield;if(fine)line(lay('wl'),T.water,z>=14?2.2:1.2);
 const v=(a,b,d,e)=>z<=11?a:z===12?b:z===13?d:z===14?e:e*1.75**(z-14);
 const sets=fine?[['r1','re','sec',z>=15?v(0,0,0,1.6):z===14?.9:0,1],['t1','se','sec',v(0,0,1.4,2.4),1],['s1','se','sec',v(0,1.2,2.2,3.4),1],['p1','pr','prc',v(0,2.1,3.2,4.8),1.2],['ml','mw','mwc',v(0,.8,1.4,2.2),.8],['m1','mw','mwc',v(0,2.4,3.4,5),1.2]]:[['p0','pr','prc',z<=9?.7:z>=13?2.6:1.3,z<=9?0:.7],['m0','mw','mwc',z<=9?1.2:z>=13?3.2:1.9,.5]];
 for(const[l,,b,lw,cw]of sets)if(lw&&z>=13||lw&&!fine||lw&&z===12&&l!=='s1'){line(lay(l),T[b],lw+cw);yield}
 for(const[l,a,,lw]of sets)if(lw){line(lay(l),T[a],lw);yield}
 if(z>=15&&fine&&!o.flat){fill('bo',T.b);if(path(c,lay('bh'),x0,y0,k,w,h,1)){c.fillStyle=T.bh;c.fill('evenodd')}yield}
 if(z>=13){const pg=o.flat||plots();if(pg&&path(c,pg,x0,y0,k,w,h,1)){c.fillStyle=T.plot;c.fill('evenodd');c.setLineDash([]);c.strokeStyle=T.plots;c.lineWidth=1.3*res;c.stroke()}}
 if(!o.mini){const s=lay('seoul');c.beginPath();c.rect(0,0,w,h);for(let r=0;r<s.rs.length-1;r++){let i=s.rs[r];c.moveTo((s.xy[2*i]-x0)*k,(s.xy[2*i+1]-y0)*k);for(i++;i<s.rs[r+1];i++)c.lineTo((s.xy[2*i]-x0)*k,(s.xy[2*i+1]-y0)*k);c.closePath()}c.fillStyle=T.out;c.fill('evenodd');
  if(z>=11)line(lay('gu'),T.gu,1,[4,3]);line(s,T.seoul,z<=10?1.6:2.2);yield}
 const rw=z<=9?1.1:z===10?1.4:z===11?1.9:z===12?2.5:z===13?3.2:z===14?3.8:4.6;
 for(const r of RAIL)z>10&&line(rg(r),T.halo,rw+1.6);
 yield;c.globalAlpha=z<=10?.5:z===11?.62:z===12?.8:.95;for(const r of RAIL)line(rg(r),o.dark?mix(r.c):r.c,rw);c.globalAlpha=1;
 if(z>=11){c.setLineDash([]);const R=z===11?1.7:z===12?2.8:z===13?4:z===14?5.5:7;for(const s of M.st){const x=(s[1]-x0)*k,y=(s[2]-y0)*k,m=R*res*2;if(x<-m||y<-m||x>w+m||y>h+m)continue;const two=s[3].length>1;c.beginPath();c.arc(x,y,(two&&z>11?R*1.25:R)*res,0,7);c.fillStyle=T.sf;c.fill();c.strokeStyle=two?T.sb:o.dark?mix(LC[s[3]]||'#888'):LC[s[3]]||'#888';c.lineWidth=(z<=11?1:z<=13?1.8:2.6)*res;c.stroke()}}}
function paint(...a){for(const _ of paintG(...a));}
const mixc={};function mix(h){return mixc[h]||(mixc[h]='#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.72+255*.28).toString(16).padStart(2,'0')).join(''))}
return{dec,lay,ready,add,paint,paintG,land:d=>(d?TH.d:TH.l).land}};
/* as a worker: paint one square at a time and hand the picture over */
if(typeof document==='undefined'&&typeof self.postMessage==='function'){let G=null,q=[],busy=false;const chan=new MessageChannel(),next=()=>{busy=true;chan.port2.postMessage(0)};
 chan.port1.onmessage=()=>{busy=false;const j=q.shift();if(!j)return;try{const c=new OffscreenCanvas(j.n,j.n),g=c.getContext('2d',{alpha:false,willReadFrequently:true});G.paint(g,j.x0,j.y0,j.k,j.n,j.n,j.z,j.res,{dark:j.dark});const b=c.transferToImageBitmap();self.postMessage({id:j.id,ver:j.ver,b},[b])}catch(e){self.postMessage({id:j.id,ver:j.ver,fail:String(e)})}if(q.length)next()};
 self.onmessage=e=>{const m=e.data;if(m.M){G=self.GROUND(m.M,m.plots);self.postMessage({ok:typeof OffscreenCanvas==='function'&&!!new OffscreenCanvas(1,1).getContext('2d')})}if(m.add)G.add(m.add);if(m.jobs){q.push(...m.jobs);if(!busy&&q.length)next()}if(m.warm)for(const k of m.warm)G.lay(k)}}
})(typeof self!=='undefined'?self:window);
