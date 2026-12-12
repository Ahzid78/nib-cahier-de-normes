const PAGES = [
  { n: "01", title: "Couverture", section: null },
  { n: "02", title: "Sommaire", section: null },
  { n: "03", title: "Présentation de la marque", section: "01" },
  { n: "04", title: "Logo principal", section: "02" },
  { n: "05", title: "Logo — variantes et versions", section: "02" },
  { n: "06", title: "Logo — protection, taille et fonds", section: "02" },
  { n: "07", title: "Palette de couleurs", section: "03" },
  { n: "08", title: "Typographie", section: "04" },
  { n: "09", title: "Éléments graphiques", section: "05" },
  { n: "10", title: "Imagerie", section: "06" },
  { n: "11", title: "À faire et à ne pas faire", section: "07" },
  { n: "12", title: "Applications — papeterie", section: "08" },
  { n: "13", title: "Applications — affiche et bon de commande", section: "08" },
  { n: "14", title: "Applications — règles de conception", section: "08" },
  { n: "15", title: "Mockups additionnels", section: "09" },
  { n: "16", title: "Quatrième de couverture", section: null },
];

const SECTIONS = [
  ["01", "Présentation de la marque", "03"],
  ["02", "Logo", "04"],
  ["03", "Palette de couleurs", "07"],
  ["04", "Typographie", "08"],
  ["05", "Éléments graphiques", "09"],
  ["06", "Imagerie", "10"],
  ["07", "À faire / à ne pas faire", "11"],
  ["08", "Applications", "12"],
  ["09", "Mockups additionnels", "15"],
];

const main = document.getElementById("pages");
const toc = document.getElementById("toc-list");

PAGES.forEach((p, i) => {
  const fig = document.createElement("figure");
  fig.className = "page";
  fig.id = "page-" + p.n;
  fig.innerHTML = `
    <button class="page-btn" type="button" data-present="${i}" aria-label="Agrandir la page ${p.n} : ${p.title}">
      <img src="/pages/${p.n}.png" alt="Page ${p.n} — ${p.title}" width="1920" height="1080" ${i > 1 ? 'loading="lazy"' : ""} decoding="async">
    </button>
    <figcaption><span class="num">${p.n}</span>${p.title}</figcaption>`;
  main.appendChild(fig);
});

SECTIONS.forEach(([num, label, page]) => {
  const li = document.createElement("li");
  li.innerHTML = `<a href="#page-${page}" data-page="${page}"><span>${num}</span>${label}</a>`;
  toc.appendChild(li);
});

// Highlight current section in the table of contents
const links = [...toc.querySelectorAll("a")];
const sectionOf = (n) => {
  let current = null;
  for (const [, , start] of SECTIONS) if (n >= start) current = start;
  return current;
};
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const s = sectionOf(e.target.id.slice(5));
      links.forEach((a) => a.classList.toggle("active", a.dataset.page === s));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll(".page").forEach((el) => io.observe(el));

// Presentation mode
const viewer = document.getElementById("viewer");
const vImg = viewer.querySelector(".v-img");
const vTitle = viewer.querySelector(".v-title");
const vCount = viewer.querySelector(".v-count");
let idx = 0;
let lastFocus = null;

function show(i) {
  idx = (i + PAGES.length) % PAGES.length;
  const p = PAGES[idx];
  vImg.src = `/pages/${p.n}.png`;
  vImg.alt = `Page ${p.n} — ${p.title}`;
  vTitle.textContent = p.title;
  vCount.textContent = `${p.n} / ${PAGES.length}`;
  const next = PAGES[(idx + 1) % PAGES.length];
  new Image().src = `/pages/${next.n}.png`;
}
function openViewer(i) {
  lastFocus = document.activeElement;
  viewer.hidden = false;
  document.body.classList.add("no-scroll");
  show(i);
  viewer.querySelector(".v-close").focus();
}
function closeViewer() {
  viewer.hidden = true;
  document.body.classList.remove("no-scroll");
  if (lastFocus) lastFocus.focus();
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-present]");
  if (t) openViewer(Number(t.dataset.present));
});
viewer.querySelector(".v-close").addEventListener("click", closeViewer);
viewer.querySelector(".v-prev").addEventListener("click", () => show(idx - 1));
viewer.querySelector(".v-next").addEventListener("click", () => show(idx + 1));
viewer.addEventListener("click", (e) => { if (e.target === viewer) closeViewer(); });
document.addEventListener("keydown", (e) => {
  if (viewer.hidden) return;
  if (e.key === "Escape") closeViewer();
  if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); show(idx + 1); }
  if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); show(idx - 1); }
});
let touchX = null;
viewer.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
viewer.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
  touchX = null;
});

// Copy color codes
const toast = document.getElementById("toast");
document.querySelectorAll(".swatch").forEach((b) =>
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.hex);
      toast.textContent = `${b.dataset.hex} copié`;
    } catch {
      toast.textContent = b.dataset.hex;
    }
    toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove("show"), 1600);
  })
);
