(()=>{const nt=innerHeight>innerWidth?"v":"d",i=[
  {
    "years": [
      2020,
      2020
    ],
    "label": "I \u00b7 RGIPT",
    "text": "I graduated in Chemical Engineering from Rajiv Gandhi Institute of Petroleum Technology.",
    "photo": "https://www.rgipt.ac.in/site/writereaddata/uploadedImages/Image/I_201906131227279679.jpg",
    "place": "bl",
    "audio": "/media/tour/river-ambience.m4a",
    "from": 0,
    "to": 144
  },
  {
    "years": [
      2023,
      2023
    ],
    "label": "II \u00b7 IIM Shillong",
    "text": "I joined IIM Shillong.",
    "photo": "https://upload.wikimedia.org/wikipedia/commons/0/01/IIM_Shillong_New_Campus.jpg",
    "place": "bl",
    "audio": "/media/tour/river-ambience.m4a",
    "from": 0,
    "to": 144
  },
  {
    "years": [
      2025,
      2025
    ],
    "label": "III \u00b7 IIM Shillong",
    "text": "I graduated from IIM Shillong.",
    "photo": "https://upload.wikimedia.org/wikipedia/commons/9/96/IIM_Shillong,_Umsawli.jpg",
    "place": "bl",
    "audio": "/media/tour/river-ambience.m4a",
    "from": 0,
    "to": 144
  }
],A=1500,Lt=.45,St=4200,Tt=matchMedia("(prefers-reduced-motion: reduce)").matches,At=`
.mint{position:fixed;inset:0;z-index:90;background:#000;opacity:0;pointer-events:none;transition:opacity .45s ease;touch-action:none;color:#fff}
.campus-credit{position:absolute;z-index:3;top:18px;left:var(--mui-gutter,24px);font:11px Arial,sans-serif;color:#fff;text-shadow:0 1px 4px #000}.mint.on{opacity:1;pointer-events:auto}
.mint.out{opacity:0;transition:opacity 1.1s ease}
.mint canvas{position:absolute;inset:0;width:100%;height:100%;display:block;
  filter:blur(calc(var(--veil,0) * 18px)) sepia(calc(var(--veil,0) * .75)) saturate(calc(1 - var(--veil,0) * .45)) brightness(calc(1 + var(--veil,0) * .3))}
/* the cataract: the picture comes out of, and goes back into, a milky yellow veil (the same clouding as the preloader) */
.mint__edge{position:absolute;inset:0;pointer-events:none;-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);
  -webkit-mask-image:radial-gradient(90% 75% at 50% 45%,transparent 48%,#000 88%);mask-image:radial-gradient(90% 75% at 50% 45%,transparent 48%,#000 88%)}
.mint__grain{position:absolute;inset:0;pointer-events:none;overflow:hidden;
  background:radial-gradient(105% 85% at 50% 45%,rgb(0 0 0 / 0) 40%,rgb(8 5 2 / .5) 68%,rgb(2 1 0 / .9) 92%,#000 100%)}
.mint__grain::after{content:"";position:absolute;inset:-60px;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27520%27%20height%3D%27520%27%3E%3Cfilter%20id%3D%27n%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%27.42%27%20numOctaves%3D%272%27%20stitchTiles%3D%27stitch%27/%3E%3CfeColorMatrix%20values%3D%270%200%200%200%20.05%20%200%200%200%200%20.04%20%200%200%200%200%20.02%20%200%200%200%201.25%20-.42%27/%3E%3C/filter%3E%3Crect%20width%3D%27100%25%27%20height%3D%27100%25%27%20filter%3D%27url%28%23n%29%27/%3E%3C/svg%3E") repeat;background-size:380px 380px;opacity:.6;mix-blend-mode:multiply;animation:mint-grain 1.6s steps(5) infinite}
@keyframes mint-grain{0%{transform:translate(0,0)}20%{transform:translate(-37px,21px)}40%{transform:translate(23px,-41px)}60%{transform:translate(-19px,-13px)}80%{transform:translate(41px,33px)}100%{transform:translate(0,0)}}
@media (max-width:760px){.mint__edge{-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}}
@media (prefers-reduced-motion:reduce){.mint__grain::after{animation:none}}
.mint__cata{position:absolute;inset:-4%;pointer-events:none;opacity:var(--veil,0);mix-blend-mode:screen;
  background:radial-gradient(60% 50% at 38% 42%,rgb(255 248 228 / .8),transparent 70%),radial-gradient(45% 40% at 66% 58%,rgb(250 236 200 / .7),transparent 70%),
    radial-gradient(70% 60% at 50% 50%,rgb(232 214 170 / .55),transparent 80%),rgb(214 196 150 / .35)}
.mint__page{position:absolute;width:min(640px,40vw);display:grid;gap:18px;pointer-events:none}
.mint__page[data-place=bl]{left:calc(var(--mui-gutter,24px) + 2vw);bottom:calc(12vh + env(safe-area-inset-bottom,0px))}
.mint__page[data-place=tl]{left:calc(var(--mui-gutter,24px) + 2vw);top:calc(13vh + env(safe-area-inset-top,0px))}
.mint__page[data-place=ml]{left:calc(var(--mui-gutter,24px) + 2vw);top:50%;transform:translateY(-50%)}
.mint__lab{display:flex;align-items:center;gap:14px;font:500 10.5px/1 var(--mui-sans,Arial,sans-serif);letter-spacing:.2em;text-transform:uppercase}
.mint__lab i{display:block;height:1px;width:72px;background:rgb(255 255 255 / .35);position:relative;overflow:hidden}
.mint__lab i b{position:absolute;inset:0;background:#fff;transform-origin:0 50%;transform:scaleX(0)}
.mint__txt{margin:0;font:400 clamp(22px,2.15vw,36px)/1.28 var(--mui-serif,Georgia,serif);letter-spacing:-.005em;text-wrap:pretty}
.mint__txt span{opacity:.18;filter:blur(3px);display:inline-block;transform:translateY(.12em);transition:opacity .55s ease,filter .7s ease,transform .8s cubic-bezier(.16,.84,.24,1)}
.mint__txt span.on{opacity:1;filter:none;transform:none}
.mint__page.swap .mint__txt,.mint__page.swap .mint__lab{opacity:0;transition:opacity .35s}
.mint__year{position:absolute;right:calc(var(--mui-gutter,24px) + 1vw);top:calc(4vh + env(safe-area-inset-top,0px));font:italic 400 clamp(54px,7.5vw,128px)/.9 var(--mui-serif,Georgia,serif);letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums;pointer-events:none}
.mint__ui{position:absolute;right:var(--mui-gutter,24px);bottom:calc(24px + env(safe-area-inset-bottom,0px));display:flex;gap:26px;align-items:center}
.mint__ui button{all:unset;cursor:pointer;font:500 10.5px/1 var(--mui-sans,Arial,sans-serif);letter-spacing:.18em;text-transform:uppercase;opacity:.8;padding:10px 0}
.mint__ui button:hover,.mint__ui button:focus-visible{opacity:1;text-decoration:underline;text-underline-offset:5px}
.mint__hint{position:absolute;left:50%;bottom:calc(26px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:grid;justify-items:center;gap:10px;
  font:500 10.5px/1 var(--mui-sans,Arial,sans-serif);letter-spacing:.2em;text-transform:uppercase;opacity:0;transition:opacity .6s}
.mint__hint.on{opacity:.85}
.mint__hint i{width:1px;height:30px;background:linear-gradient(#fff,transparent);animation:mint-drop 1.8s ease-in-out infinite;transform-origin:top}
@keyframes mint-drop{0%{transform:scaleY(0);opacity:1}60%{transform:scaleY(1);opacity:1}100%{transform:scaleY(1);opacity:0}}
.mint__dots{position:absolute;left:var(--mui-gutter,24px);bottom:calc(30px + env(safe-area-inset-bottom,0px));display:flex;gap:10px}
.mint__dots i{width:28px;height:1px;background:rgb(255 255 255 / .3);position:relative;overflow:hidden}
.mint__dots i b{position:absolute;inset:0;background:#fff;transform-origin:0 50%;transform:scaleX(0)}
/* portrait screens: the picture as a band, the page of text on black beneath it */
/* portrait: the vertical painting fills the screen, the page of text sits on it near the bottom */
@media (max-aspect-ratio:1/1){
  .mint__page,.mint__page[data-place]{left:var(--mui-gutter,20px);right:var(--mui-gutter,20px);width:auto;top:auto;bottom:calc(92px + env(safe-area-inset-bottom,0px));transform:none}
  .mint__txt{font-size:clamp(20px,5.4vw,26px)}
  .mint__year{top:calc(18px + env(safe-area-inset-top,0px));font-size:clamp(52px,15vw,80px)}}`,it=document.createElement("style");it.textContent=At,document.head.append(it);const o=document.createElement("div");o.className="mint",o.setAttribute("aria-hidden","true"),o.innerHTML=`<canvas aria-hidden="true"></canvas><a class="campus-credit" target="_blank" rel="noopener"></a><div class="mint__cata"></div><div class="mint__edge"></div><div class="mint__grain"></div><div class="mint__year"></div>
    <div class="mint__page" data-place="bl"><div class="mint__lab"><span></span><i><b></b></i></div><p class="mint__txt" aria-live="polite"></p></div>
    <div class="mint__dots">${i.map(()=>"<i><b></b></i>").join("")}</div>
    <div class="mint__hint"><span>Scroll</span><i></i></div>
    <div class="mint__ui"><button type="button" data-k="snd">Sound off</button><button type="button" data-k="skip">Skip</button></div>`;const h=o.querySelector("canvas"),f=h.getContext("2d"),D=o.querySelector(".mint__page"),Dt=o.querySelector(".mint__lab span"),rt=o.querySelector(".mint__lab b"),ot=o.querySelector(".mint__txt"),st=o.querySelector(".mint__year"),Ct=[...o.querySelectorAll(".mint__dots b")],qt=o.querySelector(".mint__hint"),lt=(()=>{const t=document.createElement("div");return t.className="mint__chap",t.innerHTML="<span></span><i><b></b></i>",o.appendChild(t),t})(),E=o.querySelector("[data-k=snd]"),It=o.querySelector("[data-k=skip]"),ct=()=>document.body.append(o);document.body?ct():addEventListener("DOMContentLoaded",ct);const photos=i.map(scene=>{
  const photo=new Image();
  photo.referrerPolicy="no-referrer";
  photo.src=scene.photo;
  return photo;
});
const p=i.map(t=>{const e=new Audio;return e.preload="none",e.src=t.audio,e});let l=-1;const g=()=>document.getElementById("muiSound")?.classList.contains("is-on"),ft=()=>{const t=g();E.querySelector(".mint__w")||(E.innerHTML='<span class="mint__w" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="mint__l"></span>'),E.querySelector(".mint__l").textContent=t?"Sound on":"Sound off",E.classList.toggle("is-off",!t)},X=new Set;function Ht(t){if(p.forEach((a,n)=>{n!==t&&!a.paused&&a.pause()}),l=t,!g()||X.has(t))return;X.add(t);const e=p[t];e.currentTime=r>t+.02&&e.duration?Math.min(e.duration-.2,(r-t)*e.duration):0,e.volume=1,e.play().catch(()=>{})}E.addEventListener("click",()=>{document.getElementById("muiSound")?.click(),setTimeout(()=>{ft(),g()?l>=0&&p[l].paused&&p[l].currentTime<(p[l].duration||99)-.3&&p[l].play().catch(()=>{}):p.forEach(t=>t.pause())},30)});let I=-1,N=[];function Ft(t){t!==I&&(I=t,updateCredit(t),D.classList.add("swap"),setTimeout(()=>{I===t&&(D.dataset.place=i[t].place,Dt.textContent=i[t].label,lt.firstChild.textContent=i[t].label,ot.innerHTML=i[t].text.split(" ").map(e=>`<span>${e}</span>`).join(" "),N=[...ot.children],G=0,D.classList.remove("swap"))},360))}function updateCredit(index){
  const credit=o.querySelector(".campus-credit");
  credit.textContent=index?"Photo: Aditi IIMS · CC BY-SA 4.0":"Photo: RGIPT";
  credit.href=index?"https://commons.wikimedia.org/wiki/File:"+i[index].photo.split("/").pop():"https://www.rgipt.ac.in/en/dynamic/photogallery?slug=en-rgipt-photos";
}
let G=0;const Pt=t=>{t=Math.max(0,Math.min(N.length,Math.round(t))),t!==G&&(N.forEach((e,a)=>e.classList.toggle("on",a<t)),G=t)};let H=0,F=0,b=1;const ht=()=>{b=Math.min(devicePixelRatio||1,2),H=h.clientWidth,F=h.clientHeight,h.width=Math.round(H*b),h.height=Math.round(F*b)};addEventListener("resize",()=>{d&&(ht(),M())});function R(t,e){if(!t)return;const a=t.naturalWidth||t.width,n=t.naturalHeight||t.height;if(!t.complete||!a)return;const u=Math.max(H*b/a,F*b/n),y=a*u*J,O=n*u*J;f.globalAlpha=e;try{f.drawImage(t,(H*b-y)/2,(F*b-O)/2,y,O)}catch{}}const w=i.length+Lt;let d=!1,U=!1,W=null,r=0,s=0,V=0,J=1,Y=null,vt=!1,bt=0,yt=0;const _t=(t,e=0,a=w)=>Math.max(e,Math.min(a,t)),k=(t,e,a)=>{const n=Math.max(0,Math.min(1,(a-t)/(e-t)));return n*n*(3-2*n)};let z=-1e9;const K=t=>{if(U){if(z=performance.now(),r=_t(r+t/A),t<0&&l>=0&&Math.floor(r)<l&&!p[l].paused&&p[l].pause(),t<0){const e=Math.floor(r),a=p[e];if(e<i.length&&a&&a.duration&&l===e)try{a.currentTime=Math.max(0,r-e)*a.duration}catch{}}M()}};addEventListener("wheel",t=>{d&&(t.preventDefault(),K(t.deltaMode===1?t.deltaY*32:t.deltaY))},{passive:!1}),addEventListener("touchstart",t=>{d&&(Y=t.touches[0].clientY)},{passive:!0}),addEventListener("touchmove",t=>{if(!d||(t.preventDefault(),Y==null))return;const e=t.touches[0].clientY;K((Y-e)*2.4),Y=e},{passive:!1}),addEventListener("keydown",t=>{if(!d)return;if(t.key==="Escape")return S();const e={ArrowDown:200,PageDown:A*.6," ":A*.6,ArrowUp:-200,PageUp:-A*.6}[t.key];e!=null?(t.preventDefault(),K(e)):(t.key==="Home"||t.key==="End")&&t.preventDefault()});function Yt(t){if(V=0,!d)return;const e=Math.min(i.length-1,Math.floor(s)),a=i[e],n=p[e],u=g()&&l===e&&n.duration&&(!n.paused||n.ended)?n.currentTime/n.duration:0;s<i.length&&u>0&&(r=Math.max(r,e+Math.min(.97,u)));const y=Math.min(.1,(t-(bt||t))/1e3);if(bt=t,t-z>1500&&s<w){const v=g()&&l===e&&n.duration&&!n.error&&(!n.paused||n.ended);s>=i.length?r=Math.min(w,r+y*.32):v?n.ended||u>=.995?(n._endT=n._endT||t,t-n._endT>350&&(r=Math.max(r,e+1.0005))):n._endT=0:r=Math.min(w,Math.max(r,s)+y*12/(a.to-a.from+1))}document.body.dataset.ready!=="true"&&r>i.length-.002&&(r=i.length-.002);const O=(u>0||t-z>1500)&&r-s<.08?1-Math.exp(-y*14):1-Math.exp(-y*5.5);s+=(r-s)*O,Math.abs(r-s)<5e-4&&(s=r);const c=Math.min(i.length-1,Math.floor(s)),_=Math.min(1,s-c);c!==l&&s<i.length&&Ht(c),Ft(c);const x=k(i.length,w,s);
f.globalAlpha=1;
f.fillStyle=c===0?"#624633":"#203e39";
f.fillRect(0,0,h.width,h.height);
J=Tt?1:1+0.09*_;
if(c && _<0.16) R(photos[c-1],1);
R(photos[c],c && !Tt?k(0,0.16,_):1);
f.globalAlpha=1;
const shade=f.createLinearGradient(0,0,0,h.height);
shade.addColorStop(0,"rgba(0,0,0,.18)");
shade.addColorStop(.45,"transparent");
shade.addColorStop(1,"rgba(0,0,0,.82)");
f.fillStyle=shade;
f.fillRect(0,0,h.width,h.height);
if(x>0) document.body.classList.remove("mui-interlude","mui-door");
o.style.opacity=x>0?(1-x).toFixed(3):"";
const zt=nt==="v"?[.06,.26,.32][c]:c===1?.16*k(.45,.8,_):c===2?.28:0,kt=1-k(0,2400,t-(yt||t)),Rt=0,Ot=kt;o.style.setProperty("--veil",Ot.toFixed(3));const Mt=Math.min(1,zt+x*.08);Mt>.002&&(f.globalAlpha=Mt,f.fillStyle="#070912",f.fillRect(0,0,h.width,h.height)),f.globalAlpha=1;const $t=g()&&l===c&&n.duration?Math.min(1,n.currentTime/(n.duration*.94)):0;Pt(N.length),rt.style.transform=`scaleX(${_.toFixed(3)})`,lt.querySelector("b").style.transform=rt.style.transform,Ct.forEach((v,$)=>v.style.transform=`scaleX(${Math.max(0,Math.min(1,s-$)).toFixed(3)})`),D.style.opacity=((1-k(i.length,i.length+.25,s))*(1-k(.35,.8,kt))).toFixed(3);const[Et,jt]=i[c].years;st.textContent=(c===i.length-1&&_>=.5?jt:Et),st.style.opacity=(1-x).toFixed(3),qt.classList.toggle("on",s<i.length&&(r<.03||_>.96&&!(g()&&!n.paused)));const tt=window.__monetAmb,et=g()&&!n.paused;if(tt&&tt.src&&et!==vt&&(vt=et,/iP(hone|ad|od)/.test(navigator.userAgent)||(tt.volume=et?.14:.55)),s>=w-.01)return S();M()}const M=()=>{V||(V=requestAnimationFrame(Yt))};function S(){if(!d)return;d=!1,U=!1,p.forEach(a=>a.pause());const t=window.__monetAmb;t&&g()&&(t.volume=.55),document.documentElement.style.overflow="",document.body.classList.remove("mui-interlude"),o.classList.add("out"),o.classList.remove("on");const e=W;W=null,e&&e(),setTimeout(()=>{o.style.display="none"},1200)}It.addEventListener("click",()=>{if(document.body.dataset.ready==="true")return S();z=-1e9,r=i.length-.002,(function t(){if(d){if(document.body.dataset.ready==="true")return S();setTimeout(t,200)}})()}),window.MonetInterlude={play(t){if(d)return t();d=!0,W=t,r=s=0,l=-1,I=-1,X.clear(),document.documentElement.style.overflow="hidden",document.body.classList.add("mui-interlude"),p.forEach(a=>{a.preload="auto",a.load()});const e=performance.now();(function a(n){if(d){if((window.__houseDolly||0)<.6&&n-e<St)return requestAnimationFrame(a);o.style.display="",o.classList.add("on"),o.removeAttribute("aria-hidden"),U=!0,yt=performance.now(),ht(),ft(),M()}})(e)},skip:()=>S(),seek:t=>{r=_t(t),M()},state:()=>({pos:s,target:r,active:d})}})();
