(() => {
  let __inited = false;
  function __initDesktopPersonas() {
    if (__inited) return;
    __inited = true;
    if (window.innerWidth < 768) {
      const m = window.matchMedia('(min-width: 768px)');
      const onResize = (e) => {
        if (e.matches && !__inited) {
          __initDesktopPersonas();
        }
      };
      if (m.addEventListener) m.addEventListener('change', onResize);
      else if (m.addListener) m.addListener(onResize);
      return;
    }
    const e = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      t = Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.25 : 2),
      n = {
        sellers: {
          canvasClass: "seller-canvas",
          pathId: "seller-dynamic-path",
          deviationId: "seller-deviation",
          maskId: "seller-button-mask",
          tabClass: "is-sellers",
          pathFn: (e, t, n) => {
            const o = (t) => n + (t / 184) * (e - n),
              r = (e) => (e / 109) * (t - n);
            return `M${o(184)},${r(103)} L${o(27)},${r(109)} L${o(23.5)},${r(90)} L${o(0)},${r(88)} L${o(184)},${r(0)} Z`;
          },
        },
        leaders: {
          canvasClass: "leader-canvas",
          pathId: "leader-dynamic-path",
          deviationId: "leader-deviation",
          maskId: "leader-button-mask",
          tabClass: "is-leaders",
          pathFn: (e, t, n) =>
            `M${e},${n} L${0.116 * e + n},${0.589 * t} C${-0.125 * e + n},${0.793 * t} ${0.0648 * e + n},${t - 2 * n} ${0.1898 * e + n},${t - 2 * n} H${e} V${t - 2 * n} Z`,
        },
        founders: {
          canvasClass: "founder-canvas",
          pathId: "founder-dynamic-path",
          deviationId: "founder-deviation",
          maskId: "founder-button-mask",
          tabClass: "is-founders",
          pathFn: (e, t, n) =>
            `M${e},${t - n} V${n} C${0.881 * e - n},${0.193 * t} ${0.474 * e - n},${0.307 * t} ${n},${0.33 * t} C${0.57 * e},${0.5 * t} ${e},${0.756 * t} ${e},${t - n} Z`,
        },
        revops: {
          canvasClass: "revops-canvas",
          pathId: "revops-dynamic-path",
          deviationId: "revops-deviation",
          maskId: "revops-button-mask",
          tabClass: "is-revops",
          pathFn: (e, t, n) => {
            const o = (t) => n + (t / 55) * (e - n),
              r = (e) => (e <= 0 ? 0 : 40 + (e / 113) * (t - 40 - n));
            return `M${o(0)},${r(112.5)} L${o(33.5)},${r(112.5)} C${o(40.4748)},${r(104.908)} ${o(47.6664)},${r(98.2555)} ${o(55)},${r(92.4416)} L${o(55)},${r(0)} L${o(33.4967)},${r(0)} C${o(17.0322)},${r(36.862)} ${o(2.72376)},${r(77.672)} ${o(0)},${r(112.5)} Z`;
          },
        },
        marketers: {
          canvasClass: "mkt-canvas",
          pathId: "mkt-dynamic-path",
          deviationId: "mkt-deviation",
          maskId: "mkt-button-mask",
          tabClass: "is-marketers",
          pathFn: (e, t, n) =>
            `M${0.24361 * e + n},${0.46875 * t} C${0.0925 * e + n},${0.48393 * t} ${0.05 * e + n},${0.55357 * t} ${0.0925 * e + n},${0.6375 * t} C${-0.1 * e + n},${0.77411 * t} ${0.05357 * e + n},${0.86795 * t} ${0.15411 * e + n},${0.89643 * t} C${0.24341 * e + n},${0.99464 * t - n} ${0.34464 * e + n},${0.96429 * t - n} ${0.38268 * e + n},${0.91964 * t - n} C${0.43714 * e},${0.86518 * t} ${0.5625 * e},${0.81875 * t} ${0.65982 * e},${0.91875 * t} C${0.75714 * e},${1.01875 * t - n} ${e},${0.99464 * t - n} ${e},${0.91875 * t - n} V0 H${0.625 * e} C${0.69018 * e},${0.0625 * t} ${0.69821 * e},${0.18393 * t} ${0.53214 * e},${0.18393 * t} C${0.36607 * e},${0.18393 * t} ${0.3625 * e},${0.27857 * t} ${0.38393 * e},${0.32679 * t} C${0.41143 * e},${0.39375 * t} ${0.39821 * e},${0.45446 * t} ${0.24361 * e + n},${0.46875 * t} Z`,
        },
      };
    function o(e) {
      const n = Math.round(e.canvas.clientWidth * t),
        o = Math.round(e.canvas.clientHeight * t);
      ((e.canvas.width === n && e.canvas.height === o) ||
        ((e.canvas.width = n), (e.canvas.height = o)),
        (e.lastWidth = e.canvas.width),
        (e.lastHeight = e.canvas.height));
    }
    function r(e) {
      const n = e.gl;
      (n.viewport(0, 0, e.lastWidth, e.lastHeight),
        n.clearColor(0, 0, 0, 0),
        n.clear(n.COLOR_BUFFER_BIT),
        n.useProgram(e.program),
        n.enableVertexAttribArray(e.positionAttributeLocation),
        n.bindBuffer(n.ARRAY_BUFFER, e.buffer),
        n.vertexAttribPointer(
          e.positionAttributeLocation,
          2,
          n.FLOAT,
          !1,
          0,
          0,
        ),
        n.uniform2fv(e.uniforms.u_resolution, [e.lastWidth, e.lastHeight]),
        n.uniform1f(e.uniforms.u_time, 0.005 * (Date.now() - e.startTime)),
        n.uniform1f(e.uniforms.u_dpr, t),
        n.uniform3fv(e.uniforms.u_col1, e.colors[0]),
        n.uniform3fv(e.uniforms.u_col2, e.colors[1]),
        n.uniform3fv(e.uniforms.u_col3, e.colors[2]),
        n.drawArrays(n.TRIANGLES, 0, 6));
    }
    function i(e) {
      if (!e.isActive) return;
      const now = performance.now();
      if (!e.lastFrame || now - e.lastFrame >= 32) {
        o(e); r(e); e.lastFrame = now; e.hasRenderedFirstFrame = true;
      }
      e.animationId = requestAnimationFrame(() => i(e));
    }
    function c(t) {
      if (
        !t.isActive &&
        (function (e) {
          if (e.gl) return !0;
          const t =
            e.canvas.getContext("webgl", {
              antialias: !1,
              alpha: !0,
              powerPreference: "low-power",
            }) || e.canvas.getContext("experimental-webgl");
          if (!t) return (console.warn(`WebGL not supported for ${e.key}`), !1);
          function n(e, n) {
            const o = t.createShader(e);
            return (
              t.shaderSource(o, n),
              t.compileShader(o),
              t.getShaderParameter(o, t.COMPILE_STATUS)
                ? o
                : (console.warn(t.getShaderInfoLog(o)), t.deleteShader(o), null)
            );
          }
          const o = n(
              t.VERTEX_SHADER,
              "\n    attribute vec3 aPosition;\n    void main() {\n      vec4 positionVec4 = vec4(aPosition, 1.0);\n      positionVec4.xy = positionVec4.xy * 2.0 - 1.0;\n      gl_Position = positionVec4;\n    }\n  ",
            ),
            r = n(
              t.FRAGMENT_SHADER,
              "\n    #ifdef GL_ES\n    precision highp float;\n    #endif\n\n    uniform vec2 u_resolution;\n    uniform float u_time;\n    uniform float u_dpr;\n    uniform vec3 u_col1;\n    uniform vec3 u_col2;\n    uniform vec3 u_col3;\n\n    float rand(vec2 co){\n      return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453) / u_dpr;\n    }\n\n    vec4 circle(vec2 st, vec2 center, float radius, float blur, vec3 col){\n      float dist = distance(st,center)*2.0;\n      vec4 f_col = vec4(1.0-smoothstep(radius, radius + blur, dist));\n      f_col.r *= col.r;\n      f_col.g *= col.g;\n      f_col.b *= col.b;\n      return f_col;\n    }\n\n    void main(){\n      vec2 fst = gl_FragCoord.xy/u_resolution.xy;\n      float aspect = u_resolution.x/u_resolution.y;\n      vec2 mst = fst;\n\n      vec3 col1 = u_col1 / 255.;\n      vec3 col2 = u_col2 / 255.;\n      vec3 col3 = u_col3 / 255.;\n\n      vec4 color = vec4(0.);\n\n      vec2 purpleC = vec2(.5+cos(u_time*.4)*.5*cos(u_time*.2)*.5, .5+cos(u_time*.3)*.5*cos(u_time*.5)*.5);\n      float purpleR = .5;\n      float purpleB = .5;\n      vec3 purpleCol = col1;\n\n      vec2 mintC = vec2(.5+sin(u_time*.4)*.5*cos(u_time*.2)*.5, .5+sin(u_time*.3)*.5*cos(u_time*.5)*.5);\n      float mintR = 1.;\n      float mintB = 1.;\n      vec3 mintCol = col2;\n\n      vec2 greenC = vec2((.5+cos(u_time*.5)*.5*sin(u_time*.2)*.5)*aspect, .5+cos(u_time*.4)*(.5)*sin(u_time*.3)*.5);\n      float greenR = 1.;\n      float greenB = 1.;\n      vec3 greenCol = col3;\n\n      mst.x += cos(u_time*.7+mst.x*5.)*.21 * sin(u_time*.14+mst.y*7.)*.29 * 4.;\n      mst.y += sin(u_time*.5+mst.x*3.)*.37 * cos(u_time*.36+mst.y*5.)*.12 * 4.;\n\n      vec4 color1 = vec4(0.);\n      vec4 color2 = vec4(0.);\n      vec4 color3 = vec4(0.);\n      vec4 color4 = vec4(0.);\n      vec4 color5 = vec4(0.);\n\n      color1 += vec4(\n        (circle(mst, mintC, mintR, mintB, vec3(1.))\n        - circle(mst, mintC, mintR, mintB, vec3(1.)) * circle(mst, greenC, greenR, greenB, vec3(1.)))\n      );\n\n      color2 += vec4(\n        (circle(mst, mintC, mintR, mintB, vec3(1.))\n        - circle(mst, mintC, mintR, mintB, vec3(1.)) * circle(mst, purpleC, purpleR, purpleB, vec3(1.)))\n      );\n\n      color1 -= color1 * color2;\n      color2 -= color1 * color2;\n\n      color3 = color1;\n      color4 = color2;\n      color3.rgb *= purpleCol;\n      color4.rgb *= greenCol;\n\n      color += color3;\n      color += color4;\n\n      color5 += vec4(\n        (circle(mst, greenC, greenR, greenB, vec3(1.))\n        - circle(mst, greenC, greenR, greenB, vec3(1.)) * circle(mst, mintC, mintR, mintB, vec3(1.)))\n      );\n      color5 -= color1 * color2;\n      color5.rgb *= mintCol;\n      color += color5;\n\n      color += circle(mst, mintC, mintR, mintB, mintCol)\n        * (color1 - circle(mst, mintC, mintR, mintB, vec3(1.)))\n        * (color2 - circle(mst, mintC, mintR, mintB, vec3(1.)));\n\n      float noise = rand(fst*10.) * .2;\n      color.rgb *= 1. - vec3(noise);\n\n      gl_FragColor = color;\n    }\n  ",
            );
          if (!o || !r) return !1;
          const i = t.createProgram();
          if (
            (t.attachShader(i, o),
            t.attachShader(i, r),
            t.linkProgram(i),
            !t.getProgramParameter(i, t.LINK_STATUS))
          )
            return (console.warn(t.getProgramInfoLog(i)), !1);
          const c = t.getAttribLocation(i, "aPosition"),
            a = t.createBuffer();
          return (
            t.bindBuffer(t.ARRAY_BUFFER, a),
            t.bufferData(
              t.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              t.STATIC_DRAW,
            ),
            (e.gl = t),
            (e.program = i),
            (e.buffer = a),
            (e.positionAttributeLocation = c),
            (e.uniforms = {
              u_resolution: t.getUniformLocation(i, "u_resolution"),
              u_time: t.getUniformLocation(i, "u_time"),
              u_dpr: t.getUniformLocation(i, "u_dpr"),
              u_col1: t.getUniformLocation(i, "u_col1"),
              u_col2: t.getUniformLocation(i, "u_col2"),
              u_col3: t.getUniformLocation(i, "u_col3"),
            }),
            (e.startTime = Date.now()),
            !0
          );
        })(t)
      ) {
        if (((t.isActive = !0), t.updatePath(), o(t), e))
          return (r(t), void (t.isActive = !1));
        t.animationId = requestAnimationFrame(() => i(t));
      }
    }
    function a(e) {
      e.isActive &&
        ((e.isActive = !1),
        e.animationId &&
          (cancelAnimationFrame(e.animationId), (e.animationId = null)));
    }
    const s = {};
    function l() {
      const e = document.querySelector(".am-personas-tab.w--current");
      if (!e) return null;
      for (const t in n) if (e.classList.contains(n[t].tabClass)) return t;
      return null;
    }
    function u(e) {
      Object.keys(s).forEach((t) => {
        t === e ? c(s[t]) : a(s[t]);
      });
    }
    Object.keys(n).forEach((e) => {
      const t = (function (e, t) {
        const n = document.querySelector(`.${t.canvasClass}`),
          o = document.getElementById(t.pathId),
          r = document.querySelector(`#${t.deviationId}`);
        if (!n || !o) return null;
        const i = n.parentElement,
          c = i.getAttribute("data-bg-color"),
          a = (i.getAttribute("data-color-1") || "255,238,216")
            .split(",")
            .map(Number),
          s = (i.getAttribute("data-color-2") || "255,215,240")
            .split(",")
            .map(Number),
          l = (i.getAttribute("data-color-3") || "208,178,255")
            .split(",")
            .map(Number);
        return (
          c && (n.style.backgroundColor = c),
          (n.style.webkitMaskImage = `url(#${t.maskId})`),
          (n.style.maskImage = `url(#${t.maskId})`),
          (n.style.webkitMaskSize = "100% 100%"),
          (n.style.maskSize = "100% 100%"),
          (n.style.webkitMaskRepeat = "no-repeat"),
          (n.style.maskRepeat = "no-repeat"),
          {
            key: e,
            canvas: n,
            path: o,
            updatePath: function () {
              r &&
                r.setAttribute(
                  "stdDeviation",
                  window.innerWidth <= 991 ? "3" : "4",
                );
              const e = n.getBoundingClientRect(),
                i = e.width,
                c = e.height;
              0 !== i && 0 !== c && o.setAttribute("d", t.pathFn(i, c, 5));
            },
            colors: [a, s, l],
            gl: null,
            program: null,
            uniforms: null,
            buffer: null,
            lastWidth: 0,
            lastHeight: 0,
            animationId: null,
            isActive: !1,
            hasRenderedFirstFrame: !1,
          }
        );
      })(e, n[e]);
      t && (s[e] = t);
    });
    const m = l();
    (m && u(m),
      document.querySelectorAll(".am-personas-tab").forEach((e) => {
        e.addEventListener("click", (ev) => {
          ev && ev.preventDefault && ev.preventDefault();
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              const e = l();
              e && u(e);
            });
          });
        });
      }));
    const d = document.querySelector(".am-personas-tab")?.parentElement;
    d &&
      new MutationObserver(() => {
        const e = l();
        !e || (s[e] && s[e].isActive) || u(e);
      }).observe(d, {
        attributes: !0,
        attributeFilter: ["class"],
        subtree: !0,
      });
    const v = new IntersectionObserver(
        (e) => {
          e.forEach((e) => {
            const t = l();
            if (!t) return;
            const n = s[t];
            e.isIntersecting ? n.isActive || c(n) : n.isActive && a(n);
          });
        },
        { rootMargin: "100px" },
      ),
      f =
        document.querySelector(".am-personas-tabs-wrapper") ||
        Object.values(s)[0]?.canvas;
    (f && v.observe(f),
      document.addEventListener("visibilitychange", () => {
        const e = l();
        if (!e) return;
        const t = s[e];
        document.hidden && t.isActive
          ? a(t)
          : document.hidden || t.isActive || c(t);
      }));
    let $ = !1;
    window.addEventListener("resize", () => {
      $ ||
        (($ = !0),
        requestAnimationFrame(() => {
          (Object.values(s).forEach((e) => {
            e.updatePath();
          }),
            ($ = !1));
        }));
    });
  }
  if (
    document.readyState === "complete" ||
    document.readyState === "interactive"
  ) {
    __initDesktopPersonas();
  } else {
    window.addEventListener("DOMContentLoaded", __initDesktopPersonas);
    window.addEventListener("load", __initDesktopPersonas);
  }
})();
