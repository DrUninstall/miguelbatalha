/* The ideas to pick from, and a playable version of each. A trial works on a copy: leaving it puts everything back. */
const IDEAS=[
 ['push','Push the island','Something to do when you just look at it.','Any visit',null],
 ['boat','Sail round','A way to find an Effort when you have a lot of them.','Any visit',null],
 ['flag','A flag for each goal met today','You see what you\'ve done today from the whole view. No goal yet means no flag, and nothing else changes.','Every visit','FeralUI\'s pull cord'],
 ['plant','Your buddy plants it','You drop a piece, your buddy runs over and pats it straight.','Every piece you place','Fink\'s controls that act on what they change'],
 ['tow','Pull a new place ashore','A new Effort\'s place floats in and you pull it to the island, so you know where it went.','Once per Effort','Family\'s slide to claim'],
 ['build','Build the house at level 1','Tap or hold, and the house lands floor by floor. Level 1 took 66 days, so it should feel like you built it.','Once per Effort','Fink\'s Publish button'],
 ['friend','Sail to a friend\'s island','The boat goes to the island of someone in your pact, and you can look around. Not playable yet, and the biggest one to build.','When you have a pact','Fink\'s Transfer'],
 ['clear','Put everything away','Every piece hops back in the box, so you can start a place again without dragging them one by one.','Now and then','Family\'s bin for collectibles']];
let trial=null;
const GO={
 flag:['A flag for each goal met today','Tap an Effort to meet its goal, or tap again to take it back.'],
 plant:['Your buddy plants it','It lands a bit crooked, and your buddy fixes it.'],
 tow:['Pull it ashore','Drag the new place to the island. It comes in by itself if you wait.'],
 build:['Build the house','Tap the place four times, or hold.'],
 clear:['Put everything away','You can undo it.']};
function paintIdeas(){const h=title('Ideas for the island','Try them, and mark the ones you want. The first two are the ones you asked for, then my favourites in order.');close(h);const w=el('div','list ideas',sheet);
 for(const[k,n,why,often,from]of IDEAS){const d=el('section','idea',w);el('h3','',d,n);el('p','',d,why);el('p','note',d,often+(from?'. From '+from+'.':'.'));const r=el('div','two',d);
  if(k==='boat')btn(r,'','Try it',board).setAttribute('aria-label','Try it: '+n);else if(k==='push')btn(r,'','Try it',()=>{view='home';paint();refit();toast('Drag the island.')}).setAttribute('aria-label','Try it: '+n);else if(GO[k])btn(r,'','Try it',()=>startTrial(k)).setAttribute('aria-label','Try it: '+n);
  const asked=k==='push'||k==='boat',yes=asked?'It feels right':'I want it',b=btn(r,'want',yes,()=>{const on=!ans.want.includes(k);touched=true;ans.want=on?[...ans.want,k]:ans.want.filter(x=>x!==k);b.setAttribute('aria-pressed',on);send()});b.setAttribute('aria-pressed',ans.want.includes(k));b.setAttribute('aria-label',yes+': '+n)}
 const L=el('label','',w,'Anything you\'d change?');L.htmlFor='why';const t=el('textarea','',w);t.id='why';t.rows=3;t.maxLength=1500;t.value=ans.note;t.oninput=()=>{touched=true;ans.note=t.value;clearTimeout(timer);timer=setTimeout(send,700)};const s=el('p','note',w,saved);s.id='saved';s.setAttribute('role','status');if(ideasAt)w.scrollTop=ideasAt}
let ideasAt=0;
function startTrial(k){ideasAt=$('.ideas')?.scrollTop||0;$('#toast').classList.remove('on');trial={k,undo:snap(),t0:performance.now()};view='try';focus=null;sel=null;TRY[k]();paint();go(focus===null?whole():near(focus),620);wake()}
function endTrial(){const T=trial;if(!T)return;if(T.home)T.home();clearInterval(T.timer);trial=null;walk=null;tossed=[];for(const k in pop)delete pop[k];worlds[count]=st=JSON.parse(T.undo);wildKey='';coastKey='';focus=null;sel=null;grown();view='ideas';paint();go(whole(),520);wake()}
function paintTry(x){$('#back').hidden=$('#prev').hidden=$('#next').hidden=true;const k=trial.k,h=title(...GO[k]);btn(h,'pill','Back',endTrial);
 if(k==='plant'){tray(cur(),x);return}
 if(k==='build'&&!trial.done){const b=btn(el('div','grid',sheet),'main span','Next floor',()=>{});b.onclick=()=>floor()}
 if(k==='clear')btn(el('div','grid',sheet),'main span',trial.done?'Bring them back':'Put everything away',trial.done?refill:clearAll);
 if(k==='tow'&&!trial.done)btn(el('div','grid',sheet),'main span','Pull it in',()=>{trial.pull=true;wake()});
 if(trial.done&&k!=='clear')btn(el('div','grid',sheet),'main span','Try it again',()=>{const kk=k;endTrial();startTrial(kk)})}
