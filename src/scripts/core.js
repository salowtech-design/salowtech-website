/**
 * ============================================================================
 * Salowtech - Sovereign Software Platforms (Core Application Controller)
 * ============================================================================
 * 
 * TABLE OF CONTENTS:
 * ----------------------------------------------------------------------------
 * 01. Background & Roadmap Video Controllers (IntersectionObserver paused)
 * 02. 3D Perspective Card Tilt & Interactive Simulation Controller (Mouse + Matrix)
 * 03. Strategies Interactive Canvas & Stage Sequence (Step cards & tabs)
 * 03b. Amplemarket Personas Interactive Tabs Controller (Sellers, RevOps, Founders)
 * 04. Strategic Roadmap Numerical Counters (Staggered tick up)
 * 05. Work Showcase Continuous Marquee (Hardware accelerated horizontal stream)
 * 06. Promo Video Modal & Auto-Pause Observer
 * 07. FAQ Disclosure Accordion (Accessible WAI-ARIA expand/collapse)
 * 08. Brand Mark Staggered Reveal (Lettermark spring animation)
 * 09. Magnetic Buttons (GSAP Spring Physics)
 * 10. Smooth Inertia Scroll Engine & Navbar Morph Synchronizer
 * 11. Lead Intake Form Controller (reCAPTCHA v3 + honeypot anti-spam)
 * 12. Navigation Dropdowns (Desktop accessible flyout cards)
 * 12b. Mobile Hamburger Navigation Drawer Controller
 * 13. Salow AI Chatbot Widget Controller (Odoo Enterprise Design + Keyword Intent)
 * 14. Unified High-Performance Scroll Reveals Engine (120fps GPU Butter-Smooth)
 * 14b. Sticky Navbar Blur & Shadow Transition Controller
 * 15. Contacts / Get Started Section Interaction (Fireart Studio Spec)
 * 16. Upfront Continuous Hero Headline Cycler (No Scroll Required)
 * ============================================================================
 */

function initApp() {
  const safeInit = (initFn) => {
    try {
      if (typeof initFn === 'function') initFn();
    } catch (error) {
      console.error('[Salowtech] Module initialization failed', error);
    }
  };

  // Critical above-the-fold modules (run immediately on load)
  safeInit(initLeadForm, 'initLeadForm');
  safeInit(initPromoControls, 'initPromoControls');
  safeInit(initNavigationDropdowns, 'initNavigationDropdowns');
  safeInit(initMobileMenu, 'initMobileMenu');
  safeInit(initHeroHeadlineCycler, 'initHeroHeadlineCycler');
  safeInit(initContinuousAnimationPauser, 'initContinuousAnimationPauser');

  // Visibility observers must be ready before the first fast scroll, not after the idle queue.
  safeInit(initScrollReveals, 'initScrollReveals');

  // Hero video starts smoothly on user interaction or post-load idle (preserves instant poster LCP)
  if (typeof initHeroVideo === 'function') {
    let heroStarted = false;
    const startHero = () => {
      if (heroStarted) return;
      heroStarted = true;
      ['touchstart', 'pointerdown', 'scroll', 'mousemove'].forEach((evt) => {
        window.removeEventListener(evt, startHero);
      });
      initHeroVideo();
    };
    ['touchstart', 'pointerdown', 'scroll', 'mousemove'].forEach((evt) => {
      window.addEventListener(evt, startHero, { once: true, passive: true });
    });
    // Untouched fallback after paint & LCP have completely settled
    setTimeout(startHero, 8000);
  }

  // Yield between initializers so the first gesture never pays the whole startup cost.
  const idleQueue = [];
  let scheduled = false;
  function scheduleNext() {
    if (scheduled || !idleQueue.length) return;
    scheduled = true;
    const run = () => {
      scheduled = false;
      const task = idleQueue.shift();
      if (task) safeInit(task.fn, task.name);
      scheduleNext();
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 150 });
    else setTimeout(run, 0);
  }
  const deferInit = (fn, name) => { idleQueue.push({ fn, name }); scheduleNext(); };

  deferInit(initSmoothScroll, 'initSmoothScroll');
  deferInit(init3DTilt, 'init3DTilt');
  deferInit(initStrategiesStage, 'initStrategiesStage');
  deferInit(initPersonasTabs, 'initPersonasTabs');
  deferInit(initRoadmapCounters, 'initRoadmapCounters');
  deferInit(initShowcaseMarquee, 'initShowcaseMarquee');
  deferInit(initRoadmapVideo, 'initRoadmapVideo');
  deferInit(initPromoVideo, 'initPromoVideo');
  deferInit(initFaqAccordion, 'initFaqAccordion');
  deferInit(initBrandMark, 'initBrandMark');
  deferInit(initMagneticButtons, 'initMagneticButtons');
  deferInit(initContactsSection, 'initContactsSection');
  deferInit(initChatbotWidget, 'initChatbotWidget');

  deferInit(initAboutAnimations, 'initAboutAnimations');
  deferInit(initScrollWordReveal, 'initScrollWordReveal');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

/* --------------------------------------------------------------------------
   00. Continuous / Infinite CSS Animation Pauser
   Freezes off-screen CSS animations with one shared IntersectionObserver.
   Resumes animations seamlessly without restarting when entering viewport.
   -------------------------------------------------------------------------- */
function initContinuousAnimationPauser() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-anim-paused');
        entry.target.removeAttribute('data-anim-paused');
      } else {
        entry.target.classList.add('is-anim-paused');
        entry.target.setAttribute('data-anim-paused', 'true');
      }
    });
  }, {
    rootMargin: '200px 0px 200px 0px',
    threshold: 0
  });

  const targets = document.querySelectorAll(
    'section, header, footer, #videoPlayOverlay, .transmission-stage, [data-observe-anim]'
  );

  targets.forEach((target) => {
    const bounds = target.getBoundingClientRect();
    if (bounds.top > innerHeight + 200 || bounds.bottom < -200) target.classList.add('is-anim-paused');
    animObserver.observe(target);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      document.documentElement.classList.add('is-anim-paused');
    } else {
      document.documentElement.classList.remove('is-anim-paused');
    }
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   01. Background & Roadmap Video Controllers
   -------------------------------------------------------------------------- */
function initHeroVideo() {
  const video = document.querySelector('.hero__video');
  if (!video) return;

  // Hydrate video sources from data-src to start video streaming only after first paint / LCP
  let sourcesHydrated = false;
  video.querySelectorAll('source[data-src]').forEach((srcEl) => {
    srcEl.src = srcEl.dataset.src;
    srcEl.removeAttribute('data-src');
    sourcesHydrated = true;
  });
  if (sourcesHydrated) {
    video.load();
  }

  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;

  const attemptPlay = () => {
    try {
      const playPromise = video.play();
      if (playPromise?.catch) {
        playPromise.catch(() => {
          const unlock = () => {
            video.play().catch(() => { });
            ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
              window.removeEventListener(evt, unlock);
            });
          };
          ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
            window.addEventListener(evt, unlock, { passive: true });
          });
        });
      }
    } catch (e) { }
  };

  if (video.readyState >= 2) {
    attemptPlay();
  } else {
    video.addEventListener('canplay', attemptPlay, { once: true });
    attemptPlay();
  }

  // Pause background video when off-screen or tab hidden to preserve battery & CPU/GPU decoder
  if ('IntersectionObserver' in window) {
    let isIntersecting = true;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isIntersecting = entry.isIntersecting;
        if (isIntersecting && !document.hidden) {
          attemptPlay();
        } else {
          try {
            video.pause();
          } catch (_) { }
        }
      });
    }, {
      root: null,
      threshold: 0,
      rootMargin: '120px 0px 120px 0px'
    });
    observer.observe(video);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        try { video.pause(); } catch (_) { }
      } else if (isIntersecting) {
        attemptPlay();
      }
    });
  }
}

function initRoadmapVideo() {
  const video = document.querySelector('.roadmap-preview-video');
  if (!video) return;

  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;

  let isLoaded = false;
  const loadAndPlay = () => {
    if (!isLoaded) {
      isLoaded = true;
      const sources = video.querySelectorAll('source[data-src]');
      if (sources.length > 0) {
        sources.forEach((s) => {
          s.src = s.dataset.src;
          s.removeAttribute('data-src');
        });
        video.load();
      }
    }
    if (video.paused) {
      try {
        video.play()?.catch(() => { });
      } catch (e) { }
    }
  };

  const pauseVideo = () => {
    if (!video.paused) {
      try {
        video.pause();
      } catch (_) { }
    }
  };

  if ('IntersectionObserver' in window) {
    let isIntersecting = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isIntersecting = entry.isIntersecting;
        if (isIntersecting && !document.hidden) {
          loadAndPlay();
        } else {
          pauseVideo();
        }
      });
    }, { rootMargin: '300px 0px 300px 0px', threshold: 0 });
    observer.observe(video);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pauseVideo();
      } else if (isIntersecting) {
        loadAndPlay();
      }
    });
  }
}

/* --------------------------------------------------------------------------
   02. 3D Perspective Card Tilt & Interactive Simulation Controller
   -------------------------------------------------------------------------- */
function init3DTilt() {
  const stageWrapper = document.getElementById('tilt-stage-wrapper');
  if (!stageWrapper) return;

  const iframe = document.getElementById('simulationIframe');
  const tiltCard = stageWrapper.querySelector('.tilt-card');
  const tiltGlow = stageWrapper.querySelector('.tilt-glow');
  const stepCards = stageWrapper.querySelectorAll('.tilt-step-card');

  let isStageVisible = false;
  const sendIframeMsg = (msg) => {
    if (iframe?.contentWindow) {
      try {
        iframe.contentWindow.postMessage(msg, '*');
      } catch (e) { }
    }
  };

  const loadIframe = () => {
    if (iframe && !iframe.getAttribute('src') && iframe.dataset.src) {
      iframe.setAttribute('src', iframe.dataset.src);
    }
  };

  if (iframe) {
    iframe.addEventListener('load', () => {
      if (isStageVisible) {
        sendIframeMsg('play');
      } else {
        sendIframeMsg('pause');
      }
    });
  }

  window.addEventListener('message', (e) => {
    if (e.data === 'salowtech-promo-ready' || e.data?.type === 'salowtech-promo-ready') {
      if (isStageVisible) {
        sendIframeMsg('play');
      } else {
        sendIframeMsg('pause');
      }
    }
  });

  if (window.location.hash === '#platform' || window.location.hash === '#tilt-stage-wrapper') {
    loadIframe();
  }
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#platform' || window.location.hash === '#tilt-stage-wrapper') {
      loadIframe();
    }
  });

  if ('IntersectionObserver' in window) {
    const preloadObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadIframe();
          preloadObs.disconnect();
        }
      });
    }, { rootMargin: '0px 0px 0px 0px', threshold: 0 });
    preloadObs.observe(stageWrapper);

    const stageObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isStageVisible = entry.isIntersecting;
        if (isStageVisible) {
          loadIframe();
          sendIframeMsg('play');
        } else {
          sendIframeMsg('pause');
        }
      });
    }, { rootMargin: '0px 0px 0px 0px', threshold: 0 });
    stageObs.observe(stageWrapper);
  } else {
    loadIframe();
    isStageVisible = true;
    sendIframeMsg('play');
  }

  if (!tiltCard) return;

  // On mobile (< 768px) or reduced-motion, immediately settle cards for instant readability
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 768) {
    tiltCard.style.transform = 'none';
    if (tiltGlow) tiltGlow.style.opacity = '0.5';
    stepCards.forEach((c) => {
      c.style.transform = 'none';
      c.style.opacity = '1';
    });
    return;
  }

  let stageTop = 0;
  let windowHeight = window.innerHeight || 800;
  let isMobile = window.innerWidth < 768;

  function cacheMetrics() {
    const rect = stageWrapper.getBoundingClientRect();
    stageTop = rect.top + (window.pageYOffset || document.documentElement.scrollTop);
    windowHeight = window.innerHeight || document.documentElement.clientHeight;
    isMobile = window.innerWidth < 768;
  }
  cacheMetrics();
  window.addEventListener('resize', cacheMetrics, { passive: true });
  window.addEventListener('load', cacheMetrics, { passive: true });

  let lastSettledState = null;

  // KYU: getBoundingClientRect() ko scroll event par call karne se forced synchronous layout (layout thrashing) hota hai.
  // Isliye metrics ko resize/load par cache karte hain aur delta scrollY se progress calculate karte hain (zero reflow).
  function updateScrollTilt(scrollY) {
    const currentY = typeof scrollY === 'number' ? scrollY : (window.pageYOffset || document.documentElement.scrollTop || 0);

    // If nowhere near the section, skip entirely to prevent main thread work during hero scroll
    if (stageTop > 0 && Math.abs(stageTop - currentY) > windowHeight * 1.5) {
      return;
    }

    const rectTop = stageTop - currentY;

    const startY = windowHeight * 0.95;
    const endY = windowHeight * 0.20;
    const rawProgress = (startY - rectTop) / (startY - endY);
    const progress = Math.max(0, Math.min(1, rawProgress));

    if (progress <= 0.001) {
      if (lastSettledState === 'top') return;
      lastSettledState = 'top';
      tiltCard.style.transform = 'none';
      if (tiltGlow) tiltGlow.style.opacity = '0.3';
      stepCards.forEach((c) => {
        c.style.transform = 'translate3d(0, 20px, 0)';
        c.style.opacity = '0';
      });
      return;
    }

    if (progress >= 0.98) {
      if (lastSettledState === 'settled') return;
      lastSettledState = 'settled';
      tiltCard.style.transform = 'none';
      if (tiltGlow) tiltGlow.style.opacity = '0.6';
      stepCards.forEach((c) => {
        c.style.transform = 'none';
        c.style.opacity = '1';
      });
      return;
    }

    lastSettledState = 'animating';
    tiltCard.style.transform = 'none';

    if (stepCards.length > 0) {
      stepCards.forEach((card, index) => {
        const stepStart = 0.35 + index * 0.12;
        const stepEnd = Math.min(1.0, stepStart + 0.38);
        const stepRaw = (progress - stepStart) / (stepEnd - stepStart);
        const stepProgress = Math.max(0, Math.min(1, stepRaw));

        if (stepProgress >= 0.98) {
          card.style.transform = 'none';
          card.style.opacity = '1';
        } else {
          const stepEase = 1 - Math.pow(1 - stepProgress, 3);
          const cardY = 20 * (1 - stepEase);
          card.style.transform = `translate3d(0, ${cardY.toFixed(1)}px, 0)`;
          card.style.opacity = stepEase.toFixed(2);
        }
      });
    }
  }

  window.updateScrollTiltEngine = updateScrollTilt;
  window.cacheTiltMetrics = cacheMetrics;
  updateScrollTilt(window.pageYOffset || document.documentElement.scrollTop);
}


