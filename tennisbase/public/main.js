/* ============================================================
   SPORTISION-LINK – hier eintragen, dann sind alle
   "Anmelden"-Buttons der Seite automatisch verknüpft.
   Beispiel: "https://sportision.de/club/tennisbase-straubing"
   Solange leer, führen die Buttons zum Abschnitt "Anmeldung"
   bzw. zum Kontaktformular.
   ============================================================ */
const SPORTISION_URL = "https://www.sportision.de/club/tennisbase-schiessl-sieber-1";

document.addEventListener("DOMContentLoaded", () => {
  // Sportision-Buttons verknüpfen
  if (SPORTISION_URL) {
    document.querySelectorAll("[data-sportision]").forEach((a) => {
      a.href = SPORTISION_URL;
      a.target = "_blank";
      a.rel = "noopener";
      if (a.dataset.sportisionLabel) a.textContent = a.dataset.sportisionLabel;
    });
  }

  // Mobiles Menü
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("menu");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    menu.classList.toggle("is-open", open);
  };
  toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  // Preis-Tabs
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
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

  // Jahr im Footer
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
});