const calm=()=>still.matches;
const TRY={
 flag(){const L=live().filter(e=>e.state==='active');let n=0;for(const e of live())delete e.met;L.forEach((e,i)=>{if(i%3!==1){e.met=1;pop['f'+e.id]=performance.now()+650+n*Math.min(170,1500/L.length);if(L.length<=20)setTimeout(()=>{if(trial?.k==='flag'){hop(e);wake()}},calm()?0:800+n*170);n++}});},
 plant(){const e=live().find(e=>e.state==='active'&&open(e)&&e.g>3)||live().find(open)||live()[0];e.g=Math.max(3,e.g);focus=e.slot},
 build(){const e=live().find(e=>e.state==='active'&&e.g===4&&e.it.length>2)||live()[0];e.g=4;e.state='active';e.h=site(e);trial.e=e;trial.n=0;trial.at=[];focus=e.slot},
 clear(){const e=live().filter(e=>e.g>3&&e.state==='active').sort((a,b)=>b.it.length-a.it.length)[0]||live()[0];trial.e=e;focus=e.slot},
 tow(){let e;if(full()){e=live().sort((a,b)=>b.slot-a.slot)[0]}else{e=make(st,st.next++,0,0,'active');st.e.push(e);e.slot=0;e.g=1;e.slot=freeSlot()}e.g=1;e.wild=1;e.it=[];e.state='active';const s=e.slot,to=[...FS[s]];shore();const l=Math.hypot(...to)||1,ux=to[0]/l,uy=to[1]/l;
  Object.assign(trial,{e,s,to,x:to[0]+ux*1500,y:to[1]+uy*1500,vx:0,vy:0,home(){FS[s][0]=to[0];FS[s][1]=to[1];coastKey=wildKey=''}});if(calm()){trial.x=to[0]+ux*900;trial.y=to[1]+uy*900}FS[s][0]=trial.x;FS[s][1]=trial.y;coastKey=wildKey='';hop(e);}};

/* ---------- flags ---------- */
const FLAG={pup:'#8f7cf0',cub:'#7cc4f2',bun:'#ff9ab8',fox:'#ff9a4d',shiba:'#f0b04a',lamb:'#ff9ab8',drag:'#4fc79a'};
function flag(p,o,t){const k=o.grow;if(k<=.01)return;const q=Math.max(p[2],.1)*1.15,h=330*Math.min(1.08,k),up=clamp((k-.35)/.65,0,1.1),line=night?'#1b1838':'#4a2f22';g.save();g.translate(p[0],p[1]);g.scale(o.f?-q:q,q);g.rotate((o.f?-1:1)*(o.rot||0)+(calm()?0:Math.sin(t/1300+o.id)*.012));g.lineJoin=g.lineCap='round';
 g.fillStyle='rgba(30,40,20,.25)';g.beginPath();g.ellipse(0,0,34,9,0,0,TAU);g.fill();g.strokeStyle=line;g.lineWidth=26;g.beginPath();g.moveTo(0,0);g.lineTo(0,-h);g.stroke();g.strokeStyle='#e0aa68';g.lineWidth=14;g.beginPath();g.moveTo(0,0);g.lineTo(0,-h);g.stroke();
 /* the cloth ripples from the pole outwards */
 const L=190,y0=-h*.38-(h*.6-18)*up,wv=x=>calm()?Math.sin(x/46)*7:Math.sin(x/38-t/170+o.id)*13*(x/L);g.beginPath();g.moveTo(5,y0);for(let x=0;x<=L;x+=19)g.lineTo(5+x,y0+wv(x)+x*.06);g.lineTo(5+L-42,y0+62+wv(L-42));for(let x=L;x>=0;x-=19)g.lineTo(5+x,y0+122+wv(x)-x*.06);g.closePath();g.fillStyle=o.c;g.strokeStyle=line;g.lineWidth=12;g.stroke();g.fill();g.save();g.clip();g.fillStyle='rgba(255,255,255,.28)';g.fillRect(0,y0-20,L+20,46);g.fillStyle='rgba(60,20,60,.13)';g.fillRect(0,y0+88,L+20,60);g.restore();
 g.fillStyle='#ffd766';g.strokeStyle=line;g.lineWidth=7;g.beginPath();g.arc(0,-h-10,19,0,TAU);g.fill();g.stroke();if(night){const G=g.createRadialGradient(0,-h-10,0,0,-h-10,190);G.addColorStop(0,'rgba(255,220,130,.6)');G.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=G;g.fillRect(-190,-h-200,380,380)}g.restore()}
