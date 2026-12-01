/* ============================================================
   LINKS – hier zentral pflegen
   ============================================================ */
// Alle "Jetzt buchen"/"Kurs buchen"-Buttons führen hierhin:
const SPORTISION_URL = "https://www.sportision.de/club/tennisbase-schiessl-sieber-1";
// Website von Gäuboden Padel (leer = Button führt zum Kontaktformular):
const PADEL_URL = "https://straubing-padel.de";

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- Externe Links verknüpfen ---
  const link = (sel, url) => {
    if (!url) return;
    document.querySelectorAll(sel).forEach((a) => {
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
    });
  };
  link("[data-sportision]", SPORTISION_URL);
  link("[data-padel]", PADEL_URL);

  // --- Navigation: Hintergrund beim Scrollen ---
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // --- Mobiles Menü ---
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("menu");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };
  toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  // --- Scroll-Reveal mit Staffelung ---
  const reveals = document.querySelectorAll(".reveal");
  reveals.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty("--d", `${Math.min(i, 6) * 0.08}s`);
  });
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  // --- Zahlen hochzählen ---
  const counters = document.querySelectorAll("[data-count]");
  const countUp = (el) => {
    const end = +el.dataset.count, dur = 1600, t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!reduce) {
    counters.forEach((el) => (el.textContent = "0"));
    setTimeout(() => counters.forEach(countUp), 1000);
  }

  // --- Hero-Parallax ---
  const px = document.querySelector("[data-parallax]");
  if (px && !reduce) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) px.style.translate = `0 ${y * +px.dataset.parallax}px`;
        ticking = false;
      });
    }, { passive: true });
  }

  // --- Spotlight auf Kacheln ---
  document.querySelectorAll(".tile").forEach((tile) => {
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty("--x", `${e.clientX - r.left}px`);
      tile.style.setProperty("--y", `${e.clientY - r.top}px`);
    });
  });

  // --- Preis-Tabs mit gleitender Markierung ---
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const pill = document.querySelector(".tabs__pill");
  const movePill = (tab) => {
    if (!pill || !tab) return;
    pill.style.width = `${tab.offsetWidth}px`;
    pill.style.transform = `translateX(${tab.offsetLeft}px)`;
    pill.style.top = `${tab.offsetTop}px`;
    pill.style.height = `${tab.offsetHeight}px`;
  };
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) { panel.classList.remove("is-anim"); void panel.offsetWidth; panel.classList.add("is-anim"); }
    });
    movePill(tab);
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
  const current = () => tabs.find((t) => t.getAttribute("aria-selected") === "true");
  movePill(current());
  window.addEventListener("resize", () => movePill(current()));
  document.fonts?.ready.then(() => movePill(current()));

  // --- Detail-Fenster der Angebote ---
  const openers = document.querySelectorAll("[data-open]");
  openers.forEach((btn) => btn.addEventListener("click", () => {
    const d = document.getElementById(btn.dataset.open);
    if (!d) return;
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  }));
  document.querySelectorAll("dialog.sheet").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    d.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => d.close()));
    // Links im Fenster: Fenster schließen, dann ggf. weiter
    d.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => d.close()));
  });

  // "Anfragen" im Fenster: Thema im Formular vorauswählen
  const thema = document.getElementById("thema");
  document.querySelectorAll("[data-ask]").forEach((a) => a.addEventListener("click", () => {
    if (!thema) return;
    const opt = [...thema.options].find((o) => o.text === a.dataset.ask);
    if (opt) thema.value = opt.value;
    setTimeout(() => document.querySelector('#kontakt textarea')?.focus({ preventScroll: true }), 700);
  }));

  // --- Jahr im Footer ---
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
});
