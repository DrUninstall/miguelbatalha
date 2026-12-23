/* Pushing the island and sailing round it. Both only move what is drawn: no place ever changes. Flat island only. */

/* ---------- the coast ---------- */
/* The outline of the land from its middle, as one distance per direction, smoothed. The boat follows it. */
let coastKey='',coast={cx:0,cy:0,R:[],P:[],L:1};
const NC=240;
function shore(){const M=maxSlot();if(coastKey===M)return coast;coastKey=M;const D=[];for(let s=0;s<=M;s++){D.push([...FS[s],790]);for(let j=0;j<s;j++)if(Math.hypot(FS[s][0]-FS[j][0],FS[s][1]-FS[j][1])<1400)D.push([(FS[s][0]+FS[j][0])/2,(FS[s][1]+FS[j][1])/2,740])}
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of D){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const cx=(x0+x1)/2,cy=(y0+y1)/2,raw=[];
 for(let i=0;i<NC;i++){const a=i/NC*TAU,u=Math.cos(a),v=Math.sin(a);let m=300;for(const[x,y,r]of D){const dx=x-cx,dy=y-cy,b=dx*u+dy*v,q=r*r-(dx*dx+dy*dy-b*b);if(q>0)m=Math.max(m,b+Math.sqrt(q))}raw.push(m)}
 let R=raw.map(r=>r+330);for(let k=0;k<40;k++)R=R.map((r,i)=>Math.max(raw[i]+285,(R[(i+NC-2)%NC]+R[(i+NC-1)%NC]+r+R[(i+1)%NC]+R[(i+2)%NC])/5));
 const P=[];let L=0;for(let i=0;i<=NC;i++){const a=i/NC*TAU,r=R[i%NC],p=[cx+Math.cos(a)*r,cy+Math.sin(a)*r,0];if(i)L+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);p[2]=L;P.push(p)}
 return coast={cx,cy,raw,P,L,w:(x1-x0)/2+790,h:(y1-y0)/2+790}}
/* A point `d` along the way round. */
function along(d){const{P,L}=coast;d=((d%L)+L)%L;let a=0,b=NC;while(b-a>1){const m=a+b>>1;P[m][2]<=d?a=m:b=m}const t=(d-P[a][2])/(P[b][2]-P[a][2]||1);return[lerp(P[a][0],P[b][0],t),lerp(P[a][1],P[b][1],t)]}
const angle=(x,y)=>Math.atan2(y-coast.cy,x-coast.cx),near0=(a,b)=>((a-b)%TAU+TAU*1.5)%TAU-Math.PI;
/* The jetty stands at the front, where the beach comes closest. */
const dockAt=()=>coast.P[Math.round(NC*.75)][2]+430,beach=()=>[coast.cx,coast.cy-coast.raw[Math.round(NC*.75)]-60];

