// Adds .is-visible to [data-reveal] / [data-marks] elements when they enter the viewport.
// Content stays visible without JS and with prefers-reduced-motion.
const items = document.querySelectorAll<HTMLElement>("[data-reveal],[data-marks]");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduce || !("IntersectionObserver" in window)) {
  items.forEach((el) => el.classList.add("is-visible"));
} else {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}

// Mobile sticky call bar: shown once the first screen (hero) is scrolled past.
const bar = document.querySelector<HTMLElement>("[data-callbar]");
const hero = document.getElementById("hero");
if (bar && hero && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => {
    bar.classList.toggle("is-on", !e.isIntersecting);
  }, { threshold: 0 }).observe(hero);
}

// Mobile menu: close on item choice, Esc and click outside; aria-expanded stays in sync.
const menu = document.querySelector<HTMLDetailsElement>("details.menu");
if (menu) {
  const sum = menu.querySelector("summary");
  const sync = () => sum?.setAttribute("aria-expanded", String(menu.open));
  sync();
  menu.addEventListener("toggle", sync);
  const close = () => { menu.open = false; sync(); };
  menu.querySelectorAll("a[href^='#']").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) { close(); sum?.focus(); }
  });
  document.addEventListener("click", (e) => {
    if (menu.open && !menu.contains(e.target as Node)) close();
  });
}
