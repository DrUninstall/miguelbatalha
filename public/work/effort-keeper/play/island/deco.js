const $=(s,r=document)=>r.querySelector(s),still=matchMedia('(prefers-reduced-motion: reduce)');
const PH=.80,SP=Math.sin(PH),CP=Math.cos(PH),A=520,H=50,TAU=Math.PI*2;/* PH: how far above the island the camera sits */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,hash=i=>{let x=Math.imul(i+11,2654435761)>>>0;x^=x>>>15;x=Math.imul(x,2246822519)>>>0;return((x^x>>>13)>>>0)/4294967296};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const turn=(k,a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c,[x,y,z]=k;return[[t*x*x+c,t*x*y-s*z,t*x*z+s*y],[t*x*y+s*z,t*y*y+c,t*y*z-s*x],[t*x*z-s*y,t*y*z+s*x,t*z*z+c]]},mul=(m,n)=>m.map(r=>[0,1,2].map(j=>r[0]*n[0][j]+r[1]*n[1][j]+r[2]*n[2][j])),app=(m,v)=>m.map(r=>dot(r,v));
const back=t=>{const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2},ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const FLAT=new Set(['pond','slabs','rug']);
const PIECES=[['oak','Oak'],['cherry','Cherry tree'],['pine','Pine'],['bush','Rose bush'],['flowers','Flower bed'],['tulips','Tulips'],['mush','Mushrooms'],['pond','Pond'],['slabs','Stepping stones'],['fence','Fence'],['rock','Rocks'],['lamp','Lamp'],['lantern','Lanterns'],['bench','Bench'],['swing','Swing'],['rug','Picnic'],['well','Well'],['post','Letterbox'],['books','Books'],['piano','Piano'],['easel','Easel'],['desk','Desk'],['veg','Vegetable bed'],['pot','Cooking pot'],['arch','Finish line']],NAME=Object.fromEntries(PIECES);
const PETS=['pup','shiba','lamb','fox','bun','drag'];
const EFFORTS=[['Piano',0,'piano'],['Running',1,'arch'],['Reading',2,'books'],['Writing',3,'desk'],['Sketching',4,'easel'],['Cooking',5,'veg'],['Spanish',2,'bench'],['Stretching',0,'rug'],['Water',5,'well'],['Meditation',4,'pond'],['Gym',1,'arch'],['Sleep',0,'lantern'],['Chess',3,'desk'],['Gardening',4,'veg'],['Walking',1,'slabs'],['Guitar',2,'swing'],['Coding',5,'desk'],['Journal',3,'books'],['Drawing',4,'easel'],['Tidying',0,'pot'],['Photography',1,'easel'],['Swimming',5,'pond'],['Yoga',2,'rug'],['Podcast',3,'bench'],['Biology',4,'books'],['Cycling',1,'arch'],['Singing',0,'piano'],['Knitting',2,'swing'],['Emails',3,'post'],['Maths',5,'desk'],['Steps',1,'slabs'],['Floss',0,'well'],['French',2,'books'],['Baking',3,'pot'],['Plants',4,'veg'],['Letters',5,'post'],['Climbing',1,'rock'],['Drums',0,'piano'],['Poetry',2,'bench'],['Budget',3,'desk'],['Tennis',4,'arch'],['Physics',5,'books'],['Skincare',2,'pond'],['Sewing',0,'swing'],['Dog walk',1,'slabs'],['Violin',3,'piano'],['History',4,'books'],['Football',5,'arch'],['Calligraphy',2,'desk'],['Breathing',0,'rug'],['Pottery',3,'pot'],['Rowing',5,'pond'],['Dance',1,'lantern'],['Italian',4,'bench']];

/* ---------- places ---------- */
/* Flat island: a fixed list of places, nearest the house first, so adding one never moves another. */
const FS=(()=>{const L=[];for(let r=-7;r<=7;r++)for(let c=-6;c<=6;c++){const x=(c+(r&1?.5:0))*1250,y=r*1120;if(!r&&!c)continue;L.push([x,y,x*x+(y*.62+300)**2+(x>0?1:0)])}L.sort((a,b)=>a[2]-b[2]);return[[0,0],...L.slice(0,64).map(p=>[p[0],p[1]])]})();
/* Planet: the same places spread over a ball. The ball only comes in a few sizes. */
const MAX=50,CAPS=[6,12,24,36,MAX],BALL={};
function ball(cap){if(BALL[cap])return BALL[cap];const n=cap+1,P=[];for(let i=0;i<n;i++){const z=1-2*(i+.02)/(n-.5),r=Math.sqrt(Math.max(0,1-z*z)),a=i*2.39996;P.push([r*Math.cos(a),r*Math.sin(a),z])}P[0]=[0,0,1];
 for(let k=0;k<260;k++){const F=P.map(()=>[0,0,0]);for(let i=0;i<n;i++)for(let j=0;j<i;j++){const d=[0,1,2].map(q=>P[i][q]-P[j][q]),l=Math.hypot(...d)||.01,f=1/l**4;for(let q=0;q<3;q++){F[i][q]+=d[q]*f;F[j][q]-=d[q]*f}}for(let i=1;i<n;i++){const m=Math.hypot(...F[i])||1,s=.05*(1-k/280)*Math.sqrt(12/n)/m*Math.min(1,m);P[i]=unit(P[i].map((v,q)=>v+F[i][q]*s))}}
 const o=[P[0],...P.slice(1).sort((a,b)=>b[2]-a[2])];const S=o.map((n,i)=>{let t=i?[-n[0]*n[2],-n[1]*n[2],1-n[2]*n[2]]:[0,1,0];if(Math.hypot(...t)<.02)t=[0,1,0];const y=unit(t);return{n,y,x:cross(y,n)}});
 return BALL[cap]={R:Math.max(960,Math.sqrt(n*1.42e6/(4*Math.PI*.76))),S}}