/* ---------- push ---------- */
/* x and y: how far it has drifted. a and b: how much it leans sideways and front to back. */
const raft={x:0,y:0,a:0,b:0,vx:0,vy:0,va:0,vb:0,hold:null,past:[],drops:[],rings:[],amp:0};
const isl=(x,y,z)=>mode==='flat'?[x+raft.x-cam.x,y+raft.y-cam.y,z+(x-coast.cx)*raft.a+(y-coast.cy)*raft.b]:[x-cam.x,y-cam.y,z];
const raftOn=()=>raft.hold||raft.amp>1e-4||raft.drops.length||raft.rings.length;
/* Resistance grows the further you pull, so it always feels tied to something. */
const rub=(d,m)=>Math.sign(d)*m*(1-Math.exp(-Math.abs(d)/(m*2.1)));
const canPush=()=>mode==='flat'&&focus===null&&view==='home'&&!playing&&!sail&&cam.s<whole().s*1.12;
function grab(x,y){shore();const g=ground(x,y);if(!g)return;raft.hold={x,y,dx:0,dy:0,gx:clamp((g[0]-coast.cx)/coast.w,-1.2,1.2),gy:clamp((g[1]-coast.cy)/coast.h,-1.2,1.2),press:1};wake()}
function letGo(vx,vy){const h=raft.hold;raft.hold=null;if(!h)return;if(still.matches)return;const u=1/cam.s;raft.vx+=clamp(vx,-900,900)*u*.12;raft.vy-=clamp(vy,-900,900)*u*.12/SP;const k=LEAN();raft.va-=clamp(vx/900,-1,1)*k*5.5;raft.vb+=clamp(vy/900,-1,1)*k*5.5;const f=Math.hypot(vx,vy);if(f>260)splash(clamp(f/900,.35,1),vx,-vy)}
/* A small island can lean further than a big one before it looks like it's going under. */
const LEAN=()=>clamp(190/Math.max(coast.w,coast.h),.035,.105);
function splash(p,dx,dy){if(still.matches)return;shore();const a0=Math.atan2(dy,dx),n=Math.round(10+16*p),t=performance.now(),q=.1/cam.s/ .75;for(let i=0;i<n;i++){const a=a0+(hash(i*7+t%997|0)-.5)*1.5,r=coast.raw[((Math.round(a/TAU*NC)%NC)+NC)%NC]+100,s=.5+hash(i*3+t%991|0);raft.drops.push({x:coast.cx+Math.cos(a)*r,y:coast.cy+Math.sin(a)*r,u:Math.cos(a)*420*s*p*q,v:Math.sin(a)*420*s*p*q,w:900*s*p*q,s:(15+16*hash(i*5))*q,t:t+i*9})}raft.rings.push({t,p});if(raft.rings.length>3)raft.rings.shift()}
function rock(t,dt){const r=raft,h=r.hold;if(!h&&!r.amp&&!r.drops.length&&!r.rings.length){/* it floats, so it is never quite still */if(!still.matches&&mode==='flat'&&coast.w&&focus===null){const k=LEAN()*.055;r.a=Math.sin(t/1700)*k;r.b=Math.cos(t/2100)*k}else r.a=r.b=0;r.x=r.y=0;return}
 const n=3,s=dt/n,K=LEAN();for(let i=0;i<n;i++){let tx=0,ty=0,ta=0,tb=0,k=62,c=4.6,k2=50,c2=3.1;if(focus!==null)c=c2=16;if(h){const u=1/cam.s;tx=rub(h.dx,46)*u;ty=-rub(h.dy,46)*u/SP;ta=-h.gx*K*.34-rub(h.dx,1.1*60)/66*K*.95;tb=-h.gy*K*.34+rub(h.dy,1.1*60)/66*K*.95;k=260;c=25;k2=190;c2=17}if(still.matches){ta=tb=0;tx*=.35;ty*=.35;k=k2=120;c=c2=22}
  r.vx+=((tx-r.x)*k-r.vx*c)*s;r.vy+=((ty-r.y)*k-r.vy*c)*s;r.va+=((ta-r.a)*k2-r.va*c2)*s;r.vb+=((tb-r.b)*k2-r.vb*c2)*s;r.x+=r.vx*s;r.y+=r.vy*s;r.a+=r.va*s;r.b+=r.vb*s}
 /* water slaps the side that has just gone down */
 const m=Math.hypot(r.a,r.b),up=m>=(r.m||0);if(!h&&r.up&&!up&&m>K*.3){splash(clamp(m/K,.2,1)*.8,-r.a,-r.b);if(m>K*.55)navigator.vibrate?.(5)}r.up=up;r.m=m;
 r.past.push([t,r.va/K]);if(r.past.length>50)r.past.shift();r.amp=Math.abs(r.x*cam.s)*.02+Math.hypot(r.a,r.b)/K+Math.hypot(r.va,r.vb)/K*.12+Math.hypot(r.vx,r.vy)*cam.s*.004;if(!h&&r.amp<.012){r.amp=r.vx=r.vy=r.va=r.vb=r.x=r.y=0;r.past.length=0}
 r.drops=r.drops.filter(d=>t-d.t<900);r.rings=r.rings.filter(o=>t-o.t<1500)}