const flagOf=(e,t)=>e.met?grow('f'+e.id,t,620):0;
function toggleFlag(e){if(e.state==='parked'){toast(`${e.name} is parked, so it has no goal today.`);return}if(e.met){delete e.met;delete pop['f'+e.id]}else{e.met=1;pop['f'+e.id]=performance.now();hop(e);navigator.vibrate?.(6)}say.textContent=e.name+(e.met?', goal met':', no flag');wake()}

/* ---------- the buddy plants it ---------- */
/* The piece lands crooked, the buddy runs over, pats it straight and goes back. A new piece cuts the last run short. */
let walk=null;
function plant(e,i){if(calm()||e.state==='parked')return;const t=performance.now(),from=walk?.e===e?walkAt(e,t):[...e.m],side=from[0]<i.x?-1:1,gap=Math.min(BOX[i.k][6]*.42,190)+70,to=[i.x+side*gap,i.y-40],lim=Math.hypot(to[0]/470,to[1]/430);if(lim>1){to[0]/=lim;to[1]/=lim}const d=Math.hypot(to[0]-from[0],to[1]-from[1]);const run=clamp(d/1150,.16,.52)*1000,b=Math.hypot(to[0]-e.m[0],to[1]-e.m[1]);walk={e,i,from,to,t:t+90,run,pat:420,back:clamp(b/850,.2,.7)*1000,lean:side*.2,hit:false};wake()}
function walkAt(e,t){const w=walk;if(!w||w.e!==e)return null;let q=t-w.t;const ez=x=>x<.5?2*x*x:1-(2-2*x)**2/2;if(q<=0)return[...w.from];if(q<w.run){const k=ez(q/w.run);return[lerp(w.from[0],w.to[0],k),lerp(w.from[1],w.to[1],k)]}q-=w.run;if(q<w.pat)return[...w.to];q-=w.pat;if(q<w.back){const k=ez(q/w.back);return[lerp(w.to[0],e.m[0],k),lerp(w.to[1],e.m[1],k)]}return null}
/* How the buddy is held this frame: little hops on the way, two pats when it gets there. */
function gait(e,t){const w=walk;if(!w||w.e!==e)return null;let q=t-w.t;if(q<0)return{up:0,sx:1,sy:1,rot:0};const step=(n,l,d)=>{const s=Math.abs(Math.sin(n/l*Math.PI*Math.max(1,Math.round(l/150))));return{up:s*34,sx:1-.05*s,sy:1+.06*s,rot:d*.07}};if(q<w.run)return step(q,w.run,Math.sign(w.to[0]-w.from[0]));q-=w.run;if(q<w.pat){const s=Math.abs(Math.sin(q/w.pat*TAU));if(!w.hit){w.hit=true;w.hitAt=t;burst(e.slot,w.i.x,w.i.y,DUST,12);navigator.vibrate?.(8);hopAt[e.id]=t-700}return{up:s*22,sx:1+.05*(1-s),sy:1-.07*(1-s),rot:-Math.sign(w.lean)*-.1*s}}q-=w.pat;if(q<w.back)return step(q,w.back,Math.sign(e.m[0]-w.to[0]));walk=null;return null}
/* Crooked until patted, then it springs upright. */
function crook(i,t){const w=walk;if(!w||w.i!==i)return null;if(!w.hit)return{rot:w.lean,sx:1,sy:1};const q=(t-w.hitAt)/1000,d=Math.exp(-7*q);return{rot:w.lean*d*Math.cos(q*22),sx:1+.1*d*Math.cos(q*26),sy:1-.14*d*Math.cos(q*26)}}