/* ---------- state ---------- */
let mode='flat',night=false,count=8,W=0,Hh=0,dpr=1,st=null,B=null;
const worlds={};
function fresh(n){const s={e:[],box:Object.fromEntries(PIECES.map(([k])=>[k,3])),next:n,uid:1};for(let i=0;i<n;i++)s.e.push(make(s,i,i+1,i>=47?0:n>1&&(i===2||i===31)?1:i===12?2:n>3&&(i===5||i===17)?3:4,n>3&&(i===6||i===15||i===33)?'parked':'active'));return s}
function make(s,i,slot,g,state){const[name,p,prop]=EFFORTS[i%EFFORTS.length],e={id:s.uid++,name:i>=EFFORTS.length?name+' '+(1+i/EFFORTS.length|0):name,pet:PETS[p],slot,g,state,it:[],h:[-170,170],m:[70,-150]},m=hash(i)<.5?-1:1,put=(k,x,y)=>e.it.push({u:s.uid++,k,x:x*m,y,f:m<0});
 e.h=[-150*m,170];e.m=[60*m,-120];if(g<4)e.wild=1;if(g===4){put(prop,FLAT.has(prop)?200:250,FLAT.has(prop)?-190:60);put(['oak','cherry','pine'][i%3],-370,235);if(i%4!==3)put(i%2?'flowers':'tulips',-290,-130);if(i%3===0)put('lamp',400,-120);if(i%5===1)put('mush',-120,-330);if(i%4===2)put('bush',330,260)}return e}
/* g: 0 no goal met, so no place. 1 first goal met. 2 growing. 3 a quarter of the way to level 1, so decorating is open. 4 level 1. */
const live=()=>st.e.filter(e=>e.state!=='archived'&&e.g>0),waiting=()=>st.e.filter(e=>e.state!=='archived'&&!e.g),bySlot=s=>live().find(e=>e.slot===s),open=e=>e.g>=3,maxSlot=()=>Math.max(1,...live().map(e=>e.slot));
const freeSlot=()=>{let s=1;while(bySlot(s))s++;return s};
function keep(){}

/* ---------- camera ---------- */
const cam={x:0,y:0,s:.2,e:1,M:[[1,0,0],[0,1,0],[0,0,1]],cy:0};let fly=null,focus=null,vel=null,spin=null;
const pad=()=>({t:Math.max(12,Hh*.03),b:Math.max(12,Hh*.03)});
function proj(P){const d=2.7*Math.max(W,Hh)/cam.s,u=P[1]*SP+P[2]*CP,w=-P[1]*CP+P[2]*SP,k=d/Math.max(d*.2,d-w);return[W/2+P[0]*cam.s*k,cam.cy-u*cam.s*k,cam.s*k,w]}
/* A point `x,y` from the middle of place `s`, `z` above the ground: position, and which way is up there. */
function world(s,x,y,z){if(mode==='flat'){const[a,b]=FS[s];return[isl(a+x,b+y,z),null]}const S=B.S[s],r=Math.hypot(x,y),t=r/B.R,c=Math.cos(t),q=r?Math.sin(t)/r:0,n=app(cam.M,[0,1,2].map(i=>S.n[i]*c+(S.x[i]*x+S.y[i]*y)*q));return[ballAt(n,z),n]}
const ballAt=(n,z)=>[n[0]*(B.R+z),n[1]*(B.R+z),n[2]*(B.R+z)-B.R*(1-cam.e)];
const facing=n=>{const d=2.7*Math.max(W,Hh)/cam.s,C=[0,-CP*d,SP*d],P=ballAt(n,0);return dot(n,unit([C[0]-P[0],C[1]-P[1],C[2]-P[2]]))};
/* Where a finger lands: on the ground, as a direction (planet) or a position (flat). */
function ground(sx,sy,z=0){const d=2.7*Math.max(W,Hh)/cam.s,u=(sx-W/2)/cam.s,v=-(sy-cam.cy)/cam.s,C=[0,-CP*d,SP*d],D=[u,v*SP-C[1],v*CP-C[2]];if(mode==='flat'){const t=(z-C[2])/D[2];return t>0?[C[0]+D[0]*t+cam.x,C[1]+D[1]*t+cam.y]:null}
 const c=[0,0,-B.R*(1-cam.e)],o=[C[0]-c[0],C[1]-c[1],C[2]-c[2]],R=B.R+z,a=dot(D,D),b=dot(o,D),q=b*b-a*(dot(o,o)-R*R);if(q<0)return null;const t=(-b-Math.sqrt(q))/a;return unit([0,1,2].map(i=>o[i]+D[i]*t))}
