/* What every moment shares: a phone screen in the page, a buddy you can pose, tweens and sound. */
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t=='dark':matchMedia('(prefers-color-scheme: dark)').matches};
const packs={},pack=n=>packs[n]||=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`real-${n}.js`;s.onload=ok;s.onerror=()=>{delete packs[n];no(Error(n))};document.head.append(s)});
const LAND='cubic-bezier(.34,1.45,.5,1)',TAU=Math.PI*2;
const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const rnd=(a=1,b=0)=>b+Math.random()*(a-b);
const outQ=t=>1-(1-t)**4,inOut=t=>t<.5?8*t**4:1-8*(1-t)**4,inQ=t=>t*t*t;
/* tween: resolves at the end; jumps there under reduced motion */
const tween=(ms,draw,ease=outQ)=>new Promise(ok=>{if(reduced.matches){draw(1,1);return ok()}let t0;const step=n=>{t0??=n;const t=Math.min(1,(n-t0)/ms);draw(ease(t),t);t<1?requestAnimationFrame(step):ok()};requestAnimationFrame(step)});
const anim=(n,k,o)=>reduced.matches?Promise.resolve():n.animate(k,{easing:QUINT,...o}).finished.catch(()=>{});
const rest=ms=>wait(reduced.matches?0:ms);

/* Sounds are made here, there are no recordings. They only play after a tap. */
const Snd={on:true,cx:null,
  go(){if(!this.on)return null;try{this.cx||=new(window.AudioContext||window.webkitAudioContext);if(this.cx.state=='suspended')this.cx.resume();return this.cx}catch{return null}},
  tone(f,to,ms,{type='sine',v=.12,at=0}={}){const c=this.go();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at/1000,e=t+ms/1000;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,e);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,e);o.connect(g).connect(c.destination);o.start(t);o.stop(e+.02)},
  noise(ms,{f=1200,to=f,q=1,v=.16,at=0,type='bandpass'}={}){const c=this.go();if(!c)return;const n=c.sampleRate*ms/1000|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource(),k=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+at/1000,e=t+ms/1000;s.buffer=b;k.type=type;k.Q.value=q;k.frequency.setValueAtTime(f,t);k.frequency.exponentialRampToValueAtTime(to,e);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,e);s.connect(k).connect(g).connect(c.destination);s.start(t)},
  tick(){this.tone(900,620,40,{v:.05})},pop(p=1){this.tone(300*p,640*p,90,{v:.13})},thud(){this.tone(150,55,150,{v:.24});this.noise(60,{f:500,v:.08})},
  rip(at=0){this.noise(170,{f:900,to:3600,q:.7,v:.2,at})},whoosh(){this.noise(280,{f:380,to:1500,q:.8,v:.1})},paper(){for(let i=0;i<5;i++)this.noise(45,{f:rnd(4200,2200),q:.9,v:.1,at:i*38})},
  dirt(){this.noise(70,{f:rnd(520,300),q:.8,v:.13})},boo(){this.tone(420,640,260,{v:.07,type:'triangle'});this.tone(640,500,240,{v:.06,type:'triangle',at:240})},ding(p=1){this.tone(880*p,870*p,420,{v:.08});this.tone(1320*p,1310*p,340,{v:.05,at:70})}};

