// Blog index category pills (externalized from the page inline script, strict-CSP plan).
(function () {
  const pills = document.querySelectorAll(".blog-cat-pill");
  const searchInput = document.getElementById("blog-search-input");
  const countBadge = document.getElementById("blog-count-badge");
  const cards = document.querySelectorAll(".blog-card-item");
  const newsletterItem = document.querySelector(".blog-newsletter-item");
  const emptyState = document.getElementById("blog-empty-state");
  const filterToggleBtn = document.getElementById("blog-filter-toggle-btn");
  const filterMenu = document.getElementById("blog-filter-menu");
  const filterLabel = document.getElementById("blog-filter-btn-label");
  const filterMenuItems = document.querySelectorAll(".blog-filter-menu-item");
  const newsletterForm = document.getElementById("blog-newsletter-form");

  let currentCategory = "all";
  let currentQuery = "";

  function filterArticles() {
    let visibleCount = 0;
    const q = currentQuery.trim().toLowerCase();

    cards.forEach((card) => {
      const category = card.getAttribute("data-category") || "";
      const pill = card.getAttribute("data-pill") || "";
      const searchData = card.getAttribute("data-search") || "";

      let matchesCat = false;
      if (currentCategory === "all") {
        matchesCat = true;
      } else if (currentCategory === "AI") {
        matchesCat = category.toLowerCase().includes("ai") || pill.toLowerCase().includes("ai");
      } else if (currentCategory === "SEO") {
        matchesCat = category.toLowerCase().includes("seo") || pill.toLowerCase().includes("seo");
      } else {
        matchesCat =
          category.toLowerCase().includes(currentCategory.toLowerCase()) ||
          pill.toLowerCase().includes(currentCategory.toLowerCase());
      }

      let matchesQuery = true;
      if (q) {
        matchesQuery = searchData.includes(q);
      }

      if (matchesCat && matchesQuery) {
        card.classList.remove("hidden");
        visibleCount++;
      } else {
        card.classList.add("hidden");
      }
    });

    // Toggle newsletter box: show only on "all" category when no search is active
    if (newsletterItem) {
      if (currentCategory === "all" && !q) {
        newsletterItem.classList.remove("hidden");
      } else {
        newsletterItem.classList.add("hidden");
      }
    }

    // Toggle empty state
    if (emptyState) {
      if (visibleCount === 0) {
        emptyState.classList.remove("hidden");
      } else {
        emptyState.classList.add("hidden");
      }
    }

    // Update count badge
    if (countBadge) {
      countBadge.textContent = `${visibleCount} Article${visibleCount === 1 ? "" : "s"}`;
    }
  }

  function setCategory(catId, label) {
    currentCategory = catId;
    pills.forEach((p) => {
      if (p.getAttribute("data-category") === catId) {
        p.classList.add("active", "bg-slate-900", "text-white", "shadow-xs");
        p.classList.remove("bg-white", "text-stone-700", "border");
      } else {
        p.classList.remove("active", "bg-slate-900", "text-white", "shadow-xs");
        p.classList.add("bg-white", "text-stone-700", "border");
      }
    });

    if (filterLabel && label) {
      filterLabel.textContent = label;
    }

    filterArticles();
  }

  // Pill click handlers
  pills.forEach((p) => {
    p.addEventListener("click", function () {
      const cat = this.getAttribute("data-category");
      const label = this.getAttribute("data-label");
      setCategory(cat, label);
    });
  });

  // Search input handler
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      currentQuery = this.value;
      filterArticles();
    });
  }

  // Filter dropdown toggle
  if (filterToggleBtn && filterMenu) {
    filterToggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      filterMenu.classList.toggle("hidden");
    });

    document.addEventListener("click", function (e) {
      if (!filterToggleBtn.contains(e.target) && !filterMenu.contains(e.target)) {
        filterMenu.classList.add("hidden");
      }
    });

    filterMenuItems.forEach((item) => {
      item.addEventListener("click", function () {
        const filter = this.getAttribute("data-filter");
        const label = this.textContent.trim();
        setCategory(filter, label);
        filterMenu.classList.add("hidden");
      });
    });
  }

  // Newsletter form submit handler
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      if(this.dataset.saving==='true'||!this.reportValidity())return;
      this.dataset.saving='true';const button=this.querySelector('button[type=submit]');button.disabled=true;
      const email=this.querySelector('input[type=email]').value.trim();
      let notice=this.querySelector('[aria-live]');if(!notice){notice=document.createElement('p');notice.setAttribute('aria-live','polite');this.appendChild(notice);}
      notice.textContent='Saving request...';
      try{
        await window.saveSalowtechInquiry({name:'Newsletter subscriber',email,phone:'',message:'Please record my interest in Salowtech Dispatch email updates.',service:'Newsletter signup request',sourcePage:location.pathname});
        notice.setAttribute('role','status');notice.textContent='Your signup request was saved. Automated newsletter delivery is not enabled yet.';this.reset();
      }catch(_){notice.setAttribute('role','alert');notice.textContent='Your signup request could not be saved. Please retry.';}
      finally{delete this.dataset.saving;button.disabled=false;}
    });
  }
})();
