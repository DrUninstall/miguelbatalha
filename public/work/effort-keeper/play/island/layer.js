/* The ground is drawn once into a picture and reused. Every point of a screen row is equally far away, so the picture is laid down in
   rows, each moved and scaled as a whole. That stays exact while the camera moves, and it also carries the lean of a push. Two
   pictures are kept, usually the whole island and a close one, so zooming has something sharp at both ends. */
const ROWS=22,EDGE=.2;let LAY=[],layKey='',lastCam='',edgeKey='',edge={B:[],P:[]};
const discs=(slots,t)=>{const D=[];for(const s of slots){const e=bySlot(s),k=e?clamp(grow('l'+e.id,t,700),0,1.1):1;if(k<.02)continue;D.push([FS[s][0],FS[s][1],k*(770+34*Math.sin(s*2.3)),s]);for(let j=0;j<=maxSlot();j++){if(j===s||slots.has?.(j)&&j>s||!slots.has?.(j)&&!allSlots.has(j))continue;const dx=FS[s][0]-FS[j][0],dy=FS[s][1]-FS[j][1];if(Math.hypot(dx,dy)<1400)D.push([FS[j][0]+dx*.5,FS[j][1]+dy*.5,735*k,s])}}return D};
let allSlots=new Set;
/* Places that are arriving or being pulled in are drawn live, on top of a picture without them. */
function moving1(){const M=new Set;for(const e of live())if(pop['p'+e.id]!==undefined||pop['l'+e.id]!==undefined)M.add(e.slot);if(trial?.k==='tow'&&!trial.done)M.add(trial.s);return M}
/* The discs that touch the sea, and the outline itself. The rest are hidden by grass, so their sand and water are never drawn. */
function outline(D){const key=D.map(d=>d.slice(0,3).map(Math.round).join()).join(';');if(key===edgeKey)return edge;edgeKey=key;const B=[],P=[];for(const d of D){let run=null,hit=false;for(let i=0;i<=40;i++){const a=i/40*TAU,c=Math.cos(a),s=Math.sin(a),x=d[0]+c*(d[2]+100),y=d[1]+s*(d[2]+100);if(D.some(o=>o!==d&&Math.hypot(o[0]-x,o[1]-y)<o[2]+98)){run=null;continue}hit=true;if(!run)P.push(run=[]);run.push([x,y,c,s])}if(hit)B.push(d)}return edge={B,P}}
function ring(D,o,c,box,seg=60,wob=0,t=0){g.beginPath();for(const[x,y,r]of D){const m=proj(isl(x,y,0)),q=(r+o)*m[2]*1.12;if(m[0]+q<box[0]||m[0]-q>box[2]||m[1]+q<box[1]||m[1]-q>box[3])continue;const n=clamp(Math.round(q*.5),14,seg);for(let i=0;i<n;i++){const a=i/n*TAU,k=r+o+Math.sin(a*5+x)*9+(wob?Math.sin(a*3+t/1300+y)*wob:0),p=proj(isl(x+Math.cos(a)*k,y+Math.sin(a)*k,0));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath()}g.fillStyle=c;g.fill('nonzero')}
const seaRings=(D,C,b)=>{ring(D,330,mixc(C.sea[1],C.sea[2],.55),b);ring(D,215,C.sea[2],b);ring(D,130,C.sea[4],b);ring(D,62,C.sand[3],b)};
const sandRings=(D,C,b)=>{ring(D,104,C.sand[2],b);ring(D,92,C.sand[0],b);ring(D,30,C.sand[1],b);ring(D,8,C.land[4],b)};
function tufts(D,C,b){if(cam.s>.05)for(const h of[0,1]){g.beginPath();for(const[x,y,r]of D)for(let i=h;i<26;i+=2){const a=i*2.39996,q=Math.sqrt((i+.5)/26)*r*.94,p=proj(isl(x+Math.cos(a)*q,y+Math.sin(a)*q,0)),z=p[2]*1.2;if(p[0]<b[0]||p[0]>b[2]||p[1]<b[1]||p[1]>b[3])continue;g.moveTo(p[0]-9*z,p[1]);g.lineTo(p[0]-4*z,p[1]-13*z);g.lineTo(p[0],p[1]-3*z);g.lineTo(p[0]+7*z,p[1]-15*z);g.lineTo(p[0]+10*z,p[1]+z)}g.strokeStyle=h?C.land[2]:C.land[0];g.lineWidth=Math.max(.7,4*cam.s);g.lineCap='round';g.stroke()}}
const seen=(s,b)=>{const p=spot(s,0,0,0),q=p[2]*A*1.3;return p[0]+q>b[0]&&p[0]-q<b[2]&&p[1]+q>b[1]&&p[1]-q<b[3]};
const camOf=c=>({x:c.x,y:c.y,s:c.s,cy:c.cy}),same=(a,b)=>Math.abs(a.x-b.x)*a.s<.05&&Math.abs(a.y-b.y)*a.s<.05&&Math.abs(a.s/b.s-1)<1e-4&&Math.abs(a.cy-b.cy)<.05;
function bake(K,C,E,D){const t0=performance.now(),mx=Math.round(W*EDGE),my=Math.round(Hh*EDGE),w=W+mx*2,h=Hh+my*2,R=Math.min(dpr,2,Math.sqrt(6e6/(w*h)));
 /* reuse the picture whose zoom is closest, unless there is room for another */
 let L=LAY.length<2?null:LAY.reduce((a,b)=>Math.abs(Math.log(a.K.s/K.s))<Math.abs(Math.log(b.K.s/K.s))?a:b);if(!L){L={sea:document.createElement('canvas'),top:document.createElement('canvas')};LAY.push(L)}
 const keep1=[g,camOf(cam),raft.x,raft.y,raft.a,raft.b],box=[-mx,-my,W+mx,Hh+my];Object.assign(cam,K);raft.x=raft.y=raft.a=raft.b=0;
 for(const k of['sea','top']){const c=L[k];if(c.width!==Math.ceil(w*R)||c.height!==Math.ceil(h*R)){c.width=Math.ceil(w*R);c.height=Math.ceil(h*R)}g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(R,0,0,R,mx*R,my*R);
  if(k==='sea')seaRings(edge.B,C,box);else{sandRings(edge.B,C,box);ring(D,0,C.land[1],box);tufts(D,C,box);for(const e of E)if(seen(e.slot,box)||seen(par(e.slot),box))road(e.slot,C);for(const[s,e]of[[0,null],...E.map(e=>[e.slot,e])].sort((a,b)=>FS[b[0]][1]-FS[a[0]][1]))if(seen(s,box))lawn(s,e,C,0)}}
 const G=[];for(let i=0;i<=ROWS;i++){const y=-my+h*i/ROWS;G.push([ground(-mx,y),ground(W+mx,y)])}
 g=keep1[0];Object.assign(cam,keep1[1]);[,,raft.x,raft.y,raft.a,raft.b]=keep1;Object.assign(L,{K:{...K},G,R,w,h,mx,my});window.__bake=[(window.__bake?.[0]||0)+1,performance.now()-t0];return L}
/* Does this picture hold all the ground on screen? Beyond the island there is only sea. */
function holds(L){const c=shore(),k=camOf(cam),Q=[[0,0],[W,0],[0,Hh],[W,Hh]].map(p=>ground(...p)).map(p=>p&&[clamp(p[0],c.cx-c.w-500,c.cx+c.w+500),clamp(p[1],c.cy-c.h-500,c.cy+c.h+500)]);Object.assign(cam,L.K);const ok=Q.every(p=>{if(!p)return true;const q=proj([p[0]-cam.x,p[1]-cam.y,0]);return q[0]>-L.mx-2&&q[0]<W+L.mx+2&&q[1]>-L.my-2&&q[1]<Hh+L.my+2});Object.assign(cam,k);return ok}
function lay(L,k,t){const c=L[k],top=k==='top';if(top&&same(L.K,cam)&&!raft.x&&!raft.y&&!raft.a&&!raft.b){g.drawImage(c,-L.mx,-L.my,L.w,L.h);return}
 const at=(p,i)=>{if(top)return proj(isl(p[0],p[1],0));/* the tide comes in and out a little */const n=still.matches?0:Math.sin(t/1300+i*.55)*.0045+Math.sin(t/2100)*.003,m=18/(coast.w||1e3)*280*n;return proj([coast.cx+(p[0]-coast.cx)*(1+m)+raft.x-cam.x,coast.cy+(p[1]-coast.cy)*(1+m*.6)+raft.y-cam.y,0])};
 const hs=L.h/ROWS;for(let i=0;i<ROWS;i++){const a=at(L.G[i][0],i),b=at(L.G[i][1],i),d=at(L.G[i+1][0],i+1),e=at(L.G[i+1][1],i+1);if(Math.min(a[1],b[1])>Hh||Math.max(d[1],e[1])<0)continue;const mx=(a[0]+b[0]+d[0]+e[0])/4,w0=(b[0]-a[0]+e[0]-d[0])/2,vx=(d[0]+e[0]-a[0]-b[0])/2,vy=(d[1]+e[1]-a[1]-b[1])/2,ax=w0/L.w,ay=(b[1]-a[1])/L.w,x0=mx-vx/2-w0/2,y0=(a[1]+b[1])/2-(b[1]-a[1])/2;
  g.save();g.transform(ax,ay,vx/hs,vy/hs,x0,y0);const sy=i*hs*L.R,sh=Math.min(c.height-sy,(hs+(i<ROWS-1?1.2:0))*L.R);g.drawImage(c,0,sy,c.width,sh,0,0,L.w,sh/L.R);g.restore()}}
/* Called once a frame in place of drawing the ground. */
function terrain(C,t,E){const M=moving1();allSlots=new Set([0,...E.map(e=>e.slot)]);for(let s=1;s<=maxSlot();s++)allSlots.add(s);const base=new Set([...allSlots].filter(s=>!M.has(s))),fixed=E.filter(e=>!M.has(e.slot));
 const key=night+W+'x'+Hh+'|'+[...base].join()+'|'+fixed.map(e=>e.slot+e.state[0]).join();const D0=discs(base,t);outline(D0);if(key!==layKey){layKey=key;for(const L of LAY)L.K={x:1e9,y:1e9,s:1,cy:0}}
 const make=K=>bake(K,C,fixed,D0),dead=L=>L.K.x===1e9;if(LAY.length&&LAY.every(dead))make(camOf(cam));
 if(fly?.b.s&&!fly.baked){fly.baked=true;const b=camOf({...cam,...fly.b});if(!LAY.some(L=>!dead(L)&&same(L.K,b))){if(!LAY.some(L=>!dead(L)))make(camOf(cam));make(b);fly.t0=performance.now()}}
 const now=[cam.x,cam.y,cam.s,cam.cy].join(),rest=now===lastCam&&!fly&&!spin&&!pts.size&&!sail;lastCam=now;let U=LAY.filter(L=>!dead(L));if(!U.some(holds)||rest&&!U.some(L=>same(L.K,cam))){make(camOf(cam));U=LAY.filter(L=>!dead(L))}
 const good=U.filter(L=>holds(L)&&L.K.s>cam.s*.8).sort((a,b)=>Math.abs(Math.log(a.K.s/cam.s))-Math.abs(Math.log(b.K.s/cam.s)))[0];U=good?[good]:U.sort((a,b)=>a.K.s-b.K.s);
 const box=[0,0,W,Hh],mv=E.filter(e=>M.has(e.slot)),D1=M.size?discs(M,t):[];for(const o of raft.rings)ripple(o,t,C);for(const L of U)lay(L,'sea',t);if(D1.length){const a=raft.a,b=raft.b;raft.a=raft.b=0;seaRings(D1,C,box);raft.a=a;raft.b=b;sandRings(D1,C,box)}for(const L of U)lay(L,'top',t);if(D1.length){ring(D1,0,C.land[1],box);tufts(D1,C,box)}
 return mv}
/* A wave running out from the shore after a splash. */
function ripple(o,t,C){const q=(t-o.t)/1500,d=230+(1-(1-q)**2)*760;if(q>=1)return;g.globalAlpha=(1-q)*.8*o.p;g.strokeStyle=C.sea[3];g.lineWidth=Math.max(1.2,30*(1-q)*cam.s);g.lineCap=g.lineJoin='round';g.beginPath();for(const L of edge.P)L.forEach(([x,y,c,s],i)=>{const p=proj([x+c*d+raft.x-cam.x,y+s*d+raft.y-cam.y,0]);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke();g.globalAlpha=1}
/* If a phone can't keep up while something is moving, draw fewer pixels. It never goes back up, so it can't flicker between the two. */
let slow=[],dprMax=2;
function pace(ms){if(ms>200)return;slow.push(ms);if(slow.length<24)return;const m=[...slow].sort((a,b)=>a-b)[12];slow=[];if(m>24&&dpr>1.25){dpr=dprMax=dpr>1.6?1.5:1.25;cv.width=W*dpr;cv.height=Hh*dpr;layKey=''}}