/* ---------- pulling a place ashore ---------- */
function towing(t,dt){const T=trial;if(T?.k!=='tow'||T.done)return;const dx=T.to[0]-T.x,dy=T.to[1]-T.y,d=Math.hypot(dx,dy);if(T.grab)T.last=t;
 if(!T.grab&&(T.pull||t-(T.last||T.t0)>4500)&&!T.snap)T.pull=true;
 if(!T.snap&&d<330){T.snap=t;T.grab=null;navigator.vibrate?.(10)}
 if(T.snap||T.pull&&!T.grab){const k=T.snap?120:5,c=T.snap?17:3.4;const n=3,s=dt/n;for(let i=0;i<n;i++){T.vx+=((T.to[0]-T.x)*k-T.vx*c)*s;T.vy+=((T.to[1]-T.y)*k-T.vy*c)*s;T.x+=T.vx*s;T.y+=T.vy*s}}
 else if(T.grab){const f=1-Math.exp(-14*dt);T.x+=(T.grab[0]-T.x)*f;T.y+=(T.grab[1]-T.y)*f;T.vx=T.vy=0}
 let bob=calm()||T.snap?0:Math.sin(t/700)*14;if(T.snap&&!T.bump&&Math.hypot(T.to[0]-T.x,T.to[1]-T.y)<60){T.bump=true;if(!calm()){const l=Math.hypot(...T.to)||1,u=1/cam.s;raft.vx-=T.to[0]/l*190*u;raft.vy-=T.to[1]/l*150*u;splash(.8,T.to[0],T.to[1])}hop(T.e);party(T.e,60,1)}
 if(T.snap&&t-T.snap>900||T.snap&&calm()){T.home();T.done=true;say.textContent=T.e.name+' has a place now.';paint();go(whole(),620);return}
 FS[T.s][0]=T.x;FS[T.s][1]=T.y+bob;coastKey=''}
function rope(C){const T=trial;if(T?.k!=='tow'||T.done||T.snap)return;const p=par(T.s),a=FS[p],b=[T.x,T.y],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,P=proj(isl(a[0]+ux*780,a[1]+uy*780,30)),Q=proj(isl(b[0]-ux*780,b[1]-uy*780,30));if(l<1600)return;const sag=clamp(1-(l-1600)/2200,.1,1)*.16*Math.hypot(P[0]-Q[0],P[1]-Q[1])+3;g.lineCap='round';for(const[c,w]of[[night?'#1b1838':'#6b4426',22],['#f0cf96',11]]){g.strokeStyle=c;g.lineWidth=Math.max(c==='#f0cf96'?1.6:3.4,w*P[2]);g.beginPath();g.moveTo(P[0],P[1]);g.quadraticCurveTo((P[0]+Q[0])/2,(P[1]+Q[1])/2+sag,Q[0],Q[1]);g.stroke()}}

/* ---------- the house, floor by floor ---------- */
const FLOORS=4;
function floor(){const T=trial;if(T?.k!=='build'||T.n>=FLOORS)return;const t=performance.now();T.at[T.n++]=t;navigator.vibrate?.(T.n===FLOORS?18:9);setTimeout(()=>{if(trial!==T)return;burst(T.e.slot,T.e.h[0],T.e.h[1],DUST,10+T.n*3,1.2);if(T.n<FLOORS)T.shake=performance.now()},calm()?0:230);say.textContent=T.n<FLOORS?`Floor ${T.n} of ${FLOORS}`:T.e.name+' is level 1. The house is up.';
 if(T.n===FLOORS){clearInterval(T.timer);setTimeout(()=>{if(trial!==T)return;T.done=true;T.full=performance.now();party(T.e,40,1.6);burst(T.e.slot,T.e.h[0],T.e.h[1],PARTY,calm()?0:26,2,260);paint();wake()},calm()?0:480)}wake()}
