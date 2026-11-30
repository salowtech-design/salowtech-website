// Preview sheet modal behavior (externalized from the component inline script, strict-CSP plan).
(function () {
  const modal = document.getElementById("nx-sheet-modal");
  const panel = document.getElementById("nx-sheet-panel-el");
  const backdropBtn = document.getElementById("nx-backdrop-btn");
  const closeBtn = document.getElementById("nx-sheet-close-btn");
  const form = document.getElementById("nx-sheet-form");
  const formContainer = document.getElementById("nx-form-container");
  const successView = document.getElementById("nx-success-view");
  const successNameEl = document.getElementById("nx-success-name");
  const successWhatsAppLink = document.getElementById("nx-success-whatsapp-link");
  const successCloseBtn = document.getElementById("nx-success-close-btn");
  const whatsappBtn = document.getElementById("nx-whatsapp-btn");
  const emailBtn = document.getElementById("nx-email-btn");
  const emailBtnText = document.getElementById("nx-email-btn-text");

  const SALOWTECH_WHATSAPP_NUMBER = "916351788935";

  // Inline copy of src/lib/whatsapp.mjs canonicalWhatsAppLink (this script is is:inline and
  // cannot import). tests/whatsapp-links.test.mjs drift-guards the two copies.
  function canonicalWhatsAppLink(message) {
    const base = `https://wa.me/${SALOWTECH_WHATSAPP_NUMBER}`;
    if (!message) return base;
    const encoded = encodeURIComponent(message)
      .replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())
      .replace(/%20/g, "+");
    return `${base}?text=${encoded}`;
  }

  // Track state
  let selectedType = "client";
  let selectedNeed = "";
  let lastOpener = null;

  const focusableInPanel = () => {
    if (!panel) return [];
    return [...panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
  };

  // 1. Open Modal Function with Spring Ease
  window.openPreviewSheet = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!modal) return;
    // Remember the trigger so close can return focus to it (ARIA dialog pattern).
    const triggerEl = e && e.currentTarget instanceof HTMLElement ? e.currentTarget : null;
    lastOpener = triggerEl || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    modal.classList.remove("hidden", "is-closing");
    void modal.offsetWidth; // Force reflow
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    if (window.lenis && typeof window.lenis.stop === "function") {
      window.lenis.stop();
    }
    if (panel) panel.focus();
  };

  // 2. Close Modal Function with Silky Exit Ease
  window.closePreviewSheet = function () {
    if (!modal || modal.classList.contains("is-closing")) return;
    modal.classList.add("is-closing");
    setTimeout(() => {
      modal.classList.remove("is-open", "is-closing");
      modal.classList.add("hidden");
      document.body.style.overflow = "";
      if (window.lenis && typeof window.lenis.start === "function") {
        window.lenis.start();
      }
      // Restore focus to the element that opened the sheet.
      if (lastOpener && document.contains(lastOpener)) {
        lastOpener.focus({ preventScroll: true });
      }
      lastOpener = null;
    }, 220);
  };

  // Focus trap: keep Tab / Shift+Tab cycling inside the open sheet.
  if (modal) modal.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !modal.classList.contains("is-open")) return;
    const items = focusableInPanel();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panel || !modal.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !modal.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  });

  if (panel) {
    panel.addEventListener(
      "wheel",
      (e) => {
        e.stopPropagation();
      },
      { passive: true }
    );
    panel.addEventListener(
      "touchmove",
      (e) => {
        e.stopPropagation();
      },
      { passive: true }
    );
  }

  if (backdropBtn) backdropBtn.addEventListener("click", window.closePreviewSheet);
  if (closeBtn) closeBtn.addEventListener("click", window.closePreviewSheet);
  if (successCloseBtn) successCloseBtn.addEventListener("click", window.closePreviewSheet);

  // Close on Escape key
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("is-open")) {
      window.closePreviewSheet();
    }
  });

  // 3. Bind ALL "Get Started" buttons across the entire website
  function bindGetStartedTriggers() {
    const selectors = [
      ".nav-btn-primary",
      ".nav-btn-mobile",
      "#mobile-drawer-get-started",
      "[data-open-preview-sheet]"
    ];
    document.querySelectorAll(selectors.join(",")).forEach((btn) => {
      if (!btn.dataset.nxBound) {
        btn.dataset.nxBound = "true";
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          lastOpener = btn;
          window.openPreviewSheet(e);
        });
      }
    });
  }

  bindGetStartedTriggers();
  document.addEventListener("DOMContentLoaded", bindGetStartedTriggers);
  window.addEventListener("load", bindGetStartedTriggers);

  // 4. Enquiry Type Radio Card Selection
  const typeCards = document.querySelectorAll(".nx-type-card");
  typeCards.forEach((card) => {
    card.addEventListener("click", function () {
      typeCards.forEach((c) => {
        c.classList.remove("is-selected");
        const dot = c.querySelector(".nx-dot");
        if (dot) {
          dot.className = "nx-dot absolute right-3.5 top-3.5 size-2.5 rounded-full border border-neutral-300";
        }
        const radio = c.querySelector("input[type='radio']");
        if (radio) radio.checked = false;
      });

      card.classList.add("is-selected");
      const dot = card.querySelector(".nx-dot");
      if (dot) {
        dot.className =
          "nx-dot absolute right-3.5 top-3.5 size-2.5 rounded-full bg-[#7D3024] ring-4 ring-[#7D3024]/25";
      }
      const radio = card.querySelector("input[type='radio']");
      if (radio) {
        radio.checked = true;
        selectedType = radio.value;
      }
    });
  });

  // 5. Need Pills Selection (Single Select Only)
  const needPills = document.querySelectorAll(".nx-need-pill");
  needPills.forEach((pill) => {
    pill.addEventListener("click", function () {
      const need = pill.getAttribute("data-need");
      if (selectedNeed === need) {
        selectedNeed = "";
        pill.classList.remove("is-active");
        pill.setAttribute("aria-checked", "false");
      } else {
        selectedNeed = need;
        needPills.forEach((p) => {
          p.classList.remove("is-active");
          p.setAttribute("aria-checked", "false");
        });
        pill.classList.add("is-active");
        pill.setAttribute("aria-checked", "true");
      }
    });
  });

  // Helper: Gather Form Values
  function getFormValues() {
    const name = (document.getElementById("nx-input-name")?.value || "").trim();
    const email = (document.getElementById("nx-input-email")?.value || "").trim();
    const countryCode = (document.getElementById("nx-country-code")?.value || "+91").trim();
    const rawNumber = (document.getElementById("nx-input-phone")?.value || "").trim();
    const phone = rawNumber ? `${countryCode} ${rawNumber}` : "";
    const message = (document.getElementById("nx-input-message")?.value || "").trim();
    const needs = selectedNeed;
    const typeLabel = selectedType === "agency" ? "For an agency (White label)" : "For my business";
    const honeypot = (document.getElementById("nx-url2")?.value || "").trim();

    return { name, email, phone, message, needs, typeLabel, honeypot };
  }

  // Helper: Form Validation
  function validateForm() {
    const { name, email } = getFormValues();
    let isValid = true;

    const nameError = document.getElementById("nx-error-name");
    const emailError = document.getElementById("nx-error-email");
    const nameInput = document.getElementById("nx-input-name");
    const emailInput = document.getElementById("nx-input-email");

    if (!name || name.length < 2) {
      if (nameError) nameError.classList.remove("hidden");
      if (nameInput) nameInput.setAttribute("aria-invalid", "true");
      isValid = false;
    } else {
      if (nameError) nameError.classList.add("hidden");
      if (nameInput) nameInput.removeAttribute("aria-invalid");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      if (emailError) emailError.classList.remove("hidden");
      if (emailInput) emailInput.setAttribute("aria-invalid", "true");
      isValid = false;
    } else {
      if (emailError) emailError.classList.add("hidden");
      if (emailInput) emailInput.removeAttribute("aria-invalid");
    }

    return isValid;
  }

  // 6. Action 1: Send on Messaging
  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", async function (e) {
      e.preventDefault();
      const data = getFormValues();

      // Honeypot check
      if (data.honeypot) {
        window.closePreviewSheet();
        return;
      }

      // Messaging message template
      let waText = `Hi Salowtech, I'd like to get a free homepage preview!\n\n`;
      waText += `*Enquiry For:* ${data.typeLabel}\n`;
      if (data.needs) waText += `*What I Need:* ${data.needs}\n`;
      if (data.name) waText += `*My Name:* ${data.name}\n`;
      if (data.email) waText += `*My Email:* ${data.email}\n`;
      if (data.phone) waText += `*Messaging/Phone:* ${data.phone}\n`;
      if (data.message) waText += `*Brief Notes:* ${data.message}\n`;

      // Save first. Opening Messaging does not send the customer's message.
      if (!validateForm()) return;
      if (form.dataset.whatsappSaving === 'true') return;
      form.dataset.whatsappSaving = 'true';whatsappBtn.disabled = true;
      const pendingWindow = window.open('about:blank', '_blank');
      try {
        await window.saveSalowtechInquiry({name:data.name,email:data.email||'',phone:data.phone||'',service:data.needs||'Homepage Preview',sourcePage:location.pathname,message:`[Messaging Preview Request] Type: ${data.typeLabel} | Needs: ${data.needs} | Notes: ${data.message}`,_gotcha:data.honeypot});
      } catch (_) {
        if(pendingWindow)pendingWindow.close();
        let notice=form.querySelector('[role="alert"]');if(!notice){notice=document.createElement('p');notice.setAttribute('role','alert');form.appendChild(notice);}
        notice.textContent='Your inquiry could not be saved. Your entries are still here. Retry, or contact us directly.';
        delete form.dataset.whatsappSaving;whatsappBtn.disabled=false;return;
      }
      delete form.dataset.whatsappSaving;whatsappBtn.disabled=false;
      // Open Messaging
      const waUrl = canonicalWhatsAppLink(waText);
      if (pendingWindow) { pendingWindow.opener = null; pendingWindow.location.href = waUrl; }
      else {
        const link = document.createElement('a');link.href=waUrl;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Inquiry saved. Open Messaging to send your message.';form.appendChild(link);return;
      }
      window.closePreviewSheet();
    });
  }

  // 7. Action 2: Send by Email (the database provider Persistence)
  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!validateForm()) return;

      const data = getFormValues();

      // Honeypot trap
      if (data.honeypot) {
        showSuccess(data.name || "there");
        return;
      }

      // Disable button & show loading state
      if (emailBtn) {
        emailBtn.disabled = true;
        if (emailBtnText) {
          emailBtnText.innerHTML = `
            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
            </svg>
            Sending...
          `;
        }
      }

      try {
        // API Endpoint call
        const turnstileToken = await window.getTurnstileToken(form);
        const response = await window.salowtechApiFetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            phone: data.phone || "",
            service: data.needs || "Free Homepage Preview",
            sourcePage: window.location.pathname,
            message: `[Homepage Preview Inquiry]\nEnquiry Type: ${data.typeLabel}\nRequired Solutions: ${data.needs || "General Homepage"}\nClient Brief: ${data.message || "No additional brief provided."}`,
            _gotcha: data.honeypot, turnstileToken
          }),
          signal: AbortSignal.timeout(15000)
        });

        const result = await response.json();
        if (response.status !== 201 || !result.success || result.database?.synced !== true) throw new Error("Save not confirmed");
        showSuccess(data.name, data);
      } catch (err) {
        let notice = form.querySelector('[role="alert"]');
        if (!notice) { notice = document.createElement("p"); notice.setAttribute("role", "alert"); form.appendChild(notice); }
        notice.textContent = "Your request could not be saved. Please try again or use Messaging.";
        if (emailBtn) emailBtn.disabled = false;
        if (emailBtnText) emailBtnText.textContent = "Send by Email";
      }
    });
  }

  function showSuccess(name, data) {
    if (formContainer) formContainer.classList.add("hidden");
    if (successView) {
      successView.classList.remove("hidden");
      if (successNameEl) successNameEl.textContent = name;
      if (successWhatsAppLink && data) {
        const quickText = `Hi Salowtech, I just requested a free homepage preview on your website (Name: ${data.name}, Email: ${data.email}).`;
        successWhatsAppLink.href = canonicalWhatsAppLink(quickText);
      }
    }
  }
})();