/* A push without a finger: arrow keys. */
function nudge(x,y){shore();const g=[coast.cx,coast.cy];raft.hold={gx:x*.7,gy:-y*.7,dx:x*30,dy:y*30};letGo(x*620,y*620);wake()}
/* How far something standing there is thrown, a moment after the ground moves. */
function lagged(ms){const p=raft.past;if(!p.length||still.matches)return 0;const t=p.at(-1)[0]-ms;for(let i=p.length-1;i>=0;i--)if(p[i][0]<=t)return p[i][1];return 0}
function drops(t,C){for(const d of raft.drops){const q=(t-d.t)/1000;if(q<0)continue;const G=1900*.1/cam.s/.75,z=d.w*q-G*q*q/2;if(z<-10)continue;const p=proj([d.x+d.u*q-cam.x,d.y+d.v*q-cam.y,z]),r=Math.max(1,d.s*p[2]*(1-q*.4));g.fillStyle=C.sea[4];g.beginPath();g.ellipse(p[0],p[1],r,r*1.15,0,0,TAU);g.fill()}}

/* ---------- sail ---------- */
let sail=null;
const CRUISE=()=>coast.L/clamp(9+live().length*.24,10,21);
const order=()=>live().map(e=>({e,a:angle(...FS[e.slot])})).sort((p,q)=>p.a-q.a);
/* The buddy at the helm: the first Effort's, in this test. */
const crew=()=>(live().find(e=>e.state==='active')||{pet:'pup'}).pet;
function board(){if(mode!=='flat'||sail||playing)return;shore();focus=null;sel=null;view='sail';const d=dockAt();sail={d,d0:d,v:0,dir:1,seen:new Map,trail:[],t0:performance.now(),face:1,near:[],to:null,left:false};burst0();paint();go(chase(),620);wake()}
const burst0=()=>{if(!still.matches)splash(.45,0,-1)};
function chase(){const[x,y]=along(sail.d),w=whole(),p=pad(),h=Hh-p.t-p.b,s=Math.max(w.s*1.02,Math.min(W/3300,.3,h/2500));const k=clamp((s/w.s-1)*1.2,0,1)*.74,m=(W/2-64)/s;return{s,x:clamp(lerp(coast.cx,x,k),x-m,x+m),y:lerp(coast.cy,y,k),cy:p.t+h/2}}
function ashore(slot){if(!sail)return;sail=null;if(slot){visit(slot,680);const e=bySlot(slot);if(e&&e.state!=='parked')setTimeout(()=>{hop(e);wake()},still.matches?0:520)}else{view='home';paint();go(whole(),620)}}
/* From one Effort to the next, in the order the boat meets them. */
function row(k){const o=order();if(!o.length)return;const[x,y]=along(sail.to??sail.d),a=angle(x,y);let b=null,m=9;for(const q of o){const f=near0(q.a,a)*k;if(f>.02&&f<m){m=f;b=q}}if(!b)b=o[k>0?0:o.length-1];let at=0,best=9;for(let i=0;i<NC;i++){const f=Math.abs(near0(i/NC*TAU,b.a));if(f<best){best=f;at=coast.P[i][2]}}let d=at-((sail.d%coast.L)+coast.L)%coast.L;if(k>0&&d<0)d+=coast.L;if(k<0&&d>0)d-=coast.L;sail.to=sail.d+d;sail.pick=b.e;sail.dir=k;if(still.matches){sail.d=sail.to;Object.assign(cam,chase())}say.textContent=b.e.name;wake()}
function voyage(t,dt){const s=sail;if(!s)return;const c=CRUISE(),auto=still.matches||s.held?0:s.dir*c*clamp((t-s.t0-500)/900,0,1);
 if(s.to!==null){const f=s.to-s.d;s.v=lerp(s.v,clamp(f*3.2,-c*3.4,c*3.4),1-Math.exp(-9*dt));if(Math.abs(f)<8){s.rest=t;s.d=s.to;s.to=null;s.v=0;s.hold=t+2600}}
 else if(!s.held)s.v=lerp(s.v,t<(s.hold||0)?0:auto,1-Math.exp(-(s.hold&&t<s.hold?5:2.2)*dt));
 if(!s.held)s.d+=s.v*dt;const p=along(s.d),q=along(s.d+(s.v<0?-60:60)),dx=q[0]-p[0];if(Math.abs(s.v)>40)s.face=lerp(s.face,clamp(dx/26,-1,1),1-Math.exp(-7*dt));s.p=p;s.dy=q[1]-p[1];
 if(Math.abs(s.v)>60&&!still.matches){const l=s.trail.at(-1);if(!l||Math.hypot(l[0]-p[0],l[1]-p[1])>70)s.trail.push([...p,t])}s.trail=s.trail.filter(k=>t-k[2]<1700);
 /* everyone on this stretch of coast waves, nearest first */
 const a=angle(...p),reach=clamp(1.5/Math.sqrt(live().length),.24,.6),L=[];for(const o of order()){const f=Math.abs(near0(o.a,a)),r=Math.hypot(FS[o.e.slot][0]-p[0],FS[o.e.slot][1]-p[1]);if(f<reach||r<1350)L.push([o.e,r])}L.sort((m,n)=>m[1]-n[1]);
 for(const[e,r]of L)if(!s.seen.has(e.id)){s.seen.set(e.id,t);if(e.state!=='parked')setTimeout(()=>{if(sail){hop(e);wake()}},still.matches?0:120+Math.max(0,r-1000)*.16)}for(const[id,k]of s.seen)if(!L.some(([e])=>e.id===id)&&t-k>1500)s.seen.delete(id);
 const top=L.slice(0,2).map(l=>l[0]);if(s.pick){const i=top.indexOf(s.pick);if(L.some(l=>l[0]===s.pick)){if(i>=0)top.splice(i,1);top.unshift(s.pick);top.length=Math.min(2,top.length)}else if(s.to===null)s.pick=null}
 const key=top.map(e=>e.id).sort().join();if(key!==s.key){s.key=key;s.near=top;passing()}
 if(!s.held&&!fly&&!still.matches){const k=chase(),f=1-Math.exp(-5*dt);for(const n of['x','y','cy'])cam[n]=lerp(cam[n],k[n],f);cam.s*=Math.pow(k.s/cam.s,f)}else if(s.held){const k=chase(),f=1-Math.exp(-3*dt);cam.x=lerp(cam.x,k.x,f);cam.y=lerp(cam.y,k.y,f)}
 if(!still.matches&&!s.held&&s.to===null&&Math.abs(s.d-s.d0)>=coast.L){ashore(null)}}
