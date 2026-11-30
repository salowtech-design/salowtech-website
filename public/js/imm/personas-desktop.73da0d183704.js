(()=>{let f=!1;function d(){if(f)return;if(f=!0,window.innerWidth<768){const t=window.matchMedia("(min-width: 768px)"),n=e=>{e.matches&&!f&&d()};t.addEventListener?t.addEventListener("change",n):t.addListener&&t.addListener(n);return}const S=window.matchMedia("(prefers-reduced-motion: reduce)").matches,$=Math.min(window.devicePixelRatio||1,window.matchMedia("(pointer: coarse)").matches?1.25:2),v={sellers:{canvasClass:"seller-canvas",pathId:"seller-dynamic-path",deviationId:"seller-deviation",maskId:"seller-button-mask",tabClass:"is-sellers",pathFn:(t,n,e)=>{const o=a=>e+a/184*(t-e),r=a=>a/109*(n-e);return`M${o(184)},${r(103)} L${o(27)},${r(109)} L${o(23.5)},${r(90)} L${o(0)},${r(88)} L${o(184)},${r(0)} Z`}},leaders:{canvasClass:"leader-canvas",pathId:"leader-dynamic-path",deviationId:"leader-deviation",maskId:"leader-button-mask",tabClass:"is-leaders",pathFn:(t,n,e)=>`M${t},${e} L${.116*t+e},${.589*n} C${-.125*t+e},${.793*n} ${.0648*t+e},${n-2*e} ${.1898*t+e},${n-2*e} H${t} V${n-2*e} Z`},founders:{canvasClass:"founder-canvas",pathId:"founder-dynamic-path",deviationId:"founder-deviation",maskId:"founder-button-mask",tabClass:"is-founders",pathFn:(t,n,e)=>`M${t},${n-e} V${e} C${.881*t-e},${.193*n} ${.474*t-e},${.307*n} ${e},${.33*n} C${.57*t},${.5*n} ${t},${.756*n} ${t},${n-e} Z`},revops:{canvasClass:"revops-canvas",pathId:"revops-dynamic-path",deviationId:"revops-deviation",maskId:"revops-button-mask",tabClass:"is-revops",pathFn:(t,n,e)=>{const o=a=>e+a/55*(t-e),r=a=>a<=0?0:40+a/113*(n-40-e);return`M${o(0)},${r(112.5)} L${o(33.5)},${r(112.5)} C${o(40.4748)},${r(104.908)} ${o(47.6664)},${r(98.2555)} ${o(55)},${r(92.4416)} L${o(55)},${r(0)} L${o(33.4967)},${r(0)} C${o(17.0322)},${r(36.862)} ${o(2.72376)},${r(77.672)} ${o(0)},${r(112.5)} Z`}},marketers:{canvasClass:"mkt-canvas",pathId:"mkt-dynamic-path",deviationId:"mkt-deviation",maskId:"mkt-button-mask",tabClass:"is-marketers",pathFn:(t,n,e)=>`M${.24361*t+e},${.46875*n} C${.0925*t+e},${.48393*n} ${.05*t+e},${.55357*n} ${.0925*t+e},${.6375*n} C${-.1*t+e},${.77411*n} ${.05357*t+e},${.86795*n} ${.15411*t+e},${.89643*n} C${.24341*t+e},${.99464*n-e} ${.34464*t+e},${.96429*n-e} ${.38268*t+e},${.91964*n-e} C${.43714*t},${.86518*n} ${.5625*t},${.81875*n} ${.65982*t},${.91875*n} C${.75714*t},${1.01875*n-e} ${t},${.99464*n-e} ${t},${.91875*n-e} V0 H${.625*t} C${.69018*t},${.0625*n} ${.69821*t},${.18393*n} ${.53214*t},${.18393*n} C${.36607*t},${.18393*n} ${.3625*t},${.27857*n} ${.38393*t},${.32679*n} C${.41143*t},${.39375*n} ${.39821*t},${.45446*n} ${.24361*t+e},${.46875*n} Z`}};function A(t){const n=Math.round(t.canvas.clientWidth*$),e=Math.round(t.canvas.clientHeight*$);t.canvas.width===n&&t.canvas.height===e||(t.canvas.width=n,t.canvas.height=e),t.lastWidth=t.canvas.width,t.lastHeight=t.canvas.height}function w(t){const n=t.gl;n.viewport(0,0,t.lastWidth,t.lastHeight),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.useProgram(t.program),n.enableVertexAttribArray(t.positionAttributeLocation),n.bindBuffer(n.ARRAY_BUFFER,t.buffer),n.vertexAttribPointer(t.positionAttributeLocation,2,n.FLOAT,!1,0,0),n.uniform2fv(t.uniforms.u_resolution,[t.lastWidth,t.lastHeight]),n.uniform1f(t.uniforms.u_time,.005*(Date.now()-t.startTime)),n.uniform1f(t.uniforms.u_dpr,$),n.uniform3fv(t.uniforms.u_col1,t.colors[0]),n.uniform3fv(t.uniforms.u_col2,t.colors[1]),n.uniform3fv(t.uniforms.u_col3,t.colors[2]),n.drawArrays(n.TRIANGLES,0,6)}function R(t){if(!t.isActive)return;const n=performance.now();(!t.lastFrame||n-t.lastFrame>=32)&&(A(t),w(t),t.lastFrame=n,t.hasRenderedFirstFrame=!0),t.animationId=requestAnimationFrame(()=>R(t))}function p(t){if(!t.isActive&&(function(n){if(n.gl)return!0;const e=n.canvas.getContext("webgl",{antialias:!1,alpha:!0,powerPreference:"low-power"})||n.canvas.getContext("experimental-webgl");if(!e)return console.warn(`WebGL not supported for ${n.key}`),!1;function o(b,C){const s=e.createShader(b);return e.shaderSource(s,C),e.compileShader(s),e.getShaderParameter(s,e.COMPILE_STATUS)?s:(console.warn(e.getShaderInfoLog(s)),e.deleteShader(s),null)}const r=o(e.VERTEX_SHADER,`
    attribute vec3 aPosition;
    void main() {
      vec4 positionVec4 = vec4(aPosition, 1.0);
      positionVec4.xy = positionVec4.xy * 2.0 - 1.0;
      gl_Position = positionVec4;
    }
  `),a=o(e.FRAGMENT_SHADER,`
    #ifdef GL_ES
    precision highp float;
    #endif

    uniform vec2 u_resolution;
    uniform float u_time;
    uniform float u_dpr;
    uniform vec3 u_col1;
    uniform vec3 u_col2;
    uniform vec3 u_col3;

    float rand(vec2 co){
      return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453) / u_dpr;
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

      float noise = rand(fst*10.) * .2;
      color.rgb *= 1. - vec3(noise);

      gl_FragColor = color;
    }
  `);if(!r||!a)return!1;const i=e.createProgram();if(e.attachShader(i,r),e.attachShader(i,a),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))return console.warn(e.getProgramInfoLog(i)),!1;const l=e.getAttribLocation(i,"aPosition"),m=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,m),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW),n.gl=e,n.program=i,n.buffer=m,n.positionAttributeLocation=l,n.uniforms={u_resolution:e.getUniformLocation(i,"u_resolution"),u_time:e.getUniformLocation(i,"u_time"),u_dpr:e.getUniformLocation(i,"u_dpr"),u_col1:e.getUniformLocation(i,"u_col1"),u_col2:e.getUniformLocation(i,"u_col2"),u_col3:e.getUniformLocation(i,"u_col3")},n.startTime=Date.now(),!0})(t)){if(t.isActive=!0,t.updatePath(),A(t),S)return w(t),void(t.isActive=!1);t.animationId=requestAnimationFrame(()=>R(t))}}function h(t){t.isActive&&(t.isActive=!1,t.animationId&&(cancelAnimationFrame(t.animationId),t.animationId=null))}const c={};function u(){const t=document.querySelector(".am-personas-tab.w--current");if(!t)return null;for(const n in v)if(t.classList.contains(v[n].tabClass))return n;return null}function g(t){Object.keys(c).forEach(n=>{n===t?p(c[n]):h(c[n])})}Object.keys(v).forEach(t=>{const n=(function(e,o){const r=document.querySelector(`.${o.canvasClass}`),a=document.getElementById(o.pathId),i=document.querySelector(`#${o.deviationId}`);if(!r||!a)return null;const l=r.parentElement,m=l.getAttribute("data-bg-color"),b=(l.getAttribute("data-color-1")||"255,238,216").split(",").map(Number),C=(l.getAttribute("data-color-2")||"255,215,240").split(",").map(Number),s=(l.getAttribute("data-color-3")||"208,178,255").split(",").map(Number);return m&&(r.style.backgroundColor=m),r.style.webkitMaskImage=`url(#${o.maskId})`,r.style.maskImage=`url(#${o.maskId})`,r.style.webkitMaskSize="100% 100%",r.style.maskSize="100% 100%",r.style.webkitMaskRepeat="no-repeat",r.style.maskRepeat="no-repeat",{key:e,canvas:r,path:a,updatePath:function(){i&&i.setAttribute("stdDeviation",window.innerWidth<=991?"3":"4");const k=r.getBoundingClientRect(),F=k.width,E=k.height;F!==0&&E!==0&&a.setAttribute("d",o.pathFn(F,E,5))},colors:[b,C,s],gl:null,program:null,uniforms:null,buffer:null,lastWidth:0,lastHeight:0,animationId:null,isActive:!1,hasRenderedFirstFrame:!1}})(t,v[t]);n&&(c[t]=n)});const y=u();y&&g(y),document.querySelectorAll(".am-personas-tab").forEach(t=>{t.addEventListener("click",n=>{n&&n.preventDefault&&n.preventDefault(),requestAnimationFrame(()=>{requestAnimationFrame(()=>{const e=u();e&&g(e)})})})});const L=document.querySelector(".am-personas-tab")?.parentElement;L&&new MutationObserver(()=>{const t=u();!t||c[t]&&c[t].isActive||g(t)}).observe(L,{attributes:!0,attributeFilter:["class"],subtree:!0});const B=new IntersectionObserver(t=>{t.forEach(n=>{const e=u();if(!e)return;const o=c[e];n.isIntersecting?o.isActive||p(o):o.isActive&&h(o)})},{rootMargin:"100px"}),I=document.querySelector(".am-personas-tabs-wrapper")||Object.values(c)[0]?.canvas;I&&B.observe(I),document.addEventListener("visibilitychange",()=>{const t=u();if(!t)return;const n=c[t];document.hidden&&n.isActive?h(n):document.hidden||n.isActive||p(n)});let _=!1;window.addEventListener("resize",()=>{_||(_=!0,requestAnimationFrame(()=>{Object.values(c).forEach(t=>{t.updatePath()}),_=!1}))})}document.readyState==="complete"||document.readyState==="interactive"?d():(window.addEventListener("DOMContentLoaded",d),window.addEventListener("load",d))})();