function local(s,sx,sy){const g=ground(sx,sy,H);if(!g)return null;if(mode==='flat')return[g[0]-FS[s][0],g[1]-FS[s][1]];const S=B.S[s],n=app(cam.M,S.n),c=clamp(dot(g,n),-1,1),t=Math.acos(c)*B.R,x=dot(g,app(cam.M,S.x)),y=dot(g,app(cam.M,S.y)),l=Math.hypot(x,y)||1;return[x/l*t,y/l*t]}
const slotAt=(sx,sy)=>{let b=null,m=1e9;const top=Math.min(MAX,mode==='flat'?maxSlot()+4:B.S.length-1);for(let s=0;s<=Math.min(top,FS.length-1);s++){const p=local(s,sx,sy);if(!p)return null;const d=Math.hypot(...p);if(d<m){m=d;b=s}}return m<A*1.08?b:null};
function whole(){const p=pad(),h=Hh-p.t-p.b;if(mode==='ball'){const s=Math.min(W*.43,h*.46)/(B.R+190);return{s,e:1,cy:p.t+h/2+B.R*s*.05}}
 const k={x:cam.x,y:cam.y,s:cam.s,cy:cam.cy},L=[...Array(maxSlot()+1).keys()].map(i=>FS[i]);let a=L.map(p=>p[0]),b=L.map(p=>p[1]);Object.assign(cam,{x:(Math.min(...a)+Math.max(...a))/2,y:(Math.min(...b)+Math.max(...b))/2,s:.1,cy:p.t+h/2});
 /* measured on screen, because the near side is drawn bigger */
 for(let n=0;n<7;n++){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of L){const l=proj([x-960-cam.x,y-cam.y,0]),r=proj([x+960-cam.x,y-cam.y,0]),t=proj([x-cam.x,y+800-cam.y,x||y?90:330]),b=proj([x-cam.x,y-1180-cam.y,0]);x0=Math.min(x0,l[0]);x1=Math.max(x1,r[0]);y0=Math.min(y0,t[1]);y1=Math.max(y1,b[1])}const f=Math.min(W/(x1-x0),h/(y1-y0));cam.x+=((x0+x1)/2-W/2)/cam.s;cam.y-=((y0+y1)/2-(p.t+h/2))/cam.s/SP;cam.s*=f}
 const o={x:cam.x,y:cam.y,s:cam.s,cy:cam.cy};Object.assign(cam,k);return o}
function near(s){const p=pad(),h=Hh-p.t-p.b,z=Math.min(W/1190,h/1010);const t={s:z,cy:p.t+h*.57};if(mode==='flat'){t.x=FS[s][0];t.y=FS[s][1]}else{t.e=0;const S=B.S[s];t.M=[S.x,S.y,S.n]}return t}
function go(t,ms=620){spin=null;const f={t0:performance.now(),ms:still.matches?1:ms,a:{x:cam.x,y:cam.y,s:cam.s,e:cam.e,cy:cam.cy,M:cam.M},b:{...t}};if(t.M){const R=mul(t.M,[0,1,2].map(i=>cam.M.map(r=>r[i]))),c=clamp((R[0][0]+R[1][1]+R[2][2]-1)/2,-1,1);f.an=Math.acos(c);let k=[R[2][1]-R[1][2],R[0][2]-R[2][0],R[1][0]-R[0][1]];f.k=Math.hypot(...k)<1e-4?(f.an>3?unit([Math.sqrt(Math.max(0,(R[0][0]+1)/2)),Math.sqrt(Math.max(0,(R[1][1]+1)/2)),Math.sqrt(Math.max(0,(R[2][2]+1)/2))]):[0,0,1]):unit(k)}fly=f;wake()}
function flying(t){if(!fly)return;const q=clamp((t-fly.t0)/fly.ms,0,1),k=ease(q),{a,b}=fly;for(const p of['x','y','e','cy'])if(b[p]!==undefined)cam[p]=lerp(a[p],b[p],k);if(b.s)cam.s=a.s*Math.pow(b.s/a.s,k);if(fly.k)cam.M=mul(turn(fly.k,fly.an*k),a.M);if(q>=1){if(b.M)cam.M=b.M;fly=null}}