/* A buddy: posed by the app's own drawing, moved by transforms, standing on its feet at x,y */
class Bud{
  constructor(host,look,size,{x=0,y=0,z=3,stage=.3}={}){this.o={...look,stage};this.size=size;this.x=x;this.y=y;this.r=0;this.b=this.sx=this.sy=1;this.n=el(`<div class="bud" aria-hidden="true" style="width:${size}px;height:${size}px;z-index:${z}"></div>`);this.put();host.append(this.n);this.pose('calm')}
  pose(mood,motion={}){const k=mood+JSON.stringify(motion);if(k==this.k)return this;this.k=k;this.n.innerHTML=Buddy.svg({...this.o,size:this.size,mood,motion});return this}
  put(p={}){Object.assign(this,p);this.n.style.transform=`translate(${this.x-this.size/2}px,${this.y-this.size*.94}px) rotate(${this.r}deg) scale(${this.b*this.sx},${this.b*this.sy})`;return this}
  /* fly along an arc, height h above the straight line */
  arc(to,ms,{h=60,spin=0,ease=t=>t,s}={}){const a={x:this.x,y:this.y,r:this.r},b0=this.b;return tween(ms,t=>{this.put({x:lerp(a.x,to.x,t),y:lerp(a.y,to.y,t)-4*h*t*(1-t),r:a.r+((to.r??0)+spin-a.r)*t,b:s?b0+(s-b0)*t:b0,sx:1-.05*Math.sin(t*Math.PI),sy:1+.08*Math.sin(t*Math.PI)})},ease).then(()=>this.put({r:to.r??0}))}
  land(k=.28){return tween(420,(_,t)=>{const w=Math.sin(t*Math.PI*2.4)*(1-t)**2*k;this.put({sx:1+w,sy:1-w})},t=>t).then(()=>this.put({sx:1,sy:1}))}
}
/* clay bits: clods, scraps, hearts, stars */
const HEART='M0 9C-14 0-11-10-4.500-9.500-1.500-9.300 0-6 0-6S1.500-9.300 4.500-9.500C11-10 14 0 0 9Z',STAR='M0-10Q2-3.500 9.500-3.200 4 1.500 6 8.500 0 4.800-6 8.500-4 1.500-9.500-3.200-2-3.500 0-10Z';
function burst(host,x,y,{n=8,c=['#fff'],d='M-4-3L3-4 5 2-1 5-5 1Z',sp=90,up=70,g=520,ms=700,size=1,z=5}={}){if(reduced.matches)return;for(let i=0;i<n;i++){const s=el(`<svg class="bit" viewBox="-12 -12 24 24" width="${24*size}" height="${24*size}" style="z-index:${z}" aria-hidden="true"><path d="${d}" fill="${c[i%c.length]}"/></svg>`);host.append(s);const a=rnd(Math.PI),vx=Math.cos(a)*rnd(sp,sp*.3),vy=-rnd(up*2.2,up),r=rnd(260,-260),k=rnd(1.1,.6);tween(ms*rnd(1.1,.8),(_,t)=>{const q=t*ms/1000;s.style.transform=`translate(${x-12*size+vx*q*2}px,${y-12*size+vy*q*2+g*q*q}px) rotate(${r*t}deg) scale(${k*(t<.12?t/.12:1)})`;s.style.opacity=t>.7?(1-t)/.3:1},t=>t).then(()=>s.remove())}}

/* One stage: the app's own screen, cropped to y..y+h, built when it comes near and rebuilt when the theme changes */
function stage(id,{name,y=0,h=844,make,also=[]}){
  const host=$('#'+id),dev=el(`<div class="dev" style="aspect-ratio:390/${h}"></div>`),bar=el('<div class="bar"><p class="say" aria-live="polite"></p><button type="button" class="again">Start over</button></div>');host.append(dev,bar);
  let live=0,was=null,near=false;const say=t=>{$('.say',bar).textContent=t};
  const draw=async(force)=>{if(!near)return;const d=isDark();if(was===d&&!force)return;was=d;const me=++live,m=d?'dark':'light';
    try{await Promise.all([`${name}-${m}`,...also.map(a=>a(d))].map(pack));await Promise.all(['500 16px Allo','700 16px "JetBrains Mono"'].map(f=>document.fonts.load(f))).catch(()=>{})}catch{was=null;say('This one didn\'t load. Reload the page to try again.');return}
    if(me!=live)return;const scr=el(`<div class="scr" style="height:${h}px"></div>`);
    const lay=el(`<div class="lay" style="transform:translateY(${-y}px)"></div>`);scr.append(lay);dev.replaceChildren(scr);
    const fit=()=>scr.style.transform=`scale(${dev.clientWidth/390})`;fit();dev.fit?.disconnect();(dev.fit=new ResizeObserver(fit)).observe(dev);
    const P=phone(lay,`${name}-${m}`);P.css('.bud,.bit{position:absolute;left:0;top:0;pointer-events:none}.bud{transform-origin:50% 94%;will-change:transform}.bud svg{display:block;width:100%;height:100%;overflow:visible}.bit{overflow:visible}main{overflow:hidden!important;height:844px}');
    make({scr,lay,P,dark:d,say,alive:()=>me==live,xy:e=>{const r=scr.getBoundingClientRect(),k=r.width/390;return{x:(e.clientX-r.left)/k,y:(e.clientY-r.top)/k+y}}})};
  $('.again',bar).onclick=()=>draw(true);
  new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){near=true;o.disconnect();draw()}},{rootMargin:'700px'}).observe(host);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>draw());new MutationObserver(()=>draw()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}
const CAST={tabby:{preset:'tabby'},puppy:{color:'#7463e8',look:{ears:'drop',muzzle:'snout',marks:'blaze'}},bear:{color:'#F0A070',look:{ears:'bear',tail:'puff'}},fox:{preset:'fox'},lamb:{preset:'lamb'},bunny:{color:'#5CC4A3',look:{ears:'bunny',tail:'puff',eyes:'sparkle'}}};