/* Each slice of the picture drops from above and squashes a little when it lands on the one below. */
function house(k,p,o,t){const T=trial,b=BOX[k],q=p[2]*o.q,img=IM[(night?'n':'d')+'!'],cut=[0,.27,.5,.74,1];let sq=1;const last=T.at[T.n-1];if(last&&!calm()){const a=(t-last-230)/1000;if(a>0)sq=1-(.1+(T.n===FLOORS?.05:0))*Math.exp(-8*a)*Math.cos(a*24)}g.save();g.translate(p[0],p[1]);
 if(!T.n){g.strokeStyle='#fff';g.setLineDash([26*q,20*q]);g.lineWidth=9*q;g.globalAlpha=.85;g.beginPath();g.ellipse(0,-14*q,b[6]*.4*q,b[6]*.17*q,0,0,TAU);g.stroke();g.setLineDash([]);g.globalAlpha=1}
 g.scale(q*(2-sq),q*sq);for(let i=0;i<T.n;i++){const a=clamp((t-T.at[i])/230,0,1),z=calm()?0:(1-a*a)*-330,y1=1-cut[i],y0=1-cut[i+1],pad=i<FLOORS-1&&i<T.n-1?.004:0;g.globalAlpha=calm()?1:clamp(a*4,0,1);g.drawImage(img,b[0],b[1]+b[3]*(y0-0),b[2],b[3]*(y1-y0+pad),b[4],b[5]+b[7]*y0+z,b[6],b[7]*(y1-y0+pad))}g.restore()}

/* ---------- everything back in the box ---------- */
let tossed=[];
function clearAll(){const e=trial.e;if(!e.it.length){toast('This place has no pieces.');return}const t=performance.now(),L=[...e.it].sort((a,b)=>b.y-a.y);trial.was=e.it;tossed=calm()?[]:L.map((i,n)=>{const p=spot(e.slot,i.x,i.y,H);return{i,p,t:t+n*85,v:hash(i.u)}});e.it=calm()?[]:e.it;for(const f of tossed)setTimeout(()=>{if(trial?.e===e){e.it=e.it.filter(x=>x!==f.i);burst(e.slot,f.i.x,f.i.y,DUST,6,.8);wake()}},f.t-t);
 setTimeout(()=>{sheet.classList.add('drop');navigator.vibrate?.(6)},300);setTimeout(()=>sheet.classList.remove('drop'),420+L.length*85+200);const n=L.length;trial.done=true;setTimeout(()=>{if(trial?.e===e){hop(e);say.textContent=`${n} ${n===1?'piece is':'pieces are'} back in your box.`;paint();wake()}},calm()?0:420+n*85);wake()}
function refill(){const e=trial.e,t=performance.now();e.it=trial.was;tossed=[];e.it.forEach((i,n)=>pop['i'+i.u]=t+n*70);trial.done=false;hop(e);paint();wake()}
function hops(t){tossed=tossed.filter(f=>t-f.t<560);for(const f of tossed){const q=clamp((t-f.t)/560,0,1);if(q<=0)continue;const y1=Hh-pad().b+60,x1=lerp(f.p[0],W/2,.75),x=lerp(f.p[0],x1,q),y=lerp(f.p[1],y1,q*q)-Math.sin(q*Math.PI)*(70+f.v*50)*(1-q*.4);sprite(f.i.k,[x,y,f.p[2]*(1-q*.45)],{q:1,f:f.i.f,rot:(f.v-.5)*4*q})}}

/* ---------- fingers, only during a trial ---------- */
function tryDown(v){const T=trial;if(T.k==='tow'&&!T.done&&!T.snap){const a=ground(v.clientX,v.clientY);if(a&&Math.hypot(a[0]-T.x,a[1]-T.y)<1500){T.grab=[T.x,T.y];T.off=[T.x-a[0],T.y-a[1]];T.pull=false;fly=null}return true}if(T.k==='build'){if(!T.done&&T.n<FLOORS){floor();clearInterval(T.timer);T.timer=setInterval(floor,330)}return true}return T.k==='flag'||T.k==='clear'}
function tryMove(v){const T=trial;if(T.grab){const a=ground(v.clientX,v.clientY);if(a)T.grab=[a[0]+T.off[0],a[1]+T.off[1]];wake()}}
function tryUp(v,moved){const T=trial;T.grab=null;clearInterval(T.timer);if(T.k==='flag'&&!moved&&v.type!=='pointercancel'){const s=slotAt(v.clientX,v.clientY),e=s&&bySlot(s);if(e)toggleFlag(e)}wake()}