Object.assign(COL.d.land,{2:'#7dab41',3:'#5f913f',4:'#43501f'});Object.assign(COL.d.lawn,{2:'#8db548',3:'#6f9a3c',4:'#4a5722'});Object.assign(COL.n.land,{4:'#0b2a2c'});Object.assign(COL.n.lawn,{4:'#0b2a2c'});
/* ---------- drawing ---------- */
const cv=$('#cv'),IM={};let g=cv.getContext('2d',{alpha:false});
const load=k=>IM[k]||(IM[k]=new Promise((r,j)=>{const m=new Image;m.onload=()=>r(IM[k+'!']=m);m.onerror=j;m.src=k==='n'?'art_n.webp':'art.webp'}));
const RIM0=[...Array(52)].map((_,i)=>{const a=i/52*TAU,c=Math.cos(a),s=Math.sin(a),k=1+.014*Math.sin(a*3+1);return[Math.sign(c)*Math.abs(c)**.8*A*k,Math.sign(s)*Math.abs(s)**.8*A*.94*k]});
const RIM2=RIM0.filter((_,i)=>i%2===0),RIM=RIM0;
const TUFT=[...Array(46)].map((_,i)=>{const a=i*2.39996,r=Math.sqrt((i+.5)/46)*.9;return[Math.cos(a)*r*A,Math.sin(a)*r*A*.94,hash(i+70)]});
let fx=[],pop={},hopAt={},drag=null,sel=null,moving=null,lastT=0;
const path=(P,c)=>{g.beginPath();for(const p of P)g.lineTo(p[0],p[1]);g.closePath();if(c){g.fillStyle=c;g.fill()}};
const mixc=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return`rgb(${x.map((v,i)=>Math.round(lerp(v,y[i],t))).join()})`};
const parent={};function par(s){const k=(mode==='flat'?'f':'b'+B.S.length)+s;if(k in parent)return parent[k];let b=0,m=1e9;const dist=(i,j)=>mode==='flat'?Math.hypot(FS[i][0]-FS[j][0],FS[i][1]-FS[j][1]):Math.acos(clamp(dot(B.S[i].n,B.S[j].n),-1,1))*B.R,h0=dist(s,0);for(let j=0;j<s;j++){const d=dist(s,j)+dist(j,0)*.35;if(dist(j,0)<h0+1&&d<m){m=d;b=j}}return parent[k]=b}
function spot(s,x,y,z){const[P,n]=world(s,x,y,z);const q=proj(P);q[4]=n;return q}
const lean=n=>n?Math.atan2(n[0],Math.max(0,n[1]*SP+n[2]*CP)+.75):0;
function sprite(k,p,o={}){const b=BOX[k];if(!b)return;const q=p[2]*(o.q||1),n=p[4];g.save();g.translate(p[0],p[1]);if(n){const f=FLAT.has(k)?.55:1;g.rotate(lean(n)*f)}if(o.rot)g.rotate(o.rot);let sx=q*(o.sx||1)*(o.f?-1:1),sy=q*(o.sy||1);if(n&&FLAT.has(k))sy*=clamp((-n[1]*CP+n[2]*SP)/SP,.45,1.3);g.scale(sx,sy);if(o.a!==undefined)g.globalAlpha=o.a;g.drawImage(IM[(night?'n':'d')+'!'],b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);g.restore()}
/* Things that grow between the places. Only where nothing else is. */
const TALL=/^(oak|cherry|pine)$/;let wildKey='',wild=[];
function wilds(){const used=mode==='flat'?[...Array(maxSlot()+1).keys()].filter(s=>!s||bySlot(s)):[0,...live().map(e=>e.slot)],key=mode+(B?.S.length||0)+used.join();if(key===wildKey)return wild;wildKey=key;wild=[];const roads=used.filter(Boolean).map(s=>[s,par(s)]);
 const ks=['oak','cherry','pine','bush','fl0','fl1','fl2','rock','fl0','mush','fl2','pine'];
 if(mode==='flat'){const M=maxSlot();for(let s=0;s<=M;s++)for(let i=0;i<9;i++){const h=hash(s*31+i*7),a=(i+h*.8)/9*TAU,r=640+hash(s*17+i)*110,x=FS[s][0]+Math.cos(a)*r,y=FS[s][1]+Math.sin(a)*r*.96;if(used.some(u=>Math.hypot((FS[u][0]-x)/1.02,FS[u][1]-y)<590))continue;if(roads.some(([p,q])=>seg(x,y,FS[p],FS[q])<120))continue;if(wild.some(w=>Math.hypot(w.x-x,w.y-y)<190))continue;const k=ks[hash(s*13+i*5)*ks.length|0];if(TALL.test(k)&&used.some(u=>Math.abs(FS[u][0]-x)<640&&FS[u][1]-y>0&&FS[u][1]-y<1150))continue;wild.push({x,y,k,q:/^(oak|cherry|pine)$/.test(k)?.72+h*.22:.9})}
  for(let s=1;s<=M;s++)if(!bySlot(s))for(let i=0;i<7;i++){const x=FS[s][0]+(hash(s+i*9)-.5)*760,y=FS[s][1]+(hash(s*3+i*5)-.5)*700;if(!roads.some(([p,q])=>seg(x,y,FS[p],FS[q])<120))wild.push({x,y,k:ks[4+i%8],q:1})}}
 else{const N=Math.round(B.R*B.R/21000);for(let i=0;i<N;i++){const z=1-2*(i+.5)/N,r=Math.sqrt(1-z*z),a=i*2.39996+hash(i)*.5,n=[r*Math.cos(a),r*Math.sin(a),z];if(used.some(u=>Math.acos(clamp(dot(B.S[u].n,n),-1,1))*B.R<650))continue;if(roads.some(([p,q])=>{for(let t=0;t<=1;t+=.1){const m=unit([0,1,2].map(j=>lerp(B.S[p].n[j],B.S[q].n[j],t)));if(Math.acos(clamp(dot(m,n),-1,1))*B.R<140)return true}return false}))continue;const k=ks[hash(i*5+2)*ks.length|0];wild.push({n,k,q:/^(oak|cherry|pine)$/.test(k)?.7+hash(i)*.25:.95})}}
 return wild}
const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y)};
const grow=(key,t,ms=560)=>{const a=pop[key];if(a===undefined)return 1;const q=(t-a)/ms;if(q>=1){delete pop[key];return 1}return still.matches?1:Math.max(0,q<=0?0:back(q))};

function road(s,C){const p=par(s),N=mode==='flat'?1:7,L=[],R=[],w=62;for(let i=0;i<=N;i++){let c,o;if(mode==='flat'){const a=FS[s],b=FS[p],t=i/N,l=Math.hypot(b[0]-a[0],b[1]-a[1]);c=isl(lerp(a[0],b[0],t),lerp(a[1],b[1],t),0);o=[-(b[1]-a[1])/l*w,(b[0]-a[0])/l*w,0]}else{const a=B.S[s].n,b=B.S[p].n,n=app(cam.M,unit([0,1,2].map(j=>lerp(a[j],b[j],i/N))));if(facing(n)<.02)continue;c=ballAt(n,0);o=unit(cross(n,app(cam.M,[0,1,2].map(j=>b[j]-a[j])))).map(v=>v*w)}L.push(proj([c[0]+o[0],c[1]+o[1],c[2]+o[2]]));R.unshift(proj([c[0]-o[0],c[1]-o[1],c[2]-o[2]]))}
 if(L.length<2)return;path([...L,...R]);g.lineJoin='round';g.strokeStyle=C.road[3];g.lineWidth=16*cam.s;g.stroke();g.fillStyle=C.road[1];g.fill();}