/* --------------------------------------------------------------------------
   03b. Amplemarket Personas Interactive Tabs Controller
   -------------------------------------------------------------------------- */
function initPersonasTabs() {
  const container = document.querySelector('.am-personas-content');
  if (!container) return;

  const tabs = container.querySelectorAll('.am-personas-tab');
  const panes = container.querySelectorAll('.am-personas-tabs-content-wrapper');

  tabs.forEach((tab) => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const tabTarget = tab.getAttribute('data-w-tab');
      if (!tabTarget) return;

      // Update tab active states
      tabs.forEach((t) => {
        const isActive = (t === tab);
        t.classList.toggle('w--current', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        if (isActive) {
          t.removeAttribute('tabindex');
        } else {
          t.setAttribute('tabindex', '-1');
        }
      });

      // Update pane visibility & smooth opacity transition
      panes.forEach((pane) => {
        const isMatch = (pane.getAttribute('data-w-tab') === tabTarget);
        pane.classList.toggle('w--tab-active', isMatch);
        pane.style.opacity = isMatch ? '1' : '0';
        pane.style.transition = isMatch ? 'all, opacity 300ms cubic-bezier(0.23, 1, 0.32, 1)' : 'none';
      });
    });
  });
}

/* --------------------------------------------------------------------------
   03. Strategies Interactive Canvas & Stage Sequence
   -------------------------------------------------------------------------- */
function initStrategiesStage() {
  const section = document.getElementById('strat');
  if (!section) return;

  const stage = section.querySelector('#stage');
  const frame = section.querySelector('#fr');
  const cursor = section.querySelector('#cur');
  if (!stage || !frame || !cursor) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width:760px)').matches;

  let running = false;
  let waiters = [];
  let started = false;
  let inView = false;

  const until = () => (running ? Promise.resolve() : new Promise((r) => waiters.push(r)));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)).then(until);
  const setRun = (v) => {
    running = v;
    if (stage) stage.classList.toggle('paused', !v);
    if (v) {
      const pending = waiters;
      waiters = [];
      pending.forEach((r) => r());
    }
  };

  const rnd = (a) => a + Math.random() * a * 0.6;
  async function type(el, t, ms) {
    for (let i = 1; i <= t.length; i++) {
      el.textContent = t.slice(0, i);
      await sleep(rnd(ms));
    }
  }
  async function erase(el, ms) {
    let t = el.textContent;
    while (t.length) {
      t = t.slice(0, -1);
      el.textContent = t;
      await sleep(ms);
    }
  }

  const iconTag = (c, p) => `<span class="ri" style="background:${c}"><svg viewBox="0 0 24 24">${p}</svg></span>`;
  const avatarTag = (n, c) => `<span class="ci" style="background:${c}">${n.split(' ').map((w) => w[0]).join('')}</span>`;

  const SERVICES_LIST = [
    ['SEO & AI SEO', '#7D3024', '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'],
    ['Social Media Marketing', '#4C8A66', '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>'],
    ['search providers Ads Management', '#D69A2D', '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'],
    ['Content Marketing', '#B5654A', '<path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/>'],
    ['AI Powered Marketing', '#5B6FA8', '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>'],
    ['Analytics & Reporting', '#2C7F86', '<path d="M4 20h16M7 20v-6M12 20V6M17 20v-9"/>']
  ];
  const DOC_PATH = '<path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/>';

  const MODES = [
    { p: '/', ph: 'Search for a service…', q: 'ma', crumbs: ['Reports / Social / Engagement', 'Settings / search providers Ads / Connected accounts'], items: SERVICES_LIST.map((s) => ({ t: s[0], i: iconTag(s[1], s[2]) })), chip: 1 },
    { p: '@', ph: 'Search for a client…', q: 'me', items: [['Aarav Mehta', 'aarav@brightpath.app', '#7D3024'], ['Meera Nair', 'meera@northfield.co', '#4C8A66'], ['Kabir Rao', 'kabir@topranker.in', '#5B6FA8'], ['Isha Verma', 'isha@sacredjourneys.in', '#D69A2D']].map((c) => ({ t: c[0], s: c[1], i: avatarTag(c[0], c[2]) })), chip: 1 },
    { p: '?', ph: 'Search for an article…', q: 'seo', items: ['How AI search is changing SEO', 'search providers Ads for Indian SMEs', 'CRM vs ERP: what you need', 'Local SEO playbook for SMEs', 'Messaging lead funnels'].map((t) => ({ t: t, i: iconTag('#B9A78F', DOC_PATH) })), chip: 1 },
    { p: '#', ph: 'Search for a channel…', q: 'ge', head: 'RECENT', items: ['seo-team', 'ads-alerts', 'general', 'content-calendar'].map((t, k) => ({ t: t, i: avatarTag('#', ['#7D3024', '#D69A2D', '#4C8A66', '#5B6FA8'][k]) })) }
  ];

  const prefixEl = section.querySelector('#pp');
  const queryEl = section.querySelector('#pq');
  const placeholderEl = section.querySelector('#pph');
  const panelInner = section.querySelector('#pin');
  const panelBody = section.querySelector('#pbody');

  function highlightMatch(text, query) {
    const idx = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
    return idx < 0 ? text : text.slice(0, idx) + '<b>' + text.slice(idx, idx + query.length) + '</b>' + text.slice(idx + query.length);
  }

  function renderPalette(mode, query) {
    if (!panelInner || !panelBody) return;
    const list = query ? mode.items.filter((it) => it.t.toLowerCase().includes(query.toLowerCase())) : mode.items;
    let html = '';
    const sliceList = list.slice(0, 4);
    if (mode.head) html += `<div class="rh">${mode.head}</div>`;
    sliceList.forEach((it, i) => {
      html += `<div class="pr${i ? '' : ' on'}" style="--i:${i}">${it.i}<span>${highlightMatch(it.t, query)}${it.s ? `<small>${it.s}</small>` : ''}</span>${i || !mode.chip ? '' : '<em><u>CTRL</u> + <u>&#9166;</u> new tab</em>'}</div>`;
    });
    if (query && mode.crumbs) {
      html += `<div class="sub">${mode.crumbs.map((c) => `<span>${highlightMatch(c, query)}</span>`).join('')}</div>`;
    }
    panelInner.innerHTML = html;
    panelBody.style.height = `${panelInner.offsetHeight}px`;
  }

  function showMode(mode) {
    if (!prefixEl || !placeholderEl || !queryEl) return;
    prefixEl.textContent = mode.p;
    placeholderEl.textContent = mode.ph;
    queryEl.textContent = '';
    renderPalette(mode, '');
  }

  async function paletteLoop() {
    for (let k = 0; ; k = (k + 1) % MODES.length) {
      const mode = MODES[k];
      if (panelInner) panelInner.classList.add('sw');
      await sleep(200);
      showMode(mode);
      if (panelInner) panelInner.classList.remove('sw');
      await sleep(2300);
      for (let i = 1; i <= mode.q.length; i++) {
        if (queryEl) queryEl.textContent = mode.q.slice(0, i);
        renderPalette(mode, queryEl ? queryEl.textContent : '');
        await sleep(rnd(260));
      }
      await sleep(3000);
      if (queryEl) await erase(queryEl, 70);
    }
  }

  const chatBox = section.querySelector('#cb');
  const inputEl = section.querySelector('#inpt');
  const inputBox = section.querySelector('#inp');

  function appendChatMsg(html) {
    const wrap = document.createElement('div');
    wrap.innerHTML = html;
    const node = wrap.firstChild;
    chatBox?.appendChild(node);
    return node;
  }

  const CHART_HTML = '<div class="chart"><div class="cbars"><s style="--h:36%;--i:0"></s><s style="--h:50%;--i:1"></s><s style="--h:44%;--i:2"></s><s style="--h:72%;--i:3"></s><s style="--h:100%;--i:4"></s></div><div class="cx"><span>W1</span><span>W2</span><span>W3</span><span>W4</span><span>W5</span></div></div>';
  const Q1 = 'Which channel brought the most leads this month?';
  const A1 = 'Organic search: 312 leads, up 27% on last month. search providers Ads followed with 188 leads at ₹142 each.';
  const Q2 = 'Show me leads per week as a graph.';
  const A2 = 'Here is the weekly trend. Leads have grown for five weeks in a row.';

  async function simulateUserAsk(text, timestamp) {
    if (!inputBox || !inputEl) return;
    inputBox.classList.add('foc');
    await sleep(400);
    await type(inputEl, text, 42);
    await sleep(380);
    inputBox.classList.add('snd');
    inputEl.textContent = '';
    appendChatMsg(`<div class="msg u"><small>${timestamp}<span class="ava">A</span></small><div class="bub">${text}</div></div>`);
    await sleep(260);
    inputBox.classList.remove('snd', 'foc');
    await sleep(350);
  }

  async function simulateAiAnswer(text, timestamp, withChart) {
    const thinkingNode = appendChatMsg('<div class="msg a"><small><span class="logo mini"></span><b>Salowtech AI</b></small><div class="think">Thinking<i>.</i><i>.</i><i>.</i></div></div>');
    await sleep(1600);
    thinkingNode?.remove();

    const answerNode = appendChatMsg(`<div class="msg a"><small><span class="logo mini"></span><b>Salowtech AI</b> &middot; ${timestamp}</small><div class="bub"></div></div>`);
    const bubble = answerNode?.querySelector('.bub');
    const words = text.split(' ');
    for (let i = 1; i <= words.length; i++) {
      if (bubble) bubble.textContent = words.slice(0, i).join(' ');
      await sleep(rnd(55));
    }
    if (withChart && bubble) {
      bubble.insertAdjacentHTML('beforeend', CHART_HTML);
      await sleep(80);
      bubble.querySelector('.chart')?.classList.add('go');
    }
    await sleep(300);
  }

  async function chatLoop() {
    for (; ;) {
      if (!chatBox) break;
      chatBox.innerHTML = '';
      chatBox.classList.remove('out');
      await sleep(1400);
      await simulateUserAsk(Q1, '10:26 AM');
      await simulateAiAnswer(A1, '10:26 AM');
      await sleep(1500);
      await simulateUserAsk(Q2, '10:27 AM');
      await simulateAiAnswer(A2, '10:27 AM', true);
      await sleep(5200);
      chatBox.classList.add('out');
      await sleep(700);
    }
  }

  let cursorX = 0;
  let cursorY = 0;
  const rows = Array.from(section.querySelectorAll('.row'));
  const count1 = section.querySelector('#n1');
  const count2 = section.querySelector('#n2');
  const bar1 = section.querySelector('#b1');
  const bar2 = section.querySelector('#b2');

  function getRelativeCoord(el, factorX, factorY) {
    if (!el || !frame) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    return { x: r.left - f.left + r.width * factorX, y: r.top - f.top + r.height * factorY };
  }

  function moveCursor(x, y, ms) {
    cursorX = x;
    cursorY = y;
    if (cursor) {
      cursor.style.setProperty('--t', `${ms}ms`);
      cursor.style.transform = `translate(${x}px,${y}px)`;
    }
  }

  function goToElement(el, factorX, factorY, ms) {
    if (!el || !frame) return sleep(ms);
    const p = getRelativeCoord(el, factorX, factorY);
    moveCursor(p.x, p.y, ms);
    return sleep(ms + 80);
  }

  async function clickAnimation() {
    if (!cursor || !frame) return;
    cursor.classList.add('dn');
    const ripple = document.createElement('i');
    ripple.className = 'rip';
    ripple.style.left = `${cursorX}px`;
    ripple.style.top = `${cursorY}px`;
    frame.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
    await sleep(170);
    cursor.classList.remove('dn');
    await sleep(120);
  }

  function setRowHover(index) {
    rows.forEach((r, k) => r.classList.toggle('hov', k === index));
  }

  function updateCounts(a, b) {
    if (!count1 || !count2 || !bar1 || !bar2) return;
    [[count1, a], [count2, b]].forEach(([el, val]) => {
      el.textContent = val;
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
    });
    bar1.style.transform = `scaleX(${a / 6})`;
    bar2.style.transform = `scaleX(${b / 6})`;
  }

  async function dragSimulation() {
    const card = section.querySelector('#drag');
    const slot = section.querySelector('#slot');
    if (!card || !slot || !card.offsetParent) return;

    await goToElement(card, 0.4, 0.3, 1200);
    await clickAnimation();
    const cardRect = card.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const dx = slotRect.left - cardRect.left;
    const dy = slotRect.top - cardRect.top;

    card.classList.add('lift');
    card.style.transition = 'transform 1.1s cubic-bezier(.45,.05,.2,1), box-shadow .3s';
    card.style.transform = `translate(${dx}px,${dy}px) rotate(1.6deg) scale(1.03)`;
    moveCursor(cursorX + dx, cursorY + dy, 1100);
    await sleep(1180);

    card.style.transform = `translate(${dx}px,${dy}px)`;
    card.classList.remove('lift');
    slot.style.opacity = '0';
    updateCounts(2, 4);
    await clickAnimation();
    await sleep(2600);

    card.style.transition = 'opacity .4s';
    card.style.opacity = '0';
    await sleep(450);
    card.style.transition = 'none';
    card.style.transform = '';
    slot.style.opacity = '1';
    updateCounts(3, 3);
    void card.offsetWidth;
    card.style.transition = 'opacity .5s';
    card.style.opacity = '1';
    await sleep(500);
  }

  async function cursorLoop() {
    if (!frame || !cursor) return;
    const f = frame.getBoundingClientRect();
    moveCursor(f.width * 0.3, f.height * 0.2, 10);
    cursor.classList.add('show');
    await sleep(900);
    for (; ;) {
      if (rows[2]) { await goToElement(rows[2], 0.62, 0.5, 1300); setRowHover(2); await sleep(900); }
      if (rows[4]) { await goToElement(rows[4], 0.6, 0.5, 900); setRowHover(4); await sleep(800); }
      if (section.querySelector('#pin')) { await goToElement(section.querySelector('#pin'), 0.5, 0.25, 1300); await sleep(1600); }
      await dragSimulation();
      await sleep(900);
      if (section.querySelector('#inp')) { await goToElement(section.querySelector('#inp'), 0.45, 0.5, 1300); await clickAnimation(); await sleep(1500); }
      if (rows[0]) { await goToElement(rows[0], 0.55, 0.5, 1500); setRowHover(0); await sleep(1000); }
    }
  }

  function staticFrame() {
    showMode(MODES[0]);
    if (chatBox) {
      chatBox.innerHTML = `
        <div class="msg u"><small>10:26 AM<span class="ava">A</span></small><div class="bub">${Q1}</div></div>
        <div class="msg a"><small><span class="logo mini"></span><b>Salowtech AI</b> &middot; 10:26 AM</small><div class="bub">${A1}</div></div>
        <div class="msg u"><small>10:27 AM<span class="ava">A</span></small><div class="bub">${Q2}</div></div>
        <div class="msg a"><small><span class="logo mini"></span><b>Salowtech AI</b> &middot; 10:27 AM</small><div class="bub">${A2}${CHART_HTML}</div></div>
      `;
      chatBox.querySelector('.chart')?.classList.add('go');
    }
  }

  function start() {
    if (started) return;
    started = true;
    if (reduceMotion) return;
    paletteLoop();
    chatLoop();
    if (!isMobile) cursorLoop();
  }

  function syncVisibility() {
    setRun(inView && !document.hidden && !reduceMotion);
  }

  showMode(MODES[0]);
  if (reduceMotion) staticFrame();
  document.addEventListener('visibilitychange', syncVisibility);

  if ('IntersectionObserver' in window && stage) {
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) {
        section.classList.add('in');
        start();
      }
      syncVisibility();
    }, { threshold: 0.15 }).observe(stage);

    const headEl = section.querySelector('.head');
    if (headEl) {
      new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) {
          section.classList.add('in');
          start();
          obs.disconnect();
        }
      }, { threshold: 0.2 }).observe(headEl);
    }
  } else {
    inView = true;
    section.classList.add('in');
    start();
    syncVisibility();
  }
}

