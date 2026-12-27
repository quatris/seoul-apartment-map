/* Sums used by the page and by the update tool. No figures live here: they are all in data/. */
(g=>{'use strict';
const med=a=>{if(!a.length)return null;a=[...a].sort((x,y)=>x-y);const n=a.length,m=n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2;return Math.round(m*100)/100};
const day=d=>Date.parse(d+'T00:00:00Z')/864e5;
const won=v=>'₩'+(+v.toFixed(2))+'억',pct=v=>(v>0?'+':v<0?'−':'')+Math.abs(v)+'%';
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const nice=(d,y)=>{const[a,b,c]=d.split('-');return(c?+c+' ':'')+MON[b-1]+(y?' '+a:'')};
/* a sale is [date, floor, price, mark]; mark "x" means it was cancelled */
function price(r){const s=r.s.filter(x=>x[3]!=='x').sort((a,b)=>a[0]<b[0]?1:a[0]>b[0]?-1:0);if(!s.length)return null;
 const t0=day(s[0][0]);let w=s.filter(x=>t0-day(x[0])<=180);if(w.length<3)w=s.filter(x=>t0-day(x[0])<=400).slice(0,5);
 const m=med(w.map(x=>x[2])),far=x=>x[2]<m*.86||x[2]>m*1.2,ok=w.filter(x=>!far(x)),five=ok.filter((x,i)=>i<5||x[0]===ok[4][0]);/* all sales of the fifth one's day count, so their order can't matter */let p=med(five.map(x=>x[2]));const lo=Math.min(...ok.map(x=>x[2])),hi=Math.max(...ok.map(x=>x[2]));
 const odd=new Set(w.filter(far)),now=day(r.asof),last=ok[0]||s[0],few=ok.filter(x=>now-day(x[0])<=180).length<3,old=now-day(last[0])>120;
 const A=ok.filter(x=>now-day(x[0])<=90),B=s.filter(x=>!odd.has(x)&&now-day(x[0])>90&&now-day(x[0])<=270);const q=A.length>2&&B.length>2?Math.round((med(A.map(x=>x[2]))/med(B.map(x=>x[2]))-1)*1000)/10:null;
 if(r.fix)p=r.fix.p;return{p,lo,hi,n:five.length,odd:r.fix?new Set():odd,last:s[0],few:few||!!r.fix,old,q:r.fix?null:q}}
const band=p=>p<=16?'in':p<=19?'st':'up',cap=p=>Math.min(loan.find(x=>p<=x[0])[1],Math.round(p*ltv*100)/100);
/* [up to this price, most a bank can lend] */
let loan=[[15,6],[25,4],[1e9,2]],ltv=.4,cost={tax:[3.3,3.5],fee:[[9,.4],[12,.5],[15,.6],[1e9,.7]]};
const r2=v=>Math.round(v*100)/100,fee=p=>p*cost.fee.find(x=>p<x[0])[1]/100;
/* what a move takes: the price, less what the old home sells for, plus the purchase tax and the most both agents can ask */
function move(h,p,yp){const tax=r2(p*cost.tax[h.m>85?1:0]/100),ag=r2(fee(p)+fee(yp)),need=r2(p-yp+tax+ag),c=cap(p);return{tax,rate:cost.tax[h.m>85?1:0],ag,need,cap:c,cash:r2(Math.max(0,need-c))}}
const rules=r=>{if(!r)return;if(r.loan&&r.loan.length)loan=r.loan;if(r.ltv)ltv=r.ltv;if(r.cost)cost=r.cost};
function gaps(r,p,Y,yp){const a=[],y1=Object.fromEntries(r.y),y2=Object.fromEntries(Y.y);for(const y in y2)if(y1[y])a.push([y,+(y1[y]-y2[y]).toFixed(2)]);return{y:a,now:+(p-yp).toFixed(2)}}
function all(H,D,FX){const Y=D.yours.p!=null?{p:D.yours.p}:price(D.yours),out={},g1=[];
 for(const h of H){const r=D.homes[h.id],t=price(r),yr=Object.fromEntries(r.y),f=FX[h.id]||{},o={...t,r,f};o.band=band(o.p);o.cap=cap(o.p);o.mv=move(h,o.p,Y.p);
  o.g=yr[2021]?Math.round((o.p/yr[2021]-1)*100):null;o.g2=yr[2024]?Math.round((o.p/yr[2024]-1)*100):null;o.gap=gaps(r,o.p,D.yours,Y.p);
  o.walk=h.st.length?h.st[0][3]:null;const k=r.kb&&r.kb.length?r.kb[r.kb.length-1]:null;/* [date, estimate, lease deposit, asking average, for sale, for lease, for rent] */
  o.k=k;o.kok=!!k&&(k[1]==null||Math.abs(k[1]/o.p-1)<=.12)&&(k[3]==null||(k[3]/o.p>.85&&k[3]/o.p<1.25));if(!h.o&&o.g!=null)g1.push(o.g);out[h.id]=o}
 const mid=med(g1);
 for(const h of H){const o=out[h.id];o.star=o.band==='in'&&h.m>=75&&o.walk!=null&&o.walk<=7&&o.g!=null&&o.g>=25&&!o.few&&!o.old;[o.good,o.bad]=points(h,o,mid)}
 return{of:out,mid,yours:Y}}
const hub=[['Gangnam',0],['City Hall',1],['Yeouido',2]];
function points(h,o,mid){const G=[...(h.gx||[])],B=[...(h.bx||[])],p=o.p,f=o.f,w=o.walk,st=h.st[0],near=(h.tr?hub.map(([n,i])=>[n,h.tr[i]?h.tr[i][0]:999]):[['',999]]).sort((a,b)=>a[1]-b[1])[0],far=hub.map(([n,i])=>[n,h.km[i]]).sort((a,b)=>a[1]-b[1])[0],t=h.y+30;
 if(o.g!=null&&o.g>=mid+3)G.push(`Prices are up ${o.g}% since 2021, against ${Math.round(mid)}% for the middle Seoul home here.`);
 if(near[1]<=25)G.push(`About ${near[1]} minutes to ${near[0]} by train, door to gate.`);
 if(w!=null&&w<=5)G.push(`${w<=2?'Right beside':'A short walk from'} ${st[0]} Station${st[1].length===2?', where two lines meet':st[1].length>2?', where several lines meet':''}.`);
 if(h.y>=2015)G.push(h.y>=2025?`Brand new: people started moving in during ${h.y}.`:`Fairly new: it was built in ${h.y}.`);
 if(f.park>=1.4)G.push(`Plenty of parking, with ${f.park} spaces per home.`);
 if((h.h||0)>=2400&&G.length<3)G.push(`A big complex of ${h.h.toLocaleString('en')} homes, so sales are frequent and prices are easy to compare.`);
 if(h.sun&&h.sun[0]>=3.3)G.push('Winter sun reaches the lower floors well.');
 if(!G.length)G.push(near[1]<=40?`About ${near[1]} minutes to ${near[0]} by train, door to gate.`:`Built in ${h.y}, with ${(h.h||0).toLocaleString('en')} homes.`);
 if(o.old)B.push('No sale of this size for more than four months, so the price may be out of date.');
 if(p>16)B.push(`It sells for about ${won(p-15)} more than ₩15억.`);else if(p>loan[0][0])B.push(`Just over ₩${loan[0][0]}억, where the loan cap drops from ₩${loan[0][1]}억 to ₩${loan[1][1]}억.`);
 if(f.park&&f.park<1)B.push(`Parking is tight, with ${f.park} spaces per home.`);
 if(t<=2026)B.push(`Built in ${h.y}, so it’s old, and much of its value rides on rebuilding or remodeling.`);else if(t<=2029)B.push(`It turns 30 in ${t}, before you’d buy it.`);else if(t<=2034)B.push(`It turns 30 in ${t}, around when you’d buy or sell it.`);
 if(w!=null&&w>=12)B.push(`${st[0]}, the nearest station, is about ${w} minutes on foot.`);
 if(o.g!=null&&o.g<=16)B.push(o.g<=0?'Prices haven’t risen since 2021.':`Slow growth: only ${o.g}% since 2021.`);
 if(h.up)B.push(`The walk home climbs about ${h.up} m from the station.`);
 if(h.tr&&near[1]>=45)B.push(`Even the nearest big office area, ${near[0]}, is about ${near[1]} minutes away by train.`);
 if(h.sun&&h.sun[0]<1.7)B.push('Lower floors get little sun in winter.');
 if(!B.length)B.push(!h.tr?`${far[1]} km from the nearest big office area, ${far[0]}.`:'Nothing stands out against it in these figures.');
 return[G.slice(0,5),B.slice(0,5)]}
g.CALC={rules,move,med,day,won,pct,nice,price,band,cap,all,MON}})(typeof window==='undefined'?globalThis:window);