function lawn(s,e,C,t){const k=e?grow('p'+e.id,t):1,c=spot(s,0,0,0),RIM=c[2]<.085?RIM2:RIM0;if(c[4]&&facing(c[4])<-.12)return;if(k<.02)return;const parked=e&&e.state==='parked',G=parked?C.rest:C.lawn,sc=c[2],up=z=>RIM.map(([x,y])=>spot(s,x*k,y*k,z*k));
 const base=up(0),top=up(H),lw=Math.max(1.1,7*sc);
 g.lineJoin='round';g.save();g.translate(0,10*sc);path(base,night?'rgba(10,10,40,.4)':'rgba(50,70,20,.3)');g.lineWidth=30*sc;g.strokeStyle=g.fillStyle;g.stroke();g.restore();
 path(base);g.strokeStyle=C.rock[4];g.lineWidth=lw*2;g.stroke();const LY=sc<.085?2:5;for(let i=0;i<=LY;i++)path(i?up(H*i/LY):base,C.rock[2]);
 if(sc>.13){g.strokeStyle=C.rock[3];g.lineWidth=5*sc;g.beginPath();const m=up(H*.46);for(let i=26;i<52;i++){const a=m[i],b=m[(i+1)%52];g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);const u=i%2?[a,top[i]]:[base[i],a];g.moveTo(u[0][0],u[0][1]);g.lineTo(u[1][0],u[1][1])}g.stroke();g.strokeStyle=C.rock[0];g.lineWidth=4*sc;g.beginPath();for(let i=27;i<51;i+=2){const a=m[i],b=m[i+1];g.moveTo(lerp(a[0],b[0],.2),a[1]+7*sc);g.lineTo(lerp(a[0],b[0],.8),b[1]+7*sc)}g.stroke()}
 /* grass hangs over the edge */
 const lip=()=>{if(sc>.09)for(let i=26;i<=52;i++){const p=top[i%52],q=top[(i+1)%52];for(const f of[0,.5]){const r=(15+9*hash(i*2+(f?1:0)))*sc*k;g.moveTo(p[0]+(q[0]-p[0])*f+r,p[1]+(q[1]-p[1])*f+4*sc);g.arc(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f+4*sc,r,0,-TAU,true)}}};
 path(top);lip();g.strokeStyle=G[4];g.lineWidth=lw*1.7;g.stroke();g.fillStyle=G[2];g.fill();
 const inn=RIM.map(([x,y])=>spot(s,x*.985*k,y*.985*k+6,H));path(inn,G[1]);
 if(sc>.07){g.save();path(inn);g.clip();g.fillStyle=G[0];g.globalAlpha=night?.35:.55;for(const[a,b]of[[-.8,.26],[-.2,.3],[.42,.24]])path([[a,1.05],[a+b,1.05],[a+b-.42,-1.05],[a-.42,-1.05]].map(([x,y])=>spot(s,(x+.2)*A*k,y*A*k,H)),G[0]);g.globalAlpha=1;g.restore()}
 if(sc>.15){for(const h of[0,1]){g.beginPath();for(const[x,y,c]of TUFT)if((c<.5)==!!h){const p=spot(s,x*k,y*k,H),q=p[2];g.moveTo(p[0]-9*q,p[1]);g.lineTo(p[0]-4*q,p[1]-13*q);g.lineTo(p[0],p[1]-3*q);g.lineTo(p[0]+7*q,p[1]-15*q);g.lineTo(p[0]+10*q,p[1]+1*q)}g.strokeStyle=h?G[2]:G[0];g.lineWidth=3.2*sc;g.lineCap='round';g.stroke()}}}
/* where a carried piece can go */
function bounds(s,t){const sc=spot(s,0,0,0)[2];path(RIM.map(([x,y])=>spot(s,x*.93,y*.93,H)));g.setLineDash([16*sc,13*sc]);g.lineDashOffset=-t/40;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=5*sc;g.stroke();g.setLineDash([])}
function free(s,C,t){const c=spot(s,0,0,0);if(c[4]&&facing(c[4])<.1)return;const P=RIM.map(([x,y])=>spot(s,x*.8,y*.8,4));path(P,night?'rgba(255,255,255,.14)':'rgba(255,255,255,.4)');g.setLineDash([20*c[2]+2,14*c[2]+2]);g.strokeStyle='#fff';g.lineWidth=Math.max(1.6,8*c[2]);g.stroke();g.setLineDash([]);g.lineCap='round';g.lineWidth=Math.max(2.4,20*c[2]);const r=Math.max(7,90*c[2]);g.beginPath();g.moveTo(c[0]-r,c[1]);g.lineTo(c[0]+r,c[1]);g.moveTo(c[0],c[1]-r);g.lineTo(c[0],c[1]+r);g.stroke()}