/* --------------------------------------------------------------------------
   04. Strategic Roadmap Numerical Counters
   -------------------------------------------------------------------------- */
function initRoadmapCounters() {
  const countEls = document.querySelectorAll('.cnt[data-to]');
  if (countEls.length === 0) return;

  const formatNumber = (el, val) => {
    const dec = +el.dataset.dec || 0;
    let txt = dec ? val.toFixed(dec) : Math.round(val);
    if (el.dataset.sep) txt = Number(txt).toLocaleString('en-US');
    el.textContent = (el.dataset.pre || '') + txt + (el.dataset.suf || '');
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    countEls.forEach((el) => formatNumber(el, +el.dataset.to));
    return;
  }

  const counterFrames = new WeakMap();
  const animateElement = (el) => {
    cancelAnimationFrame(counterFrames.get(el));
    const target = +el.dataset.to;
    const startTime = performance.now();
    const duration = 2400;

    const frame = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      formatNumber(el, target * easeOutCubic);
      if (progress < 1) counterFrames.set(el, requestAnimationFrame(frame));
      else counterFrames.delete(el);
    };
    counterFrames.set(el, requestAnimationFrame(frame));
  };

  countEls.forEach(el => observeReplayReveal(el, () => animateElement(el), () => {
    cancelAnimationFrame(counterFrames.get(el));
    counterFrames.delete(el);
    formatNumber(el, 0);
  }));
}

/* --------------------------------------------------------------------------
   05. Work Showcase Continuous Marquee
   -------------------------------------------------------------------------- */
function initShowcaseMarquee() {
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mediaQuery && mediaQuery.matches) return;

  const showcase = document.getElementById('showcase-work');
  if (showcase) {
    const rows = showcase.querySelectorAll('.work-row');
    rows.forEach((row) => {
      if (!row.dataset.duplicated) {
        row.innerHTML += row.innerHTML;
        row.dataset.duplicated = 'true';
      }
    });

    // Mobile touch interaction: pause when touched, resume when released
    showcase.addEventListener('touchstart', () => {
      rows.forEach((r) => r.classList.add('is-paused'));
    }, { passive: true });

    showcase.addEventListener('touchend', () => {
      rows.forEach((r) => r.classList.remove('is-paused'));
    }, { passive: true });

    showcase.addEventListener('touchcancel', () => {
      rows.forEach((r) => r.classList.remove('is-paused'));
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const state = entry.isIntersecting ? 'running' : 'paused';
          rows.forEach((r) => (r.style.animationPlayState = state));
        });
      }, { rootMargin: '200px 0px 200px 0px' });
      observer.observe(showcase);
    }
  }

  // Optimize other marquee sliders on About and Testimonials pages
  const otherMarquees = document.querySelectorAll('.about-culture-values__sliders_wrap, .client-reviews-marquee-wrap');
  otherMarquees.forEach((mWrap) => {
    const tracks = mWrap.querySelectorAll('.about-culture-values__track--left, .about-culture-values__track--right, .client-reviews-track-marquee, .marquee-track-horizontal, .marquee-track-reverse');
    if ('IntersectionObserver' in window && tracks.length > 0) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const state = entry.isIntersecting ? 'running' : 'paused';
          tracks.forEach((t) => (t.style.animationPlayState = state));
        });
      }, { rootMargin: '200px 0px 200px 0px' });
      obs.observe(mWrap);
    }
  });
}

/* --------------------------------------------------------------------------
   06. Promo Video Modal & Auto-Pause Observer
   -------------------------------------------------------------------------- */
let wasPlayingBeforeScroll = false;

function startPromoVideo() {
  const video = document.getElementById('salowtechPromoVideo');
  const overlay = document.getElementById('videoPlayOverlay');
  const label = document.getElementById('videoPlayLabel');
  if (!video) return;

  if (video.paused) {
    video.play()?.then(() => {
      overlay?.classList.add('opacity-0', 'pointer-events-none');
      overlay?.classList.remove('opacity-100');
      if (label) label.textContent = 'Pause Platform Film';
      video.setAttribute('controls', 'true');
    }).catch(() => { });
  } else {
    video.pause();
    overlay?.classList.remove('opacity-0', 'pointer-events-none');
    overlay?.classList.add('opacity-100');
    if (label) label.textContent = 'Watch Platform Film';
    video.removeAttribute('controls');
  }
}
window.startPromoVideo = startPromoVideo;

function initPromoControls() {
  const overlay = document.getElementById('videoPlayOverlay');
  if (!overlay || overlay._promoControlsBound) return;
  overlay._promoControlsBound = true;
  overlay.addEventListener('click', startPromoVideo);
  overlay.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      startPromoVideo();
    }
  });
}


// Testimonial Modal Open / Close Controller with Lenis scroll lock
window.openSubmitTestimonialModal = function () {
  const modal = document.getElementById('submit-testimonial-modal');
  if (modal) {
    modal.classList.remove('hidden');
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }
  }
};

window.closeSubmitTestimonialModal = function () {
  const modal = document.getElementById('submit-testimonial-modal');
  if (modal) {
    modal.classList.add('hidden');
    if (window.lenis && typeof window.lenis.start === 'function') {
      window.lenis.start();
    }
  }
};

function initPromoVideo() {
  const video = document.getElementById('salowtechPromoVideo');
  const overlay = document.getElementById('videoPlayOverlay');
  const label = document.getElementById('videoPlayLabel');
  if (!video) return;

  video.addEventListener('ended', () => {
    overlay?.classList.remove('opacity-0', 'pointer-events-none');
    overlay?.classList.add('opacity-100');
    if (label) label.textContent = 'Replay Platform Film';
    video.removeAttribute('controls');
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && !video.paused) {
          wasPlayingBeforeScroll = true;
          video.pause();
          overlay?.classList.remove('opacity-0', 'pointer-events-none');
          overlay?.classList.add('opacity-100');
        } else if (entry.isIntersecting && wasPlayingBeforeScroll) {
          video.play()?.then(() => {
            wasPlayingBeforeScroll = false;
            overlay?.classList.add('opacity-0', 'pointer-events-none');
            overlay?.classList.remove('opacity-100');
            if (label) label.textContent = 'Pause Platform Film';
            video.setAttribute('controls', 'true');
          }).catch(() => {
            wasPlayingBeforeScroll = false;
          });
        }
      });
    }, { threshold: 0.25 });
    observer.observe(video);
  }
}

/* --------------------------------------------------------------------------
   07. FAQ Disclosure Accordion
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const faqSections = document.querySelectorAll('#faq-section, .faq, [data-purpose="faq-section"]');
  if (!faqSections.length) return;

  faqSections.forEach((faqSection) => {
    const items = faqSection.querySelectorAll('.q');
    items.forEach((item) => {
      const btn = item.querySelector('button');
      if (!btn || btn.dataset.faqInitialized) return;
      btn.dataset.faqInitialized = 'true';

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const willOpen = !item.classList.contains('open');
        items.forEach((other) => {
          other.classList.remove('open');
          other.querySelector('button')?.setAttribute('aria-expanded', 'false');
        });

        if (willOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   08. Brand Mark Staggered Reveal
   -------------------------------------------------------------------------- */
function initBrandMark() {
  const mark = document.getElementById('mark');
  if (!mark) return;

  if (!('IntersectionObserver' in window)) {
    mark.classList.add('in');
    return;
  }

  const rect = mark.getBoundingClientRect();
  if (rect.top < window.innerHeight) {
    mark.classList.add('in');
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      mark.classList.add('in');
      observer.disconnect();
    }
  }, { threshold: 0.05 });
  observer.observe(mark);
}

/* --------------------------------------------------------------------------
   09. Magnetic Buttons (GSAP Spring Physics)
   -------------------------------------------------------------------------- */
function initMagneticButtons() {
  if (typeof gsap === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 768) return;

  const magneticWraps = document.querySelectorAll('[data-magnetic]');
  magneticWraps.forEach((wrap) => {
    if (wrap.dataset.magneticReady === 'true') return;
    wrap.dataset.magneticReady = 'true';
    const target = wrap.querySelector('.magnetic-target') || wrap;
    const iconBox = wrap.querySelector('.magnetic-icon-box');
    const textBox = wrap.querySelector('.magnetic-text-box');
    const strength = parseFloat(wrap.dataset.strength) || 0.6;

    const xTo = gsap.quickTo(target, 'x', { duration: 1, ease: 'elastic.out(1, 0.3)' });
    const yTo = gsap.quickTo(target, 'y', { duration: 1, ease: 'elastic.out(1, 0.3)' });
    const iconXTo = iconBox ? gsap.quickTo(iconBox, 'x', { duration: 1.15, ease: 'elastic.out(1, 0.28)' }) : null;
    const iconYTo = iconBox ? gsap.quickTo(iconBox, 'y', { duration: 1.15, ease: 'elastic.out(1, 0.28)' }) : null;
    const textXTo = textBox ? gsap.quickTo(textBox, 'x', { duration: 1, ease: 'elastic.out(1, 0.35)' }) : null;
    const textYTo = textBox ? gsap.quickTo(textBox, 'y', { duration: 1, ease: 'elastic.out(1, 0.35)' }) : null;

    let rect = null;

    wrap.addEventListener('mouseenter', () => {
      rect = wrap.getBoundingClientRect();
    }, { passive: true });

    wrap.addEventListener('mousemove', (e) => {
      if (!rect) rect = wrap.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const y = (e.clientY - (rect.top + rect.height / 2)) * strength;

      xTo(x);
      yTo(y);
      if (iconXTo && iconYTo) {
        iconXTo(x * 0.45);
        iconYTo(y * 0.45);
      }
      if (textXTo && textYTo) {
        textXTo(x * 0.15);
        textYTo(y * 0.15);
      }
    }, { passive: true });

    wrap.addEventListener('mouseleave', () => {
      rect = null;
      xTo(0);
      yTo(0);
      if (iconXTo && iconYTo) {
        iconXTo(0);
        iconYTo(0);
      }
      if (textXTo && textYTo) {
        textXTo(0);
        textYTo(0);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   10. Smooth Inertia Scroll Engine & Navbar Morph Synchronizer
   -------------------------------------------------------------------------- */
function initSmoothScroll() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Lenis instance is managed centrally by Layout.astro on user interaction
  const lenis = window.lenis || null;

  // KYU: data-lenis-prevent attribute inner scroll containers (chatbot, drawers, modals) me local scroll ko lock
  // karta hai taaki modal ke andar scroll karne par background page Lenis scroll hijack na kare.
  // Ensure all inner scroll containers prevent Lenis from hijacking their local scroll
  const preventScrollIds = [
    'chatbot-messages', 'chatbot-window', 'chatbot-emoji-picker',
    'mobile-menu-drawer', 'services-dropdown-panel', 'company-dropdown-panel',
    'submit-testimonial-modal', 'nx-sheet-modal', 'nx-sheet-panel-el'
  ];
  preventScrollIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el && !el.hasAttribute('data-lenis-prevent')) {
      el.setAttribute('data-lenis-prevent', 'true');
    }
  });

  // Smooth internal anchor jump handler with dynamic navbar offset & subpage fallback
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const hash = this.getAttribute('href');
      if (!hash || hash === '#' || hash === '#!') return;

      let target = document.querySelector(hash);
      if (!target && hash === '#lead-capture') {
        // Fallback for subpages where quote form has data-purpose or contact form exists
        target = document.querySelector('[data-purpose="quote-form"]') || document.getElementById('contact-form') || document.querySelector('.quote-card');
        if (!target) {
          // Navigate to homepage lead capture section
          window.location.href = '/#lead-capture';
          return;
        }
      }

      if (target) {
        e.preventDefault();
        const header = document.getElementById('site-header');
        const offset = header ? -(header.offsetHeight + 18) : -80;

        if (window.lenis) {
          window.lenis.scrollTo(target, { offset, duration: 1.0 });
        } else {
          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }

        // Auto close mobile menu drawer if open
        const drawer = document.getElementById('mobile-menu-drawer');
        if (drawer && drawer.classList.contains('is-open')) {
          const btn = document.getElementById('mobile-menu-btn');
          if (btn) btn.click();
        }
      }
    });
  });

  const header = document.getElementById('site-header');
  let isScrolled = false;

  function updateNavbar(scrollY) {
    if (!header) return;
    const y = typeof scrollY === 'number' ? scrollY : 0;
    const shouldBeScrolled = isScrolled ? y > 18 : y > 40;
    if (shouldBeScrolled !== isScrolled) {
      isScrolled = shouldBeScrolled;
      header.classList.toggle('is-scrolled', isScrolled);
      header.classList.toggle('navbar-scrolled', isScrolled);
    }
  }

  const backToTopBtn = document.getElementById('back-to-top-btn');
  let isBackToTopVisible = false;

  function updateBackToTop(scrollY) {
    if (!backToTopBtn) return;
    const y = typeof scrollY === 'number' ? scrollY : 0;
    const shouldShow = y > 400;
    if (shouldShow !== isBackToTopVisible) {
      isBackToTopVisible = shouldShow;
      if (isBackToTopVisible) {
        backToTopBtn.classList.remove('hidden');
        requestAnimationFrame(() => {
          backToTopBtn.classList.remove('opacity-0', 'translate-y-2');
        });
      } else {
        backToTopBtn.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => {
          if (!isBackToTopVisible && backToTopBtn.classList.contains('opacity-0')) {
            backToTopBtn.classList.add('hidden');
          }
        }, 300);
      }
    }
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(0, { duration: 0.8 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // If Lenis is active, let Lenis drive scroll updates with zero layout thrashing
  if (lenis) {
    lenis.on('scroll', (e) => {
      updateNavbar(e.scroll);
      updateBackToTop(e.scroll);
      if (window.updateScrollTiltEngine) window.updateScrollTiltEngine(e.scroll);
    });
  } else {
    let scrollTicking = false;
    window.addEventListener('scroll', () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          const y = window.pageYOffset || document.documentElement.scrollTop || 0;
          updateNavbar(y);
          updateBackToTop(y);
          if (window.updateScrollTiltEngine) window.updateScrollTiltEngine(y);
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    }, { passive: true });
  }

  // Initial synchronous update on mount for instant visual accuracy
  const initialY = window.pageYOffset || document.documentElement.scrollTop || 0;
  updateNavbar(initialY);
  updateBackToTop(initialY);
}

