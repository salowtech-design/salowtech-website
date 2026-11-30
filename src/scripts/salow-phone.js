const root = document.querySelector("#salow-phone-screen");
if (root) {
  const app = root.querySelector("#salow-phone-app"),
    home = root.querySelector("#salow-phone-home"),
    content = root.querySelector("#salow-app-content");
  let phoneVisible=false;
  const syncPhoneVisibility=()=>{const hidden=phoneVisible&&!app.hidden&&matchMedia('(max-width:700px)').matches;document.body.classList.toggle('salow-phone-in-use',hidden);const stage=document.getElementById('mascot-3d-stage');if(stage)stage.inert=hidden;};
  const phoneObserver=new IntersectionObserver(entries=>{phoneVisible=entries[0].isIntersecting;syncPhoneVisibility();},{threshold:0});
  phoneObserver.observe(root);
  const appObserver=new MutationObserver(syncPhoneVisibility);
  appObserver.observe(app,{attributes:true,attributeFilter:['hidden']});
  const keepComposerReachable=()=>{
    if(document.activeElement?.id!=='salow-ai-input')return;
    const nav=app.querySelector('nav');
    const viewport=window.visualViewport;
    const bottom=(viewport?.offsetTop||0)+(viewport?.height||innerHeight)-10;
    const delta=nav.getBoundingClientRect().bottom-bottom;
    if(delta>0)window.scrollBy(0,delta);
  };
  const onViewportResize=()=>{syncPhoneVisibility();requestAnimationFrame(keepComposerReachable);};
  root.addEventListener('focusin',event=>{if(event.target.id==='salow-ai-input')requestAnimationFrame(keepComposerReachable);});
  window.visualViewport?.addEventListener('resize',onViewportResize,{passive:true});
  window.addEventListener('resize',onViewportResize,{passive:true});
  window.addEventListener('pagehide',event=>{if(event.persisted)return;phoneObserver.disconnect();appObserver.disconnect();window.visualViewport?.removeEventListener('resize',onViewportResize);window.removeEventListener('resize',onViewportResize);document.body.classList.remove('salow-phone-in-use');const stage=document.getElementById('mascot-3d-stage');if(stage)stage.inert=false;});
  let active = "home",
    pending = false;
  const messages = [];
  const screens = [];
  let brief = { service: "Business website", goal: "" };
  function updateClock() {
    const now = new Date();
    const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
    root.querySelector("#salow-clock-time").textContent = time;
    root.querySelector("#salow-status-time").textContent = time;
    root.querySelector("#salow-clock-date").textContent = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric"
    }).format(now);
  }
  updateClock();
  const clockTick = setInterval(updateClock, 30000);
  window.addEventListener("pagehide", () => clearInterval(clockTick), { once: true });
  const services = [
    ["Web development", "Business websites and web applications.", "/web-development"],
    ["Mobile apps", "Mobile-first products for your business.", "/mobile-app-development"],
    ["Business software", "CRM, HRM and ERP tools built around your work.", "/crm-development"],
    ["AI assistants", "Website and voice assistant solutions.", "/ai-voice-assistant"]
  ];
  function chatLog() {
    const log = content.querySelector(".salow-ai-log");
    if (!log) return;
    log.replaceChildren();
    for (const m of messages) {
      const div = document.createElement("div");
      div.className = "salow-ai-message";
      div.dataset.role = m.role;
      div.textContent = m.text;
      log.append(div);
    }
    log.scrollTop = log.scrollHeight;
  }
  function remember() {
    return {
      key: active,
      html: content.innerHTML,
      scroll: content.scrollTop,
      fields: [...content.querySelectorAll("input,textarea,select")].map((e) => ({ id: e.id, value: e.value }))
    };
  }
  function markTabs() {
    root
      .querySelectorAll("[data-salow-tab]")
      .forEach((b) => b.setAttribute("aria-selected", String(b.dataset.salowTab === active)));
  }
  function closeApp() {
    hideOverlays();
    app.hidden = true;
    home.hidden = false;
    screens.length = 0;
    root.querySelector("#salow-app-open").focus({ preventScroll: true });
  }
  function goBack() {
    if (!screens.length) {
      closeApp();
      return;
    }
    const state = screens.pop();
    active = state.key;
    content.dataset.view = active;
    content.innerHTML = state.html;
    for (const f of state.fields) {
      const e = document.getElementById(f.id);
      if (e) e.value = f.value;
    }
    if (active === "ai") {
      chatLog();
      const b = content.querySelector("#salow-ai-form button");
      b.disabled = pending;
      b.textContent = pending ? "…" : "Send";
    }
    markTabs();
    content.scrollTop = state.scroll;
    content.classList.remove("salow-content-enter");
    void content.offsetWidth;
    content.classList.add("salow-content-enter");
  }
  function tab(key, record = true) {
    if (record && key === active) return;
    if (record && content.childElementCount) screens.push(remember());
    active = key;
    content.dataset.view = key;
    content.scrollTop = 0;
    root
      .querySelectorAll("[data-salow-tab]")
      .forEach((b) => b.setAttribute("aria-selected", String(b.dataset.salowTab === key)));
    if (key === "home")
      content.innerHTML =
        '<div class="salow-welcome"><small>FROM IDEA TO IMPACT</small><h4>Let’s build<br>what’s next.</h4><p>Your next digital chapter starts here.</p></div><div class="salow-ai-hero"><span>✧</span><h5>A little clarity.<br>A better starting point.</h5><p>Tell our AI about your business.<br>Explore what you could build.</p><button data-salow-tab="ai">Talk to AI support ↗</button></div><div class="salow-home-actions"><button data-salow-tab="plan"><span>＋</span>Project planner</button><button data-salow-tab="services"><span>▦</span>Explore services</button></div><div class="salow-section-label"><span>HOW WE START</span><span>01 — 03</span></div><ol class="salow-process"><li><b>01</b><div>Share your idea<small>Start with what your business needs.</small></div></li><li><b>02</b><div>Discuss the scope<small>Agree what the project should include.</small></div></li><li><b>03</b><div>Plan the build<small>Discuss timing and pricing with the team.</small></div></li></ol>';
    if (key === "services")
      content.innerHTML =
        "<small>OUR CAPABILITIES</small><h4>Built around<br>your business.</h4><p>Choose a starting point. Every project begins with your goals.</p>" +
        services
          .map(
            ([n, d, url]) =>
              `<article class="salow-card"><h5>${n}</h5><p>${d}</p><a href="${url}">Explore service →</a></article>`
          )
          .join("");
    if (key === "plan") {
      content.innerHTML =
        '<small>YOUR NEXT CHAPTER</small><h4>Shape your idea.</h4><p>A private starting brief. No quote, commitment or submission.</p><form id="salow-plan"><label>What are you building?<select id="salow-plan-service"><option>Business website</option><option>Mobile app</option><option>CRM / business software</option><option>AI assistant</option></select></label><label>What should it help with?<textarea id="salow-plan-goal" maxlength="500" placeholder="Tell us your goal..."></textarea></label><button type="submit">Create my brief →</button></form><div id="salow-plan-result"></div>';
      content.querySelector("#salow-plan-service").value = brief.service;
      content.querySelector("#salow-plan-goal").value = brief.goal;
    }
    if (key === "about")
      content.innerHTML =
        '<small>THE PEOPLE BEHIND THE BUILD</small><h4>Meet<br>Salowtech.</h4><p>A technology company helping businesses build websites, apps, business software and AI solutions.</p><div class="salow-card"><h5>Have an idea?</h5><p>Tell us what you want to build. Scope, timing and pricing are discussed for your project.</p><a href="/contact-us">Contact the team →</a></div>';
    if (key === "ai") {
      content.innerHTML =
        '<small>YOUR IDEA, ONE CONVERSATION AWAY</small><h4>AI support ✧</h4><p>Ask about services or shape your next project.</p><div class="salow-ai-suggestions"><button data-ai-prompt="Which Salowtech service fits my business?">Find my service</button><button data-ai-prompt="What should I prepare before building a website?">Plan a website</button></div><div class="salow-ai-log" role="log" tabindex="0" aria-label="AI conversation" aria-live="polite"></div><form id="salow-ai-form"><label for="salow-ai-input" class="salow-ai-note">Your question</label><textarea id="salow-ai-input" maxlength="1200" required placeholder="Mere business ke liye website chahiye..."></textarea><button type="submit" aria-label="Send message" ' +
        (pending ? "disabled" : "") +
        ">" +
        (pending ? "…" : "Send") +
        '</button></form><p class="salow-ai-note">External AI processes sent questions. It can be wrong. Do not share secrets. <a href="/privacy-policy#website-ai" target="_blank" rel="noopener">Privacy</a>.</p>';
      chatLog();
    }
    content.classList.remove("salow-content-enter");
    void content.offsetWidth;
    content.classList.add("salow-content-enter");
  }
  const control = root.querySelector("#salow-control-panel"),
    island = root.querySelector("#salow-island-panel"),
    controlOpen = root.querySelector("#salow-control-open"),
    islandOpen = root.querySelector("#salow-island");
  function hideOverlays() {
    clearTimeout(islandTimer);
    control.hidden = true;
    island.hidden = true;
    controlOpen.setAttribute("aria-expanded", "false");
    islandOpen.setAttribute("aria-expanded", "false");
  }
  let islandTimer;
  function activity(notify = false) {
    islandOpen.dataset.busy = String(pending);
    if (notify && control.hidden && active !== "ai") {
      clearTimeout(islandTimer);
      island.hidden = false;
      islandOpen.setAttribute("aria-expanded", "true");
      islandTimer = setTimeout(
        () => {
          island.hidden = true;
          islandOpen.setAttribute("aria-expanded", "false");
        },
        pending ? 1900 : 2500
      );
    }
    root.querySelector("#salow-activity-title").textContent = pending
      ? "AI is thinking…"
      : messages.length
        ? "Conversation ready"
        : "Your build companion";
    root.querySelector("#salow-activity-detail").textContent = pending
      ? "Your message is being sent to the website’s AI service."
      : messages.length
        ? "Return to your conversation. Your messages stay here while you explore."
        : "Salowtech AI is ready for your next idea.";
  }
  controlOpen.addEventListener("click", () => {
    const open = control.hidden;
    hideOverlays();
    control.hidden = !open;
    controlOpen.setAttribute("aria-expanded", String(open));
  });
  islandOpen.addEventListener("click", () => {
    const open = island.hidden;
    hideOverlays();
    activity();
    island.hidden = !open;
    islandOpen.setAttribute("aria-expanded", String(open));
  });
  let statusTouch = null;
  root.querySelector(".play-status").addEventListener("pointerdown", (e) => {
    statusTouch = { x: e.clientX, y: e.clientY };
  });
  root.querySelector(".play-status").addEventListener("pointerup", (e) => {
    if (statusTouch && e.clientY - statusTouch.y > 24) {
      hideOverlays();
      control.hidden = false;
      controlOpen.setAttribute("aria-expanded", "true");
    }
    statusTouch = null;
  });
  root
    .querySelector("#salow-brightness")
    .addEventListener(
      "input",
      (e) => (root.querySelector("#salow-screen-dim").style.opacity = String((100 - Number(e.target.value)) / 130))
    );
  root.querySelector("#salow-appearance").addEventListener("click", (e) => {
    const button = e.currentTarget,
      on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("small").textContent = on ? "Cool" : "Warm";
    root.classList.toggle("demo-cool", on);
  });
  root.querySelector("#salow-motion").addEventListener("input", (e) => {
    root.classList.toggle("demo-focus", Number(e.target.value) < 50);
    const f = root.querySelector("[data-demo-toggle=focus]");
    f.setAttribute("aria-pressed", String(Number(e.target.value) < 50));
    f.querySelector("small").textContent = Number(e.target.value) < 50 ? "Focus on" : "Focus";
  });
  root.querySelector("#salow-home-gesture").addEventListener("click", closeApp);
  root.querySelector("#salow-app-open").addEventListener("click", () => {
    home.hidden = true;
    app.hidden = false;
    app.classList.remove("salow-open-anim");
    void app.offsetWidth;
    app.classList.add("salow-open-anim");
    tab(active, false);
  });
  root.querySelector("#salow-app-close").addEventListener("click", closeApp);
  root.querySelector("#salow-app-back").addEventListener("click", goBack);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!control.hidden || !island.hidden) {
        e.preventDefault();
        hideOverlays();
      } else if (!app.hidden) {
        e.preventDefault();
        goBack();
      }
    }
  });
  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-overlay-close]")) hideOverlays();
    if (e.target.closest("[data-island-ai]")) {
      hideOverlays();
      home.hidden = true;
      app.hidden = false;
      tab("ai");
    }
    const toggle = e.target.closest("[data-demo-toggle]");
    if (toggle) {
      const on = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", String(on));
      if (toggle.querySelector("small")) toggle.querySelector("small").textContent = on ? "Focus on" : "Focus";
      if (toggle.dataset.demoToggle === "focus") root.classList.toggle("demo-focus", on);
    }
    const button = e.target.closest("[data-salow-tab]");
    if (button) tab(button.dataset.salowTab);
    const prompt = e.target.closest("[data-ai-prompt]");
    if (prompt) {
      const field = content.querySelector("#salow-ai-input");
      field.value = prompt.dataset.aiPrompt;
      field.focus();
    }
    if (e.target.closest("[data-plan-ai]")) {
      tab("ai");
      content.querySelector("#salow-ai-input").value = "Help me plan a " + brief.service + ": " + brief.goal;
    }
  });
  root.addEventListener("submit", async (e) => {
    if (e.target.id === "salow-plan") {
      e.preventDefault();
      brief = {
        service: content.querySelector("#salow-plan-service").value,
        goal: content.querySelector("#salow-plan-goal").value.trim()
      };
      const target = content.querySelector("#salow-plan-result");
      target.replaceChildren();
      const summary = document.createElement("p");
      summary.className = "salow-card";
      summary.textContent = brief.service + ": " + (brief.goal || "Let us explore the scope together.");
      target.append(summary);
      const next = document.createElement("button");
      next.dataset.planAi = "";
      next.textContent = "Explore this with AI →";
      target.append(next);
      return;
    }
    if (e.target.id !== "salow-ai-form") return;
    e.preventDefault();
    if (pending) return;
    const input = content.querySelector("#salow-ai-input"),
      text = input.value.trim();
    if (!text || text.length > 1200) return;
    messages.push({ role: "user", text });
    input.value = "";
    pending = true;
    activity(true);
    const button = e.target.querySelector("button");
    button.disabled = true;
    button.textContent = "…";
    chatLog();
    try {
      const res = await window.salowtechApiFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
        signal: AbortSignal.timeout(22000)
      });
      const data = await res.json();
      if (!res.ok || typeof data.reply !== "string") throw Error("unavailable");
      messages.push({ role: "assistant", text: data.reply });
    } catch {
      messages.push({
        role: "assistant",
        text: "The AI is unavailable right now. Please try again, or contact the team from About."
      });
    } finally {
      pending = false;
      activity(true);
      if (active === "ai") {
        const b = content.querySelector("#salow-ai-form button");
        if (b) {
          b.disabled = false;
          b.textContent = "Send";
        }
        chatLog();
      }
    }
  });
}
