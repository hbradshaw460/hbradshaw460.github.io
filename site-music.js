/* ============================================================
   SOFT SITE MUSIC (whole site)
   - <audio data-site-music loop> starts on the visitor's first
     click, tap or keypress (browsers block autoplay).
   - Mute/unmute toggle; the choice is remembered in localStorage.
   - The playback position and whether the music had started are
     saved in sessionStorage, so moving between pages (or
     reloading) picks the music up where it left off instead of
     restarting. If the browser blocks the automatic resume, the
     next click/tap/keypress resumes from the saved position.
   - Entering the vault stops the music completely and leaves a
     sessionStorage note so it resumes when the visitor returns.
   - gallery.html (the vault) shows the toggle but never loads or
     plays site music.
   ============================================================ */
(function () {
  const IS_VAULT = /(^|\/)gallery\.html$/i.test(window.location.pathname);
  const audio = document.querySelector("audio[data-site-music]");
  const toggle = document.getElementById("music-toggle");
  const VOLUME = 0.18;
  const MUTE_KEY = "tptSiteMusicMuted";
  const RESUME_KEY = "tptSiteMusicResume";
  const TIME_KEY = "tptSiteMusicTime";
  const STARTED_KEY = "tptSiteMusicStarted";

  const get = function (store, k) { try { return window[store].getItem(k); } catch (e) { return null; } };
  const set = function (store, k, v) { try { window[store].setItem(k, v); } catch (e) {} };
  const del = function (store, k) { try { window[store].removeItem(k); } catch (e) {} };
  const isMuted = function () { return get("localStorage", MUTE_KEY) === "1"; };

  // The vault: silent. The toggle only flips the remembered mute choice.
  if (IS_VAULT || !audio) {
    if (!toggle) return;
    const paint = function () {
      const muted = isMuted();
      toggle.setAttribute("aria-pressed", muted ? "true" : "false");
      toggle.setAttribute("aria-label", muted ? "Unmute site music" : "Mute site music");
      toggle.classList.toggle("is-muted", muted);
      toggle.classList.remove("is-playing");
    };
    toggle.addEventListener("click", function () {
      set("localStorage", MUTE_KEY, isMuted() ? "0" : "1");
      paint();
    });
    paint();
    return;
  }

  let started = false, fadeTimer = null, stoppedForVault = false, pendingSeek = null;

  audio.volume = VOLUME;
  audio.muted = isMuted();

  function updateToggle() {
    if (!toggle) return;
    const muted = isMuted();
    toggle.setAttribute("aria-pressed", muted ? "true" : "false");
    toggle.setAttribute("aria-label", muted ? "Unmute site music" : "Mute site music");
    toggle.classList.toggle("is-muted", muted);
    toggle.classList.toggle("is-playing", started && !audio.paused && !muted);
  }

  function fadeIn() {
    clearInterval(fadeTimer);
    if (isMuted()) { audio.volume = VOLUME; return; }
    audio.volume = 0;
    const steps = 24; let n = 0;
    fadeTimer = setInterval(function () {
      n++; audio.volume = Math.min(VOLUME, VOLUME * n / steps);
      if (n >= steps) clearInterval(fadeTimer);
    }, 50);
  }

  // Seek to a saved position once the audio metadata is available.
  function seekTo(t) {
    if (isNaN(t) || t < 0) return;
    const apply = function () {
      try {
        const d = audio.duration;
        audio.currentTime = (d && isFinite(d) && d > 0) ? (t % d) : t;
      } catch (e) {}
    };
    if (audio.readyState >= 1) { apply(); return; }
    pendingSeek = apply;
    audio.addEventListener("loadedmetadata", function onMeta() {
      audio.removeEventListener("loadedmetadata", onMeta);
      if (pendingSeek) { pendingSeek(); pendingSeek = null; }
    });
    try { audio.load(); } catch (e) {}
  }

  function saveState() {
    if (pendingSeek) return; // not seeked yet: keep the stored position
    set("sessionStorage", TIME_KEY, String(audio.currentTime || 0));
  }

  function play(fade) {
    if (stoppedForVault || isMuted()) { updateToggle(); return; }
    if (fade) fadeIn(); else audio.volume = VOLUME;
    const p = audio.play();
    if (p && p.then) {
      p.then(function () {
        started = true;
        set("sessionStorage", STARTED_KEY, "1");
        updateToggle();
      }).catch(function () { armStart(); updateToggle(); });
    } else {
      started = true;
      set("sessionStorage", STARTED_KEY, "1");
      updateToggle();
    }
  }

  const EVENTS = ["pointerdown", "touchend", "keydown", "click"];
  function onFirstInteraction(e) {
    if (toggle && e.target && toggle.contains(e.target)) return; // toggle handles itself
    disarmStart();
    play(false);
  }
  function armStart() { EVENTS.forEach(function (t) { document.addEventListener(t, onFirstInteraction, { passive: true }); }); }
  function disarmStart() { EVENTS.forEach(function (t) { document.removeEventListener(t, onFirstInteraction); }); }

  // Returning from the vault, or continuing from another page in this visit?
  const returning = get("sessionStorage", RESUME_KEY) === "1";
  const hadStarted = get("sessionStorage", STARTED_KEY) === "1";
  const savedTime = parseFloat(get("sessionStorage", TIME_KEY));
  if (returning) {
    del("sessionStorage", RESUME_KEY);
    seekTo(savedTime);
    play(true); // resume unless muted; if blocked, armStart() waits for the next interaction
  } else if (hadStarted) {
    seekTo(savedTime);
    play(true); // continue where the previous page left off
  } else {
    if (!isNaN(savedTime)) seekTo(savedTime);
    armStart();
  }

  // Entering the vault: stop completely.
  window.TPTSiteMusic = {
    stopForVault: function () {
      stoppedForVault = true;
      disarmStart();
      clearInterval(fadeTimer);
      try { audio.pause(); } catch (e) {}
      set("sessionStorage", RESUME_KEY, "1");
      saveState();
      updateToggle();
    }
  };

  // Keep the saved position fresh, and save it when leaving the page.
  let lastSave = 0;
  audio.addEventListener("timeupdate", function () {
    const now = Date.now();
    if (now - lastSave > 500) { lastSave = now; saveState(); }
  });
  window.addEventListener("pagehide", function () { saveState(); try { audio.pause(); } catch (e) {} });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") saveState(); });

  // Back/forward cache: leaving stops playback; returning restores the normal state.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    if (get("sessionStorage", RESUME_KEY) === "1") {
      del("sessionStorage", RESUME_KEY);
      stoppedForVault = false;
      seekTo(parseFloat(get("sessionStorage", TIME_KEY)));
      play(true);
    } else if (started && !stoppedForVault) {
      play(false);
    }
  });

  if (toggle) {
    toggle.addEventListener("click", function () {
      const mute = !isMuted();
      set("localStorage", MUTE_KEY, mute ? "1" : "0");
      audio.muted = mute;
      if (mute) { try { audio.pause(); } catch (e) {} }
      else { disarmStart(); stoppedForVault = false; play(false); }
      updateToggle();
    });
  }
  audio.addEventListener("play", updateToggle);
  audio.addEventListener("pause", function () { saveState(); updateToggle(); });
  updateToggle();
})();