/* A drag pulls the boat along the coast, whichever way the coast runs there. */
function steer(dx,dy,dt){const s=sail,a=along(s.d-30),b=along(s.d+30),c=[0,1].map(i=>(b[i]-a[i])/60),l=Math.hypot(c[0],c[1]*SP)||1,px=(dx*c[0]-dy*c[1]*SP)/l/l,k=1.25/cam.s;s.d+=px*k;s.v=lerp(s.v,clamp(px*k/dt,-CRUISE()*3.5,CRUISE()*3.5),.4);if(Math.abs(s.v)>CRUISE()*.5)s.dir=Math.sign(s.v);s.to=s.pick=null;s.hold=0}
function passing(){const w=$('#pass');if(!w)return;w.textContent='';for(const e of sail.near){const b=btn(w,'chip','',()=>ashore(e.slot));face0(e,b);el('span','',b,e.name);b.setAttribute('aria-label','Stop at '+e.name)}}
function face0(e,p){const b=BOX[e.pet+'-'+(e.state==='parked'?'nap':'calm')],c=el('canvas','',p),d=Math.min(3,devicePixelRatio||1),z=30;c.width=c.height=z*d;const h=b[2]*.94;c.getContext('2d').drawImage(IM[(night?'n':'d')+'!'],b[0]+b[2]*.03,b[1],h,h,0,0,z*d,z*d);c.setAttribute('aria-hidden','true')}
function paintSail(){const h=title('Sailing round','Tap an Effort to stop there, or drag to steer.');btn(h,'pill','Back',()=>ashore(null));const w=el('div','pass',sheet);w.id='pass';passing()}

