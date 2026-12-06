// Shared masonry + lightbox for every .photo-grid on a page.
// Used by the homepage (index.html) and the standalone Van build page.
(function () {
  const GAP = 6;
  const TARGET = 340; // approximate column width in px
  let grids = [];

  // A film's stills: justified rows (every frame in a row the same height,
  // the row filling the width) across the whole content column, not just the
  // text measure, so a wide window shows three or four to a row.
  const ROW_TARGET = 440; // approximate frame width in px
  const layoutRows = (g) => {
    const grid = g.grid;
    const content = grid.closest(".content");
    if (content) {
      const pad = parseFloat(getComputedStyle(content).paddingRight) || 0;
      const left = grid.getBoundingClientRect().left;
      grid.style.width = Math.max(0, document.documentElement.clientWidth - left - pad) + "px";
    }
    const width = grid.clientWidth;
    if (!width) return; // folded: lay out when it opens
    const n = Math.max(1, Math.round(width / ROW_TARGET));
    const ratio = (f) => {
      const img = f.querySelector("img");
      return (parseInt(img.getAttribute("width"), 10) || 1) /
             (parseInt(img.getAttribute("height"), 10) || 1);
    };
    let rowH = 0;
    for (let i = 0; i < g.figures.length; i += n) {
      const row = g.figures.slice(i, i + n);
      const sum = row.reduce((a, f) => a + ratio(f), 0);
      // a short last row keeps the full rows' height instead of stretching
      const h = row.length === n || !rowH ? (width - GAP * (n - 1)) / (row.length === n ? sum : sum * n / row.length) : rowH;
      if (row.length === n) rowH = h;
      row.forEach((f) => { f.style.width = Math.floor(h * ratio(f)) + "px"; });
    }
    grid.classList.add("js-rows");
  };

  const layoutGrid = (g) => {
    if (!g.figures.length) return;
    if (g.grid.classList.contains("stills__grid")) return layoutRows(g);
    const width = g.grid.clientWidth;
    if (!width) return; // hidden — lay out once its container becomes visible
    const n = Math.max(1, Math.round(width / TARGET));
    const colW = (width - GAP * (n - 1)) / n;
    const cols = [];
    const heights = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("div");
      c.className = "photo-col";
      cols.push(c);
      heights.push(0);
    }
    g.figures.forEach((fig) => {
      const img = fig.querySelector("img");
      const w = parseInt(img.getAttribute("width"), 10) || 1;
      const h = parseInt(img.getAttribute("height"), 10) || 1;
      let mi = 0;
      for (let i = 1; i < n; i++) if (heights[i] < heights[mi]) mi = i;
      cols[mi].appendChild(fig);
      heights[mi] += colW * (h / w) + GAP;
    });
    g.grid.classList.add("js-masonry");
    g.grid.replaceChildren(...cols);
  };

  const relayout = () => grids.forEach((g) => layoutGrid(g));
  window.relayoutGalleries = relayout;

  document.addEventListener("DOMContentLoaded", () => {
    grids = Array.from(document.querySelectorAll(".photo-grid")).map((grid) => ({
      grid,
      figures: Array.from(grid.querySelectorAll(".photo")),
    }));
    relayout();

    // A film's stills fold behind a toggle in its links row; a folded grid
    // has no width, so lay it out when it opens.
    document.querySelectorAll(".stills-toggle").forEach((b) => {
      const grid = document.getElementById(b.getAttribute("aria-controls"));
      if (!grid) return;
      b.addEventListener("click", () => {
        const open = grid.hidden;
        grid.hidden = !open;
        b.setAttribute("aria-expanded", String(open));
        if (open) relayout();
      });
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(relayout, 150);
    });

    // ---- Lightbox (scoped to the clicked grid, shows the photo id) ----
    const box = document.getElementById("lightbox");
    if (!box) return;
    const lbImg = box.querySelector(".lightbox__img");
    const caption = box.querySelector(".lightbox__caption");
    let photos = [];
    let i = 0;

    // A wide figure (a multi-panel strip) fitted to the width of a portrait
    // phone is no bigger than it was inline, so the lightbox buys nothing.
    // Flag it and let the narrow-screen CSS fit it to height and scroll.
    const markWide = () => {
      const src = photos[i];
      const wide = !!src && src.classList.contains("entry__img") &&
                   lbImg.naturalWidth / lbImg.naturalHeight > 1.8;
      lbImg.classList.toggle("is-wide", wide);
      box.classList.toggle("lightbox--wide", wide);
    };

    const open = (list, n) => {
      photos = list;
      i = (n + photos.length) % photos.length;
      lbImg.classList.remove("is-wide");
      box.classList.remove("lightbox--wide");
      lbImg.src = photos[i].src;
      if (lbImg.complete && lbImg.naturalWidth) markWide();
      const m = photos[i].getAttribute("src").match(/([a-z]\d+)\.jpg/i);
      const fig = photos[i].closest("figure");
      const month = fig ? fig.dataset.month : "";
      if (caption) caption.textContent = (m ? m[1] : "") + (month ? " \u00b7 " + month : "");
      box.scrollLeft = 0;
      box.hidden = false;
    };
    lbImg.addEventListener("load", markWide);
    const close = () => {
      box.hidden = true;
      lbImg.removeAttribute("src");
    };

    grids.forEach((g) => {
      const imgs = g.figures.map((f) => f.querySelector("img"));
      imgs.forEach((p, n) => p.addEventListener("click", () => open(imgs, n)));
    });
    const posters = Array.from(document.querySelectorAll("img.film__poster"));
    posters.forEach((p, n) => p.addEventListener("click", () => open(posters, n)));
    const figures = Array.from(document.querySelectorAll("img.entry__img"));
    figures.forEach((p, n) => p.addEventListener("click", () => open(figures, n)));

    box.querySelector(".lightbox__next").addEventListener("click", (e) => {
      e.stopPropagation();
      open(photos, i + 1);
    });
    box.querySelector(".lightbox__prev").addEventListener("click", (e) => {
      e.stopPropagation();
      open(photos, i - 1);
    });
    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.addEventListener("click", (e) => {
      if (e.target === box) close();
    });
    document.addEventListener("keydown", (e) => {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") open(photos, i + 1);
      else if (e.key === "ArrowLeft") open(photos, i - 1);
    });
  });
})();
