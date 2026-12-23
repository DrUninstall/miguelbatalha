/* The app's own screens, taken from the running app, inside a 390 by 844 phone.
   Each lives in a shadow root so its styles can't meet the page's. */
const phoneProps=new Set;
function phone(root,name,h=844){
  const R=REAL[name];
  if(R.props&&!phoneProps.has(name)){phoneProps.add(name);const s=document.createElement('style');s.textContent=R.props;document.head.append(s)}
  const host=document.createElement('div');host.className='phone';host.style.cssText=`position:absolute;inset:0;height:${h}px;width:390px;transform:translateZ(0);overflow:hidden`;
  const sh=host.attachShadow({mode:'open'});
  sh.innerHTML=`<style>${R.css}
.xh{position:absolute;inset:0;overflow:hidden;color-scheme:${/dark/.test(name)?'dark':'light'};background:${/dark/.test(name)?'#232327':'#eae8e3'};font-family:Allo,system-ui,sans-serif}
.xb{position:absolute;inset:0;overflow:hidden;margin:0;width:390px;height:${h}px}
.ov{position:absolute;inset:0;pointer-events:none;z-index:900}
.ov *{box-sizing:border-box}
*{overscroll-behavior:auto!important}main,[class*=OnboardingStep],[class*=DailyCheckIn][class*=scroll],[class*=dialogBody],[class*=dialog-module][class*=content]{overflow:hidden!important}
button{touch-action:manipulation}
:is(button,canvas,input):focus-visible{outline:3px solid #7c68ee!important;outline-offset:2px}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important}}
</style><div class="xh ${R.cls}" style="${R.style.replace(/"/g,"'")}" ${R.data.map(([k,v])=>`${k}="${v}"`).join(' ')}><div class="xb">${R.html}</div></div>`;
  root.append(host);
  const x=sh.querySelector('.xb');
  return{host,sh,x,q:s=>x.querySelector(s),qa:s=>[...x.querySelectorAll(s)],
    css(t){const s=document.createElement('style');s.textContent=t;sh.append(s)},
    box(e){const k=(host.getBoundingClientRect().width||390)/390,a=host.getBoundingClientRect(),b=e.getBoundingClientRect();return{x:(b.left-a.left)/k,y:(b.top-a.top)/k,w:b.width/k,h:b.height/k}}}
}