/* --------------------------------------------------------------------------
   11. Lead Intake Form Controller
   -------------------------------------------------------------------------- */
function initLeadForm() {
  const forms = document.querySelectorAll('form[data-salow-lead-form], #lead-intake-form, #lead-capture form, form[data-purpose="quote-form"], #architecture-consultation-form, .contacts__form');
  forms.forEach(form => {
    const hasPhone = form.querySelector('input[type="tel"], input[name="phone"], input[id*="phone"], input[placeholder*="Phone" i]');
    const isQuoteOrContact = form.hasAttribute('data-salow-lead-form') || form.id === 'lead-intake-form' || form.getAttribute('data-purpose') === 'quote-form' || form.classList.contains('contacts__form');
    if ((hasPhone || isQuoteOrContact) && !form.hasAttribute('onsubmit') && !form._leadBound) {
      form._leadBound = true;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        window.handleQuoteFormSubmit(form);
      });
    }
  });
}

/* --------------------------------------------------------------------------
   12. Navigation Dropdowns (DRY Controller)
   -------------------------------------------------------------------------- */
function initNavigationDropdowns() {
  function setupDropdown(triggerId, menuId, otherTriggerId, otherMenuId) {
    const trigger = document.getElementById(triggerId);
    const menu = document.getElementById(menuId);
    if (!trigger || !menu) return;

    const openMenu = () => {
      if (otherMenuId && otherTriggerId) {
        const otherMenu = document.getElementById(otherMenuId);
        const otherTrigger = document.getElementById(otherTriggerId);
        if (otherMenu?.classList.contains('is-open')) {
          otherMenu.classList.remove('is-open', '!opacity-100', '!pointer-events-auto', '!translate-y-0');
          otherTrigger?.setAttribute('aria-expanded', 'false');
          otherTrigger?.querySelector('svg')?.classList.remove('rotate-180');
        }
      }
      menu.classList.add('is-open', '!opacity-100', '!pointer-events-auto', '!translate-y-0');
      trigger.setAttribute('aria-expanded', 'true');
      trigger.querySelector('svg')?.classList.add('rotate-180');
    };

    const closeMenu = () => {
      menu.classList.remove('is-open', '!opacity-100', '!pointer-events-auto', '!translate-y-0');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.querySelector('svg')?.classList.remove('rotate-180');
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.contains('is-open') ? closeMenu() : openMenu();
    });

    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && !trigger.contains(e.target)) {
        closeMenu();
      }
    });

    // Keyboard dismissal: Escape must actually hide the panel even though the
    // wrapper's :focus-within would otherwise keep it revealed while focus is
    // inside the group. Suppress the focus/hover-independent reveal, then move
    // focus back to the trigger (ARIA menu pattern). The suppression lifts when
    // the pointer re-enters, the trigger reopens the menu, or focus leaves the
    // group entirely.
    const group = trigger.parentElement;
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!menu.classList.contains('is-open') && !menu.contains(document.activeElement)) return;
      closeMenu();
      if (group) group.classList.add('nav-kbd-closed');
      trigger.focus({ preventScroll: true });
    });
    if (group) {
      group.addEventListener('pointerenter', () => group.classList.remove('nav-kbd-closed'));
      group.addEventListener('focusout', (e) => {
        if (!group.contains(e.relatedTarget)) group.classList.remove('nav-kbd-closed');
      });
    }

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  setupDropdown('company-menu-btn', 'company-dropdown-panel', 'services-menu-btn', 'services-dropdown-panel');
  setupDropdown('services-menu-btn', 'services-dropdown-panel', 'company-menu-btn', 'company-dropdown-panel');
}

/* --------------------------------------------------------------------------
   12b. Mobile Hamburger Navigation Drawer Controller
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-menu-drawer');
  if (!btn || !drawer) return;

  const hamburgerSvg = `<svg class="w-5 h-5 text-neutral-900" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 7h14M3 13h14" /></svg>`;
  const closeSvg = `<svg class="w-5 h-5 text-neutral-900" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l10 10M15 5L5 15" /></svg>`;

  let savedScrollY = 0;

  const toggle = (forceClose) => {
    const isCurrentlyOpen = drawer.classList.contains('is-open');
    const shouldOpen = forceClose ? false : !isCurrentlyOpen;
    if (shouldOpen) {
      savedScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      drawer.classList.add('is-open');
      drawer.classList.remove('hidden');
      btn.setAttribute('aria-expanded', 'true');
      btn.innerHTML = closeSvg;
      btn.setAttribute('aria-label', 'Close navigation menu');
      document.body.classList.add('mobile-nav-locked');
      if (window.lenis && typeof window.lenis.stop === 'function') {
        window.lenis.stop();
      }
    } else {
      drawer.classList.remove('is-open');
      drawer.classList.add('hidden');
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = hamburgerSvg;
      btn.setAttribute('aria-label', 'Open navigation menu');
      document.body.classList.remove('mobile-nav-locked');
      document.documentElement.classList.remove('mobile-nav-locked');
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
      if (savedScrollY > 0) {
        // KYU: Lenis apna internal scroll rakhta hai; plain window.scrollTo ko wo next frame par
        // override kar deta hai, isliye restore hamesha lenis.scrollTo immediate se karo.
        if (window.lenis && typeof window.lenis.scrollTo === 'function') {
          window.lenis.scrollTo(savedScrollY, { immediate: true, force: true });
        } else {
          window.scrollTo({ top: savedScrollY, behavior: 'auto' });
        }
      }
      // Never leave focus stranded inside the now-hidden drawer (Escape, close
      // button, outside tap, or link auto-close): return it to the menu button.
      if (drawer.contains(document.activeElement)) {
        btn.focus({ preventScroll: true });
      }
    }
  };

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle();
  });

  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('is-open') && !drawer.contains(e.target) && !btn.contains(e.target)) {
      toggle(true);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      toggle(true);
    }
  });

  const closeBtn = document.getElementById('mobile-drawer-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggle(true);
    });
  }

  const accordionBtns = drawer.querySelectorAll('.mobile-accordion-btn');
  accordionBtns.forEach((accBtn) => {
    accBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const panel = accBtn.nextElementSibling;
      const chevron = accBtn.querySelector('.mobile-chevron');
      const isExpanded = accBtn.getAttribute('aria-expanded') === 'true';
      accBtn.setAttribute('aria-expanded', !isExpanded ? 'true' : 'false');
      if (panel) {
        panel.classList.toggle('hidden');
      }
      if (chevron) {
        chevron.classList.toggle('rotate-180');
      }
    });
  });

  const drawerCta = document.getElementById('mobile-drawer-cta-btn');
  if (drawerCta) {
    drawerCta.addEventListener('click', () => {
      toggle(true);
    });
  }

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      toggle(true);
    });
  });
}

/* --------------------------------------------------------------------------
   13. Salow AI Chatbot Widget Controller (Odoo Enterprise Design)
   -------------------------------------------------------------------------- */