/* walking: small hops with a waddle, facing where it goes */
Bud.prototype.walk=function(x,ms,{turn=true,hop=6}={}){const x0=this.x,y0=this.y,n=Math.max(2,Math.round(Math.abs(x-x0)/28)),k=this.k;if(turn)this.pose('calm',{yaw:x>x0?32:-32});return tween(ms,(_,t)=>{const s=Math.sin(t*n*Math.PI);this.put({x:lerp(x0,x,t),y:y0-Math.abs(s)*hop,r:s*4})},t=>t).then(()=>{this.put({y:y0,r:0})})};
const zed=(P,x,y,dark)=>{if(reduced.matches)return;const e=el(`<i style="position:absolute;left:0;top:0;font:700 15px Allo;pointer-events:none;z-index:920;color:${dark?'#d8c9bb':'#8a6a52'}">z</i>`);P.x.append(e);anim(e,[{transform:`translate(${x}px,${y+8}px) scale(.6)`,opacity:0},{transform:`translate(${x+6}px,${y-5}px)`,opacity:.9,offset:.4},{transform:`translate(${x+1}px,${y-20}px) scale(1.1)`,opacity:0}],{duration:1700,easing:'ease-out'}).then(()=>e.remove())};
/* the app's Undo message */
function toaster(P,top){P.css(`.toast{position:absolute;left:16px;right:16px;top:${top}px;z-index:930;display:flex;align-items:center;gap:10px;min-height:60px;padding:0 8px 0 18px;border-radius:20px;background:#17181b;color:#f2f0ea;font:600 15px Allo;box-shadow:0 0 0 1px #3a3b40,0 14px 26px -12px rgb(0 0 0/.6)}.toast span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.toast button{min-height:44px;padding:0 14px;border:0;border-radius:14px;background:#2c2d32;color:#ffb27a;font:650 15px Allo;display:flex;gap:8px;align-items:center;cursor:pointer}.toast circle{fill:none;stroke-width:2.6}`);let cur;
  return(text,undo,done)=>{cur?.close(true);const n=el(`<div class="toast" role="status"><span>${text}</span><button type="button"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke="#55565c"/><circle class="c" cx="10" cy="10" r="8" stroke="#ffb27a" stroke-dasharray="50.3" transform="rotate(-90 10 10)"/></svg>Undo</button></div>`);P.x.append(n);anim(n,[{transform:'translateY(90px)',opacity:0},{transform:'none',opacity:1}],{duration:260});
    const run=n.querySelector('.c').animate([{strokeDashoffset:0},{strokeDashoffset:-50.3}],{duration:7000,fill:'forwards'}),me=cur={close(fast){if(me.dead)return;me.dead=true;run.cancel();anim(n,[{opacity:1},{opacity:0,transform:`translateY(${fast?0:20}px)`}],{duration:fast?90:180,fill:'forwards'}).then(()=>n.remove())}};run.onfinish=()=>{if(me.dead)return;me.close();done?.()};n.querySelector('button').onclick=()=>{if(me.dead)return;Snd.tick();me.close();undo()}}}
/* Today, from the real screen: the room is a picture so a buddy can move in it, and only the rows asked for stay */
function today(P,keep){const room=P.q('[class*=roomBleed]');room.replaceChildren();room.style.cssText+=';background:url(img/room.jpg) center bottom/cover;height:210px';
  const rows=P.qa('[data-effort-row]'),name=r=>r.querySelector('[class$=__name],[class*="__name "]').textContent;const list=rows[0].parentElement,by={};rows.forEach(r=>{const n=name(r);if(keep.includes(n)){by[n]=r;r.style.position='relative'}else r.remove()});list.replaceChildren(...keep.map(n=>by[n]));P.qa('[class*=doneToday],[class*=doneSection]').forEach(e=>e.remove());return{room,list,by}}
const setVal=(row,num,rest)=>{const v=row.querySelector('[data-row-value]'),[a,b]=v.children;if(num!=null){a.removeAttribute('torph-root');a.textContent=num}if(rest!=null)b.textContent=rest};
const fold=async(P,row,open)=>{const h=row.h||=P.box(row).h;row.style.minHeight='0px';row.style.overflow='hidden';row.style.height=(open?0:h)+'px';await anim(row,[{height:(open?0:h)+'px'},{height:(open?h:0)+'px'}],{duration:240});row.style.height=open?'':'0px';if(open)row.style.minHeight=row.style.overflow=''};
const chips=(host,list)=>{const n=el('<div class="chips"></div>');list.forEach(([t,f])=>{const b=el(`<button type="button">${t}</button>`);b.onclick=()=>f(b);n.append(b)});host.closest?.('.play')?.querySelector('.chips')?.remove();host.closest('.play').querySelector('.bar').before(n);return n};
