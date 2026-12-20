// The docs site's own behavior (not part of Playset).

// A box that scrolls (code, a wide table) can be reached and scrolled with the keyboard.
function focusableScrollers() {
  for (const el of document.querySelectorAll("pre, .sp-table")) {
    const scrolls = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
    if (scrolls) el.tabIndex = 0;
    else el.removeAttribute("tabindex");
  }
}
focusableScrollers();
addEventListener("resize", focusableScrollers);
document.addEventListener("toggle", focusableScrollers, true); // code in a <details> that opens

// The guide: highlight the section in view in the side nav.
const headings = document.querySelectorAll(".sp-prose > h2[id]");
if (headings.length) {
  const links = [...document.querySelectorAll('.sp-nav a[href^="#"]')];
  const spy = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (en.isIntersecting) links.forEach((a) => a.classList.toggle("is-current", a.hash === "#" + en.target.id));
      }
    },
    { rootMargin: "0px 0px -70% 0px" },
  );
  headings.forEach((h) => spy.observe(h));
}