let seaFill;
function sky(C,t){const flat=mode==='flat',G=g.createLinearGradient(0,0,0,Hh);const sea=C.sea;for(const[q,v]of flat?[[0,sea[0]],[.5,sea[1]],[1,sea[0]]]:night?[[0,'#17163f'],[.55,'#2b2963'],[1,'#4d4487']]:[[0,'#5da6ee'],[.55,'#9fd0f8'],[1,'#e3f2fb']])G.addColorStop(q,v);g.fillStyle=seaFill=G;g.fillRect(0,0,W,Hh);
 if(flat){const sp=clamp(420,70/cam.s,900),i0=Math.floor((cam.x-W/cam.s*.75)/sp),i1=Math.ceil((cam.x+W/cam.s*.75)/sp),j0=Math.floor((cam.y-Hh/cam.s*1.1)/sp),j1=Math.ceil((cam.y+Hh/cam.s*1.1)/sp);if((i1-i0)*(j1-j0)<2600){g.beginPath();for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const h=hash(i*73+j*179+9999);if(h<.35)continue;const x=(i+h*.8)*sp+(still.matches?0:Math.sin(t/1500+h*9)*26),y=(j+hash(i*7+j*3+99))*sp,p=proj([x-cam.x,y-cam.y,0]),q=p[2]*sp/420*1.15;if(p[0]<-60||p[0]>W+60||p[1]<-20||p[1]>Hh+20)continue;g.moveTo(p[0]-34*q,p[1]);g.quadraticCurveTo(p[0]-17*q,p[1]-15*q,p[0],p[1]);g.quadraticCurveTo(p[0]+17*q,p[1]-15*q,p[0]+34*q,p[1])}g.strokeStyle=sea[2];g.globalAlpha=night?.35:.6;g.lineWidth=Math.max(1,6*cam.s*sp/420);g.lineCap='round';g.stroke();g.globalAlpha=1}}
 else{if(night)for(let i=0;i<80;i++){g.fillStyle=`rgba(255,250,225,${.35+.6*hash(i+3)})`;g.beginPath();g.arc(hash(i)*W,hash(i+200)*Hh,.6+hash(i+90)*1.3,0,TAU);g.fill()}for(const[x,y,q,v]of[[.05,.1,.42,5],[.7,.16,.56,3.6],[.32,.74,.5,4.4],[.95,.62,.36,6]]){const b=BOX.cloud,k=Math.min(W,700)*q/b[2]*1,w=b[2]*k,X=((x*(W+w)+(still.matches?0:t/1000*v))%(W+w)+W+w)%(W+w)-w;g.globalAlpha=.92;g.drawImage(IM[(night?'n':'d')+'!'],b[0],b[1],b[2],b[3],X,y*Hh,w,b[3]*k);g.globalAlpha=1}}}

function land(C,t){if(mode==='ball'){/* the ball itself */
  const d=2.7*Math.max(W,Hh)/cam.s,c=[0,0,-B.R*(1-cam.e)],Cm=[0,-CP*d,SP*d-c[2]],D=Math.hypot(...Cm),n=unit(Cm),a=Math.acos(clamp(B.R/D,0,1)),x=unit(cross([0,0,1],n)),y=cross(n,x),P=[];for(let i=0;i<72;i++){const q=i/72*TAU,m=[0,1,2].map(j=>n[j]*Math.cos(a)+(x[j]*Math.cos(q)+y[j]*Math.sin(q))*Math.sin(a));P.push(proj(ballAt(m,0)))}
  let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])}
  path(P);g.strokeStyle=C.land[4];g.lineWidth=Math.max(2,15*cam.s);g.stroke();const cx=(x0+x1)/2,cy=(y0+y1)/2,r=(y1-y0)/2,G=g.createRadialGradient(cx-r*.2,cy-r*.45,r*.1,cx,cy,r*1.02);G.addColorStop(0,C.land[0]);G.addColorStop(.5,C.land[1]);G.addColorStop(.86,C.land[2]);G.addColorStop(1,C.land[3]);g.fillStyle=G;g.fill();
  const N=Math.round(B.R*B.R/5200);for(const h of[0,1]){g.beginPath();for(let i=h;i<N;i+=2){const z=1-2*(i+.5)/N,r=Math.sqrt(1-z*z),a=i*2.39996,n=app(cam.M,[r*Math.cos(a),r*Math.sin(a),z]);if(facing(n)<.16)continue;const p=proj(ballAt(n,0)),q=p[2]*1.25;if(p[0]<-20||p[0]>W+20||p[1]<-20||p[1]>Hh+20)continue;g.moveTo(p[0]-9*q,p[1]);g.lineTo(p[0]-4*q,p[1]-13*q);g.lineTo(p[0],p[1]-3*q);g.lineTo(p[0]+7*q,p[1]-15*q);g.lineTo(p[0]+10*q,p[1]+q)}g.strokeStyle=h?C.land[2]:C.land[0];g.lineWidth=Math.max(.7,4*cam.s);g.lineCap='round';g.stroke()}
  return}}

