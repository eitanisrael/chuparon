// Photo lightbox for the chupar gallery: fullscreen, pinch zoom, swipe between photos.
(function () {
  let lb = null, img = null, capEl = null, countEl = null, prevBtn = null, nextBtn = null;
  let photos = [], idx = 0;
  let scale = 1, tx = 0, ty = 0;
  const pointers = new Map();
  let pinchDist = 0, pinchScale = 1, panStart = null, swipeStart = null, lastTap = 0;

  function build() {
    lb = document.createElement("div");
    lb.className = "lb"; lb.hidden = true;
    lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "תמונה במסך מלא");
    lb.innerHTML =
      '<div class="lb-stage"><img class="lb-img" alt="תמונה של מדריך"></div>' +
      '<button class="lb-x" type="button" aria-label="סגירה">✕</button>' +
      '<button class="lb-nav lb-prev" type="button" aria-label="התמונה הקודמת">›</button>' +
      '<button class="lb-nav lb-next" type="button" aria-label="התמונה הבאה">‹</button>' +
      '<div class="lb-meta"><div class="lb-cap"></div><div class="lb-count"></div></div>';
    document.body.appendChild(lb);
    img = lb.querySelector(".lb-img");
    capEl = lb.querySelector(".lb-cap");
    countEl = lb.querySelector(".lb-count");
    prevBtn = lb.querySelector(".lb-prev");
    nextBtn = lb.querySelector(".lb-next");
    lb.querySelector(".lb-x").addEventListener("click", close);
    prevBtn.addEventListener("click", (e) => { e.stopPropagation(); go(idx - 1); });
    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); go(idx + 1); });
    lb.addEventListener("pointerdown", onDown);
    lb.addEventListener("pointermove", onMove);
    lb.addEventListener("pointerup", onUp);
    lb.addEventListener("pointercancel", onUp);
    lb.addEventListener("wheel", onWheel, { passive: false });
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-stage")) close(); });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") go(idx + 1);
      if (e.key === "ArrowRight") go(idx - 1);
    });
  }

  function apply() {
    img.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
  }
  function reset() { scale = 1; tx = 0; ty = 0; apply(); }
  function clampPan() {
    const r = img.getBoundingClientRect();
    const mx = Math.max(0, (r.width - innerWidth) / 2), my = Math.max(0, (r.height - innerHeight) / 2);
    tx = Math.min(mx, Math.max(-mx, tx)); ty = Math.min(my, Math.max(-my, ty));
  }
  function show() {
    const p = photos[idx];
    img.src = p.src;
    capEl.textContent = p.by || "";
    countEl.textContent = photos.length > 1 ? (idx + 1) + " / " + photos.length : "";
    prevBtn.hidden = nextBtn.hidden = photos.length < 2;
    reset();
  }
  function go(i) {
    if (photos.length < 2) return;
    idx = (i + photos.length) % photos.length;
    show();
  }
  function open(list, i) {
    if (!lb) build();
    photos = list; idx = i;
    lb.hidden = false;
    document.body.classList.add("lb-open");
    show();
  }
  function close() {
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    pointers.clear(); reset();
  }

  function onDown(e) {
    if (e.target.closest("button")) return;
    lb.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y); pinchScale = scale;
      panStart = swipeStart = null;
    } else if (pointers.size === 1) {
      panStart = { x: e.clientX, y: e.clientY, tx, ty };
      swipeStart = scale <= 1.01 ? { x: e.clientX, y: e.clientY, t: Date.now() } : null;
      const now = Date.now();
      if (now - lastTap < 300) { scale = scale > 1.01 ? 1 : 2.5; if (scale === 1) { tx = ty = 0; } apply(); swipeStart = null; }
      lastTap = now;
    }
  }
  function onMove(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0) { scale = Math.min(5, Math.max(1, pinchScale * d / pinchDist)); if (scale === 1) { tx = ty = 0; } clampPan(); apply(); }
    } else if (panStart && scale > 1.01) {
      tx = panStart.tx + (e.clientX - panStart.x);
      ty = panStart.ty + (e.clientY - panStart.y);
      clampPan(); apply();
    }
  }
  function onUp(e) {
    const wasSwipe = swipeStart && pointers.size === 1;
    pointers.delete(e.pointerId);
    if (wasSwipe) {
      const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(idx + (dx > 0 ? 1 : -1)); // RTL: swipe right = next
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
    }
    if (pointers.size < 2) pinchDist = 0;
    if (pointers.size === 0) { panStart = swipeStart = null; if (scale <= 1.01) reset(); }
  }
  function onWheel(e) {
    e.preventDefault();
    scale = Math.min(5, Math.max(1, scale * (e.deltaY < 0 ? 1.15 : 0.87)));
    if (scale === 1) { tx = ty = 0; }
    clampPan(); apply();
  }

  document.addEventListener("click", (e) => {
    const im = e.target.closest(".phg .ph img");
    if (!im) return;
    const figs = [...im.closest(".phg").querySelectorAll(".ph")];
    const list = figs.map((f) => ({ src: f.querySelector("img").src, by: (f.querySelector("figcaption") || {}).textContent || "" }));
    open(list, figs.indexOf(im.closest(".ph")));
  });
})();
