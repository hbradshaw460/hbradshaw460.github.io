/* Gallery items: cartoon videos. To add more, drop the mp4 + poster JPG into
   images/gallery/ and add an entry here. No titles that name real people. */
const GALLERY_ITEMS = [
  { video: "images/gallery/cartoon-1.mp4", poster: "images/gallery/cartoon-1.jpg" },
  { video: "images/gallery/cartoon-2.mp4", poster: "images/gallery/cartoon-2.jpg" },
  { video: "images/gallery/cartoon-3.mp4", poster: "images/gallery/cartoon-3.jpg" }
];

(function () {
  const PLAY = '<span class="gal-play" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="rgba(11,28,26,.62)" stroke="currentColor" stroke-width="2"/><path d="M19 15.5v17l14-8.5z" fill="currentColor"/></svg></span>';
  const grid = document.getElementById("gal-grid");
  const lb = document.getElementById("lb");
  const stage = document.getElementById("lb-stage");
  let current = 0, lastFocus = null, activeVideo = null;
  const pad = function (n) { return (n < 10 ? "0" : "") + n; };

  GALLERY_ITEMS.forEach(function (item, i) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "gal-tile";
    b.setAttribute("aria-label", "Play cartoon " + (i + 1));
    const img = document.createElement("img");
    img.src = item.poster; img.alt = ""; img.loading = "lazy";
    b.innerHTML = '<span class="gal-num">' + pad(i + 1) + '</span>' + PLAY;
    b.appendChild(img);
    b.addEventListener("click", function () { openLb(i, true); });
    grid.appendChild(b);
  });

  function stopVideo() {
    if (activeVideo) { try { activeVideo.pause(); } catch (e) {} activeVideo = null; }
    stage.querySelectorAll("video").forEach(function (v) { try { v.pause(); } catch (e) {} });
  }

  function render(autoplay) {
    stopVideo();
    const item = GALLERY_ITEMS[current];
    stage.innerHTML = "";
    const v = document.createElement("video");
    v.setAttribute("controls", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("preload", "metadata");
    v.poster = item.poster;
    v.src = item.video;
    v.muted = false;
    stage.appendChild(v);
    activeVideo = v;
    const cap = document.createElement("p");
    cap.className = "lb-caption";
    cap.textContent = "Cartoon " + pad(current + 1) + "  ·  " + pad(current + 1) + " / " + pad(GALLERY_ITEMS.length);
    stage.appendChild(cap);
    if (autoplay) { const p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function openLb(i, autoplay) {
    lastFocus = document.activeElement;
    current = i; render(autoplay);
    lb.hidden = false;
    document.body.classList.add("ag-locked");
    document.getElementById("lb-close").focus();
  }
  function closeLb() {
    stopVideo();
    lb.hidden = true;
    stage.innerHTML = "";
    document.body.classList.remove("ag-locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function step(d) { current = (current + d + GALLERY_ITEMS.length) % GALLERY_ITEMS.length; render(false); }

  document.getElementById("lb-close").addEventListener("click", closeLb);
  document.getElementById("lb-prev").addEventListener("click", function () { step(-1); });
  document.getElementById("lb-next").addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  window.addEventListener("pagehide", stopVideo);
})();
