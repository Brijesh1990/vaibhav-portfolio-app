/* ==========================================================================
   Vaibhav Sharma — Data Analytics Portfolio
   Interactions: Left-Side Mobile Drawer, Scrollspy, Filters, Modals & Form
   ========================================================================== */

(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------------
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const toastEl = $("#toast");
  const toastMessageEl = $("#toastMessage");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastMessageEl) return;
    toastMessageEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 3200);
  }

  // Dynamic footer year
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ------------------------------------------------------------------------
  // Sticky Header Elevation on Scroll
  // ------------------------------------------------------------------------
  const siteHeader = $("#siteHeader");
  function syncHeaderState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 18);
  }
  window.addEventListener("scroll", syncHeaderState, { passive: true });
  syncHeaderState();

  // ------------------------------------------------------------------------
  // Left-Side Mobile Drawer Navbar
  // ------------------------------------------------------------------------
  const mobileMenuBtn = $("#mobileMenuBtn");
  const mobileDrawer = $("#mobileDrawer");
  const drawerBackdrop = $("#drawerBackdrop");
  const closeDrawerBtn = $("#closeDrawerBtn");

  let lastFocusedBeforeDrawer = null;

  function isDrawerOpen() {
    return mobileDrawer?.classList.contains("is-open") ?? false;
  }

  function openDrawer() {
    if (!mobileDrawer || !drawerBackdrop || !mobileMenuBtn) return;
    lastFocusedBeforeDrawer = document.activeElement;
    mobileDrawer.classList.add("is-open");
    drawerBackdrop.classList.add("is-open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    drawerBackdrop.setAttribute("aria-hidden", "false");
    mobileMenuBtn.setAttribute("aria-expanded", "true");
    mobileMenuBtn.setAttribute("aria-label", "Close navigation menu");
    document.body.classList.add("drawer-open");

    // Move keyboard focus smoothly into the drawer close button
    requestAnimationFrame(() => closeDrawerBtn?.focus({ preventScroll: true }));
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (!mobileDrawer || !drawerBackdrop || !mobileMenuBtn || !isDrawerOpen()) return;
    mobileDrawer.classList.remove("is-open");
    drawerBackdrop.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    drawerBackdrop.setAttribute("aria-hidden", "true");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
    mobileMenuBtn.setAttribute("aria-label", "Open navigation menu");
    document.body.classList.remove("drawer-open");

    if (restoreFocus && lastFocusedBeforeDrawer instanceof HTMLElement) {
      lastFocusedBeforeDrawer.focus({ preventScroll: true });
    }
  }

  mobileMenuBtn?.addEventListener("click", () => {
    if (isDrawerOpen()) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  closeDrawerBtn?.addEventListener("click", () => closeDrawer());
  drawerBackdrop?.addEventListener("click", () => closeDrawer());

  // Close drawer when any mobile navigation link is clicked
  $$(".drawer-nav-item, .drawer-close-on-click").forEach((link) => {
    link.addEventListener("click", () => closeDrawer({ restoreFocus: false }));
  });

  // Automatically close drawer if viewport grows into desktop range
  const mdMediaQuery = window.matchMedia("(min-width: 768px)");
  mdMediaQuery.addEventListener("change", (event) => {
    if (event.matches && isDrawerOpen()) {
      closeDrawer({ restoreFocus: false });
    }
  });

  // Simple focus trap inside open mobile drawer
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && isDrawerOpen() && mobileDrawer) {
      const focusables = $$(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        mobileDrawer
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // ------------------------------------------------------------------------
  // Scrollspy (Highlights active section in BOTH desktop nav & left drawer)
  // ------------------------------------------------------------------------
  const sectionIds = ["home", "about", "experience", "tools", "projects", "education", "testimonials", "contact"];
  const navLinks = $$("[data-nav]");

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === id);
    });
  }

  const spyObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target?.id) {
        setActiveNav(visible[0].target.id);
      }
    },
    {
      rootMargin: "-25% 0px -55% 0px",
      threshold: [0.1, 0.25, 0.5],
    }
  );

  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) spyObserver.observe(el);
  });

  // ------------------------------------------------------------------------
  // Scroll Reveal Animations & Skill Bar Fill
  // ------------------------------------------------------------------------
  const revealItems = $$(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealSection(targetId) {
    const section = document.getElementById(targetId);
    if (!section) return;
    if (section.classList.contains("reveal")) section.classList.add("is-revealed");
    $$(".reveal", section).forEach((el) => el.classList.add("is-revealed"));
  }

  // Reveal target section immediately on any anchor navigation click
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", () => {
      const id = (anchor.getAttribute("href") || "").slice(1);
      if (id) revealSection(id);
    });
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 60px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // ------------------------------------------------------------------------
  // KPI Number Counter Animation
  // ------------------------------------------------------------------------
  const counterEls = $$("[data-count]");
  function animateCounter(el) {
    const target = parseFloat(el.dataset.count || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = target.toFixed(decimals) + suffix;
      }
    }
    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window && counterEls.length > 0) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  // ------------------------------------------------------------------------
  // Tools & Stack Interactive Category Filter
  // ------------------------------------------------------------------------
  const toolFilterButtons = $$("[data-tool-filter]");
  const toolCards = $$(".tool-card");

  toolFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.toolFilter;
      toolFilterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      toolCards.forEach((card) => {
        const matches = category === "all" || card.dataset.category === category;
        card.classList.toggle("is-filtered-out", !matches);
        if (matches) {
          card.classList.add("is-revealed", "is-visible");
        }
      });
    });
  });

  // ------------------------------------------------------------------------
  // Projects Filter
  // ------------------------------------------------------------------------
  const projectFilterButtons = $$("[data-project-filter]");
  const projectCards = $$(".project-card");

  projectFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tag = btn.dataset.projectFilter;
      projectFilterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      projectCards.forEach((card) => {
        const tags = (card.dataset.tags || "").split(",").map((t) => t.trim());
        const matches = tag === "all" || tags.includes(tag);
        card.classList.toggle("is-filtered-out", !matches);
        if (matches) {
          card.classList.add("is-revealed");
        }
      });
    });
  });

  // ------------------------------------------------------------------------
  // Project Case Study Modal
  // ------------------------------------------------------------------------
  const CASE_STUDIES = {
    retail: {
      category: "Retail Analytics · Power BI & Excel",
      title: "Retail Sales & Margin Command Center",
      question:
        "Which product categories, regions, and store clusters drove profitable growth — and which SKUs eroded margin during seasonal promotions?",
      dataset:
        "120+ retail outlets across 18 months (2.4M+ line-item transactions, anonymized sample CSV & SQL staging tables). Note: excluded wholesale clearance orders to prevent skewed unit margins.",
      steps: [
        "Unified inconsistent regional CSV exports inside Excel Power Query, normalizing dates, SKU codes, and duplicate invoice entries.",
        "Modeled a clean Star Schema in Power BI with dedicated Calendar, Store, Product, and Fact_Sales tables.",
        "Authored reusable DAX measures for YoY Growth %, Gross Margin %, Sell-Through Rate, and Rolling 3-Month Revenue.",
        "Added drill-through store views so regional managers could jump straight from headline KPIs to slow-moving SKUs.",
      ],
      snippetLabel: "DAX — Gross Margin % & YoY Delta",
      snippet: `Gross Margin % =
DIVIDE(
  SUM(FactSales[NetRevenue]) - SUM(FactSales[COGS]),
  SUM(FactSales[NetRevenue]),
  0
)

Rev YoY % =
VAR PrevYear = CALCULATE([Total Revenue], SAMEPERIODLASTYEAR(DimDate[Date]))
RETURN DIVIDE([Total Revenue] - PrevYear, PrevYear, 0)`,
      impact:
        "Cut weekly executive reporting effort by 38%, replaced 9 static spreadsheets, and surfaced slow-moving inventory worth ~₹18L for targeted bundle clearances.",
      tools: ["Power BI", "DAX", "Power Query", "Microsoft Excel", "SQL"],
    },
    churn: {
      category: "Product Analytics · SQL & Python",
      title: "Customer Churn & Retention Cohort Study",
      question:
        "At what exact stage after signup do B2B trial users drop off, and which activation behaviors strongly predict 90-day retention?",
      dataset:
        "1.1M+ product telemetry & subscription events stored in MySQL covering 14,200 trial workspaces. Limitations: mobile web events tracked separately from Q1 onward.",
      steps: [
        "Built SQL CTE pipelines with FIRST_VALUE() and DATEDIFF() window functions to bucket users into monthly acquisition cohorts.",
        "Exported aggregated retention matrices into Python (Pandas & Seaborn) to generate color-graded cohort heatmaps.",
        "Segmented active vs. churned accounts by first-week feature adoption (dashboard share, team invite, CSV import).",
      ],
      snippetLabel: "MySQL — Monthly Cohort Retention Query",
      snippet: `WITH cohort AS (
  SELECT user_id, DATE_FORMAT(MIN(event_date), '%Y-%m') AS cohort_month
  FROM user_events
  GROUP BY user_id
),
activity AS (
  SELECT e.user_id, c.cohort_month,
         PERIOD_DIFF(DATE_FORMAT(e.event_date, '%Y%m'),
                     REPLACE(c.cohort_month, '-', '')) AS month_idx
  FROM user_events e
  JOIN cohort c ON e.user_id = c.user_id
)
SELECT cohort_month, month_idx, COUNT(DISTINCT user_id) AS active_users
FROM activity
GROUP BY cohort_month, month_idx
ORDER BY cohort_month, month_idx;`,
      impact:
        "Found that accounts completing 2+ team invites in week one retained 2.3x higher at Month 3 — guiding an onboarding nudge that improved Day-30 activation by 11.4%.",
      tools: ["MySQL", "SQL Window Functions", "Python", "Pandas", "Seaborn"],
    },
    attrition: {
      category: "People Analytics · Excel, Jupyter & Streamlit",
      title: "Employee Attrition & Dept. Analytics App",
      question:
        "Which role characteristics, overtime patterns, and compensation bands correlate most closely with voluntary employee turnover?",
      dataset:
        "Public-style anonymized HR records (1,470 employee rows across 35 attributes). Note: cross-sectional snapshot — reflects correlation, not causal exit-interview proof.",
      steps: [
        "Audited nulls, category spelling, and salary outlier distributions inside Excel and Jupyter Notebook.",
        "Ran exploratory statistical summaries comparing turnover rates by department, overtime flag, tenure band, and commute distance.",
        "Wrapped charts into a lightweight Streamlit web app with sidebar filters so HR partners could inspect departments interactively.",
      ],
      snippetLabel: "Python (Pandas) — Overtime Attrition Rate",
      snippet: `summary = (
    df.groupby(["Department", "OverTime"])["AttritionFlag"]
      .agg(headcount="count", attrition_rate="mean")
      .assign(attrition_pct=lambda x: (x["attrition_rate"] * 100).round(1))
      .sort_values("attrition_pct", ascending=False)
)
print(summary)`,
      impact:
        "Highlighted that Sales representatives working regular overtime exited at 20.6% vs. 9.4% in Engineering — informing targeted workload balancing and retention check-ins.",
      tools: ["Microsoft Excel", "Jupyter Notebook", "Python", "Streamlit"],
    },
    pricing: {
      category: "Data Engineering · Python, APIs & SQLite",
      title: "E-Commerce Price Monitor & SQLite Pipeline",
      question:
        "How can category managers track daily competitor price drops across 4,800 SKUs without manually checking spreadsheets every morning?",
      dataset:
        "Daily structured JSON API responses and public catalog pages archived inside a normalized SQLite database with timestamped snapshots.",
      steps: [
        "Created modular Python extraction scripts using Requests & BeautifulSoup with polite retries and schema validation.",
        "Normalized currency strings, discount percentages, and pack sizes inside Pandas before appending snapshots to SQLite.",
        "Flagged margin-compression alerts whenever tracked competitor prices dropped more than 4% below baseline.",
      ],
      snippetLabel: "SQLite — Detect >4% Daily Price Drop",
      snippet: `SELECT sku_id, product_name, prev_price, curr_price,
       ROUND(((curr_price - prev_price) / prev_price) * 100, 2) AS pct_change
FROM (
  SELECT sku_id, product_name, price AS curr_price,
         LAG(price) OVER (PARTITION BY sku_id ORDER BY snapshot_date) AS prev_price
  FROM price_history
)
WHERE prev_price IS NOT NULL
  AND ((curr_price - prev_price) / prev_price) <= -0.04;`,
      impact:
        "Eliminated roughly 6 hours/week of manual price checks and helped category managers respond to competitor promotions the same business day.",
      tools: ["Python", "BeautifulSoup", "REST JSON APIs", "SQLite", "VS Code"],
    },
  };

  const projectModal = $("#projectModal");
  const modalCategory = $("#modalCategory");
  const modalTitle = $("#modalTitle");
  const modalBody = $("#modalBody");
  const closeProjectModalBtn = $("#closeProjectModal");

  const resumeModal = $("#resumeModal");
  const closeResumeModalBtn = $("#closeResumeModal");

  let lastFocusedBeforeModal = null;

  function openModal(modal) {
    if (!modal) return;
    lastFocusedBeforeModal = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    const closeBtn = $("button[aria-label^='Close']", modal);
    requestAnimationFrame(() => closeBtn?.focus({ preventScroll: true }));
  }

  function closeModal(modal) {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedBeforeModal instanceof HTMLElement) {
      lastFocusedBeforeModal.focus({ preventScroll: true });
    }
  }

  function renderCaseStudy(id) {
    const item = CASE_STUDIES[id];
    if (!item || !modalCategory || !modalTitle || !modalBody) return;

    modalCategory.textContent = item.category;
    modalTitle.textContent = item.title;

    const escapeHtml = (str) =>
      str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    modalBody.innerHTML = `
      <div class="rounded-2xl border border-line bg-paper p-4">
        <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-cobalt">Business Question</p>
        <p class="mt-1 font-medium text-ink">${escapeHtml(item.question)}</p>
      </div>

      <div>
        <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Data Source &amp; Scope</p>
        <p class="mt-1">${escapeHtml(item.dataset)}</p>
      </div>

      <div>
        <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Process &amp; Methodology</p>
        <ul class="mt-2 space-y-2">
          ${item.steps
            .map(
              (s) =>
                `<li class="flex items-start gap-2.5"><span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt"></span><span>${escapeHtml(s)}</span></li>`
            )
            .join("")}
        </ul>
      </div>

      <div>
        <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">${escapeHtml(item.snippetLabel)}</p>
        <pre class="mt-2 overflow-x-auto rounded-2xl bg-ink p-4 font-mono text-[11px] leading-5 text-slate-100"><code>${escapeHtml(item.snippet)}</code></pre>
      </div>

      <div class="rounded-2xl border border-teal/20 bg-teal-soft p-4">
        <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-teal">Key Finding &amp; Impact</p>
        <p class="mt-1 font-medium text-ink">${escapeHtml(item.impact)}</p>
      </div>

      <div class="flex flex-wrap gap-1.5 pt-1">
        ${item.tools.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join("")}
      </div>
    `;

    openModal(projectModal);
  }

  $$("[data-project-id]").forEach((btn) => {
    btn.addEventListener("click", () => renderCaseStudy(btn.dataset.projectId));
  });

  closeProjectModalBtn?.addEventListener("click", () => closeModal(projectModal));
  projectModal?.addEventListener("click", (event) => {
    if (event.target === projectModal) closeModal(projectModal);
  });

  // Resume Summary Modal triggers (header, drawer, hero, contact)
  $$("[data-open-resume]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isDrawerOpen()) closeDrawer({ restoreFocus: false });
      openModal(resumeModal);
    });
  });

  closeResumeModalBtn?.addEventListener("click", () => closeModal(resumeModal));
  resumeModal?.addEventListener("click", (event) => {
    if (event.target === resumeModal) closeModal(resumeModal);
  });

  $("#printPortfolioBtn")?.addEventListener("click", () => {
    closeModal(resumeModal);
    setTimeout(() => window.print(), 200);
  });

  // Global Escape handler closes drawer or any open modal
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (projectModal?.classList.contains("is-open")) {
      closeModal(projectModal);
    } else if (resumeModal?.classList.contains("is-open")) {
      closeModal(resumeModal);
    } else if (isDrawerOpen()) {
      closeDrawer();
    }
  });

  // ------------------------------------------------------------------------
  // Copy Email Button
  // ------------------------------------------------------------------------
  const copyEmailBtn = $("#copyEmailBtn");
  const contactEmail = $("#contactEmail");

  copyEmailBtn?.addEventListener("click", async () => {
    const email = contactEmail?.textContent?.trim() || "";
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      copyEmailBtn.textContent = "Copied!";
      showToast("Email copied to clipboard.");
      setTimeout(() => {
        copyEmailBtn.textContent = "Copy";
      }, 2200);
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  // ------------------------------------------------------------------------
  // Contact Form Validation & Confirmation
  // ------------------------------------------------------------------------
  const contactForm = $("#contactForm");
  const formError = $("#formError");

  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("#senderName")?.value.trim() || "";
    const email = $("#senderEmail")?.value.trim() || "";
    const message = $("#senderMessage")?.value.trim() || "";

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !email || !message) {
      if (formError) {
        formError.textContent = "Please fill in your name, email address, and a short message.";
        formError.classList.remove("hidden");
      }
      return;
    }

    if (!emailOk) {
      if (formError) {
        formError.textContent = "Please enter a valid email address.";
        formError.classList.remove("hidden");
      }
      return;
    }

    if (formError) {
      formError.classList.add("hidden");
      formError.textContent = "";
    }

    contactForm.reset();
    showToast(`Thanks, ${name}! Your message has been received (demo form).`);
  });
})();