/* The boat, moored or under way, with its wake. */
function wakeLines(t,C){const s=sail;if(!s||s.trail.length<2)return;const T=[...s.trail,[...s.p,t]];g.lineCap='round';for(const k of[-1,1])for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=(t-a[2])/1700,r=(t-b[2])/1700,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],P=proj([a[0]+n[0]*k*(28+q*150)-cam.x,a[1]+n[1]*k*(28+q*150)-cam.y,0]),Q=proj([b[0]+n[0]*k*(28+r*150)-cam.x,b[1]+n[1]*k*(28+r*150)-cam.y,0]);g.globalAlpha=(1-q)*.85;g.strokeStyle=C.sea[4];g.lineWidth=Math.max(1.2,(20-13*q)*P[2]);g.beginPath();g.moveTo(P[0],P[1]);g.lineTo(Q[0],Q[1]);g.stroke()}g.globalAlpha=1}
const pier=()=>{shore();const[x,y]=beach(),p=proj(isl(x,y,0));sprite('jetty',p,{q:1.5})};
let boatAt=null;
function boat(t){shore();const s=sail,p=s?.p||along(dockAt()),q=1.55,m=still.matches?0:1,sp=s?clamp(s.v/CRUISE(),-2,2):0,tug=s?0:.8,P=proj([p[0]+raft.x*tug-cam.x,p[1]+raft.y*tug-cam.y,m*(Math.sin(t/620)*9-6)]),k=P[2]*q;boatAt=[P[0],P[1]-70*k,Math.max(26,110*k)];
 const f=s?s.face:1,sx=Math.sign(f||1)*Math.max(.42,Math.abs(f)),rot=m*(Math.sin(t/800)*.03+lagged(260)*.05-(sp*f*.05)),img=IM[(night?'n':'d')+'!'];
 g.save();g.translate(P[0],P[1]);if(night){const G=g.createRadialGradient(0,-60*k,0,0,-60*k,250*k);G.addColorStop(0,'rgba(255,214,130,.5)');G.addColorStop(1,'rgba(255,190,100,0)');g.fillStyle=G;g.fillRect(-250*k,-310*k,500*k,500*k)}
 g.rotate(rot);g.scale(k*sx,k);const b=BOX.boat;g.drawImage(img,b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);
 if(s){const o=BOX[crew()+'-'+(night&&0?'nap':(t/1000%4.1<.13&&m)?'shut':Math.abs(sp)>1.3||t-s.t0<1200?'happy':'calm')],z=.62,up=m*Math.abs(Math.sin(t/310))*3;g.save();g.translate(34,-4-up);g.scale(z*(sx<0?-1:1)*(sx<0?-1:1),z);g.drawImage(img,o[0],o[1],o[2],o[3],o[4],o[5],o[6],o[7]);g.restore();
  /* the front of the hull again, so the buddy sits in it */
  const c=(-40-b[5])/b[7];g.drawImage(img,b[0],b[1]+b[3]*c,b[2],b[3]*(1-c),b[4],b[5]+b[7]*c,b[6],b[7]*(1-c))}
 g.restore()}