const SIZE=[.6,.6,.7,.8,1],face=(e,t)=>e.state==='parked'?'nap':hopAt[e.id]&&t-hopAt[e.id]<1300?'happy':raft.hold&&raft.amp>.5||raft.amp>.75?'shut':night&&focus!==e.slot&&!sail?'nap':(t/1000+hash(e.id)*5)%4.7<.13&&!still.matches?'shut':'calm';
function draw(t){const C=COL[night?'n':'d'];g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;sky(C,t);
 const Q=[],far=[],E=live(),add=(s,x,y,k,o={},z=H)=>{const p=spot(s,x,y,z);if(p[4]){const f=facing(p[4]);if(f<-.3)return;if(f<-.02){far.push([p,k,o]);return}}if(p[0]<-400*p[2]||p[0]>W+400*p[2]||p[1]<-60*p[2]||p[1]>Hh+520*p[2])return;Q.push([p,k,o])};
 for(const w of wilds()){if(w.n){const n=app(cam.M,w.n),f=facing(n);if(f<-.3)continue;const p=proj(ballAt(n,0));p[4]=n;(f<-.02?far:Q).push([p,w.k,{q:w.q,sw:1}])}else{if(trial?.k==='tow'&&!trial.done&&Math.hypot(w.x-FS[trial.s][0],w.y-FS[trial.s][1])>700&&![...live().map(e=>e.slot),0].some(s=>s!==trial.s&&Math.hypot(w.x-FS[s][0],w.y-FS[s][1])<840))continue;const p=proj(isl(w.x,w.y,0));if(p[0]>-200&&p[0]<W+200)Q.push([p,w.k,{q:w.q,sw:1}])}}
 if(mode==='flat'){const w=whole();const b=[[.36,-.34,'whale']];for(const[x,y,k]of b){const p=proj([w.x+x*(W/w.s)*.78+(still.matches?0:Math.sin(t/4000+x)*90)-cam.x,w.y+y*(Hh/w.s)*1.12-cam.y,0]);let ok=true;const gx=p[0],gy=p[1];const q=ground(gx,gy);if(q)for(let s=0;s<=maxSlot();s++)if(Math.hypot(FS[s][0]-q[0],FS[s][1]-q[1])<1180)ok=false;if(ok)Q.push([p,k,{q:1.35,rot:still.matches?0:Math.sin(t/1100+x*4)*.03}])}}
 add(0,0,40,'home',{q:1.12});add(0,-400,170,'oak',{q:.95,sw:1});add(0,400,170,'cherry',{q:.95,sw:1});add(0,-280,-190,'flowers',{q:1});add(0,280,-190,'tulips',{q:1});
 for(const e of E){const k=grow('p'+e.id,t);if(k<.3)continue;const s=e.slot;if(e.g>3)add(s,...e.h,'h-'+e.pet,{q:.98*grow('h'+e.id,t)*k,ref:{e,house:1},bld:trial?.k==='build'&&trial.e===e&&!trial.done});const fk=flagOf(e,t);if(fk)add(s,e.h[0]>0?410:-410,-110,'flag',{f:e.h[0]>0,grow:fk*k,c:FLAG[e.pet]||'#ff9a4d',id:e.id});if(e.wild){const x=e.m[0]>0?-1:1,w=e.wx??(e.wx=x*330),a=grow('g'+e.id,t)*k;if(e.g<3)add(s,w,70,'sprout',{q:(e.g===1?1.1:1.6)*a});else add(s,w-x*-40,110,'oak',{q:.62*a,sw:1});if(e.g>1){add(s,w+x*-120,-20,'fl0',{q:1.1*a});add(s,w+x*-30,-110,'fl1',{q:1.1*a})}}
  if(e.state==='parked')add(s,-e.m[0]*1.6,-330,'sign',{q:1.1*k});
  const h=hopAt[e.id];let up=0,sx=1,sy=1;if(h!==undefined&&!still.matches){const p=(t-h)/620;if(p<1){up=Math.max(0,Math.sin((p-.14)/.72*Math.PI))*74*(p>.14&&p<.86);const q=p<.14?p/.14:p>.86?(1-p)/.14:0;sy=1-.13*q;sx=1+.09*q}else if(t-h>1400)delete hopAt[e.id]}if(!still.matches&&!h)sy=1+.008*Math.sin(t/(e.state==='parked'?1100:620)+e.id);
  const gt=gait(e,t);if(gt){up=gt.up;sx=gt.sx;sy=gt.sy}
  add(s,...(walkAt(e,t)||e.m),e.pet+'-'+face(e,t),{q:SIZE[e.g]*1.02*k*grow('m'+e.id,t),up,sx,sy,rot:gt?.rot||0,pet:1,ref:{e,buddy:1},z:e.state==='parked'?t:0});
  for(const i of e.it){if(drag?.item===i)continue;if(pop['i'+i.u]>t&&trial)continue;const c=grow('i'+i.u,t,420),w=crook(i,t);add(s,i.x,i.y,i.k,{q:k,f:i.f,sw:1,ref:{e,i},rot:w?.rot||0,sx:(1+(1-c)*.35)*(w?.sx||1),sy:(c<1?Math.max(.05,c):1)*(w?.sy||1)})}}
 if(drag?.item){const i=drag.item;if(drag.over==='plot'){const sc=spot(drag.s,i.x,i.y,H)[2],b=BOX[i.k];const p=spot(drag.s,i.x,i.y,H);Q.push([p,i.k,{q:1.05,f:i.f,up:FLAT.has(i.k)?14:44,rot:drag.tilt,lift:b[6]*.3,ref:{i}}])}}
 const sway=(k,p,o)=>o.sw&&!still.matches&&/^(oak|cherry|pine)$/.test(k)?Math.sin(t/900+p[0]*0+(o.ref?.i?.u||0)+k.length)*.012:0;
 const toss=(k,p,o)=>raft.past.length&&!FLAT.has(k)&&k!=='whale'?-lagged(50+hash((o.ref?.e?.id||0)*3+(o.ref?.i?.u||k.length))*130)*(TALL.test(k)?.13:o.pet?.15:/^h/.test(k)?.022:.05):0;
 const one=([p,k,o])=>{if(o.pet||o.lift){g.save();g.translate(p[0],p[1]);if(p[4])g.rotate(lean(p[4]));g.fillStyle=night?'rgba(16,12,50,.45)':'rgba(40,60,20,.34)';g.beginPath();const w=(o.lift||78)*p[2]*o.q*(1-(o.up||0)/300);g.ellipse(0,0,w,w*.24,0,0,TAU);g.fill();g.restore()}
  const u=o.up?[p[0]+Math.sin(lean(p[4]))*o.up*p[2],p[1]-Math.cos(lean(p[4]))*o.up*p[2],p[2],p[3],p[4]]:p;if(sel&&o.ref?.i===sel.i&&!drag){const b=BOX[k],r=Math.max(b[6]*.5,70)*p[2];g.beginPath();g.ellipse(p[0],p[1],r,r*.42,0,0,TAU);g.fillStyle='rgba(255,255,255,.38)';g.fill();g.strokeStyle='#fff';g.lineWidth=Math.max(2,6*p[2]);g.stroke()}
  if(k==='flag'){flag(p,{...o,rot:toss(k,p,o)},t);return}if(o.bld){house(k,p,o,t);return}
  sprite(k,u,{...o,rot:(o.rot||0)+sway(k,p,o)+toss(k,p,o)});if(o.z&&!still.matches)for(let i=0;i<3;i++){const q=(t/2600+i/3)%1,a=Math.sin(q*Math.PI),x=p[0]+(96+q*64+Math.sin(q*6)*10)*p[2]*o.q,y=p[1]-(236+q*170)*p[2]*o.q,f=(34+q*30)*p[2];if(f>4){g.globalAlpha=a;g.font=`700 ${f}px Allo,system-ui`;g.textAlign='center';g.lineWidth=f*.22;g.lineJoin='round';g.strokeStyle=night?'#1d1b4a':'#5b5a96';g.strokeText('z',x,y);g.fillStyle='#fff';g.fillText('z',x,y);g.globalAlpha=1}}};
 const by=(a,b)=>a[0][3]-b[0][3];far.sort(by).forEach(one);const flat=mode==='flat',behind=flat&&(sail?.p?sail.p[1]>coast.cy:false);if(!flat){land(C,t)}let mv=E;if(flat){wakeLines(t,C);if(behind)boat(t);mv=terrain(C,t,E);pier();rope(C)}
 for(const e of mv)if(grow('p'+e.id,t)>.5&&!(trial?.s===e.slot&&!trial.done))road(e.slot,C);
 const L=[...(flat?[]:[[0,null]]),...mv.map(e=>[e.slot,e])].sort((a,b)=>spot(a[0],0,0,0)[3]-spot(b[0],0,0,0)[3]);for(const[s,e]of L)lawn(s,e,C,t);if(focus!==null&&drag?.item)bounds(focus,t);
 if(moving)for(let s=1;s<=(Math.min(MAX,mode==='flat'?maxSlot()+3:B.S.length-1));s++)if(!bySlot(s))free(s,C,t);
 const fl=q=>FLAT.has(q[1]);Q.filter(fl).sort(by).forEach(one);Q.filter(q=>!fl(q)).sort(by).forEach(one);hits=Q;
 if(flat){if(!behind)boat(t);drops(t,C);hops(t)}
 fx=fx.filter(f=>t-f.t<f.ms);for(const f of fx){const q=(t-f.t)/f.ms,p=spot(f.s,f.x,f.y,H);for(let i=0;i<f.n;i++){const a=hash(i+f.t)*TAU,r=(60+hash(i*3+f.t)*150)*(1-(1-q)**2)*f.k;g.globalAlpha=1-q;g.fillStyle=f.c[i%f.c.length];g.beginPath();g.ellipse(p[0]+Math.cos(a)*r*p[2],p[1]-(Math.sin(a)*r*.5+Math.sin(q*Math.PI)*f.h)*p[2],(16*(1-q*.6))*p[2],(10*(1-q*.6))*p[2],a,0,TAU);g.fill()}g.globalAlpha=1}
 /* names */
 const a=moving?1:focus!==null?0:mode==='flat'?1:clamp(cam.e*1.6,0,1);if(a>0){g.textAlign='center';g.textBaseline='middle';for(const e of E){const p=spot(e.slot,0,-A*.84,H);if(p[4]&&facing(p[4])<.25)continue;const w=p[2]*A*2;if(w<66)continue;const f=clamp(w*.105,11,15);g.font=`650 ${f}px Allo,system-ui,sans-serif`;let n=e.name;while(n.length>3&&g.measureText(n).width>w*.98)n=n.slice(0,-2)+'…';const tw=g.measureText(n).width+f*1.3,h=f*1.75;g.globalAlpha=a*grow('p'+e.id,t);g.fillStyle=night?'rgba(28,26,62,.92)':'rgba(255,253,247,.96)';g.beginPath();g.roundRect(p[0]-tw/2,p[1]-h*.35,tw,h,h/2);g.fill();g.fillStyle=night?'#efece4':'#2b2433';g.fillText(n,p[0],p[1]+h*.17)}g.globalAlpha=1}
}
let hits=[],raf=0;
function frame(t){raf=0;if(document.hidden||!ready)return;if(!fly&&!spin&&!drag&&!pts.size&&!fx.length&&!sail&&!trial&&!raftOn()&&!Object.keys(pop).length&&t-lastT<30){raf=requestAnimationFrame(frame);return}if(fly||sail||raft.hold||raft.amp>.05||down&&focus!==null)pace(t-lastT);else slow=[];flying(t);const step=Math.min(.05,(t-lastT)/1000);if(mode==='flat'){rock(t,step);voyage(t,step);towing(t,step)}if(spin&&!drag){const dt=Math.min(.05,(t-lastT)/1000);if(mode==='ball')cam.M=mul(turn(spin.k,spin.w*dt),cam.M);else{cam.x+=spin.x*dt;cam.y+=spin.y*dt}const f=Math.exp(-3.4*dt);if(mode==='ball'){spin.w*=f;if(Math.abs(spin.w)<.02)spin=null}else{spin.x*=f;spin.y*=f;hold();if(Math.hypot(spin.x,spin.y)*cam.s<6)spin=null}}
 lastT=t;const t0=performance.now();draw(t);window.__ms=performance.now()-t0;if(!still.matches||fly||spin||drag||Object.keys(pop).length||fx.length||sail||trial||raftOn())raf=requestAnimationFrame(frame)}
const wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};let ready=false;
const hold=()=>{const w=whole();cam.x=clamp(cam.x,w.x-W/w.s*.5,w.x+W/w.s*.5);cam.y=clamp(cam.y,w.y-Hh/w.s*.6,w.y+Hh/w.s*.6)};
document.addEventListener('visibilitychange',wake);
