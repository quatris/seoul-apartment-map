/* Sums used by the page and by the update tool. No figures live here: they are all in data/. Every sentence comes as [English, Korean]. */
(g=>{'use strict';
const med=a=>{if(!a.length)return null;a=[...a].sort((x,y)=>x-y);const n=a.length,m=n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2;return Math.round(m*100)/100};
const day=d=>Date.parse(d+'T00:00:00Z')/864e5;
const won=v=>'₩'+(+v.toFixed(2))+'억',pct=v=>(v>0?'+':v<0?'−':'')+Math.abs(v)+'%';
const wonK=v=>{const w=Math.round(v*1e4),e=Math.floor(w/1e4),m=w%1e4;return(e?e+'억':'')+(e&&m?' ':'')+(m?m.toLocaleString('en')+'만':'')||'0원'};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const nice=(d,y)=>{const[a,b,c]=d.split('-');return(c?+c+' ':'')+MON[b-1]+(y?' '+a:'')},niceK=(d,y)=>{const[a,b,c]=d.split('-');return(y?a+'년 ':'')+ +b+'월'+(c?' '+ +c+'일':'')};
/* the owner's rules for the list: the same pyeong or more, nothing under the 5th floor, taller buildings first, apartment complexes only */
const RULE={sup:99,m:75,floor:5,tall:20,edu:60,edu2:45};/* 30 pyeong is 99.17㎡ of supply area, and KB cuts the decimals off, so a type it calls 99 can pass; the inside area is at least 75㎡ */
const pyeong=s=>Math.round(s/3.3058);
const byDay=(a,b)=>a[0]<b[0]?1:a[0]>b[0]?-1:0;
/* a sale is [date, floor, price, mark]; mark "x" means it was cancelled. Only sales on the 5th floor or higher count, unless a home has none */
function price(r){const s0=r.s.filter(x=>x[3]!=='x').sort(byDay);if(!s0.length)return null;
 const up=s0.filter(x=>x[1]==null||x[1]>=RULE.floor),only=!up.length,s=only?s0:up,low=new Set(only?[]:s0.filter(x=>x[1]!=null&&x[1]<RULE.floor));
 const t0=day(s[0][0]);let w=s.filter(x=>t0-day(x[0])<=180);if(w.length<3)w=s.filter(x=>t0-day(x[0])<=400).slice(0,5);
 const m=med(w.map(x=>x[2])),far=x=>x[2]<m*.86||x[2]>m*1.2,ok=w.filter(x=>!far(x)),five=ok.filter((x,i)=>i<5||x[0]===ok[4][0]);/* all sales of the fifth one's day count, so their order can't matter */let p=med(five.map(x=>x[2]));const lo=Math.min(...ok.map(x=>x[2])),hi=Math.max(...ok.map(x=>x[2]));
 const odd=new Set(w.filter(far)),now=day(r.asof),last=ok[0]||s[0],few=ok.filter(x=>now-day(x[0])<=180).length<3,old=now-day(last[0])>120;
 const A=ok.filter(x=>now-day(x[0])<=90),B=s.filter(x=>!odd.has(x)&&now-day(x[0])>90&&now-day(x[0])<=270);const q=A.length>2&&B.length>2?Math.round((med(A.map(x=>x[2]))/med(B.map(x=>x[2]))-1)*1000)/10:null;
 if(r.fix)p=r.fix.p;return{p,lo,hi,n:five.length,odd:r.fix?new Set():odd,low:r.fix?new Set():low,only,last:s0[0],few:few||!!r.fix,old,q:r.fix?null:q}}
const band=p=>p<=16?'in':p<=19?'st':'up',cap=p=>Math.min(loan.find(x=>p<=x[0])[1],Math.round(p*ltv*100)/100);
/* [up to this price, most a bank can lend] */
let loan=[[15,6],[25,4],[1e9,2]],ltv=.4,T=null;
const r2=v=>Math.round(v*100)/100,rules=r=>{if(!r)return;if(r.loan&&r.loan.length)loan=r.loan;if(r.ltv)ltv=r.ltv},taxes=t=>{if(t)T=t;return T};
/* Taxes and fees. Every rate comes from data/tax.js. Prices go in as 억, amounts come out as won, and taxes drop what's under 10 won, as the tax office does.
   Tables read [up to this price in 억, value]; those for agents and the bond read [below this price, value] */
const U=1e8,ten=v=>Math.floor(v/10+1e-4)*10,upto=(l,v)=>l.find(x=>v<=x[0]),below=(l,v)=>l.find(x=>v<x[0]),manw=v=>Math.round(v/1e4+1e-6)*1e4;
const steps=(l,v)=>{let s=0,a=0;for(const[t,r]of l){if(v<=a)break;s+=(Math.min(v,t*U)-a)*r/100;a=t*U}return s};
const agent=(p,pc)=>ten(Math.round(p*U)*(pc??below(T.agent.fee,p)[1])/100*(1+T.agent.vat/100));
/* the first purchase tax, in percent: 1 up to 6억, a slope to 3 at 9억, then 3 */
const first=p=>{const[a,x]=T.buy.low,[b,y]=T.buy.high;return p<=a?x:p>b?y:Math.round((x+(p-a)*(y-x)/(b-a))*100)/100};
/* o: p price, m ㎡ inside, seoul, two (a second home that isn't being swapped), loan */
function buy(o){const P=Math.round(o.p*U),B=T.buy,big=o.m>B.big,r=o.two?B.two[0]:first(o.p),e=o.two?B.two[1]:+(r*B.edu).toFixed(4),u=!big?0:o.two?B.two[2]:B.rural,S=T.paper.scriv,i=S.findIndex(x=>o.p<=x[0]),q=S[i<0?S.length-1:i],from=i>0?S[i-1][0]*U:0;
 const br=below(T.bond[o.seoul?'seoul':'other'],o.p*T.pub.share)[1],bond=manw(P*T.pub.share*br/100),L=o.loan>0?Math.round(o.loan*U):0,lb=L?manw(L*T.bond.reg*T.bond.loan/100):0;
 const x={tax:ten(P*r/100),edu:ten(P*e/100),rural:ten(P*u/100),stamp:upto(T.stamp.deed,o.p)[1]*1e4,bond:ten(bond*T.bond.cut/100),file:T.paper.file*1e4,scriv:ten((q[1]*1e4+(P-from)*q[2]/1e4+T.paper.extra*1e4)*(1+T.agent.vat/100)),agent:agent(o.p),lstamp:L?upto(T.stamp.loan,o.loan)[1]*1e4*T.stamp.share:0,lbond:ten(lb*T.bond.cut/100)};
 const taxs=x.tax+x.edu+x.rural;return{x,r,e,u,rate:+(r+e+u).toFixed(2),fee:below(T.agent.fee,o.p)[1],br,bondAt:bond,lbAt:lb,tax:taxs,total:Object.values(x).reduce((a,b)=>a+b,0)}}
/* o: p price, paid, costs (all 억), held and lived in full years, year of the sale, n owners, late (still two homes after the deadline), reg (bought while the area was already regulated), left (a loan to pay off) */
function sell(o){const S=T.sell,P=Math.round(o.p*U),ag=agent(o.p,o.pc),off=o.left>0?T.paper.off*1e4:0,held=o.held??null,lived=o.lived??0,yr=o.year||9999,n=o.n||1,one=!o.late&&(held==null||held>=S.hold)&&(!o.reg||lived>=S.live),base={agent:ag,off,one,fee:below(T.agent.fee,o.p)[1]};
 if(one&&o.p<=S.free)return{...base,free:true,tax:0,local:0,due:0,total:ag+off};
 if(o.paid==null||held==null)return{...base,miss:true,tax:0,local:0,due:0,total:ag+off};
 const gain=Math.max(0,P-Math.round(o.paid*U)-Math.round((o.costs||0)*U)-ag),part=one?(P-S.free*U)/P:1,g=gain*part,y=l=>l.find(x=>yr<=x[0]),live=lived>=2?lived:0;
 let dr=0,cap=0;if(held>=3){if(one&&live){const k=y(S.stay);dr=Math.min(10,held)*k[1]+Math.min(10,live)*k[2];cap=k[3]}else if(!o.late){const k=y(S.plain),a=Math.min(15,held)*k[1],b=Math.min(15,live)*k[2];dr=Math.max(a,b);cap=y(S.stay)[3]}}
 const ded=Math.min(g*dr/100,cap?cap*U:1/0),long=one&&lived>=S.long.live&&o.p<=S.long.top&&yr>=S.long.from,basic=(long?S.long.won:S.basic)*1e4,each=Math.max(0,(g-ded)/n-basic),add=o.late?y(S.add)[1]:0,sh=held<2?S.short.find(x=>held<x[0])[1]:0;
 const t=Math.max(steps(S.steps,each)+each*add/100,each*sh/100),tax=ten(t)*n,local=ten(ten(t)*S.local/100)*n;
 return{...base,gain,part,g,dr,ded,basic,long,each,add,sh,n,tax,local,due:tax+local,total:ag+off+tax+local}}
/* what owning costs each year. small.use is 1 while the lower rates for one home up to 9억 are in force */
function yearly(o){const Y=T.year,W=T.pub.share*o.p,v=W*U,sh=upto(Y.share,W)[1]/100,b=v*sh,home=ten(steps(Y.small.use&&W<=Y.small.top?Y.small.steps:Y.steps,b)),city=ten(b*Y.city/100),edu=ten(home*Y.edu/100),G=Y.big,over=(x,f)=>{const q=Math.max(0,x-f)*U*G.share/100;return Math.max(0,steps(G.steps,q)-q*sh*Y.steps[Y.steps.length-1][1]/100)},a=over(W,G.free),z=o.n===2?2*over(W/2,G.each):a,nat=ten(Math.min(a,z)),rural=ten(nat*G.rural/100);return{pub:W,home,city,edu,nat,rural,total:home+city+edu+nat+rural}}
/* a home loan: what it costs a month, in equal payments, and the yearly income a bank would want to see for it. The income test uses a higher rate than the real one */
const pay=(v,rate,yrs)=>{const i=rate/1200,n=yrs*12;return i?v*i/(1-Math.pow(1+i,-n)):v/n};
function owe(loan,rate){const L=T.borrow,v=Math.round(loan*U),q=rate??L.rate,m=pay(v,q,L.years);return{rate:q,years:L.years,month:ten(m),interest:Math.max(0,m*L.years*12-v),income:pay(v,q+L.stress,L.years)*12/(L.dsr/100),income5:pay(v,q+L.reset,L.years)*12/(L.dsr/100)}}
/* how far the yearly average fell after its high of 2021 or 2022, in percent, to the low by 2024. null when there are no sales to go by */
function dip(y){const o=Object.fromEntries(y);if(!o[2021]&&!o[2022]||!o[2023])return null;const at=(o[2022]||0)>(o[2021]||0)?2022:2021;let lo=at,k=at+1;for(;k<=2024;k++)if(o[k]&&o[k]<o[lo])lo=k;return{at,lo,v:Math.round((o[lo]/o[at]-1)*1000)/10}}
/* what a move takes: the price, less what the old home sells for, plus every tax and fee on both. The old home is sold first, or in time, and nothing is borrowed */
function move(h,p,yp){const b=buy({p,m:h.m,seoul:!h.o}),s=sell({p:yp}),need=r2(p-yp+(b.total+s.total)/U),c=cap(p);return{b,s,rate:b.rate,need,cap:c,cash:r2(Math.max(0,need-c))}}
function gaps(r,p,Y,yp){const a=[],y1=Object.fromEntries(r.y),y2=Object.fromEntries(Y.y);for(const y in y2)if(y1[y])a.push([y,+(y1[y]-y2[y]).toFixed(2)]);return{y:a,now:+(p-yp).toFixed(2)}}
const hub=[['Gangnam',0,'강남'],['City Hall',1,'시청'],['Yeouido',2,'여의도']],hubs=h=>h.tr?hub.filter(x=>h.tr[x[1]]).map(([n,i,k])=>[n,h.tr[i][0],k]).sort((a,b)=>a[1]-b[1])[0]:null;
/* Schools, 0 to 100. 60 parts: the grade of the school area its elementary school sits in (the middle schools around it, by the share of pupils who go on to science, language and other selective high schools), against the whole country. 25: the walk to the elementary school. 15: well-known academies, and how far their street is from the school. What wasn't found counts as 50 */
const lim=v=>Math.max(0,Math.min(100,v)),edu=s=>{if(!s)return null;const g=Math.round(lim(100-2.4*s.g[0])),w=s.e[3]?Math.round(lim((1200-s.e[3])/9)):50,a=!s.a?50:!s.a[0]?0:Math.round(Math.min(100,s.a[0]*10)*Math.max(0,Math.min(1,(2200-s.a[1])/1600)));return{n:Math.round(.6*g+.25*w+.15*a),g,w,a}};
/* The list test. Two or more marks and a home goes, unless a new line is planned nearby:
   walk  the nearest open station is 15 minutes or more on foot, or there is none
   far   the nearest of Gangnam, City Hall and Yeouido is 45 minutes or more by train, or there is no train
   slow  growth since 2021 is 10 points or more behind the middle Seoul home on the list
   edu   the schools score under 60 out of 100. Under 45 it counts twice
   low   the tallest building has fewer than 20 floors. It counts only beside one of the others, so height alone never removes a home */
/* '이에요' after a consonant, '예요' after a vowel */
const ye=s=>{const c=s.charCodeAt(s.length-1)-0xAC00;return s+(c>=0&&c<11172&&c%28?'이에요':'예요')};
/* restaurants that have lasted: the ones a list or the press vouches for within 2 km, nearest first, then a few from the licence records. n counts the vouched ones within 1.5 km */
const eats=(h,FD)=>{if(!FD)return null;const a=Object.entries(FD.p).map(([k,v])=>[Math.max(50,Math.round(Math.hypot(v[9]-h.xy[0],v[10]-h.xy[1])*.9475/50)*50),k,v[5]!=='L']).sort((p,q)=>p[0]-q[0]),v=a.filter(x=>x[2]),in2=v.filter(x=>x[0]<=2000),show=in2.slice(0,5);if(show.length<4)show.push(...a.filter(x=>!x[2]&&x[0]<=1500).slice(0,4-show.length));return{n:v.filter(x=>x[0]<=1500).length,n2:in2.length,show,far:in2.length?null:v[0]||null}};
const strikes=(h,o,mid)=>{const a=[],n=hubs(h);if(o.walk==null||o.walk>=15)a.push('walk');if(!n||n[1]>=45)a.push('far');if(o.g!=null&&o.g<=mid-10)a.push('slow');if(o.edu&&o.edu.n<RULE.edu)a.push('edu');if(a.length&&o.f.fl&&o.f.fl[1]<RULE.tall)a.push('low');return a};
const marks=o=>o.why.length+(o.edu&&o.edu.n<RULE.edu2?1:0);
/* best match: close to a station, quick to the big office areas, up more than the rest, good schools, and in tall buildings */
function score(h,o,mid){const n=hubs(h),t=n?n[1]:999,w=o.walk==null?999:o.walk,d=o.g==null?null:o.g-mid,e=o.edu?o.edu.n:null,f=o.f.fl?o.f.fl[1]:0;
 return(w<=5?3:w<=8?2:w<=12?1:0)+(t<=25?3:t<=35?2:t<45?1:0)+(d==null?1:d>=8?3:d>=0?2:d>=-10?1:0)+(e==null?1:e>=90?3:e>=78?2:e>=RULE.edu?1:0)+(f>=30?2:f>=RULE.tall?1:0)+(o.eat&&o.eat.n>=2?1:0)-(o.weak?3:0)-(o.few||o.old?1:0)}
function all(H,D,FX,L,SC,FD){const Y=D.yours.p!=null?{p:D.yours.p}:price(D.yours),out={},g1=[],plans=L&&L.plans||{};
 for(const h of H){const r=D.homes[h.id],t=price(r),yr=Object.fromEntries(r.y),f=FX[h.id]||{},o={...t,r,f,s:SC&&SC[h.id]||null};o.edu=edu(o.s);o.eat=eats(h,FD);if(o.eat&&o.eat.show[0])o.eat.eg=FD.p[o.eat.show[0][1]];o.band=band(o.p);o.cap=cap(o.p);o.mv=move(h,o.p,Y.p);
  o.g=yr[2021]?Math.round((o.p/yr[2021]-1)*100):null;o.g2=yr[2024]?Math.round((o.p/yr[2024]-1)*100):null;o.gap=gaps(r,o.p,D.yours,Y.p);
  o.walk=h.st.length?h.st[0][3]:null;const k=r.kb&&r.kb.length?r.kb[r.kb.length-1]:null;/* [date, estimate, lease deposit, asking average, for sale, for lease, for rent] */
  o.k=k;o.kok=!!k&&(k[1]==null||Math.abs(k[1]/o.p-1)<=.12)&&(k[3]==null||(k[3]/o.p>.85&&k[3]/o.p<1.25));o.plan=plans[h.id]||null;if(!h.o&&o.g!=null)g1.push(o.g);out[h.id]=o}
 const mid=med(g1);
 for(const h of H){const o=out[h.id];o.why=strikes(h,o,mid);o.weak=marks(o)>1;o.score=score(h,o,mid);o.star=o.band==='in'&&h.m>=RULE.m&&o.walk!=null&&o.walk<=7&&o.g!=null&&o.g>=25&&!o.few&&!o.old&&!o.weak&&(!o.edu||o.edu.n>=RULE.edu);[o.good,o.bad]=points(h,o,mid)}
 return{of:out,mid,yours:Y}}
const stK=n=>((g.KO&&g.KO.st&&g.KO.st[n])||n)+'역',comma=v=>v.toLocaleString('en');
function points(h,o,mid){const G=(h.gx||[]).map((t,i)=>[t,(h.ko&&h.ko.gx||[])[i]||t]),B=(h.bx||[]).map((t,i)=>[t,(h.ko&&h.ko.bx||[])[i]||t]),p=o.p,f=o.f,w=o.walk,st=h.st[0],near=hubs(h),far=hub.map(([n,i,k])=>[n,h.km[i],k]).sort((a,b)=>a[1]-b[1])[0],t=h.y+30,top=f.fl?f.fl[1]:null,by=near&&[`About ${near[1]} minutes to ${near[0]} by train, door to gate.`,`집에서 ${near[2]}역 개찰구까지 전철로 약 ${near[1]}분이에요.`];
 if(o.g!=null&&o.g>=mid+3)G.push([`Prices are up ${o.g}% since 2021, against ${Math.round(mid)}% for the middle Seoul home here.`,`2021년보다 ${o.g}% 올랐어요. 이 목록의 서울 아파트 중간값은 ${Math.round(mid)}%예요.`]);
 if(near&&near[1]<=25)G.push(by);
 const e=o.edu,sc=o.s,at=sc?(sc.g[2]?['Gyeonggi','경기도']:['Seoul','서울']):null;
 if(e&&e.n>=80)G.push([`Good schools: its elementary school area is in ${at[0]}’s top ${Math.max(1,Math.round(sc.g[1]))}%${sc.e[2]&&sc.e[2]<=5?`, and the school is ${sc.e[2]===1?'a minute':sc.e[2]+' minutes'} away on foot`:''}.`,`학군이 좋아요. 배정 초등학교 학군이 ${at[1]} 상위 ${Math.max(1,Math.round(sc.g[1]))}%${sc.e[2]&&sc.e[2]<=5?`이고, 학교까지 도보 ${sc.e[2]}분이에요`:'예요'}.`]);
 if(w!=null&&w<=5)G.push([`${w<=2?'Right beside':'A short walk from'} ${st[0]} Station${st[1].length===2?', where two lines meet':st[1].length>2?', where several lines meet':''}.`,`${stK(st[0])}${st[1].length>1?'(환승역)':''} ${w<=2?'바로 앞':'초역세권'}, 도보 약 ${w}분이에요.`]);
 if(top>=30)G.push([`Tall towers, up to ${top} floors.`,`최고 ${top}층의 고층 단지예요.`]);
 if(h.y>=2015)G.push(h.y>=2025?[`Brand new: people started moving in during ${h.y}.`,`${h.y}년에 입주를 시작한 새 아파트예요.`]:[`Fairly new: it was built in ${h.y}.`,`${h.y}년에 준공한 준신축이에요.`]);
 if(f.park>=1.4)G.push([`Plenty of parking, with ${f.park} spaces per home.`,`세대당 주차 ${f.park}대로 넉넉해요.`]);
 if((h.h||0)>=2400&&G.length<3)G.push([`A big complex of ${comma(h.h)} homes, so sales are frequent and prices are easy to compare.`,`${comma(h.h)}세대 대단지라 거래가 잦고 시세를 비교하기 쉬워요.`]);
 if(o.eat&&o.eat.n>=4)G.push([`${o.eat.n} restaurants open 30 years or more within 1.5 km, the nearest being ${o.eat.eg[1]}.`,`1.5km 안에 30년 넘은 식당이 ${o.eat.n}곳 있어요. 가장 가까운 곳은 ${ye(o.eat.eg[0])}.`]);
 if(h.sun&&h.sun[0]>=SUN[1])G.push(['Winter sun reaches the fifth floor well.','겨울에도 5층까지 햇빛이 잘 들어요.']);
 if(!G.length)G.push(near&&near[1]<=40?by:[`Built in ${h.y}, with ${comma(h.h||0)} homes.`,`${h.y}년 준공, ${comma(h.h||0)}세대 단지예요.`]);
 if(o.only)B.push(['Every recent sale here was below the 5th floor, so the price comes from those.','최근 거래가 모두 5층 미만이라 그 가격을 기준으로 했어요.']);
 if(o.old)B.push(['No sale on the 5th floor or higher for more than four months, so the price may be out of date.','5층 이상 거래가 넉 달 넘게 없어서 시세가 지금과 다를 수 있어요.']);
 else if(o.few&&!o.r.fix&&!o.only)B.push(['Fewer than three sales on the 5th floor or higher in six months, so the price is less certain.','최근 6개월간 5층 이상 거래가 3건이 안 돼서 시세가 덜 정확해요.']);
 if(p>16)B.push([`It sells for about ${won(p-15)} more than ₩15억.`,`15억보다 약 ${wonK(p-15)} 비싸요.`]);else if(p>loan[0][0])B.push([`Just over ₩${loan[0][0]}억, where the loan cap drops from ₩${loan[0][1]}억 to ₩${loan[1][1]}억.`,`${loan[0][0]}억을 조금 넘어서 주택담보대출 한도가 ${loan[0][1]}억에서 ${loan[1][1]}억으로 줄어요.`]);
 if(f.park&&f.park<1)B.push([`Parking is tight, with ${f.park} spaces per home.`,`세대당 주차 ${f.park}대로 부족해요.`]);
 if(t<=2026)B.push([`Built in ${h.y}, so it’s old, and much of its value rides on rebuilding or remodeling.`,`${h.y}년에 지은 구축이라 재건축이나 리모델링이 가격을 크게 좌우해요.`]);else if(t<=2029)B.push([`It turns 30 in ${t}, before you’d buy it.`,`${t}년이면 준공 30년으로, 사기 전에 30년이 넘어요.`]);else if(t<=2034)B.push([`It turns 30 in ${t}, around when you’d buy or sell it.`,`${t}년이면 준공 30년으로, 사거나 팔 때쯤이에요.`]);
 if(w!=null&&w>=12)B.push([`${st[0]}, the nearest station, is about ${w} minutes on foot.`,`가장 가까운 ${stK(st[0])}까지 도보 약 ${w}분이에요.`]);
 if(e&&e.n<RULE.edu)B.push(sc.g[1]>50?[`Weak schools: the middle schools around it are in the lowest ${Math.max(1,Math.round(100-sc.g[1]))}% of ${at[0]}.`,`학군이 약해요. 주변 중학교 진학 실적이 ${at[1]} 하위 ${Math.max(1,Math.round(100-sc.g[1]))}%예요.`]:[`Weak schools for the price: ${at[0]}’s top ${Math.round(sc.g[1])}%, which trails most of Seoul.`,`가격에 비해 학군이 약해요. ${at[1]} 상위 ${Math.round(sc.g[1])}%로 서울 대부분 지역보다 낮아요.`]);
 if(sc&&sc.e[2]>=15)B.push([`The elementary school it feeds into is about ${sc.e[2]} minutes away on foot.`,`배정 초등학교까지 도보 약 ${sc.e[2]}분이에요.`]);
 if(o.g!=null&&o.g<=16)B.push(o.g<=0?['Prices haven’t risen since 2021.','2021년 이후로 오르지 않았어요.']:[`Slow growth: only ${o.g}% since 2021.`,`2021년보다 ${o.g}%만 올라 상승이 더뎌요.`]);
 if(top&&top<RULE.tall)B.push([`Not a tall complex: the highest building has ${top} floors.`,`최고 ${top}층으로 고층 단지는 아니에요.`]);
 if(h.up)B.push([`The walk home climbs about ${h.up} m from the station.`,`역에서 집까지 약 ${h.up}m 오르막이에요.`]);
 if(near&&near[1]>=45)B.push([`Even the nearest big office area, ${near[0]}, is about ${near[1]} minutes away by train.`,`가장 가까운 업무지구인 ${near[2]}까지도 전철로 약 ${near[1]}분 걸려요.`]);
 if(h.sun&&h.sun[0]<SUN[0])B.push(['The fifth floor gets little sun in winter.','겨울에는 5층에 햇빛이 거의 들지 않아요.']);
 if(!B.length)B.push(!h.tr?[`${far[1]} km from the nearest big office area, ${far[0]}.`,`가장 가까운 업무지구인 ${far[2]}까지 직선거리 ${far[1]}km예요.`]:['Nothing stands out against it in these figures.','수치로 보면 뚜렷한 단점은 없어요.']);
 return[G.slice(0,6),B.slice(0,7)]}
const SUN=[2.1,3.5];
g.CALC={rules,taxes,move,buy,sell,yearly,owe,dip,first,U,med,day,won,wonK,pct,nice,niceK,price,band,cap,all,MON,RULE,SUN,pyeong,hubs,strikes,edu,eats,ye,marks}})(typeof window==='undefined'?globalThis:window);
