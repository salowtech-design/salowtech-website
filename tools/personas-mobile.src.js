(() => {
  const t = window.matchMedia("(max-width: 767px)"),
    e = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    n = Math.min(window.devicePixelRatio || 1, 1.25),
    o = 220,
    i = 14,
    r = {
      "is-sellers": {
        img: "center",
        grad: [96, 18, 120, 85],
        edges: "rt",
        topSlope: 0.6,
        topFrom: 3,
        topPoint: 4,
        path: (t, e) =>
          `M${t},${(103 / 109) * e} L${(27 / 184) * t},${e} L${(23.5 / 184) * t},${(90 / 109) * e} L0,${(88 / 109) * e} L${t},0 Z`,
      },
      "is-leaders": {
        img: [26.7, 57],
        grad: [82.2, 5.5, 78, 116.5],
        edges: "rt",
        topSlope: 0.95,
        path: (t, e, n) =>
          `M${t},${n} L${0.2 * t + n},${0.773 * e} C${-0.05 * t + n},${0.85 * e} ${0.1 * t + n},${0.95 * e} ${0.23 * t + n},${0.95 * e} H${t} V${0.95 * e} Z`,
      },
      "is-founders": {
        img: [25.2, 65],
        fan: {
          tip: [104.7, 76.4],
          bottom: 226,
          top: [
            [0.4, 0.2],
            [0.77, 0.54],
          ],
          low: [
            [0.45, 0.29],
            [0.83, 0.65],
          ],
        },
      },
      "is-revops": {
        img: "center",
        grad: [114.75, -21.3, 139.9, 119.6],
        edges: "rt",
        path: (t, e) =>
          `M${t},${(179.5 / 219) * e} C${t},${(179.5 / 219) * e} ${(124 / 251) * t},${(120 / 219) * e} ${(33.5 / 251) * t},${(218.5 / 219) * e} L0,${(218.5 / 219) * e} C${(7 / 251) * t},${(129 / 219) * e} ${(90.5 / 251) * t},0 ${(90.5 / 251) * t},0 L${t},0 Z`,
      },
      "is-marketers": {
        img: [22.7, 65],
        grad: [90.2, 1, 70, 107.5],
        edges: "rt",
        path: (t, e, n) =>
          `M${0.24361 * t + n},${0.46875 * e} C${0.0925 * t + n},${0.48393 * e} ${0.05 * t + n},${0.55357 * e} ${0.0925 * t + n},${0.6375 * e} C${-0.1 * t + n},${0.77411 * e} ${0.05357 * t + n},${0.86795 * e} ${0.15411 * t + n},${0.89643 * e} C${0.24341 * t + n},${0.99464 * e - n} ${0.34464 * t + n},${0.96429 * e - n} ${0.38268 * t + n},${0.91964 * e - n} C${0.43714 * t},${0.86518 * e} ${0.5625 * t},${0.81875 * e} ${0.65982 * t},${0.91875 * e} C${0.75714 * t},${1.01875 * e - n} ${t},${0.99464 * e - n} ${t},${0.91875 * e - n} V0 H${0.625 * t} C${0.69018 * t},${0.0625 * e} ${0.69821 * t},${0.18393 * e} ${0.53214 * t},${0.18393 * e} C${0.36607 * t},${0.18393 * e} ${0.3625 * t},${0.27857 * e} ${0.38393 * t},${0.32679 * e} C${0.41143 * t},${0.39375 * e} ${0.39821 * t},${0.45446 * e} ${0.24361 * t + n},${0.46875 * e} Z`,
      },
    };
  let a = 0;
  function s(t, e, n) {
    this.canvas = t;
    this.colors = e;
    this.on = false;
    this.raf = 0;
    this.gl = null;
    this.pausedAt = null;
    this.t0 = Date.now() - 20000 * Math.random();
    if (n) t.style.backgroundColor = n;
  }
  ((s.prototype.init = function () {
    if (this.gl) return !0;
    const t = this.canvas.getContext("webgl", {
      antialias: false,
      alpha: true,
      powerPreference: "low-power",
    }) || this.canvas.getContext("experimental-webgl");
    if (t && !this._contextListenersAttached) {
      this._contextListenersAttached = true;
      this.canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
        this.gl = null;
        this.pause();
      }, { passive: false });
      this.canvas.addEventListener("webglcontextrestored", () => {
        this.init();
        this.draw();
        if (this.on) this.play();
      });
    }
    if (!t) return !1;
    const e = (e, n) => {
        const o = t.createShader(e);
        return (
          t.shaderSource(o, n),
          t.compileShader(o),
          t.getShaderParameter(o, t.COMPILE_STATUS) ? o : null
        );
      },
      n = e(
        t.VERTEX_SHADER,
        "attribute vec3 aPosition;void main(){vec4 p=vec4(aPosition,1.0);p.xy=p.xy*2.0-1.0;gl_Position=p;}",
      ),
      o = e(
        t.FRAGMENT_SHADER,
        "#ifdef GL_ES\nprecision highp float;\n#endif\nuniform vec2 u_resolution;\nuniform float u_time;\nuniform float u_noise;\nuniform vec3 u_col1;\nuniform vec3 u_col2;\nuniform vec3 u_col3;\nfloat rand(vec2 co){\nreturn fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);\n}\nvec4 circle(vec2 st, vec2 center, float radius, float blur, vec3 col){\nfloat dist = distance(st,center)*2.0;\nvec4 f_col = vec4(1.0-smoothstep(radius, radius + blur, dist));\nf_col.r *= col.r;\nf_col.g *= col.g;\nf_col.b *= col.b;\nreturn f_col;\n}\nvoid main(){\nvec2 fst = gl_FragCoord.xy/u_resolution.xy;\nfloat aspect = u_resolution.x/u_resolution.y;\nvec2 mst = fst;\nvec3 col1 = u_col1 / 255.;\nvec3 col2 = u_col2 / 255.;\nvec3 col3 = u_col3 / 255.;\nvec4 color = vec4(0.);\nvec2 purpleC = vec2(.5+cos(u_time*.4)*.5*cos(u_time*.2)*.5, .5+cos(u_time*.3)*.5*cos(u_time*.5)*.5);\nfloat purpleR = .5;\nfloat purpleB = .5;\nvec3 purpleCol = col1;\nvec2 mintC = vec2(.5+sin(u_time*.4)*.5*cos(u_time*.2)*.5, .5+sin(u_time*.3)*.5*cos(u_time*.5)*.5);\nfloat mintR = 1.;\nfloat mintB = 1.;\nvec3 mintCol = col2;\nvec2 greenC = vec2((.5+cos(u_time*.5)*.5*sin(u_time*.2)*.5)*aspect, .5+cos(u_time*.4)*(.5)*sin(u_time*.3)*.5);\nfloat greenR = 1.;\nfloat greenB = 1.;\nvec3 greenCol = col3;\nmst.x += cos(u_time*.7+mst.x*5.)*.21 * sin(u_time*.14+mst.y*7.)*.29 * 4.;\nmst.y += sin(u_time*.5+mst.x*3.)*.37 * cos(u_time*.36+mst.y*5.)*.12 * 4.;\nvec4 color1 = vec4(0.);\nvec4 color2 = vec4(0.);\nvec4 color3 = vec4(0.);\nvec4 color4 = vec4(0.);\nvec4 color5 = vec4(0.);\ncolor1 += vec4(\n(circle(mst, mintC, mintR, mintB, vec3(1.))\n- circle(mst, mintC, mintR, mintB, vec3(1.)) * circle(mst, greenC, greenR, greenB, vec3(1.)))\n);\ncolor2 += vec4(\n(circle(mst, mintC, mintR, mintB, vec3(1.))\n- circle(mst, mintC, mintR, mintB, vec3(1.)) * circle(mst, purpleC, purpleR, purpleB, vec3(1.)))\n);\ncolor1 -= color1 * color2;\ncolor2 -= color1 * color2;\ncolor3 = color1;\ncolor4 = color2;\ncolor3.rgb *= purpleCol;\ncolor4.rgb *= greenCol;\ncolor += color3;\ncolor += color4;\ncolor5 += vec4(\n(circle(mst, greenC, greenR, greenB, vec3(1.))\n- circle(mst, greenC, greenR, greenB, vec3(1.)) * circle(mst, mintC, mintR, mintB, vec3(1.)))\n);\ncolor5 -= color1 * color2;\ncolor5.rgb *= mintCol;\ncolor += color5;\ncolor += circle(mst, mintC, mintR, mintB, mintCol)\n* (color1 - circle(mst, mintC, mintR, mintB, vec3(1.)))\n* (color2 - circle(mst, mintC, mintR, mintB, vec3(1.)));\nfloat noise = rand(fst*10.) * u_noise;\ncolor.rgb *= 1. - vec3(noise);\ngl_FragColor = color;\n}",
      );
    if (!n || !o) return !1;
    const i = t.createProgram();
    if (
      (t.attachShader(i, n),
      t.attachShader(i, o),
      t.linkProgram(i),
      !t.getProgramParameter(i, t.LINK_STATUS))
    )
      return !1;
    const r = t.createBuffer();
    (t.bindBuffer(t.ARRAY_BUFFER, r),
      t.bufferData(
        t.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        t.STATIC_DRAW,
      ));
    const a = (e) => t.getUniformLocation(i, e);
    return (
      Object.assign(this, {
        gl: t,
        p: i,
        buf: r,
        pos: t.getAttribLocation(i, "aPosition"),
        u: {
          res: a("u_resolution"),
          time: a("u_time"),
          noise: a("u_noise"),
          c1: a("u_col1"),
          c2: a("u_col2"),
          c3: a("u_col3"),
        },
        t0: Date.now() - 2e4 * Math.random(),
      }),
      !0
    );
  }),
    (s.prototype.draw = function () {
      const t = this.canvas,
        e = Math.round(t.clientWidth * n),
        o = Math.round(t.clientHeight * n);
      if (!e || !o || !this.init()) return;
      (t.width === e && t.height === o) || ((t.width = e), (t.height = o));
      const i = this.gl;
      (i.viewport(0, 0, e, o),
        i.clearColor(0, 0, 0, 0),
        i.clear(i.COLOR_BUFFER_BIT),
        i.useProgram(this.p),
        i.enableVertexAttribArray(this.pos),
        i.bindBuffer(i.ARRAY_BUFFER, this.buf),
        i.vertexAttribPointer(this.pos, 2, i.FLOAT, !1, 0, 0),
        i.uniform2fv(this.u.res, [e, o]),
        i.uniform1f(this.u.time, 0.005 * (Date.now() - this.t0)),
        i.uniform1f(this.u.noise, (0.2 * n) / 4),
        i.uniform3fv(this.u.c1, this.colors[0]),
        i.uniform3fv(this.u.c2, this.colors[1]),
        i.uniform3fv(this.u.c3, this.colors[2]),
        i.drawArrays(i.TRIANGLES, 0, 6));
    }),
    (s.prototype.play = function () {
      if (this.on) return;
      this.on = true;
      if (this.pausedAt) {
        this.t0 += (Date.now() - this.pausedAt);
        this.pausedAt = null;
      }
      if (e) return void this.draw();
      let lastFrame = 0;
      const loop = (now) => {
        if (this.on) {
          if (now - lastFrame >= 32) { this.draw(); lastFrame = now; }
          this.raf = requestAnimationFrame(loop);
        }
      };
      this.raf = requestAnimationFrame(loop);
    }),
    (s.prototype.pause = function () {
      if (this.on) {
        this.on = false;
        if (this.raf) {
          cancelAnimationFrame(this.raf);
          this.raf = 0;
        }
        this.pausedAt = Date.now();
      }
    }));
  const c = (t) => Math.min(1, Math.max(0, t)) ** 2;
  function l(t, e, n, o) {
    const i = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${o}" viewBox="0 0 ${n} ${o}"><filter id="b" x="-10%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><path d="${e}" fill="#fff" filter="url(#b)"/></svg>`)}")`;
    for (const e of ["maskImage", "webkitMaskImage"]) t.style[e] = i;
    for (const e of ["maskSize", "webkitMaskSize"]) t.style[e] = "100% 100%";
    for (const e of ["maskRepeat", "webkitMaskRepeat"])
      t.style[e] = "no-repeat";
  }
  const m = (t) =>
    String(t).replace(
      /[&<>"]/g,
      (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t],
    );
  let p = !1;
  function d(t) {
    if (t.amPm) return;
    const n = (function (t) {
      return [...t.querySelectorAll(".am-personas-tabs-wrapper .w-tab-link")]
        .map((e) => {
          const n = e.getAttribute("data-w-tab"),
            o = t.querySelector(`.w-tab-pane[data-w-tab="${CSS.escape(n)}"]`);
          if (!o) return null;
          const i = e.querySelector(".am-personas-hero-illustration"),
            a = e.querySelector(".am-personas-code"),
            s = (t, e) =>
              ((a && a.getAttribute(t)) || e).split(",").map(Number),
            c = o.querySelector(".am-personas-tabs-title a"),
            l = [...o.querySelectorAll(".am-personas-tabs-content-text > *")]
              .map((t) => ({
                h: t.querySelector("h1,h2,h3,h4,h5,h6"),
                p: t.querySelector("p"),
              }))
              .filter((t) => t.h);
          return {
            key: [...e.classList].find((t) => r[t]) || "",
            label: (
              (e.firstElementChild && e.firstElementChild.textContent) ||
              n
            ).trim(),
            title:
              (
                o.querySelector(
                  ".am-personas-tabs-title h1,.am-personas-tabs-title h2,.am-personas-tabs-title h3",
                ) || {}
              ).textContent || "",
            img: i && {
              src: i.getAttribute("src"),
              srcset: i.getAttribute("srcset"),
              sizes: "140px",
              alt: i.getAttribute("alt") || "",
              ratio: i.naturalWidth / i.naturalHeight || 0,
            },
            colors: [
              s("data-color-1", "255,238,216"),
              s("data-color-2", "255,215,240"),
              s("data-color-3", "208,178,255"),
            ],
            bg: a && a.getAttribute("data-bg-color"),
            cta: c && {
              href: c.getAttribute("href"),
              text: c.textContent.trim(),
              target: c.getAttribute("target"),
            },
            points: l.map((t) => ({
              h: t.h.textContent.trim(),
              p: t.p ? t.p.textContent.trim() : "",
            })),
          };
        })
        .filter(Boolean);
    })(t);
    if (n.length < 1) return;
    a++;
    const d = document.createElement("div");
    ((d.className = "am-pm"),
      d.setAttribute("role", "region"),
      d.setAttribute("aria-roledescription", "carousel"),
      d.setAttribute("aria-label", "Amplemarket for each team"),
      (d.tabIndex = 0),
      (d.innerHTML = `<div class="am-pm__track">${n
        .map((t, e) =>
          (function (t, e, n) {
            const o = `am-pm-${a}-${e}`,
              i = t.points
                .map(
                  (t, e) =>
                    `\n      <li class="am-pm__item">\n        <h4 class="am-pm__item-h"><button type="button" class="am-pm__head" id="${o}-h${e}" aria-expanded="false" aria-controls="${o}-p${e}">\n          <span class="am-heading-20">${m(t.h)}</span><div class="am-faq-heading-plus am-pm__plus" aria-hidden="true"><div class="am-faq-heading-plus-line"></div><div class="am-faq-heading-plus-line is-vertical"></div></div></button></h4>\n        <div class="am-pm__panel" id="${o}-p${e}" role="region" aria-labelledby="${o}-h${e}">\n          <div class="am-pm__panel-in"><p class="am-paragraph-16 am-opacity-60">${m(t.p)}</p></div>\n        </div>\n      </li>`,
                )
                .join(""),
              r = t.img
                ? `<img class="am-pm__img" src="${m(t.img.src)}"${t.img.srcset ? ` srcset="${m(t.img.srcset)}" sizes="${t.img.sizes}"` : ""} alt="${m(t.img.alt)}" loading="lazy" draggable="false">`
                : "",
              s = t.cta
                ? `<a class="am-nav-btn is-medium am-pm__cta" href="${m(t.cta.href || "#")}"${t.cta.target ? ` target="${m(t.cta.target)}"` : ""}>${m(t.cta.text)}</a>`
                : "";
            return `<div class="am-pm__card ${t.key}" role="group" aria-roledescription="slide" aria-label="${e + 1} of ${n}: ${m(t.label)}">\n      <div class="am-pm__top"><div class="am-pm__art"><canvas class="am-pm__beam"></canvas>${r}</div></div>\n      <div class="am-pm__body">\n        <div class="am-pm__eyebrow">${m(t.label)}</div>\n        <h3 class="am-heading-36 am-text-wrap-balance am-pm__title">${m(t.title)}</h3>\n        <ul class="am-pm__list" role="list">${i}</ul>\n        ${s}\n      </div>\n    </div>`;
          })(t, e, n.length),
        )
        .join("")}</div>`),
      d.style.setProperty("--pm-top", o + "px"));
    const u = t.querySelector(":scope > .div-block-60"),
      h = document.createElement("div");
    if (
      ((h.className = "am-pm-group"),
      h.appendChild(d),
      (u || t.lastElementChild).after(h),
      !p)
    ) {
      const t = document.createElement("style");
      ((t.textContent =
        '\n  .am-pm-group { display: none; }\n  @media (max-width: 767px) {\n    /* the cards and their bullets, together in one block: spacing-24 between them */\n    .am-personas-wrapper.is-pm-ready > .am-pm-group {\n      display: flex; flex-direction: column; align-self: stretch; gap: var(--_ds-primitives---spacing-24, 24px);\n    }\n    .am-pm__dots { display: flex; justify-content: center; align-items: center; align-self: center; gap: 0; margin: 0; }\n  }\n  .am-pm__dot {\n    all: unset; box-sizing: border-box; cursor: pointer; display: flex; justify-content: center; align-items: center;\n    width: 28px; height: 28px; position: relative; -webkit-tap-highlight-color: transparent;\n  }\n  .am-pm__dot::after {\n    content: ""; position: absolute; top: -8px; bottom: -8px; left: 0; right: 0;\n  }\n  .am-pm__dot[aria-selected="true"] { cursor: auto; }\n  .am-pm__dot-in {\n    display: block; width: 20px; height: 20px; border-radius: 50%;\n    border: 1px solid var(--am--border-black); background-color: var(--am--primary-dark);\n    transform: scale(var(--pm-dot, .2));\n    transition: transform .25s cubic-bezier(.23, 1, .32, 1);\n  }\n  .am-pm__dots.is-dragging .am-pm__dot-in { transition: none; }   /* follows the finger */\n  .am-pm__dot:focus-visible { outline: 2px solid var(--am--primary-dark, #111); outline-offset: 2px; border-radius: 50%; }\n  @media (prefers-reduced-motion: reduce) { .am-pm__dot-in { transition: none; } }'),
        document.head.appendChild(t),
        (p = !0));
    }
    const f = document.createElement("div");
    ((f.className = "am-pm__dots"),
      f.setAttribute("role", "tablist"),
      f.setAttribute("aria-label", "Choose a team"),
      (f.innerHTML = n
        .map(
          (t, e) =>
            `<button type="button" class="am-pm__dot" role="tab" aria-selected="false" aria-label="${e + 1} of ${n.length}: ${m(t.label)}"><span class="am-pm__dot-in"></span></button>`,
        )
        .join("")),
      h.appendChild(f),
      t.classList.add("is-pm-ready"),
      (t.amPm = !0));
    const g = d.querySelector(".am-pm__track"),
      v = [...g.children],
      _ = [...f.children],
      $ = v.map((t) => [...t.querySelectorAll(".am-pm__item")]),
      b = v.map(
        (t, e) => new s(t.querySelector(".am-pm__beam"), n[e].colors, n[e].bg),
      );
    let y = 0,
      x = 0,
      C = 0,
      w = 0,
      S = 0,
      L = 0,
      A = 0,
      E = 0,
      M = [],
      R = [],
      k = !1;
    function q() {
      ((d.style.marginLeft = "0px"),
        (d.style.width = document.documentElement.clientWidth + "px"),
        (d.style.marginLeft = -d.getBoundingClientRect().left + "px"),
        d.classList.add("is-measuring"),
        (w = v[0].offsetWidth),
        (S = d.clientWidth));
      const t = v[0].querySelector(".am-pm__top");
      ((A = t.clientWidth),
        (E = t.offsetTop),
        (C = w + parseFloat(getComputedStyle(g).columnGap || 0)),
        (M = v.map((t) => t.querySelector(".am-pm__body").offsetHeight)),
        (R = $.map((t) =>
          t.map((t) => t.querySelector(".am-pm__panel-in").scrollHeight),
        )),
        (L = Math.max(
          ...v.map((t, e) =>
            Math.max(o + M[e], 116 + M[e] + Math.max(0, ...R[e])),
          ),
        )),
        d.classList.remove("is-measuring"),
        d.style.setProperty("--pm-h", L + "px"),
        v.forEach((t, e) => {
          t.style.setProperty("--pm-body", M[e] + "px");
          const a = L - M[e] - o - E;
          (t.style.setProperty("--pm-art-y", a + "px"),
            (function (t, e, a) {
              const s = r[n[e].key] || r["is-sellers"],
                m = o / 226,
                p = (A - 161.2 * m) / 2,
                d = t.querySelector(".am-pm__img");
              if (d) {
                const t = d.naturalWidth
                    ? d.naturalWidth / d.naturalHeight
                    : (n[e].img && n[e].img.ratio) || 0.8,
                  o = "center" === s.img ? (161.2 - 140 * t) / 2 : s.img[0],
                  i = "center" === s.img ? 41 : s.img[1];
                Object.assign(d.style, {
                  left: p + o * m + "px",
                  top: i * m + "px",
                  height: 140 * m + "px",
                });
              }
              const u = t.querySelector(".am-pm__beam");
              if (s.fan)
                return (function (t, e, n, o, r) {
                  const a = n + e.tip[0] * o,
                    s = e.tip[1] * o,
                    c = A + i,
                    m = -r - i,
                    p = e.bottom * o + i,
                    d = a - 12,
                    u = c - d,
                    h = p - m,
                    f = (t, e, n) => [a + t * (c - a) - d, s + e * (n - s) - m],
                    g = (t) => t[0].toFixed(2) + "," + t[1].toFixed(2),
                    v = f(0, 0, s),
                    _ = f(1, 1, m),
                    $ = f(1, 1, p),
                    b = `M${g(v)} C${g(f(...e.top[0], m))} ${g(f(...e.top[1], m))} ${g(_)} L${g($)} C${g(f(...e.low[1], p))} ${g(f(...e.low[0], p))} ${g(v)} Z`;
                  (Object.assign(t.style, {
                    left: d + "px",
                    top: m + "px",
                    width: u + "px",
                    height: h + "px",
                  }),
                    l(t, b, u, h));
                })(u, s.fan, p, m, a);
              const h = p + s.grad[0] * m,
                f = s.grad[1] * m,
                g = s.grad[2] * m,
                v = s.grad[3] * m,
                _ = {
                  r: s.edges.includes("r") ? Math.max(0, A + i - (h + g)) : 0,
                  t: s.edges.includes("t") ? Math.max(0, f + a + i) : 0,
                  b: s.edges.includes("b") ? i : 0,
                },
                $ = _.t ? 0 : 12,
                b = g + _.r + 12 + (_.r ? 0 : 12),
                y = v + _.t + _.b + $ + 12;
              (Object.assign(u.style, {
                left: h - 12 + "px",
                top: f - _.t - $ + "px",
                width: b + "px",
                height: y + "px",
              }),
                l(
                  u,
                  (function (t, e, n, o, i = 0, r = 0) {
                    const a = (function (t) {
                        const e = t.match(/[MLHVCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi),
                          n = [];
                        let o = 0,
                          i = "",
                          r = 0,
                          a = 0;
                        const s = () => parseFloat(e[o++]);
                        for (; o < e.length;) {
                          if (
                            (/[A-Z]/i.test(e[o]) && (i = e[o++].toUpperCase()),
                            "Z" === i)
                          ) {
                            n.push({ c: "Z", p: [] });
                            continue;
                          }
                          if ("H" === i) {
                            ((r = s()), n.push({ c: "L", p: [[r, a]] }));
                            continue;
                          }
                          if ("V" === i) {
                            ((a = s()), n.push({ c: "L", p: [[r, a]] }));
                            continue;
                          }
                          const t = "C" === i ? 3 : 1,
                            c = [];
                          for (let e = 0; e < t; e++)
                            ((r = s()), (a = s()), c.push([r, a]));
                          (n.push({ c: i, p: c }), "M" === i && (i = "L"));
                        }
                        return n;
                      })(t.path(e, n, 5)),
                      s = ([t, i]) => [
                        t + o.r * c((t - 0.6 * e) / (0.4 * e)),
                        i -
                          o.t * c((0.35 * n - i) / (0.35 * n)) +
                          o.b * c((i - 0.65 * n) / (0.35 * n)) +
                          o.t,
                      ];
                    a.forEach((t) => {
                      t.p = t.p.map(s);
                    });
                    const l = a[t.topFrom || 1],
                      m = a[t.topPoint || 0];
                    if (t.topSlope && l && m && l.p.length && m.p.length) {
                      const [e, n] = l.p[l.p.length - 1],
                        o = m.p[m.p.length - 1];
                      o[1] = n - t.topSlope * (o[0] - e);
                    }
                    return a
                      .map(
                        (t) =>
                          t.c +
                          (t.p.length
                            ? t.p
                                .map(
                                  (t) =>
                                    (t[0] + i).toFixed(2) +
                                    "," +
                                    (t[1] + r).toFixed(2),
                                )
                                .join(" ")
                            : ""),
                      )
                      .join(" ");
                  })(s, g, v, _, 12, $),
                  b,
                  y,
                ));
            })(t, e, a),
            B(e));
        }),
        F(!1));
    }
    function B(t) {
      v[t].style.setProperty("--pm-lift", "0px");
    }
    const P = () => (S - w) / 2;
    function F(t) {
      g.style.transition = t && !e ? "transform .6s var(--pm-ease)" : "none";
      const n = P() - y * C + x;
      ((g.style.transform = `translate3d(${n}px,0,0)`),
        v.forEach((n, o) => {
          const i = Math.min(1, Math.abs(o * C - (y * C - x)) / C);
          n.style.transition =
            t && !e
              ? "transform .6s var(--pm-ease), opacity .6s var(--pm-ease), filter .6s var(--pm-ease)"
              : "none";
          const r = 1 - 0.06 * i,
            a = Math.sign(o * C - (y * C - x));
          ((n.style.transform = `translate3d(${((-a * (1 - r) * w) / 2).toFixed(2)}px,0,0) scale(${r})`),
            (n.style.opacity = String(1 - 0.55 * i)),
            (n.style.filter = i > 0.01 ? `blur(${(2 * i).toFixed(2)}px)` : ""));
        }));
      const o = y - x / C;
      (f.classList.toggle("is-dragging", !t && 0 !== x),
        _.forEach((t, e) => {
          const n = Math.min(1, Math.abs(e - o));
          t.firstChild.style.setProperty(
            "--pm-dot",
            (0.6 - (0.6 - 0.2) * n).toFixed(3),
          );
        }));
    }
    function I(t) {
      const e = Math.max(0, Math.min(v.length - 1, t));
      (e !== y &&
        (function (t) {
          ($[t].forEach((t) => {
            (t.classList.remove("is-open"),
              t
                .querySelector(".am-pm__head")
                .setAttribute("aria-expanded", "false"));
          }),
            B(t));
        })(y),
        (y = e),
        (x = 0),
        v.forEach((t, e) => {
          const n = e === y;
          (t.setAttribute("aria-hidden", String(!n)),
            t.querySelectorAll("a,button").forEach((t) => {
              t.tabIndex = n ? 0 : -1;
            }),
            _[e].setAttribute("aria-selected", String(n)));
        }),
        (b[y] && !b[y].gl && (b[y].init(), b[y].draw())),
        F(!0),
        T());
    }
    function T() {
      b.forEach((t, e) => {
        if (e === y && k && !document.hidden) {
          if (!t.gl) {
            t.init();
            t.draw();
          }
          t.play();
        } else {
          t.pause();
        }
      });
    }
    let D = null,
      H = !1,
      O = !1,
      j = 0,
      W = 0,
      z = 0;
    (d.addEventListener("pointerdown", (t) => {
      ("mouse" === t.pointerType && 0 !== t.button) ||
        ((D = { x: t.clientX, y: t.clientY, id: t.pointerId }),
        (H = !1),
        (O = !1),
        (j = t.clientX),
        (W = t.timeStamp),
        (z = 0));
    }),
      d.addEventListener("pointermove", (t) => {
        if (!D || t.pointerId !== D.id) return;
        const e = t.clientX - D.x,
          n = t.clientY - D.y;
        if (!H) {
          if (Math.abs(n) > 4) return void (D = null);
          if (Math.abs(e) < 15 || Math.abs(e) <= 2 * Math.abs(n)) return;
          ((H = !0), (O = !0));
          try {
            d.setPointerCapture(t.pointerId);
          } catch (t) {}
        }
        const o = Math.max(1, t.timeStamp - W);
        ((z = ((t.clientX - j) / o) * 0.8 + 0.2 * z),
          (j = t.clientX),
          (W = t.timeStamp));
        let i = e;
        (((0 === y && i > 0) || (y === v.length - 1 && i < 0)) && (i *= 0.35),
          (x = i),
          F(!1));
      }),
      d.addEventListener("pointerup", (t) => {
        if (D && (!t || t.pointerId === D.id)) {
          if (H) {
            let t = y;
            (x < 0.2 * -C || z < -0.35
              ? (t = y + 1)
              : (x > 0.2 * C || z > 0.35) && (t = y - 1),
              I(t));
          }
          ((D = null), (H = !1));
        }
      }),
      d.addEventListener("pointercancel", (t) => {
        (D && H && ((x = 0), F(!0)), (D = null), (H = !1));
      }),
      d.addEventListener(
        "click",
        (t) => {
          if (O)
            return (t.preventDefault(), t.stopPropagation(), void (O = !1));
          const e = t.target.closest(".am-pm__card"),
            n = v.indexOf(e);
          if (n !== y) return (t.preventDefault(), void I(n));
          const o = t.target.closest(".am-pm__head");
          o &&
            (function (t, e) {
              ($[t].forEach((t, n) => {
                const o = n === e && !t.classList.contains("is-open");
                (t.classList.toggle("is-open", o),
                  t
                    .querySelector(".am-pm__head")
                    .setAttribute("aria-expanded", String(o)));
              }),
                B(t));
            })(n, $[n].indexOf(o.closest(".am-pm__item")));
        },
        !0,
      ),
      d.addEventListener("dragstart", (t) => t.preventDefault()),
      _.forEach((t, e) => t.addEventListener("click", () => I(e))),
      d.addEventListener("keydown", (t) => {
        ("ArrowRight" === t.key && (I(y + 1), t.preventDefault()),
          "ArrowLeft" === t.key && (I(y - 1), t.preventDefault()));
      }),
      document.addEventListener("visibilitychange", T));

      let hasTriggeredNear = false;
      let compileIdx = 0;
      const compileOrder = [0, 1, 2, 3, 4];

      function compileNextCard() {
        while (compileIdx < compileOrder.length && b[compileOrder[compileIdx]] && b[compileOrder[compileIdx]].gl) {
          compileIdx++;
        }
        if (compileIdx >= compileOrder.length) return;
        const cardIdx = compileOrder[compileIdx++];
        const card = b[cardIdx];
        if (card && !card.gl) {
          card.init();
          card.draw();
        }
        if (compileIdx < compileOrder.length) {
          if (typeof window.requestIdleCallback === "function") {
            window.requestIdleCallback(compileNextCard, { timeout: 150 });
          } else {
            requestAnimationFrame(() => setTimeout(compileNextCard, 16));
          }
        }
      }

      function startNearCompilation() {
        if (hasTriggeredNear) return;
        hasTriggeredNear = true;
        if (y !== 0) {
          const pos = compileOrder.indexOf(y);
          if (pos > -1) {
            compileOrder.splice(pos, 1);
            compileOrder.unshift(y);
          }
        }
        compileNextCard();
      }

      const nearObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0] && entries[0].isIntersecting) {
            startNearCompilation();
            nearObserver.disconnect();
          }
        },
        { rootMargin: "600px 0px 600px 0px" }
      );
      nearObserver.observe(d);
      if (t && t !== d) nearObserver.observe(t);

      new IntersectionObserver(
        ([entry]) => {
          k = entry && entry.isIntersecting;
          if (k) startNearCompilation();
          T();
        },
        { rootMargin: "100px 0px 100px 0px" }
      ).observe(d);

    let U = "";
    const Z = () => {
      const e = t.clientWidth,
        n = e + "x" + document.documentElement.clientWidth;
      e && d.offsetParent && n !== U && ((U = n), q());
    };
    (new ResizeObserver(Z).observe(t),
      window.addEventListener("resize", Z),
      v.forEach((t) => {
        const e = t.querySelector(".am-pm__img");
        e && !e.complete && e.addEventListener("load", q, { once: !0 });
      }),
      document.fonts && document.fonts.ready && document.fonts.ready.then(q),
      q(),
      I(0));
  }
  function u() {
    t.matches && document.querySelectorAll(".am-personas-wrapper").forEach(d);
  }
  const h = () => {
    (u(),
      t.addEventListener ? t.addEventListener("change", u) : t.addListener(u));
  };
  "loading" === document.readyState
    ? document.addEventListener("DOMContentLoaded", h)
    : h();
})();