function initChatbotWidget() {
  const launcher = document.getElementById('chatbot-launcher');
  const windowEl = document.getElementById('chatbot-window');
  if (!launcher || !windowEl) return;

  const closeBtn = document.getElementById('chatbot-close');
  const minBtn = document.getElementById('chatbot-minimize');
  const messagesEl = document.getElementById('chatbot-messages');
  const formEl = document.getElementById('chatbot-form');
  const inputEl = document.getElementById('chatbot-input');
  const teaserEl = document.getElementById('chatbot-teaser');
  const initTimeEl = document.getElementById('chatbot-init-time');
  const headerEl = windowEl.querySelector('.chatbot-header');
  const touchMenu = document.getElementById('mascot-touch-menu');
  const touchCloseBtn = document.getElementById('mascot-touch-close');
  const speechBubble = document.getElementById('mascot-speech-bubble');
  const optChat = document.getElementById('touch-opt-chat');
  const optQuote = document.getElementById('touch-opt-quote');

  if (closeBtn) closeBtn.classList.add('btn-close');

  const avatarSrc = headerEl?.querySelector('img')?.getAttribute('src') || '/assets/chatbot_avatar.png';
  let isTyping = false;

  const getFormattedTime = () => {
    try {
      return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch (e) {
      return 'Just now';
    }
  };

  if (initTimeEl) {
    initTimeEl.textContent = getFormattedTime();
  }

  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch (e) { }
  };

  const MINIMIZE_ICON_SVG = `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 12H5" />
    </svg>
  `;
  const EXPAND_ICON_SVG = `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 15l7-7 7 7" />
    </svg>
  `;

  const setMinimizeStateIcon = (isMinimized) => {
    if (!minBtn) return;
    minBtn.innerHTML = isMinimized ? EXPAND_ICON_SVG : MINIMIZE_ICON_SVG;
    minBtn.title = isMinimized ? 'Expand / Restore Chat' : 'Minimize Chat';
    minBtn.setAttribute('aria-label', isMinimized ? 'Expand Chat' : 'Minimize Chat');
  };

  const STORAGE_OPEN_KEY = 'salowtech_chat_open';
  const STORAGE_MIN_KEY = 'salowtech_chat_minimized';
  const STORAGE_HIST_KEY = 'salowtech_enterprise_chat_history_v2';

  const saveChatHistory = () => {};

  const openChat = () => {
    if (touchMenu) {
      touchMenu.classList.remove('is-open');
      touchMenu.setAttribute('aria-hidden', 'true');
      touchMenu.querySelectorAll('button, a').forEach((el) => el.setAttribute('tabindex', '-1'));
    }
    if (speechBubble) speechBubble.style.opacity = '0';
    if (launcher) launcher.classList.add('is-paused');

    windowEl.classList.remove('is-minimized');
    windowEl.classList.add('is-open');
    launcher.setAttribute('aria-expanded', 'true');
    setMinimizeStateIcon(false);
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }

    try {
      localStorage.setItem(STORAGE_OPEN_KEY, 'true');
      localStorage.setItem(STORAGE_MIN_KEY, 'false');
    } catch (e) { }

    if (teaserEl) {
      teaserEl.style.opacity = '0';
      teaserEl.style.pointerEvents = 'none';
    }

    setTimeout(() => inputEl?.focus(), 260);
    scrollToBottom();
  };

  const closeChat = () => {
    windowEl.classList.remove('is-open');
    windowEl.classList.remove('is-minimized');
    launcher.setAttribute('aria-expanded', 'false');
    if (launcher) launcher.classList.remove('is-paused');
    if (speechBubble) speechBubble.style.opacity = '1';
    setMinimizeStateIcon(false);
    if (window.lenis && typeof window.lenis.start === 'function') {
      window.lenis.start();
    }

    try {
      localStorage.setItem(STORAGE_OPEN_KEY, 'false');
      localStorage.setItem(STORAGE_MIN_KEY, 'false');
    } catch (e) { }

    try { if (typeof stopVoiceInput === 'function') stopVoiceInput(); } catch (e) { }
    try { if (typeof toggleEmojiPicker === 'function') toggleEmojiPicker(false); } catch (e) { }

    if (window.location.hash === '#chat' || window.location.hash === '#chatbot') {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) { }
    }
  };

  const toggleMinimize = () => {
    const isNowMinimized = !windowEl.classList.contains('is-minimized');

    if (isNowMinimized) {
      windowEl.classList.add('is-minimized');
      windowEl.classList.add('is-open');
      launcher.setAttribute('aria-expanded', 'true');
      setMinimizeStateIcon(true);
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }

      try {
        localStorage.setItem(STORAGE_OPEN_KEY, 'true');
        localStorage.setItem(STORAGE_MIN_KEY, 'true');
      } catch (e) { }

      try { if (typeof stopVoiceInput === 'function') stopVoiceInput(); } catch (e) { }
      try { if (typeof toggleEmojiPicker === 'function') toggleEmojiPicker(false); } catch (e) { }
    } else {
      windowEl.classList.remove('is-minimized');
      windowEl.classList.add('is-open');
      setMinimizeStateIcon(false);
      if (window.lenis && typeof window.lenis.stop === 'function') {
        window.lenis.stop();
      }

      try {
        localStorage.setItem(STORAGE_MIN_KEY, 'false');
      } catch (e) { }

      setTimeout(() => inputEl?.focus(), 200);
      scrollToBottom();
    }
  };

  const toggleChat = (forceState) => {
    if (typeof forceState === 'boolean') {
      if (forceState) openChat();
      else closeChat();
      return;
    }

    if (!windowEl.classList.contains('is-open')) {
      openChat();
    } else if (windowEl.classList.contains('is-minimized')) {
      toggleMinimize();
    } else {
      closeChat();
    }
  };

  const toggleTouchMenu = (forceState) => {
    if (!touchMenu) return;
    const isCurrentlyOpen = touchMenu.classList.contains('is-open');
    const shouldOpen = typeof forceState === 'boolean' ? forceState : !isCurrentlyOpen;

    if (shouldOpen) {
      if (windowEl.classList.contains('is-open')) {
        closeChat();
      }
      touchMenu.classList.add('is-open');
      touchMenu.setAttribute('aria-hidden', 'false');
      touchMenu.querySelectorAll('button, a').forEach((el) => el.setAttribute('tabindex', '0'));
      launcher.setAttribute('aria-expanded', 'true');
      launcher.classList.add('is-paused');
      if (speechBubble) speechBubble.style.opacity = '0';
    } else {
      touchMenu.classList.remove('is-open');
      touchMenu.setAttribute('aria-hidden', 'true');
      touchMenu.querySelectorAll('button, a').forEach((el) => el.setAttribute('tabindex', '-1'));
      launcher.setAttribute('aria-expanded', 'false');
      launcher.classList.remove('is-paused');
      if (speechBubble && !windowEl.classList.contains('is-open')) {
        speechBubble.style.opacity = '1';
      }
    }
  };

  launcher.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (windowEl.classList.contains('is-open')) {
      toggleChat();
    } else {
      toggleTouchMenu();
    }
  });

  touchCloseBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleTouchMenu(false);
  });

  optChat?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleTouchMenu(false);
    setTimeout(() => {
      openChat();
    }, 120);
  });

  optQuote?.addEventListener('click', () => {
    toggleTouchMenu(false);
  });

  document.addEventListener('click', (e) => {
    if (touchMenu && touchMenu.classList.contains('is-open')) {
      if (!touchMenu.contains(e.target) && !launcher.contains(e.target)) {
        toggleTouchMenu(false);
      }
    }
  });

  const heroBadge = document.querySelector('.hero-mascot-badge');
  heroBadge?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleTouchMenu(true);
  });

  closeBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeChat();
  });

  minBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleMinimize();
  });

  headerEl?.addEventListener('click', (e) => {
    if (windowEl.classList.contains('is-minimized')) {
      if (!e.target.closest('#chatbot-close')) {
        e.preventDefault();
        e.stopPropagation();
        toggleMinimize();
      }
    }
  });

  windowEl.addEventListener('click', (e) => {
    const closeTrigger = e.target.closest('#chatbot-close, [data-chatbot-close]');
    if (closeTrigger) {
      e.preventDefault();
      e.stopPropagation();
      closeChat();
      return;
    }

    const minTrigger = e.target.closest('#chatbot-minimize, [data-chatbot-minimize]');
    if (minTrigger) {
      e.preventDefault();
      e.stopPropagation();
      toggleMinimize();
      return;
    }

    const btn = e.target.closest('.chatbot-option-btn');
    if (btn) {
      e.preventDefault();
      const query = btn.getAttribute('data-query') || btn.textContent.trim().replace(/→$/, '').trim();
      handleSendMessage(query);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && windowEl.classList.contains('is-open')) {
      closeChat();
    }
  });

  const scrollToBottom = () => {
    if (!messagesEl) return;
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const appendUserMessage = (text) => {
    if (!messagesEl) return;
    const row = document.createElement('div');
    row.className = 'chatbot-msg-row user-row';
    row.innerHTML = `
      <div class="chatbot-user-msg-content">
        <div class="chatbot-user-bubble">${escapeHTML(text)}</div>
      </div>
    `;
    messagesEl.appendChild(row);
    scrollToBottom();
    saveChatHistory();
  };

  const appendUserImage = (src, alt) => {
    if (!messagesEl) return;
    const row = document.createElement('div');
    row.className = 'chatbot-msg-row user-row';
    row.innerHTML = `
      <div class="chatbot-user-msg-content">
        <div class="chatbot-user-bubble" style="padding: 6px;">
          <img src="${src}" alt="${escapeHTML(alt || 'Attached image')}" style="max-width: 220px; max-height: 180px; border-radius: 8px; display: block; object-fit: cover;">
        </div>
      </div>
    `;
    messagesEl.appendChild(row);
    scrollToBottom();
    saveChatHistory();
  };

  const appendBotMessage = (htmlContent, options = []) => {
    if (!messagesEl) return;
    const row = document.createElement('div');
    row.className = 'chatbot-msg-row';

    let optionsHtml = '';
    if (options && options.length > 0) {
      optionsHtml = `
        <div class="chatbot-options-stack">
          ${options.map(opt => `<button type="button" class="chatbot-option-btn" data-query="${escapeHTML(opt)}">${escapeHTML(opt)}</button>`).join('')}
        </div>
      `;
    }

    row.innerHTML = `
      <img src="${avatarSrc}" alt="Salowtech" class="chatbot-bot-avatar">
      <div class="chatbot-msg-content">
        <div class="chatbot-sender-meta">
          <span class="chatbot-sender-name">Salowtech</span>
          <span class="chatbot-timestamp">${getFormattedTime()}</span>
        </div>
        <div class="chatbot-bot-bubble">
          ${htmlContent}
        </div>
        ${optionsHtml}
      </div>
    `;

    messagesEl.appendChild(row);
    scrollToBottom();
    saveChatHistory();
  };

  const showTypingIndicator = () => {
    if (!messagesEl || isTyping) return null;
    isTyping = true;
    const typingRow = document.createElement('div');
    typingRow.id = 'chatbot-typing-bubble';
    typingRow.className = 'chatbot-msg-row';
    typingRow.innerHTML = `
      <div class="chatbot-thinking-mascot-wrap">
        <div class="chatbot-thinking-ring"></div>
        <img src="${avatarSrc}" alt="Salowtech Mascot" class="chatbot-thinking-mascot">
      </div>
      <div class="chatbot-msg-content">
        <div class="chatbot-grok-thinking-card">
          <div class="grok-wave-bars" aria-hidden="true">
            <span class="grok-bar"></span>
            <span class="grok-bar"></span>
            <span class="grok-bar"></span>
            <span class="grok-bar"></span>
          </div>
          <span class="chatbot-grok-thinking-text">Salowtech AI is thinking...</span>
        </div>
      </div>
    `;
    messagesEl.appendChild(typingRow);
    scrollToBottom();
    return typingRow;
  };

  const removeTypingIndicator = () => {
    const indicator = document.getElementById('chatbot-typing-bubble');
    if (indicator) indicator.remove();
    isTyping = false;
  };

  // Send the current question to the server-only AI endpoint. No browser chat history is persisted.
  const handleSendMessage = async (text) => {
    const message = (text || inputEl?.value || '').trim();
    if (!message || isTyping) return;
    if(message.length>1200){appendBotMessage('<p>Please keep the question under 1200 characters.</p>');return;}
    if (/\b(?:contact me|call me|request a quote|save (?:my |an? )?(?:enquiry|inquiry|request)|submit (?:my |an? )?(?:enquiry|inquiry|request)|send (?:an? )?(?:enquiry|inquiry))\b/i.test(message)) {
      appendUserMessage(message);if(inputEl)inputEl.value='';
      appendBotMessage('<p>Review your project and contact details in the enquiry card, then choose Save my enquiry. Nothing is saved until the protected submission succeeds.</p>');
      window.dispatchEvent(new Event('salowtech:open-enquiry'));return;
    }
    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?\d[\s()-]*){10,}/i.test(message)) {
      appendBotMessage('<p>Please enter contact details in Save an enquiry, not the AI message. Those reviewed fields go directly to Salowtech rather than the AI provider. Nothing has been saved.</p>');
      window.dispatchEvent(new Event('salowtech:open-enquiry'));return;
    }
    appendUserMessage(message); if(inputEl)inputEl.value='';showTypingIndicator();
    try {
      const response=await window.salowtechApiFetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message}),signal:AbortSignal.timeout(22000)});
      const data=await response.json();
      if(!response.ok || typeof data.reply!=='string')throw new Error('unavailable');
      const safeReply = escapeHTML(data.reply).split('```').map((part, index) => {
        if (index % 2) return '<pre class="chatbot-code"><code>' + part.replace(/^[a-z]+\n/i, '') + '</code></pre>';
        return part.replace(/((?:^|\n)\|[^\n]+\|(?:\n\|[^\n]+\|)+)/g, (table) => {
          const rows = table.trim().split('\n').filter(row => !/^\|[\s:|\-]+\|$/.test(row));
          return '<div class="chatbot-table"><table>' + rows.map((row, i) => '<tr>' + row.slice(1,-1).split('|').map(cell => '<' + (i ? 'td' : 'th') + '>' + cell.trim() + '</' + (i ? 'td' : 'th') + '>').join('') + '</tr>').join('') + '</table></div>';
        }).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
          .replace(/`([^`\n]+)`/g, '<code>$1</code>')
          .replace(/\[([^\]\n]+)\]\((?:https:\/\/salowtech\.com)?(\/(?:contact-us|privacy-policy|web-development|mobile-app-development|crm-development|erp-development|hrm-payroll|ai-voice-assistant|seo-and-growth))\)/g, '<a href="$2">$1</a>');
      }).join('');
      removeTypingIndicator();appendBotMessage('<div style="white-space:pre-wrap">'+safeReply+'</div>');
    }catch{
      removeTypingIndicator();appendBotMessage('<p>AI is unavailable or its free allowance is busy. Nothing has been saved. You can still use Save an enquiry below to send your reviewed project details securely.</p>');
      if(inputEl)inputEl.value=message;
    }
  };

  formEl?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSendMessage();
  });

  // Option buttons are already handled via delegated windowEl listener above

  /* ------------------------------------------------------------------------
     Emoji Picker Controller
     ------------------------------------------------------------------------ */
  const emojiBtn = document.getElementById('chatbot-emoji-btn');
  const emojiPicker = document.getElementById('chatbot-emoji-picker');
  const emojiGrid = document.getElementById('chatbot-emoji-grid');

  const EMOJI_LIST = ['👋', '😊', '👍', '🔥', '🚀', '💡', '💼', '🤖', '❤️', '✨', '📱', '💻', '🎯', '🤝', '👏', '🙏', '⚡', '📊', '🌐', '🏢', '🎉', '✅', '💬', '📞', '🇮🇳', '🛡️', '⚙️', '📈'];

  if (emojiGrid && emojiGrid.children.length === 0) {
    emojiGrid.innerHTML = EMOJI_LIST.map(
      (emo) => `<button type="button" class="chatbot-emoji-item" data-emoji="${emo}">${emo}</button>`
    ).join('');
  }

  const toggleEmojiPicker = (forceState) => {
    if (!emojiPicker) return;
    const isVisible = emojiPicker.style.display !== 'none';
    const show = typeof forceState === 'boolean' ? forceState : !isVisible;
    emojiPicker.style.display = show ? 'block' : 'none';
  };

  emojiBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleEmojiPicker();
  });

  emojiGrid?.addEventListener('click', (e) => {
    const item = e.target.closest('.chatbot-emoji-item');
    if (!item || !inputEl) return;
    const emo = item.getAttribute('data-emoji') || item.textContent.trim();
    inputEl.value += emo;
    inputEl.focus();
  });

  document.addEventListener('click', (e) => {
    if (emojiPicker && emojiPicker.style.display !== 'none') {
      if (!emojiPicker.contains(e.target) && !emojiBtn?.contains(e.target)) {
        toggleEmojiPicker(false);
      }
    }
  });

  /* ------------------------------------------------------------------------
     Photo / Image Attachment Controller
     ------------------------------------------------------------------------ */
  const photoBtn = document.getElementById('chatbot-photo-btn');
  const fileInput = document.getElementById('chatbot-file-input');

  photoBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    fileInput?.click();
  });

  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WebP, etc.).');
      fileInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (!dataUrl) return;

      appendUserImage(dataUrl, file.name);
      fileInput.value = '';

      showTypingIndicator();
      setTimeout(() => {
        removeTypingIndicator();
        appendBotMessage(
          `<p class="font-semibold text-neutral-900 mb-1">Local image preview only</p>
           <p class="text-xs text-neutral-700 leading-relaxed mb-2">This image stays in this browser. It has not been uploaded or sent to the team. To share an image, use your own email or Messaging.</p>
           <p class="text-xs text-neutral-600">How would you like to proceed?</p>`,
          ['Get a Project Estimate', 'Schedule Architecture Review', 'Talk to Enterprise Architect']
        );
        playChime();
      }, 700);
    };
    reader.readAsDataURL(file);
  });

  /* ------------------------------------------------------------------------
     Speech-to-Text Voice Typing Controller (Web Speech API)
     ------------------------------------------------------------------------ */
  const micBtn = document.getElementById('chatbot-mic-btn');
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;

  function stopVoiceInput() {
    if (recognition && isListening) {
      try { recognition.stop(); } catch (e) { }
    }
    isListening = false;
    micBtn?.classList.remove('is-recording');
    if (inputEl) inputEl.placeholder = 'Say something or speak...';
  }

  function startVoiceInput() {
    if (!SpeechRecognition) {
      alert('Voice typing is supported in search providers Chrome, software platforms Edge, and modern browsers. Please ensure microphone access is granted.');
      return;
    }

    try {
      recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';

      recognition.onstart = () => {
        isListening = true;
        micBtn?.classList.add('is-recording');
        if (inputEl) inputEl.placeholder = 'Listening... Speak now 🎙️';
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (inputEl && transcript) {
          inputEl.value = transcript;
          inputEl.focus();
        }
      };

      recognition.onerror = () => {
        stopVoiceInput();
      };

      recognition.onend = () => {
        stopVoiceInput();
      };

      recognition.start();
    } catch (_) {
      stopVoiceInput();
    }
  }

  micBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    if (isListening) {
      stopVoiceInput();
    } else {
      startVoiceInput();
    }
  });

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g,
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  // Restore persisted chat state & message history across page navigation
  try {
    localStorage.removeItem(STORAGE_HIST_KEY); // Do not persist visitor chat contents.

    const isSavedOpen = localStorage.getItem(STORAGE_OPEN_KEY) === 'true';
    const isSavedMin = localStorage.getItem(STORAGE_MIN_KEY) === 'true';
    const hasChatHash = window.location.hash === '#chat' || window.location.hash === '#chatbot';

    if (isSavedOpen || hasChatHash) {
      if (isSavedMin && !hasChatHash) {
        windowEl.classList.add('is-open', 'is-minimized');
        launcher.setAttribute('aria-expanded', 'true');
        setMinimizeStateIcon(true);
      } else {
        openChat();
      }
    }
  } catch (e) { }

  // Expose global methods & bind open-chat triggers across pages
  window.openChatbot = openChat;
  window.closeChatbot = closeChat;
  window.minimizeChatbot = toggleMinimize;
  window.toggleChatbot = toggleChat;

  document.querySelectorAll('[data-open-chat], a[href="#chat"], a[href="#chatbot"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openChat();
    });
  });
}

/* --------------------------------------------------------------------------
   14. Unified High-Performance Scroll Reveals Engine (120fps GPU Butter-Smooth)
   -------------------------------------------------------------------------- */
function observeReplayReveal(target, onReveal, onReset) {
  // Reveal once and stay revealed: fast scrolling up and down must never
  // blank a section again. The observer disconnects after the first reveal
  // and starts 400px before the section enters the viewport.
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onReveal();
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        onReveal();
        io.disconnect();
      }
    });
  }, {threshold: 0, rootMargin: '400px 0px 400px 0px'});
  io.observe(target);
}

function initScrollReveals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll(
      '#tech-stack, #tilt-stage-wrapper, #strat, #cta-platform, #strategic-roadmap, #showcase-work, #showcase-video, #lead-capture, #faq-section, #cta-section, .scroll-reveal, [data-purpose="feature-grid"], [data-purpose="tech-grid"], #deliverables-table tbody, .module-grid, .tier-group'
    ).forEach((el) => {
      el.classList.add('is-revealed');
    });
    return;
  }

  // Keep observers alive. Reset only when fully outside the actual viewport,
  // so a visible section never disappears at a partial threshold crossing.
  const observeSection = (target, onReveal) => {
    if (!target) return;
    observeReplayReveal(target, onReveal, () => {
      target.classList.remove('is-revealed');
      target.querySelectorAll('.tier-card, .subpage-feature-card').forEach(el => el.classList.remove('is-revealed'));
    });
  };

  // 1. Tech Stack (24 Developer Tools Cascading Wave)
  const techStack = document.getElementById('tech-stack');
  if (techStack) {
    const cards = techStack.querySelectorAll('.group');
    cards.forEach((card, i) => {
      const rowIndex = Math.floor(i / 6);
      const colIndex = i % 6;
      // Stagger row-by-row with peaceful spacing so user can visually follow and enjoy each row landing
      const delay = Math.min(120, rowIndex * 20 + colIndex * 15);
      card.style.transitionDelay = `${delay}ms`;
    });
    observeSection(techStack, () => techStack.classList.add('is-revealed'), 0.15);
  }

  // 2. Platform Interactive Simulation (#tilt-stage-wrapper)
  const tiltStage = document.getElementById('tilt-stage-wrapper');
  if (tiltStage) {
    observeSection(tiltStage, () => tiltStage.classList.add('is-revealed'), 0.12);
  }

  // 3. Smart Strategies & Personas Section (#strat)
  const stratSec = document.getElementById('strat');
  if (stratSec) {
    observeSection(stratSec, () => stratSec.classList.add('is-revealed'), 0.12);
  }

  // 4. CTA Platform ("Bring your vision on sovereign page")
  const ctaPlatform = document.getElementById('cta-platform');
  if (ctaPlatform) {
    const btns = ctaPlatform.querySelector('.flex');
    const doodle = ctaPlatform.querySelector('.relative.max-w-3xl');
    if (btns) btns.style.transitionDelay = '40ms';
    if (doodle) doodle.style.transitionDelay = '80ms';
    observeSection(ctaPlatform, () => ctaPlatform.classList.add('is-revealed'), 0.15);
  }

  // 5. Strategic Roadmap (3-Step Cards Cascading Wave)
  const roadmap = document.getElementById('strategic-roadmap');
  if (roadmap) {
    const cards = roadmap.querySelectorAll('.grid .card');
    cards.forEach((card, i) => {
      card.style.transitionDelay = `${Math.min(120, i * 40)}ms`;
    });
    observeSection(roadmap, () => roadmap.classList.add('is-revealed'), 0.12);
  }

  // 6. Our Work Showcase Cards Stagger
  const showcaseWork = document.getElementById('showcase-work');
  if (showcaseWork) {
    const workCards = showcaseWork.querySelectorAll('.work-row .c');
    workCards.forEach((c, i) => {
      c.style.transitionDelay = `${Math.min(120, i * 30)}ms`;
    });
    observeSection(showcaseWork, () => showcaseWork.classList.add('is-revealed'), 0.12);
  }

  // 7. Cinematic Video Showcase
  const videoSection = document.getElementById('showcase-video');
  if (videoSection) {
    const videoCanvas = videoSection.querySelector('.aspect-video');
    if (videoCanvas) videoCanvas.style.transitionDelay = '40ms';
    observeSection(videoSection, () => videoSection.classList.add('is-revealed'), 0.15);
  }

  // 8. Lead Capture Section (Pitch + Quote Form Card)
  const leadCapture = document.getElementById('lead-capture');
  if (leadCapture) {
    const formCard = leadCapture.querySelector('.lg\\:col-span-6:last-child > div');
    if (formCard) formCard.style.transitionDelay = '60ms';
    observeSection(leadCapture, () => leadCapture.classList.add('is-revealed'), 0.12);
  }

  // 9. FAQ Section Cascading Waterfall (Gentle, Peaceful Drop for each Question)
  const faqSection = document.getElementById('faq-section');
  if (faqSection) {
    const questions = faqSection.querySelectorAll('.list .q');
    questions.forEach((q, i) => {
      q.style.transitionDelay = `${Math.min(120, i * 25)}ms`;
    });
    observeSection(faqSection, () => faqSection.classList.add('is-revealed'), 0.12);
  }

  // 10. Bottom CTA Banner
  const ctaSec = document.getElementById('cta-section');
  if (ctaSec) {
    observeSection(ctaSec, () => ctaSec.classList.add('is-revealed'), 0.15);
  }

  // 11. Subpage Tier Groups & Solution Grids Stagger
  const tierGroups = document.querySelectorAll('.tier-group');
  tierGroups.forEach((group) => {
    const cards = group.querySelectorAll('.tier-card');
    cards.forEach((card, idx) => {
      card.style.transitionDelay = `${Math.min(120, idx * 35)}ms`;
    });
    observeSection(group, () => {
      group.classList.add('is-revealed');
      cards.forEach(c => c.classList.add('is-revealed'));
    }, 0.1);
  });

  // 12. Subpage Feature Grids Stagger
  const featureGrids = document.querySelectorAll('[data-purpose="feature-grid"], [data-purpose="tech-grid"], .module-grid');
  featureGrids.forEach((grid) => {
    const items = grid.children;
    Array.from(items).forEach((item, idx) => {
      item.classList.add('subpage-feature-card');
      item.style.transitionDelay = `${(idx % 4) * 30}ms`;
    });
    observeSection(grid, () => {
      grid.classList.add('is-revealed');
      Array.from(items).forEach(it => it.classList.add('is-revealed'));
    }, 0.1);
  });

  // 13. Deliverables Table Rows Stagger
  const tableBodies = document.querySelectorAll('#deliverables-table tbody, table tbody');
  tableBodies.forEach((tb) => {
    Array.from(tb.children).forEach((row, idx) => {
      row.style.transitionDelay = `${(idx % 6) * 20}ms`;
    });
  });

  // 14. Automated Smooth Scroll Reveals for Cards & Grids
  const revealTargets = document.querySelectorAll(
    '.scroll-reveal, #featured-story, #demo-consultation, #all-testimonials, .featured-metric-card, .differentiator-item, #digital-solutions .group, .cu-bottom > div, [data-purpose="feature-grid"] > div, [data-purpose="tech-grid"] > div'
  );
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
        } else if (entry.boundingClientRect.bottom <= 0 || entry.boundingClientRect.top >= innerHeight) {
          entry.target.classList.remove('is-revealed');
        }
      });
    }, { threshold: 0, rootMargin: '0px' });

    revealTargets.forEach((el, index) => {
      el.classList.add('scroll-reveal');
      if (!el.style.transitionDelay) {
        el.style.transitionDelay = `${(index % 4) * 30}ms`;
      }
      revealObserver.observe(el);
    });
  } else {
    revealTargets.forEach((el) => {
      el.classList.add('is-revealed');
    });
  }
}

// Smooth scroll utility for anchor navigation
function scrollToElement(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;
  const header = document.getElementById('site-header');
  const offset = header ? -(header.offsetHeight + 18) : -80;
  if (window.lenis) {
    window.lenis.scrollTo(el, { offset, duration: 1.0 });
  } else {
    const y = el.getBoundingClientRect().top + window.pageYOffset + offset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
}
window.scrollToElement = scrollToElement;

/* Global FAQ Accordion Toggle for Subpages - Smooth Motion Drawer */
window.toggleFaq = function (button) {
  const container = button.closest('[data-faq-item]') || button.parentElement;
  if (!container) return;
  const content = container.querySelector('.faq-content') || container.querySelector('[data-faq-answer]') || container.querySelector('dd, .faq-answer');
  const icon = button.querySelector('.faq-icon') || container.querySelector('.faq-icon') || button.querySelector('svg');
  if (!content) return;

  const isHidden = content.classList.contains('hidden') || content.style.maxHeight === '0px' || getComputedStyle(content).display === 'none';

  if (isHidden) {
    content.classList.remove('hidden');
    content.style.transition = 'max-height 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease';
    content.style.maxHeight = '0px';
    content.style.opacity = '0';
    content.style.overflow = 'hidden';

    void content.offsetHeight;

    content.style.maxHeight = (content.scrollHeight + 32) + 'px';
    content.style.opacity = '1';

    if (icon) {
      if (icon.tagName && icon.tagName.toLowerCase() === 'svg') {
        icon.style.transform = 'rotate(180deg)';
      } else {
        icon.textContent = '−';
        icon.style.transform = 'rotate(180deg)';
      }
    }

    container.classList.remove('bg-white', 'border-cream-300');
    container.classList.add('bg-maroon', 'text-white', 'border-maroon');
    button.classList.remove('text-slate-900');
    button.classList.add('text-white');
    button.setAttribute('aria-expanded', 'true');
  } else {
    content.style.transition = 'max-height 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease';
    content.style.maxHeight = content.scrollHeight + 'px';
    void content.offsetHeight;
    content.style.maxHeight = '0px';
    content.style.opacity = '0';

    setTimeout(() => {
      content.classList.add('hidden');
      content.style.maxHeight = '';
      content.style.opacity = '';
    }, 320);

    if (icon) {
      if (icon.tagName && icon.tagName.toLowerCase() === 'svg') {
        icon.style.transform = 'rotate(0deg)';
      } else {
        icon.textContent = '+';
        icon.style.transform = 'rotate(0deg)';
      }
    }

    container.classList.add('bg-white', 'border-cream-300');
    container.classList.remove('bg-maroon', 'text-white', 'border-maroon');
    button.classList.add('text-slate-900');
    button.classList.remove('text-white');
    button.setAttribute('aria-expanded', 'false');
  }
};

/* Global SEO FAQ Accordion Toggle - Smooth Motion Drawer */
window.toggleSeoFaq = function (button) {
  const parent = button.closest('[data-purpose="accordion-item"]') || button.closest('[data-purpose="faq-item"]') || button.parentElement;
  if (!parent) return;
  const content = parent.querySelector('div:last-child') || parent.querySelector('[data-purpose="faq-answer"]');
  if (!content) return;
  const icon = button.querySelector('span:last-child i') || button.querySelector('i');
  const iconWrap = button.querySelector('span:last-child');
  const isSvg = button.querySelector('svg');

  const isHidden = content.classList.contains('hidden') || content.style.maxHeight === '0px' || getComputedStyle(content).display === 'none';

  if (isHidden) {
    content.classList.remove('hidden');
    content.style.maxHeight = '0px';
    content.style.opacity = '0';
    content.style.overflow = 'hidden';
    void content.offsetHeight;
    content.style.maxHeight = (content.scrollHeight + 32) + 'px';
    content.style.opacity = '1';

    button.classList.add('bg-maroon-800', 'text-white');
    button.classList.remove('text-slate-800');
    if (icon) icon.className = 'fa-solid fa-minus';
    if (iconWrap) iconWrap.className = 'w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs shrink-0 ml-3 text-white';
    if (isSvg) isSvg.style.transform = 'rotate(180deg)';
    button.setAttribute('aria-expanded', 'true');
  } else {
    content.style.maxHeight = content.scrollHeight + 'px';
    void content.offsetHeight;
    content.style.maxHeight = '0px';
    content.style.opacity = '0';

    setTimeout(() => {
      content.classList.add('hidden');
      content.style.maxHeight = '';
      content.style.opacity = '';
    }, 320);

    button.classList.remove('bg-maroon-800', 'text-white');
    button.classList.add('text-slate-800');
    if (icon) icon.className = 'fa-solid fa-plus';
    if (iconWrap) iconWrap.className = 'w-7 h-7 rounded-full bg-cream-200 text-maroon-800 flex items-center justify-center text-xs shrink-0 ml-3';
    if (isSvg) isSvg.style.transform = 'rotate(0deg)';
    button.setAttribute('aria-expanded', 'false');
  }
};

/* Global Blog Pagination */
window.setBlogPage = function (page) {
  const page1 = document.getElementById('blog-page-1');
  const page2 = document.getElementById('blog-page-2');
  const btn1 = document.getElementById('blog-page-btn-1');
  const btn2 = document.getElementById('blog-page-btn-2');
  const prevBtn = document.getElementById('blog-prev-btn');
  const nextBtn = document.getElementById('blog-next-btn');

  if (!page1 || !page2) return;

  if (page === 1) {
    page1.classList.remove('hidden');
    page2.classList.add('hidden');
    if (btn1) btn1.className = 'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all bg-[#ECE8DF] text-neutral-900 shadow-xs';
    if (btn2) btn2.className = 'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all text-neutral-600 hover:text-neutral-900 hover:bg-[#F2EFE9] cursor-pointer';
    if (prevBtn) prevBtn.className = 'w-10 h-10 rounded-xl border border-neutral-200/90 flex items-center justify-center transition-all opacity-35 cursor-not-allowed pointer-events-none bg-white text-neutral-400';
    if (nextBtn) nextBtn.className = 'w-10 h-10 rounded-xl border border-neutral-200/90 flex items-center justify-center transition-all bg-white text-neutral-900 hover:bg-neutral-50 cursor-pointer';
  } else if (page === 2) {
    page1.classList.add('hidden');
    page2.classList.remove('hidden');
    if (btn1) btn1.className = 'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all text-neutral-600 hover:text-neutral-900 hover:bg-[#F2EFE9] cursor-pointer';
    if (btn2) btn2.className = 'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all bg-[#ECE8DF] text-neutral-900 shadow-xs';
    if (prevBtn) prevBtn.className = 'w-10 h-10 rounded-xl border border-neutral-200/90 flex items-center justify-center transition-all bg-white text-neutral-900 hover:bg-neutral-50 cursor-pointer';
    if (nextBtn) nextBtn.className = 'w-10 h-10 rounded-xl border border-neutral-200/90 flex items-center justify-center transition-all opacity-35 cursor-not-allowed pointer-events-none bg-white text-neutral-400';
  }

  const blogHeader = document.getElementById('blog-section');
  if (blogHeader) {
    scrollToElement('blog-section');
  }
};

// 404 interactive dog controller is hosted directly on 404.html





/* Global Scroll Reveal & Universal Contact Redirect Interceptor */
function initGlobalServicesEnhancements() {
  // 1. Universal CTA redirection to contact-us.html
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a, button');
    if (!link || (link.tagName === 'BUTTON' && (link.type === 'submit' || link.closest('form')))) return;

    const href = link.getAttribute('href') || '';
    const text = (link.textContent || '').trim().toLowerCase();

    // Check if button text matches consultation or contact phrasing
    const isConsultationCTA =
      text.includes('talk to our team') ||
      text.includes('talk to our enterprise team') ||
      text.includes('talk to our sales architects') ||
      text.includes('talk to our hr tech team') ||
      text.includes('talk to our ai voice team') ||
      text.includes('talk to our seo') ||
      text.includes('free consultation') ||
      text.includes('free app consultation') ||
      text.includes('free erp consultation') ||
      text.includes('free crm consultation') ||
      text.includes('free hrm consultation') ||
      text.includes('free ai voice consultation') ||
      text.includes('get seo consultation') ||
      text.includes('get contact with us') ||
      text.includes('get in touch') ||
      text.includes('contact with us');

    const isAnchorFormTarget =
      href === '#quote-card' ||
      href === '#lead-form' ||
      href === '#demo-consultation' ||
      href === '#contact';

    if (isConsultationCTA || isAnchorFormTarget) {
      if (!href.startsWith('contact-us.html') && !link.hasAttribute('data-allow-default')) {
        e.preventDefault();
        window.location.href = 'contact-us.html';
      }
    }
  });

  // Replay each section/card entrance on re-entry from either direction.
  const revealTargets = document.querySelectorAll(
    'section, [data-purpose="feature-bento-grid"] > div, [data-purpose="services-grid"] > div, .salow-reveal'
  );
  revealTargets.forEach(el => {
    el.classList.add('salow-reveal');
    let headingAnimation;
    observeReplayReveal(el, () => {
      el.classList.add('revealed');
      if (!el.closest('.sw-about') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const heading = el.querySelector('h2');
        if (heading && heading.getBoundingClientRect().top > 80) {
          headingAnimation?.cancel();
          headingAnimation = heading.animate([{opacity:0.6,translate:'0 14px'},{opacity:1,translate:'0 0'}], {duration:850,easing:'cubic-bezier(.2,.7,.3,1)'});
        }
      }
    }, () => {
      el.classList.remove('revealed');
      headingAnimation?.cancel();
    });
  });

  // 3. Initialize Video-Style FAQ Accordion
  initVideoStyleFAQ();
  initTransmissionScrollInteraction();
  initTaskGoUniversalReveals();
  initLivingEnterpriseBento();
  initServiceVideoShowcases();
}

function initServiceVideoShowcases() {
  document.querySelectorAll('.service-video-showcase').forEach((section) => {
    const video = section.querySelector('video');
    const overlay = section.querySelector('.video-poster-overlay');
    const playBtn = section.querySelector('.video-play-pulse-btn');
    if (!video) return;

    const togglePlay = () => {
      if (video.paused) {
        video.play().then(() => {
          if (overlay) {
            overlay.style.opacity = '0';
            overlay.style.pointerEvents = 'none';
          }
        }).catch(() => {});
      } else {
        video.pause();
        if (overlay) {
          overlay.style.opacity = '1';
          overlay.style.pointerEvents = 'auto';
        }
      }
    };

    if (playBtn) playBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
    if (overlay) overlay.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);
  });
}

function initVideoStyleFAQ() {
  document.querySelectorAll('.faq-video-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-video-item');
      if (!item) return;
      const isOpen = item.classList.contains('is-open');

      const parentList = item.closest('.faq-video-list');
      if (parentList) {
        parentList.querySelectorAll('.faq-video-item.is-open').forEach(openItem => {
          if (openItem !== item) {
            openItem.classList.remove('is-open');
            openItem.querySelector('.faq-video-btn')?.setAttribute('aria-expanded', 'false');
          }
        });
      }

      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGlobalServicesEnhancements);
} else {
  initGlobalServicesEnhancements();
}


/* ==========================================================================
   Transmission Hub Scroll Reveal & Retraction Controller (Video-Matched)
   When scroll up: elements get sucked into the Salowtech center hub.
   When scroll down: elements reveal and explode outward into orbit.
   ========================================================================== */
function initTransmissionScrollInteraction() {
  const stages = document.querySelectorAll('.transmission-stage');
  if (!stages.length) return;

  stages.forEach(stage => {
    const hub = stage.querySelector('.orbit-center-hub');
    const nodes = stage.querySelectorAll('.orbit-node');
    if (!hub || !nodes.length) return;

    let vectorsCalculated = false;

    function calculateVectors() {
      // 1. Temporarily reset inline transforms to calculate true layout positions
      const saved = [];
      nodes.forEach((node, i) => {
        saved[i] = node.style.transform;
        node.style.transform = 'none';
      });

      // 2. Batch all layout reads together (single reflow)
      const hubRect = hub.getBoundingClientRect();
      const hubCenterX = hubRect.left + hubRect.width / 2;
      const hubCenterY = hubRect.top + hubRect.height / 2;

      const deltas = [];
      nodes.forEach((node) => {
        const nodeRect = node.getBoundingClientRect();
        const nodeCenterX = nodeRect.left + nodeRect.width / 2;
        const nodeCenterY = nodeRect.top + nodeRect.height / 2;
        deltas.push({
          dx: Math.round(hubCenterX - nodeCenterX),
          dy: Math.round(hubCenterY - nodeCenterY)
        });
      });

      // 3. Batch all style writes together (zero forced reflows)
      nodes.forEach((node, i) => {
        node.style.setProperty('--collapse-x', `${deltas[i].dx}px`);
        node.style.setProperty('--collapse-y', `${deltas[i].dy}px`);
        node.style.transform = saved[i] || '';
      });

      vectorsCalculated = true;
    }

    // Start collapsed so entrance reveals from inside the hub
    stage.classList.add('is-collapsed');
    stage.classList.remove('is-revealed');

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            if (!vectorsCalculated) calculateVectors();
            stage.classList.remove('is-collapsed');
            stage.classList.add('is-revealed');
          } else {
            stage.classList.remove('is-revealed');
            stage.classList.add('is-collapsed');
          }
        });
      }, {
        rootMargin: '600px 0px 100px 0px',
        threshold: 0.05
      });
      observer.observe(stage);
    } else {
      calculateVectors();
      stage.classList.remove('is-collapsed');
      stage.classList.add('is-revealed');
    }

    window.addEventListener('resize', () => {
      if (vectorsCalculated) calculateVectors();
    }, { passive: true });
  });
}

function initTaskGoUniversalReveals() {
  const revealSelectors = [
    'main > section:not(.hero):not([data-purpose="hero-section"]):not(:first-of-type) .heading-title',
    'main > section:not(.hero):not([data-purpose="hero-section"]):not(:first-of-type) .eyebrow',
    'main > section:not(.hero):not([data-purpose="hero-section"]):not(:first-of-type) h2:not(#quote-card h2):not(#lead-form h2)',
    '.feature-container > div',
    '.teams-block',
    '.review-small-crad',
    '.review-1st-block-wrap',
    '.services-grid > div',
    '[data-purpose="feature-bento-grid"] > div',
    '[data-purpose="services-grid"] > div',
    '.faq-video-item',
    '.cta-pill-form',
    '.masterpiece-card',
    '.blog-content-body > h2',
    '.blog-content-body > h3',
    '.taskgo-reveal'
  ];

  const elements = document.querySelectorAll(revealSelectors.join(', '));
  if (!elements.length) return;

  elements.forEach((el) => {
    if (!el.classList.contains('taskgo-reveal')) {
      el.classList.add('taskgo-reveal');
    }
    if (el.parentElement && el.parentElement.children.length > 1) {
      const idx = Array.from(el.parentElement.children).indexOf(el);
      const staggerClass = 'taskgo-stagger-' + ((idx % 6) + 1);
      el.classList.add(staggerClass);
    }
  });

  elements.forEach(el => observeReplayReveal(el,
    () => el.classList.add('taskgo-in'),
    () => el.classList.remove('taskgo-in')));

}

/* ==========================================================================
   Living Enterprise Bento Engine (Spotlight Cursor Tracking & Micro-Interactions)
   ========================================================================== */
function initLivingEnterpriseBento() {
  // 1. Hardware-Accelerated Dynamic Spotlight for Individual Cards (rAF debounced, cached rect)
  const cards = document.querySelectorAll('.masterpiece-card');
  cards.forEach((card) => {
    let rect = null;
    let rafId = null;
    let mouseX = 0;
    let mouseY = 0;

    const updatePosition = () => {
      card.style.setProperty('--mouse-x', `${mouseX}px`);
      card.style.setProperty('--mouse-y', `${mouseY}px`);
      rafId = null;
    };

    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      rect = card.getBoundingClientRect();
    }, { passive: true });

    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      if (!rect) rect = card.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
      if (!rafId) {
        rafId = requestAnimationFrame(updatePosition);
      }
    }, { passive: true });

    card.addEventListener('pointerleave', () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      rect = null;
    }, { passive: true });
  });

  // Ensure grid containers have spotlight-grid class for dimming siblings
  document.querySelectorAll('[data-purpose*="solutions-grid"] .grid, #why-us .grid').forEach(g => {
    g.classList.add('spotlight-grid');
  });

  // 2. Interactive RBAC Role Selector Switcher
  document.querySelectorAll('.rbac-role-pill').forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      const parent = pill.closest('.micro-ui-stage');
      if (!parent) return;

      parent.querySelectorAll('.rbac-role-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const desc = parent.querySelector('.rbac-role-desc');
      const role = pill.getAttribute('data-role');
      if (desc) {
        if (role === 'buyer') {
          desc.innerHTML = '<span class="text-[#7D3024] font-bold">Buyer:</span> Catalog Order & Cart Clearance OK';
        } else if (role === 'approver') {
          desc.innerHTML = '<span class="text-[#059669] font-bold">Approver:</span> ₹25L PO Signoff Authorized';
        } else if (role === 'admin') {
          desc.innerHTML = '<span class="text-[#7D3024] font-bold">Admin:</span> Full Sovereign Tenant & Audit Control';
        }
      }
    });
  });

  // 3. Accessible Interactive Mini Calendar Day Selector for HRM Leave
  document.querySelectorAll('button.mini-cal-day').forEach((day) => {
    day.addEventListener('click', (e) => {
      e.stopPropagation();
      const isNowActive = day.classList.toggle('active');
      day.setAttribute('aria-pressed', String(isNowActive));
      const stage = day.closest('.micro-ui-stage');
      if (stage) {
        const count = stage.querySelectorAll('button.mini-cal-day.active').length;
        const quotaBadge = stage.querySelector('.leave-quota-badge');
        if (quotaBadge) {
          quotaBadge.textContent = `${count} Selected (${24 - count} Left)`;
        }
      }
    });
  });

  // 4. Robust Payslip Download Simulation Trigger
  document.querySelectorAll('.btn-payslip-sim').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (btn.dataset.simulating === 'true') return;
      btn.dataset.simulating = 'true';
      const defaultLabel = btn.dataset.defaultLabel || (btn.dataset.defaultLabel = btn.innerHTML);
      btn.innerHTML = '<span class="text-[#059669]">✓ PDF Decrypted</span>';
      btn.style.borderColor = '#059669';
      setTimeout(() => {
        btn.innerHTML = defaultLabel;
        btn.style.borderColor = '';
        btn.dataset.simulating = 'false';
      }, 2000);
    });
  });
}

/* --------------------------------------------------------------------------
   Contacts / Get Started Section Interaction (Fireart Studio Spec)
   -------------------------------------------------------------------------- */
function initContactsSection() {
  // Custom dropdowns (.c-select)
  document.querySelectorAll('.c-select').forEach((selectEl) => {
    const label = selectEl.querySelector('.c-select__label');
    const nativeSelect = selectEl.querySelector('select');
    const items = selectEl.querySelectorAll('ul li');

    if (label) {
      label.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.c-select.open').forEach((other) => {
          if (other !== selectEl) other.classList.remove('open');
        });
        const isOpen = selectEl.classList.toggle('open');
        label.setAttribute('aria-expanded', String(isOpen));
      });

      label.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const isOpen = selectEl.classList.toggle('open');
          label.setAttribute('aria-expanded', String(isOpen));
        } else if (e.key === 'Escape') {
          selectEl.classList.remove('open');
          label.setAttribute('aria-expanded', 'false');
        }
      });
    }

    items.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const val = item.getAttribute('data-value') ?? item.getAttribute('value') ?? item.textContent.trim();
        const text = item.textContent.trim();
        if (label) {
          label.textContent = text;
          if (val) label.classList.add('has-value');
          else label.classList.remove('has-value');
        }
        items.forEach((li) => li.classList.remove('is-selected'));
        item.classList.add('is-selected');

        if (nativeSelect) {
          nativeSelect.value = val;
          nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }

        selectEl.classList.remove('open');
        if (label) {
          label.setAttribute('aria-expanded', 'false');
          label.focus();
        }
      });
    });
  });

  // Global click outside to close dropdowns
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.c-select')) {
      document.querySelectorAll('.c-select.open').forEach((el) => {
        el.classList.remove('open');
        const lbl = el.querySelector('.c-select__label');
        if (lbl) lbl.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // File attachment change handler
  document.querySelectorAll('.contacts__form-file-input').forEach((input) => {
    input.addEventListener('change', () => {
      const parent = input.closest('.contacts__form-file');
      const textSpan = parent?.querySelector('.file-text');
      if (textSpan) {
        if (input.files && input.files.length > 0) {
          textSpan.textContent = input.files[0].name;
        } else {
          textSpan.textContent = 'Attach File';
        }
      }
    });
  });

  document.querySelectorAll('.contacts__info-email').forEach((emailContainer) => {
    const copyBtn = emailContainer.querySelector('.contacts__info-copy');
    const msg = emailContainer.querySelector('.contacts__info-message');
    const link = emailContainer.querySelector('a');
    const emailToCopy = link ? link.textContent.trim() : 'contact@salowtech.com';

    const triggerCopy = async (e) => {
      e.preventDefault();
      try {
        await navigator.clipboard.writeText(emailToCopy);
      } catch (_) {
        const textarea = document.createElement('textarea');
        textarea.value = emailToCopy;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      if (msg) {
        msg.classList.add('is-visible');
        setTimeout(() => {
          msg.classList.remove('is-visible');
        }, 2200);
      }
    };

    if (copyBtn) {
      copyBtn.addEventListener('click', triggerCopy);
    }
  });


}


/* ----------------------------------------
   About Us Page Interactive Animations
---------------------------------------- */
function initAboutAnimations() {
  [
    ['.about-photo-collage__canvas', 'is-assembled'],
    ['.am-section-wrap', 'is-drawn'],
    ['.about-team-section', 'is-visible']
  ].forEach(([selector, revealClass]) => {
    const target = document.querySelector(selector);
    if (!target) return;
    target.querySelectorAll('.about-team__item').forEach((item, idx) => {
      item.style.transitionDelay = (idx % 4 * 70) + 'ms';
    });
    observeReplayReveal(target,
      () => target.classList.add(revealClass),
      () => target.classList.remove(revealClass));
  });
}

/* ----------------------------------------
   Butter-Smooth Scroll-Linked Word Reveal
---------------------------------------- */
function initScrollWordReveal() {
  const paragraph = document.querySelector('#scrub-reveal-text');
  if (!paragraph) return;

  if (!paragraph.querySelector('.scrub-word')) {
    const rawText = paragraph.textContent.trim().replace(/\s+/g, ' ');
    const words = rawText.split(' ');
    paragraph.innerHTML = words
      .map(word => `<span class="scrub-word">${word}</span> `)
      .join('');
  }

  const wordEls = paragraph.querySelectorAll('.scrub-word');
  const totalWords = wordEls.length;
  if (!totalWords) return;

  let ticking = false;
  let inView = false;

  const updateScrub = () => {
    if (!inView) {
      ticking = false;
      return;
    }
    const rect = paragraph.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    // Start illuminating as paragraph passes bottom 85% of screen
    // Fully illuminate when paragraph centers in viewport
    const startY = windowHeight * 0.85;
    const endY = windowHeight * 0.28;
    const totalDist = startY - endY;

    const currentDist = startY - rect.top;
    const progress = Math.min(Math.max(currentDist / totalDist, 0), 1);

    for (let i = 0; i < totalWords; i++) {
      const wordStart = (i / totalWords) * 0.82;
      const wordEnd = wordStart + 0.18;

      let wordProgress = 0;
      if (progress >= wordEnd) {
        wordProgress = 1;
      } else if (progress <= wordStart) {
        wordProgress = 0;
      } else {
        wordProgress = (progress - wordStart) / (wordEnd - wordStart);
      }

      // Smooth direct opacity (0.22 to 1.0)
      const opacity = 0.22 + (wordProgress * 0.78);
      wordEls[i].style.opacity = opacity.toFixed(3);
    }

    ticking = false;
  };

  const onScroll = () => {
    if (!inView) return;
    if (!ticking) {
      window.requestAnimationFrame(updateScrub);
      ticking = true;
    }
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) updateScrub();
    }, { rootMargin: '100px 0px' });
    observer.observe(paragraph);
  } else {
    inView = true;
  }

  if (window.lenis && typeof window.lenis.on === 'function') {
    window.lenis.on('scroll', onScroll);
  } else {
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  window.addEventListener('resize', onScroll, { passive: true });

  updateScrub();
}

// Loaded only on a deliberate form submission. No search providers reCAPTCHA or analytics.
let turnstileLoadPromise = null;
function ensureTurnstileLoaded() {
  if (window.turnstile?.render) return Promise.resolve();
  if (turnstileLoadPromise) return turnstileLoadPromise;
  turnstileLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(() => reject(new Error('Security check unavailable')), 12000);
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); reject(new Error('Security check unavailable')); };
    document.head.appendChild(script);
  }).catch(error => { turnstileLoadPromise = null; throw error; });
  return turnstileLoadPromise;
}
async function getTurnstileToken(form) {
  const sitekey = document.querySelector('meta[name="turnstile-site-key"]')?.content;
  if (!sitekey || !form) throw new Error('Security check unavailable');
  const sessionResponse = await fetch('/api/security-session', {method:'GET', credentials:'same-origin', cache:'no-store'});
  const session = await sessionResponse.json();
  if (!sessionResponse.ok || !/^[a-f0-9]{32}$/.test(session.nonce || '')) throw new Error('Security session unavailable');
  await ensureTurnstileLoaded();
  if (!window.turnstile?.render) throw new Error('Security check unavailable');
  const container = document.createElement('div');
  container.className = 'salowtech-security-check';
  container.style.cssText = 'margin:12px 0;min-height:65px;max-width:100%';
  container.setAttribute('aria-label', 'Security verification');
  form.appendChild(container);
  if (form.classList.contains('chatbot-enquiry-form')) container.scrollIntoView({block:'nearest',behavior:'smooth'});
  return new Promise((resolve, reject) => {
    let widget;
    let settled = false;
    const finish = (token) => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      if (widget !== undefined) window.turnstile.remove(widget);
      container.remove();
      if (token) resolve(token); else reject(new Error('Please retry the security check'));
    };
    const timer = setTimeout(() => finish(''), 90000);
    try {
      widget = window.turnstile.render(container, {
        sitekey, action: 'submit_lead', cData: session.nonce, theme: 'light', size: 'flexible',
        callback: token => finish(token),
        'error-callback': () => finish(''),
        'expired-callback': () => finish(''),
        'timeout-callback': () => finish('')
      });
    } catch { finish(''); }
  });
}
window.getTurnstileToken = getTurnstileToken;

// KYU: Universal Quote & Consultation Form Handler:
// 1. Instant microsecond client-side validation (< 1ms).
// 2. Show the original confirmation only after successful persistence.
// 3. Invisible honeypot (_gotcha) catches automated spam bots.
// 4. One server-mediated write, with errors and retry handled honestly.
// 5. Clean, professional public message without internal CRM/database jargon.
window.handleQuoteFormSubmit = async function(form) {
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const originalHtml = submitBtn ? submitBtn.innerHTML : '';

  // Extract form input fields with honeypot exclusion
  const nameInput = form.querySelector('input[name="name"], input[id*="name"], input[placeholder*="Name" i], input[type="text"]:not([name="_gotcha"]):not([name="website_hp"]):not([name="bot_field"]):not([tabindex="-1"])');
  const phoneInput = form.querySelector('input[name="phone"], input[id*="phone"], input[type="tel"], input[placeholder*="Phone" i], input[type="text"][placeholder*="Phone" i]');
  const emailInput = form.querySelector('input[name="email"], input[id*="email"], input[type="email"], input[placeholder*="Email" i]');
  const messageInput = form.querySelector('textarea, input[name="message"], input[id*="msg"], input[id*="message"], input[id*="notes"]');
  const honeypotInput = form.querySelector('input[name="_gotcha"], input[name="website_hp"], input[name="bot_field"]');

  const name = nameInput ? nameInput.value.trim() : '';
  const phone = phoneInput ? phoneInput.value.trim() : '';
  const email = emailInput ? emailInput.value.trim() : '';
  const message = messageInput ? messageInput.value.trim() : '';
  const _gotcha = honeypotInput ? honeypotInput.value.trim() : '';

  // Client-side quick validation (< 1ms)
  if (!name || name.length < 2) {
    if (nameInput) {
      nameInput.focus();
      nameInput.classList.add('border-red-400');
      setTimeout(() => nameInput.classList.remove('border-red-400'), 2500);
    }
    return;
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) {
    if (phoneInput) {
      phoneInput.focus();
      phoneInput.classList.add('border-red-400');
      setTimeout(() => phoneInput.classList.remove('border-red-400'), 2500);
    }
    return;
  }

  const service = document.querySelector('h1')?.innerText?.replace(/\s+/g, ' ').trim() || document.title;
  const sourcePage = window.location.pathname.split('/').pop() || 'index.html';

  if (form.dataset.submitting === 'true') return;
  form.dataset.submitting = 'true';
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }
  try {
    const turnstileToken = await getTurnstileToken(form);
    const response = await window.salowtechApiFetch('/api/leads', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, email, message, service, sourcePage, _gotcha, turnstileToken }),
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (response.status !== 201 || !result.success || result.database?.synced !== true) { throw new Error('Save not confirmed'); }
  } catch (_) {
    let notice = form.querySelector('.crm-submission-banner');
    if (!notice) { notice = document.createElement('p'); notice.className = 'crm-submission-banner mt-4 text-sm'; form.appendChild(notice); }
    notice.setAttribute('role', 'alert');
    notice.textContent = 'Your request could not be saved. Please try again or contact us by phone or Messaging.';
    if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalHtml; }
    delete form.dataset.submitting;
    return;
  }
  delete form.dataset.submitting;

  // Keep the original successful-state appearance.
  // Immediate button feedback and beautiful animated mascot confirmation card
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.style.opacity = '1';
    submitBtn.style.backgroundColor = '#0F6848';
    submitBtn.innerHTML = `
      <svg class="w-4 h-4 text-white inline-block mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
      </svg>
      <span>Request Received</span>
    `;
  }

  // Display beautiful mascot animation card with clean, friendly copy
  let alertBanner = form.querySelector('.crm-submission-banner');
  if (!alertBanner) {
    alertBanner = document.createElement('div');
    alertBanner.className = 'crm-submission-banner mt-4 p-5 sm:p-6 bg-gradient-to-b from-[#FAF7F2] via-white to-[#F7F2EC] border border-[#7D3024]/20 rounded-2xl shadow-[0_12px_36px_-8px_rgba(125,48,36,0.12)] text-center relative overflow-hidden transition-all duration-300';
    form.appendChild(alertBanner);
  } else {
    alertBanner.className = 'crm-submission-banner mt-4 p-5 sm:p-6 bg-gradient-to-b from-[#FAF7F2] via-white to-[#F7F2EC] border border-[#7D3024]/20 rounded-2xl shadow-[0_12px_36px_-8px_rgba(125,48,36,0.12)] text-center relative overflow-hidden transition-all duration-300';
  }

  alertBanner.setAttribute('role', 'status');
  alertBanner.innerHTML = `
    <div class="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3 flex items-center justify-center">
      <div class="absolute inset-0 bg-[#7D3024]/10 rounded-full blur-xl scale-125 salow-mascot-halo"></div>
      <img
        src="/assets/salowtech_mascot_3d.png"
        alt="Salowtech Mascot"
        class="relative w-16 h-16 sm:w-20 sm:h-20 object-contain filter drop-shadow-md select-none pointer-events-none salow-mascot-celebrate"
      />
    </div>
    <h4 class="text-base sm:text-lg font-bold text-neutral-900 tracking-tight font-display mb-1">
      Thank You for Choosing Salow Technologies!
    </h4>
    <p class="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-sm mx-auto">
      We have received your message. Our team will contact you shortly.
    </p>
  `;

  // Reset only after the server has confirmed the save.
  form.reset();

  // Re-enable button after 6 seconds
  setTimeout(() => {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '';
      submitBtn.style.backgroundColor = '';
      submitBtn.innerHTML = originalHtml;
    }
  }, 6000);
};

// Client Testimonial Modal Submit Handler
window.handleClientTestimonialSubmit = async function(event) {
  if (event) event.preventDefault();
  const form = document.getElementById('client-testimonial-form');
  if (!form) return;

  const name = document.getElementById('modal-client-name')?.value?.trim() || '';
  const email = document.getElementById('modal-client-email')?.value?.trim() || '';
  if (!form.reportValidity()) return;
  if (form.dataset.submitting === 'true') return;
  form.dataset.submitting = 'true';
  const company = document.getElementById('modal-company-name')?.value?.trim() || '';
  const service = document.getElementById('modal-service')?.value || 'Client Testimonial';
  const rating = document.getElementById('modal-rating')?.value || '5';
  const metric = document.getElementById('modal-metric')?.value?.trim() || '';
  const quote = document.getElementById('modal-quote')?.value?.trim() || '';

  const message = `[Testimonial] Company: ${company} | Rating: ${rating}/5 | Metric: ${metric} | Quote: "${quote}"`;
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = 'Submitting...';
  }

  try {
    const turnstileToken = await getTurnstileToken(form);
    const response = await window.salowtechApiFetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `${name} (${company})`,
        phone: '',
        email,
        message,
        service: `Testimonial: ${service}`,
        sourcePage: 'testimonials', turnstileToken
      })
    });
    const result = await response.json();
    if (response.status !== 201 || !result.success || result.database?.synced !== true) { throw new Error('Save not confirmed'); }
  } catch (_) {
    delete form.dataset.submitting;
    alert('Your testimonial could not be saved. Please try again.');
    if (submitBtn) { submitBtn.disabled = false; submitBtn.innerText = 'Submit for Review'; }
    return;
  }

  delete form.dataset.submitting;
  if (typeof window.closeSubmitTestimonialModal === 'function') {
    window.closeSubmitTestimonialModal();
  }
  alert('Thank you! Your testimonial has been submitted for review.');
  form.reset();
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.innerText = 'Submit for Review';
  }
};

/* --------------------------------------------------------------------------
   Upfront Continuous Hero Headline Cycler (No Scroll Required)
   Cycles smoothly between:
   1. "Your growth, our engineering."
   2. "Your problem, our solution."
   3. "Built by real engineers — Salow Technologies" with mascot
   -------------------------------------------------------------------------- */
function initHeroHeadlineCycler() {
  const slides = document.querySelectorAll('.hero-cycle-slide');
  if (!slides || slides.length < 2) return;

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mediaQuery && mediaQuery.matches) return;

  let currentIndex = 0;
  const cycleInterval = 3800;
  let intervalId = null;

  const tick = () => {
    const currentSlide = slides[currentIndex];
    if (!currentSlide) return;

    currentSlide.classList.remove('is-active');
    currentSlide.classList.add('is-exiting');

    setTimeout(() => {
      currentSlide.classList.remove('is-exiting');
    }, 750);

    currentIndex = (currentIndex + 1) % slides.length;
    const nextSlide = slides[currentIndex];
    if (!nextSlide) return;

    nextSlide.classList.add('is-entering');
    requestAnimationFrame(() => {
      nextSlide.classList.remove('is-entering');
      nextSlide.classList.add('is-active');
    });
  };

  const startLoop = () => {
    if (!intervalId) {
      intervalId = setInterval(tick, cycleInterval);
    }
  };

  const stopLoop = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  const heroSection = document.getElementById('hero') || slides[0].closest('section');
  if (heroSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        startLoop();
      } else {
        stopLoop();
      }
    }, { rootMargin: '100px 0px' });
    observer.observe(heroSection);
  } else {
    startLoop();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else if (!heroSection || heroSection.getBoundingClientRect().bottom > 0) startLoop();
  });
}
