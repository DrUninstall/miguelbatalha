const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const QUINT='cubic-bezier(.23,1,.32,1)',IO='cubic-bezier(.645,.045,.355,1)';
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch{}};

/* A spring you can retarget while it moves. d is the time it looks finished in, b is bounce from 0 to 1. */
class Spring{
  constructor(x,draw,{d=.5,b=0}={}){this.x=this.to=x;this.v=0;this.draw=draw;this.set(d,b);this.id=0}
  set(d,b=0){this.w=2*Math.PI/d;this.z=1-b;return this}
  jump(x){cancelAnimationFrame(this.id);this.id=0;this.x=this.to=x;this.v=0;this.draw(x);return this}
  go(to,v){this.to=to;if(v!=null)this.v=v;if(reduced.matches)return this.jump(to);if(!this.id){this.t=0;this.id=requestAnimationFrame(this.step)}return this}
  step=n=>{const dt=this.t?Math.min(.032,(n-this.t)/1000):.016;this.t=n;
    for(let i=0;i<4;i++){const h=dt/4;this.v+=(-this.w*this.w*(this.x-this.to)-2*this.z*this.w*this.v)*h;this.x+=this.v*h}
    if(Math.abs(this.v)<.02*Math.max(1,this.w)*.05+.001&&Math.abs(this.x-this.to)<.002){this.x=this.to;this.v=0;this.id=0;this.draw(this.x);return}
    this.draw(this.x);this.id=requestAnimationFrame(this.step)}
}
