/* ============================================================
   AGE GATE + OPTIONAL PASSCODE  (staged feature)
   ------------------------------------------------------------
   VALID PASSCODES: edit the list below. Matching ignores upper/
   lower case and spaces at the ends. The passcode is optional:
   leaving the field empty also continues to the gallery.

   NOTE: this is a static site, so the passcode is visible to
   anyone who views the page source. It is a soft, friendly gate,
   NOT real security. Do not rely on it to protect private files.
   ============================================================ */
const VALID_PASSCODES = ["420"];

const GALLERY_FLAG = "tptGalleryAccess";
const GALLERY_URL = "gallery.html";

(function () {
  const overlay = document.getElementById("ag-overlay");
  const openBtn = document.getElementById("age-gate-open");
  if (!overlay || !openBtn) return;

  const stepAge = document.getElementById("ag-step-age");
  const stepCode = document.getElementById("ag-step-code");
  const dialog = overlay.querySelector(".ag-modal");
  const yesBtn = document.getElementById("ag-yes");
  const noBtn = document.getElementById("ag-no");
  const closeBtn = document.getElementById("ag-close");
  const form = document.getElementById("ag-form");
  const input = document.getElementById("ag-code");
  const msg = document.getElementById("ag-msg");
  let lastFocus = null;

  function showStep(step) {
    const code = step === "code";
    stepAge.hidden = code;
    stepCode.hidden = !code;
    dialog.setAttribute("aria-labelledby", code ? "ag-title-code" : "ag-title-age");
  }
  function open() {
    lastFocus = document.activeElement;
    showStep("age");
    input.value = "";
    msg.hidden = true;
    overlay.hidden = false;
    document.body.classList.add("ag-locked");
    yesBtn.focus();
  }
  function close() {
    overlay.hidden = true;
    document.body.classList.remove("ag-locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function enterGallery() {
    try { sessionStorage.setItem(GALLERY_FLAG, "granted"); } catch (e) {}
    if (window.TPTSiteMusic && window.TPTSiteMusic.stopForVault) window.TPTSiteMusic.stopForVault();
    window.location.href = GALLERY_URL;
  }

  openBtn.addEventListener("click", open);
  noBtn.addEventListener("click", close);
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
  document.addEventListener("keydown", function (e) {
    if (overlay.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") {
      const f = Array.from(dialog.querySelectorAll("button, input")).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  yesBtn.addEventListener("click", function () { showStep("code"); input.focus(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const val = input.value.trim();
    if (val === "") { enterGallery(); return; }
    const ok = VALID_PASSCODES.some(function (c) { return c.toLowerCase() === val.toLowerCase(); });
    if (ok) { enterGallery(); return; }
    msg.textContent = "Hmm, that passcode isn't quite right. Give it another try, or clear the field and press Continue.";
    msg.hidden = false;
    input.select();
  });
  input.addEventListener("input", function () { msg.hidden = true; });

  // If the visitor returns via the Back button, reset the modal.
  window.addEventListener("pageshow", function () { if (!overlay.hidden) close(); });
})();
