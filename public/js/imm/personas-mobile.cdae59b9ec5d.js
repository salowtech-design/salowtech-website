(()=>{const Q=window.matchMedia("(max-width: 767px)"),le=window.matchMedia("(prefers-reduced-motion: reduce)").matches,ce=Math.min(window.devicePixelRatio||1,1.25),ee=220,U=14,me={"is-sellers":{img:"center",grad:[96,18,120,85],edges:"rt",topSlope:.6,topFrom:3,topPoint:4,path:(e,n)=>`M${e},${103/109*n} L${27/184*e},${n} L${23.5/184*e},${90/109*n} L0,${88/109*n} L${e},0 Z`},"is-leaders":{img:[26.7,57],grad:[82.2,5.5,78,116.5],edges:"rt",topSlope:.95,path:(e,n,i)=>`M${e},${i} L${.2*e+i},${.773*n} C${-.05*e+i},${.85*n} ${.1*e+i},${.95*n} ${.23*e+i},${.95*n} H${e} V${.95*n} Z`},"is-founders":{img:[25.2,65],fan:{tip:[104.7,76.4],bottom:226,top:[[.4,.2],[.77,.54]],low:[[.45,.29],[.83,.65]]}},"is-revops":{img:"center",grad:[114.75,-21.3,139.9,119.6],edges:"rt",path:(e,n)=>`M${e},${179.5/219*n} C${e},${179.5/219*n} ${124/251*e},${120/219*n} ${33.5/251*e},${218.5/219*n} L0,${218.5/219*n} C${7/251*e},${129/219*n} ${90.5/251*e},0 ${90.5/251*e},0 L${e},0 Z`},"is-marketers":{img:[22.7,65],grad:[90.2,1,70,107.5],edges:"rt",path:(e,n,i)=>`M${.24361*e+i},${.46875*n} C${.0925*e+i},${.48393*n} ${.05*e+i},${.55357*n} ${.0925*e+i},${.6375*n} C${-.1*e+i},${.77411*n} ${.05357*e+i},${.86795*n} ${.15411*e+i},${.89643*n} C${.24341*e+i},${.99464*n-i} ${.34464*e+i},${.96429*n-i} ${.38268*e+i},${.91964*n-i} C${.43714*e},${.86518*n} ${.5625*e},${.81875*n} ${.65982*e},${.91875*n} C${.75714*e},${1.01875*n-i} ${e},${.99464*n-i} ${e},${.91875*n-i} V0 H${.625*e} C${.69018*e},${.0625*n} ${.69821*e},${.18393*n} ${.53214*e},${.18393*n} C${.36607*e},${.18393*n} ${.3625*e},${.27857*n} ${.38393*e},${.32679*n} C${.41143*e},${.39375*n} ${.39821*e},${.45446*n} ${.24361*e+i},${.46875*n} Z`}};let Se=0;function X(e,n,i){this.canvas=e,this.colors=n,this.on=!1,this.raf=0,this.gl=null,this.pausedAt=null,this.t0=Date.now()-2e4*Math.random(),i&&(e.style.backgroundColor=i)}X.prototype.init=function(){if(this.gl)return!0;const e=this.canvas.getContext("webgl",{antialias:!1,alpha:!0,powerPreference:"low-power"})||this.canvas.getContext("experimental-webgl");if(e&&!this._contextListenersAttached&&(this._contextListenersAttached=!0,this.canvas.addEventListener("webglcontextlost",d=>{d.preventDefault(),this.gl=null,this.pause()},{passive:!1}),this.canvas.addEventListener("webglcontextrestored",()=>{this.init(),this.draw(),this.on&&this.play()})),!e)return!1;const n=(d,G)=>{const q=e.createShader(d);return e.shaderSource(q,G),e.compileShader(q),e.getShaderParameter(q,e.COMPILE_STATUS)?q:null},i=n(e.VERTEX_SHADER,"attribute vec3 aPosition;void main(){vec4 p=vec4(aPosition,1.0);p.xy=p.xy*2.0-1.0;gl_Position=p;}"),l=n(e.FRAGMENT_SHADER,`#ifdef GL_ES
precision highp float;
#endif
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_noise;
uniform vec3 u_col1;
uniform vec3 u_col2;
uniform vec3 u_col3;
float rand(vec2 co){
return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
}
vec4 circle(vec2 st, vec2 center, float radius, float blur, vec3 col){
float dist = distance(st,center)*2.0;
vec4 f_col = vec4(1.0-smoothstep(radius, radius + blur, dist));
f_col.r *= col.r;
f_col.g *= col.g;
f_col.b *= col.b;
return f_col;
}
void main(){
vec2 fst = gl_FragCoord.xy/u_resolution.xy;
float aspect = u_resolution.x/u_resolution.y;
vec2 mst = fst;
vec3 col1 = u_col1 / 255.;
vec3 col2 = u_col2 / 255.;
vec3 col3 = u_col3 / 255.;
vec4 color = vec4(0.);
vec2 purpleC = vec2(.5+cos(u_time*.4)*.5*cos(u_time*.2)*.5, .5+cos(u_time*.3)*.5*cos(u_time*.5)*.5);
float purpleR = .5;
float purpleB = .5;
vec3 purpleCol = col1;
vec2 mintC = vec2(.5+sin(u_time*.4)*.5*cos(u_time*.2)*.5, .5+sin(u_time*.3)*.5*cos(u_time*.5)*.5);
float mintR = 1.;
float mintB = 1.;
vec3 mintCol = col2;
vec2 greenC = vec2((.5+cos(u_time*.5)*.5*sin(u_time*.2)*.5)*aspect, .5+cos(u_time*.4)*(.5)*sin(u_time*.3)*.5);
float greenR = 1.;
float greenB = 1.;
vec3 greenCol = col3;
mst.x += cos(u_time*.7+mst.x*5.)*.21 * sin(u_time*.14+mst.y*7.)*.29 * 4.;
mst.y += sin(u_time*.5+mst.x*3.)*.37 * cos(u_time*.36+mst.y*5.)*.12 * 4.;
vec4 color1 = vec4(0.);
vec4 color2 = vec4(0.);
vec4 color3 = vec4(0.);
vec4 color4 = vec4(0.);
vec4 color5 = vec4(0.);
color1 += vec4(
(circle(mst, mintC, mintR, mintB, vec3(1.))
- circle(mst, mintC, mintR, mintB, vec3(1.)) * circle(mst, greenC, greenR, greenB, vec3(1.)))
);
color2 += vec4(
(circle(mst, mintC, mintR, mintB, vec3(1.))
- circle(mst, mintC, mintR, mintB, vec3(1.)) * circle(mst, purpleC, purpleR, purpleB, vec3(1.)))
);
color1 -= color1 * color2;
color2 -= color1 * color2;
color3 = color1;
color4 = color2;
color3.rgb *= purpleCol;
color4.rgb *= greenCol;
color += color3;
color += color4;
color5 += vec4(
(circle(mst, greenC, greenR, greenB, vec3(1.))
- circle(mst, greenC, greenR, greenB, vec3(1.)) * circle(mst, mintC, mintR, mintB, vec3(1.)))
);
color5 -= color1 * color2;
color5.rgb *= mintCol;
color += color5;
color += circle(mst, mintC, mintR, mintB, mintCol)
* (color1 - circle(mst, mintC, mintR, mintB, vec3(1.)))
* (color2 - circle(mst, mintC, mintR, mintB, vec3(1.)));
float noise = rand(fst*10.) * u_noise;
color.rgb *= 1. - vec3(noise);
gl_FragColor = color;
}`);if(!i||!l)return!1;const $=e.createProgram();if(e.attachShader($,i),e.attachShader($,l),e.linkProgram($),!e.getProgramParameter($,e.LINK_STATUS))return!1;const g=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,g),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const A=d=>e.getUniformLocation($,d);return Object.assign(this,{gl:e,p:$,buf:g,pos:e.getAttribLocation($,"aPosition"),u:{res:A("u_resolution"),time:A("u_time"),noise:A("u_noise"),c1:A("u_col1"),c2:A("u_col2"),c3:A("u_col3")},t0:Date.now()-2e4*Math.random()}),!0},X.prototype.draw=function(){const e=this.canvas,n=Math.round(e.clientWidth*ce),i=Math.round(e.clientHeight*ce);if(!n||!i||!this.init())return;e.width===n&&e.height===i||(e.width=n,e.height=i);const l=this.gl;l.viewport(0,0,n,i),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),l.useProgram(this.p),l.enableVertexAttribArray(this.pos),l.bindBuffer(l.ARRAY_BUFFER,this.buf),l.vertexAttribPointer(this.pos,2,l.FLOAT,!1,0,0),l.uniform2fv(this.u.res,[n,i]),l.uniform1f(this.u.time,.005*(Date.now()-this.t0)),l.uniform1f(this.u.noise,.2*ce/4),l.uniform3fv(this.u.c1,this.colors[0]),l.uniform3fv(this.u.c2,this.colors[1]),l.uniform3fv(this.u.c3,this.colors[2]),l.drawArrays(l.TRIANGLES,0,6)},X.prototype.play=function(){if(this.on)return;if(this.on=!0,this.pausedAt&&(this.t0+=Date.now()-this.pausedAt,this.pausedAt=null),le)return void this.draw();let e=0;const n=i=>{this.on&&(i-e>=32&&(this.draw(),e=i),this.raf=requestAnimationFrame(n))};this.raf=requestAnimationFrame(n)},X.prototype.pause=function(){this.on&&(this.on=!1,this.raf&&(cancelAnimationFrame(this.raf),this.raf=0),this.pausedAt=Date.now())};const pe=e=>Math.min(1,Math.max(0,e))**2;function Le(e,n,i,l){const $=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${i}" height="${l}" viewBox="0 0 ${i} ${l}"><filter id="b" x="-10%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><path d="${n}" fill="#fff" filter="url(#b)"/></svg>`)}")`;for(const g of["maskImage","webkitMaskImage"])e.style[g]=$;for(const g of["maskSize","webkitMaskSize"])e.style[g]="100% 100%";for(const g of["maskRepeat","webkitMaskRepeat"])e.style[g]="no-repeat"}const y=e=>String(e).replace(/[&<>"]/g,n=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[n]);let Ee=!1;function We(e){if(e.amPm)return;const n=(function(t){return[...t.querySelectorAll(".am-personas-tabs-wrapper .w-tab-link")].map(o=>{const a=o.getAttribute("data-w-tab"),r=t.querySelector(`.w-tab-pane[data-w-tab="${CSS.escape(a)}"]`);if(!r)return null;const s=o.querySelector(".am-personas-hero-illustration"),c=o.querySelector(".am-personas-code"),b=(u,w)=>(c&&c.getAttribute(u)||w).split(",").map(Number),m=r.querySelector(".am-personas-tabs-title a"),v=[...r.querySelectorAll(".am-personas-tabs-content-text > *")].map(u=>({h:u.querySelector("h1,h2,h3,h4,h5,h6"),p:u.querySelector("p")})).filter(u=>u.h);return{key:[...o.classList].find(u=>me[u])||"",label:(o.firstElementChild&&o.firstElementChild.textContent||a).trim(),title:(r.querySelector(".am-personas-tabs-title h1,.am-personas-tabs-title h2,.am-personas-tabs-title h3")||{}).textContent||"",img:s&&{src:s.getAttribute("src"),srcset:s.getAttribute("srcset"),sizes:"140px",alt:s.getAttribute("alt")||"",ratio:s.naturalWidth/s.naturalHeight||0},colors:[b("data-color-1","255,238,216"),b("data-color-2","255,215,240"),b("data-color-3","208,178,255")],bg:c&&c.getAttribute("data-bg-color"),cta:m&&{href:m.getAttribute("href"),text:m.textContent.trim(),target:m.getAttribute("target")},points:v.map(u=>({h:u.h.textContent.trim(),p:u.p?u.p.textContent.trim():""}))}}).filter(Boolean)})(e);if(n.length<1)return;Se++;const i=document.createElement("div");i.className="am-pm",i.setAttribute("role","region"),i.setAttribute("aria-roledescription","carousel"),i.setAttribute("aria-label","Amplemarket for each team"),i.tabIndex=0,i.innerHTML=`<div class="am-pm__track">${n.map((t,o)=>(function(a,r,s){const c=`am-pm-${Se}-${r}`,b=a.points.map((u,w)=>`
      <li class="am-pm__item">
        <h4 class="am-pm__item-h"><button type="button" class="am-pm__head" id="${c}-h${w}" aria-expanded="false" aria-controls="${c}-p${w}">
          <span class="am-heading-20">${y(u.h)}</span><div class="am-faq-heading-plus am-pm__plus" aria-hidden="true"><div class="am-faq-heading-plus-line"></div><div class="am-faq-heading-plus-line is-vertical"></div></div></button></h4>
        <div class="am-pm__panel" id="${c}-p${w}" role="region" aria-labelledby="${c}-h${w}">
          <div class="am-pm__panel-in"><p class="am-paragraph-16 am-opacity-60">${y(u.p)}</p></div>
        </div>
      </li>`).join(""),m=a.img?`<img class="am-pm__img" src="${y(a.img.src)}"${a.img.srcset?` srcset="${y(a.img.srcset)}" sizes="${a.img.sizes}"`:""} alt="${y(a.img.alt)}" loading="lazy" draggable="false">`:"",v=a.cta?`<a class="am-nav-btn is-medium am-pm__cta" href="${y(a.cta.href||"#")}"${a.cta.target?` target="${y(a.cta.target)}"`:""}>${y(a.cta.text)}</a>`:"";return`<div class="am-pm__card ${a.key}" role="group" aria-roledescription="slide" aria-label="${r+1} of ${s}: ${y(a.label)}">
      <div class="am-pm__top"><div class="am-pm__art"><canvas class="am-pm__beam"></canvas>${m}</div></div>
      <div class="am-pm__body">
        <div class="am-pm__eyebrow">${y(a.label)}</div>
        <h3 class="am-heading-36 am-text-wrap-balance am-pm__title">${y(a.title)}</h3>
        <ul class="am-pm__list" role="list">${b}</ul>
        ${v}
      </div>
    </div>`})(t,o,n.length)).join("")}</div>`,i.style.setProperty("--pm-top",ee+"px");const l=e.querySelector(":scope > .div-block-60"),$=document.createElement("div");if($.className="am-pm-group",$.appendChild(i),(l||e.lastElementChild).after($),!Ee){const t=document.createElement("style");t.textContent=`
  .am-pm-group { display: none; }
  @media (max-width: 767px) {
    /* the cards and their bullets, together in one block: spacing-24 between them */
    .am-personas-wrapper.is-pm-ready > .am-pm-group {
      display: flex; flex-direction: column; align-self: stretch; gap: var(--_ds-primitives---spacing-24, 24px);
    }
    .am-pm__dots { display: flex; justify-content: center; align-items: center; align-self: center; gap: 0; margin: 0; }
  }
  .am-pm__dot {
    all: unset; box-sizing: border-box; cursor: pointer; display: flex; justify-content: center; align-items: center;
    width: 28px; height: 28px; position: relative; -webkit-tap-highlight-color: transparent;
  }
  .am-pm__dot::after {
    content: ""; position: absolute; top: -8px; bottom: -8px; left: 0; right: 0;
  }
  .am-pm__dot[aria-selected="true"] { cursor: auto; }
  .am-pm__dot-in {
    display: block; width: 20px; height: 20px; border-radius: 50%;
    border: 1px solid var(--am--border-black); background-color: var(--am--primary-dark);
    transform: scale(var(--pm-dot, .2));
    transition: transform .25s cubic-bezier(.23, 1, .32, 1);
  }
  .am-pm__dots.is-dragging .am-pm__dot-in { transition: none; }   /* follows the finger */
  .am-pm__dot:focus-visible { outline: 2px solid var(--am--primary-dark, #111); outline-offset: 2px; border-radius: 50%; }
  @media (prefers-reduced-motion: reduce) { .am-pm__dot-in { transition: none; } }`,document.head.appendChild(t),Ee=!0}const g=document.createElement("div");g.className="am-pm__dots",g.setAttribute("role","tablist"),g.setAttribute("aria-label","Choose a team"),g.innerHTML=n.map((t,o)=>`<button type="button" class="am-pm__dot" role="tab" aria-selected="false" aria-label="${o+1} of ${n.length}: ${y(t.label)}"><span class="am-pm__dot-in"></span></button>`).join(""),$.appendChild(g),e.classList.add("is-pm-ready"),e.amPm=!0;const A=i.querySelector(".am-pm__track"),d=[...A.children],G=[...g.children],q=d.map(t=>[...t.querySelectorAll(".am-pm__item")]),I=d.map((t,o)=>new X(t.querySelector(".am-pm__beam"),n[o].colors,n[o].bg));let p=0,M=0,R=0,te=0,Re=0,ue=0,ne=0,ke=0,Y=[],qe=[],he=!1;function ie(){i.style.marginLeft="0px",i.style.width=document.documentElement.clientWidth+"px",i.style.marginLeft=-i.getBoundingClientRect().left+"px",i.classList.add("is-measuring"),te=d[0].offsetWidth,Re=i.clientWidth;const t=d[0].querySelector(".am-pm__top");ne=t.clientWidth,ke=t.offsetTop,R=te+parseFloat(getComputedStyle(A).columnGap||0),Y=d.map(o=>o.querySelector(".am-pm__body").offsetHeight),qe=q.map(o=>o.map(a=>a.querySelector(".am-pm__panel-in").scrollHeight)),ue=Math.max(...d.map((o,a)=>Math.max(ee+Y[a],116+Y[a]+Math.max(0,...qe[a])))),i.classList.remove("is-measuring"),i.style.setProperty("--pm-h",ue+"px"),d.forEach((o,a)=>{o.style.setProperty("--pm-body",Y[a]+"px");const r=ue-Y[a]-ee-ke;o.style.setProperty("--pm-art-y",r+"px"),(function(s,c,b){const m=me[n[c].key]||me["is-sellers"],v=ee/226,u=(ne-161.2*v)/2,w=s.querySelector(".am-pm__img");if(w){const k=w.naturalWidth?w.naturalWidth/w.naturalHeight:n[c].img&&n[c].img.ratio||.8,x=m.img==="center"?(161.2-140*k)/2:m.img[0],B=m.img==="center"?41:m.img[1];Object.assign(w.style,{left:u+x*v+"px",top:B*v+"px",height:140*v+"px"})}const xe=s.querySelector(".am-pm__beam");if(m.fan)return(function(k,x,B,D,Ce){const J=B+x.tip[0]*D,O=x.tip[1]*D,re=ne+U,L=-Ce-U,P=x.bottom*D+U,h=J-12,_=re-h,E=P-L,C=(N,se,Ne)=>[J+N*(re-J)-h,O+se*(Ne-O)-L],f=N=>N[0].toFixed(2)+","+N[1].toFixed(2),T=C(0,0,O),z=C(1,1,L),V=C(1,1,P),Ae=`M${f(T)} C${f(C(...x.top[0],L))} ${f(C(...x.top[1],L))} ${f(z)} L${f(V)} C${f(C(...x.low[1],P))} ${f(C(...x.low[0],P))} ${f(T)} Z`;Object.assign(k.style,{left:h+"px",top:L+"px",width:_+"px",height:E+"px"}),Le(k,Ae,_,E)})(xe,m.fan,u,v,b);const De=u+m.grad[0]*v,Oe=m.grad[1]*v,ye=m.grad[2]*v,Te=m.grad[3]*v,W={r:m.edges.includes("r")?Math.max(0,ne+U-(De+ye)):0,t:m.edges.includes("t")?Math.max(0,Oe+b+U):0,b:m.edges.includes("b")?U:0},we=W.t?0:12,He=ye+W.r+12+(W.r?0:12),je=Te+W.t+W.b+we+12;Object.assign(xe.style,{left:De-12+"px",top:Oe-W.t-we+"px",width:He+"px",height:je+"px"}),Le(xe,(function(k,x,B,D,Ce=0,J=0){const O=(function(h){const _=h.match(/[MLHVCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi),E=[];let C=0,f="",T=0,z=0;const V=()=>parseFloat(_[C++]);for(;C<_.length;){if(/[A-Z]/i.test(_[C])&&(f=_[C++].toUpperCase()),f==="Z"){E.push({c:"Z",p:[]});continue}if(f==="H"){T=V(),E.push({c:"L",p:[[T,z]]});continue}if(f==="V"){z=V(),E.push({c:"L",p:[[T,z]]});continue}const Ae=f==="C"?3:1,N=[];for(let se=0;se<Ae;se++)T=V(),z=V(),N.push([T,z]);E.push({c:f,p:N}),f==="M"&&(f="L")}return E})(k.path(x,B,5)),re=([h,_])=>[h+D.r*pe((h-.6*x)/(.4*x)),_-D.t*pe((.35*B-_)/(.35*B))+D.b*pe((_-.65*B)/(.35*B))+D.t];O.forEach(h=>{h.p=h.p.map(re)});const L=O[k.topFrom||1],P=O[k.topPoint||0];if(k.topSlope&&L&&P&&L.p.length&&P.p.length){const[h,_]=L.p[L.p.length-1],E=P.p[P.p.length-1];E[1]=_-k.topSlope*(E[0]-h)}return O.map(h=>h.c+(h.p.length?h.p.map(_=>(_[0]+Ce).toFixed(2)+","+(_[1]+J).toFixed(2)).join(" "):"")).join(" ")})(m,ye,Te,W,12,we),He,je)})(o,a,r),fe(a)}),oe(!1)}function fe(t){d[t].style.setProperty("--pm-lift","0px")}const ze=()=>(Re-te)/2;function oe(t){A.style.transition=t&&!le?"transform .6s var(--pm-ease)":"none";const o=ze()-p*R+M;A.style.transform=`translate3d(${o}px,0,0)`,d.forEach((r,s)=>{const c=Math.min(1,Math.abs(s*R-(p*R-M))/R);r.style.transition=t&&!le?"transform .6s var(--pm-ease), opacity .6s var(--pm-ease), filter .6s var(--pm-ease)":"none";const b=1-.06*c,m=Math.sign(s*R-(p*R-M));r.style.transform=`translate3d(${(-m*(1-b)*te/2).toFixed(2)}px,0,0) scale(${b})`,r.style.opacity=String(1-.55*c),r.style.filter=c>.01?`blur(${(2*c).toFixed(2)}px)`:""});const a=p-M/R;g.classList.toggle("is-dragging",!t&&M!==0),G.forEach((r,s)=>{const c=Math.min(1,Math.abs(s-a));r.firstChild.style.setProperty("--pm-dot",(.6-(.6-.2)*c).toFixed(3))})}function Z(t){const o=Math.max(0,Math.min(d.length-1,t));o!==p&&(function(a){q[a].forEach(r=>{r.classList.remove("is-open"),r.querySelector(".am-pm__head").setAttribute("aria-expanded","false")}),fe(a)})(p),p=o,M=0,d.forEach((a,r)=>{const s=r===p;a.setAttribute("aria-hidden",String(!s)),a.querySelectorAll("a,button").forEach(c=>{c.tabIndex=s?0:-1}),G[r].setAttribute("aria-selected",String(s))}),I[p]&&!I[p].gl&&(I[p].init(),I[p].draw()),oe(!0),ge()}function ge(){I.forEach((t,o)=>{o===p&&he&&!document.hidden?(t.gl||(t.init(),t.draw()),t.play()):t.pause()})}let S=null,H=!1,ae=!1,ve=0,_e=0,K=0;i.addEventListener("pointerdown",t=>{t.pointerType==="mouse"&&t.button!==0||(S={x:t.clientX,y:t.clientY,id:t.pointerId},H=!1,ae=!1,ve=t.clientX,_e=t.timeStamp,K=0)}),i.addEventListener("pointermove",t=>{if(!S||t.pointerId!==S.id)return;const o=t.clientX-S.x,a=t.clientY-S.y;if(!H){if(Math.abs(a)>4)return void(S=null);if(Math.abs(o)<15||Math.abs(o)<=2*Math.abs(a))return;H=!0,ae=!0;try{i.setPointerCapture(t.pointerId)}catch{}}const r=Math.max(1,t.timeStamp-_e);K=(t.clientX-ve)/r*.8+.2*K,ve=t.clientX,_e=t.timeStamp;let s=o;(p===0&&s>0||p===d.length-1&&s<0)&&(s*=.35),M=s,oe(!1)}),i.addEventListener("pointerup",t=>{if(S&&(!t||t.pointerId===S.id)){if(H){let o=p;M<.2*-R||K<-.35?o=p+1:(M>.2*R||K>.35)&&(o=p-1),Z(o)}S=null,H=!1}}),i.addEventListener("pointercancel",t=>{S&&H&&(M=0,oe(!0)),S=null,H=!1}),i.addEventListener("click",t=>{if(ae)return t.preventDefault(),t.stopPropagation(),void(ae=!1);const o=t.target.closest(".am-pm__card"),a=d.indexOf(o);if(a!==p)return t.preventDefault(),void Z(a);const r=t.target.closest(".am-pm__head");r&&(function(s,c){q[s].forEach((b,m)=>{const v=m===c&&!b.classList.contains("is-open");b.classList.toggle("is-open",v),b.querySelector(".am-pm__head").setAttribute("aria-expanded",String(v))}),fe(s)})(a,q[a].indexOf(r.closest(".am-pm__item")))},!0),i.addEventListener("dragstart",t=>t.preventDefault()),G.forEach((t,o)=>t.addEventListener("click",()=>Z(o))),i.addEventListener("keydown",t=>{t.key==="ArrowRight"&&(Z(p+1),t.preventDefault()),t.key==="ArrowLeft"&&(Z(p-1),t.preventDefault())}),document.addEventListener("visibilitychange",ge);let Fe=!1,j=0;const F=[0,1,2,3,4];function be(){for(;j<F.length&&I[F[j]]&&I[F[j]].gl;)j++;if(j>=F.length)return;const t=F[j++],o=I[t];o&&!o.gl&&(o.init(),o.draw()),j<F.length&&(typeof window.requestIdleCallback=="function"?window.requestIdleCallback(be,{timeout:150}):requestAnimationFrame(()=>setTimeout(be,16)))}function Be(){if(!Fe){if(Fe=!0,p!==0){const t=F.indexOf(p);t>-1&&(F.splice(t,1),F.unshift(p))}be()}}const $e=new IntersectionObserver(t=>{t[0]&&t[0].isIntersecting&&(Be(),$e.disconnect())},{rootMargin:"600px 0px 600px 0px"});$e.observe(i),e&&e!==i&&$e.observe(e),new IntersectionObserver(([t])=>{he=t&&t.isIntersecting,he&&Be(),ge()},{rootMargin:"100px 0px 100px 0px"}).observe(i);let Pe="";const Ie=()=>{const t=e.clientWidth,o=t+"x"+document.documentElement.clientWidth;t&&i.offsetParent&&o!==Pe&&(Pe=o,ie())};new ResizeObserver(Ie).observe(e),window.addEventListener("resize",Ie),d.forEach(t=>{const o=t.querySelector(".am-pm__img");o&&!o.complete&&o.addEventListener("load",ie,{once:!0})}),document.fonts&&document.fonts.ready&&document.fonts.ready.then(ie),ie(),Z(0)}function de(){Q.matches&&document.querySelectorAll(".am-personas-wrapper").forEach(We)}const Me=()=>{de(),Q.addEventListener?Q.addEventListener("change",de):Q.addListener(de)};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Me):Me()})();
