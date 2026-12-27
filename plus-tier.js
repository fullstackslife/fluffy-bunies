/**
 * Fluffy Bunnies Plus (paid tier prep)
 * Self-contained paywall and unlock flow. Loads after app.js.
 * Ships dark while tier-config.js still has PAYMENT_LINK as the placeholder.
 * No audio files are created or changed here. No prices are printed here.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "fluffy-plus-unlocked";
  const MANIFEST_URL = "audio/audio-manifest.json";
  const STORY_VOLUME_CAP = 0.65;
  const SPOKEN_PLAYBACK_RATE = 0.85;

  function readStorage(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value == null ? fallback : value;
    } catch (_) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (_) {
      /* ignore */
    }
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function getTierConfig() {
    return window.FLUFFY_TIER && typeof window.FLUFFY_TIER === "object" ? window.FLUFFY_TIER : {};
  }

  function getPlusStoryIds() {
    const ids = getTierConfig().PLUS_STORY_IDS;
    return Array.isArray(ids) ? ids : [];
  }

  function getPaymentLink() {
    const link = getTierConfig().PAYMENT_LINK;
    if (typeof link !== "string") return "";
    const trimmed = link.trim();
    if (!trimmed || trimmed === "PAYMENT_LINK") return "";
    return /^https:\/\//i.test(trimmed) ? trimmed : "";
  }

  function isUnlocked() {
    return readStorage(STORAGE_KEY, "") === "1";
  }

  function unlockPlus() {
    writeStorage(STORAGE_KEY, "1");
  }

  function injectPlusStyles() {
    if (document.getElementById("plus-tier-styles")) return;
    const style = document.createElement("style");
    style.id = "plus-tier-styles";
    style.textContent = [
      ".plus-badge { display: inline-block; margin-left: 0.5rem; padding: 0.12rem 0.55rem; border-radius: 999px; border: 1px solid rgba(240, 217, 168, 0.35); background: rgba(58, 47, 92, 0.75); color: #f0d9a8; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.04em; vertical-align: middle; }",
      ".plus-note { margin: 0; color: #b0a8c4; font-size: 0.92rem; }",
      ".paywall-dialog { position: fixed; inset: 0; z-index: 95; display: flex; align-items: center; justify-content: center; padding: 1.25rem; background: rgba(7, 11, 20, 0.82); opacity: 0; transition: opacity 0.25s ease; }",
      ".paywall-dialog[hidden] { display: none; }",
      ".paywall-dialog.show { opacity: 1; }",
      ".paywall-panel { width: 100%; max-width: 28rem; padding: 1.5rem; border-radius: 1.85rem; border: 1px solid rgba(232, 160, 168, 0.2); background: linear-gradient(160deg, #24203a, #1a2240 65%, #2a2448); box-shadow: 0 14px 42px rgba(8, 6, 24, 0.5); transform: translateY(0.6rem); transition: transform 0.25s ease; }",
      ".paywall-dialog.show .paywall-panel { transform: translateY(0); }",
      ".paywall-panel h2 { margin: 0 0 0.75rem; color: #f0d9a8; }",
      ".paywall-panel p { margin: 0 0 0.75rem; color: #e4dff0; }",
      ".paywall-actions { margin-top: 1.15rem; }",
      "@media (prefers-reduced-motion: reduce) { .paywall-dialog, .paywall-panel { transition-duration: 0.35s !important; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  injectPlusStyles();

  function capturePlusReturn() {
    try {
      if (typeof URLSearchParams !== "function") return;
      const params = new URLSearchParams(window.location.search);
      if (params.get("plus") !== "unlocked") return;
      unlockPlus();
      params.delete("plus");
      const rest = params.toString();
      const next = window.location.pathname + (rest ? "?" + rest : "") + window.location.hash;
      window.history.replaceState(null, "", next);
    } catch (_) {
      /* ignore */
    }
  }

  capturePlusReturn();

  const plusSection = document.getElementById("plus");
  const plusList = document.getElementById("plus-list");
  const paywallDialog = document.getElementById("paywall-dialog");
  const paywallLink = document.getElementById("paywall-link");
  const paywallClose = document.getElementById("paywall-close");
  let paywallReturnFocus = null;

  function openPaywall() {
    if (!paywallDialog) return;
    const link = getPaymentLink();
    if (!link) return;
    if (paywallLink) paywallLink.href = link;
    paywallReturnFocus = document.activeElement;
    paywallDialog.hidden = false;
    requestAnimationFrame(function () {
      paywallDialog.classList.add("show");
      if (paywallLink) paywallLink.focus({ preventScroll: true });
    });
  }

  function closePaywall() {
    if (!paywallDialog || paywallDialog.hidden) return;
    paywallDialog.classList.remove("show");
    paywallDialog.hidden = true;
    if (paywallReturnFocus && typeof paywallReturnFocus.focus === "function") {
      paywallReturnFocus.focus({ preventScroll: true });
    }
    paywallReturnFocus = null;
  }

  if (paywallClose) paywallClose.addEventListener("click", closePaywall);
  if (paywallDialog) {
    paywallDialog.addEventListener("click", function (event) {
      if (event.target === paywallDialog) closePaywall();
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closePaywall();
  });

  function stopOtherAudio(except) {
    document.querySelectorAll("audio").forEach(function (el) {
      if (el === except) return;
      try {
        el.pause();
        el.currentTime = 0;
      } catch (_) {
        /* ignore */
      }
    });
    document.querySelectorAll("[data-sound-stop]").forEach(function (btn) {
      btn.click();
    });
  }

  function stopPlusAudio() {
    document.querySelectorAll("[data-plus-audio]").forEach(function (el) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch (_) {
        /* ignore */
      }
    });
    document.querySelectorAll("[data-plus-progress]").forEach(function (bar) {
      bar.style.width = "0%";
    });
  }

  // Stop Plus audio when any button or link outside the Plus area is used.
  document.addEventListener("click", function (event) {
    const target = event.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.closest("#plus") || target.closest("#paywall-dialog")) return;
    if (target.closest("button, a")) stopPlusAudio();
  });

  let plusProgressRaf = null;

  function buildAudioRow(row, story) {
    const controls = document.createElement("div");
    controls.className = "story-controls";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "btn btn-small";
    playBtn.setAttribute("aria-label", "Play " + story.title);
    playBtn.textContent = "Play";

    const stopBtn = document.createElement("button");
    stopBtn.type = "button";
    stopBtn.className = "btn btn-small btn-ghost";
    stopBtn.setAttribute("aria-label", "Stop " + story.title);
    stopBtn.textContent = "Stop";

    const progressWrap = document.createElement("div");
    progressWrap.className = "story-progress";
    progressWrap.setAttribute("aria-hidden", "true");
    const progressFill = document.createElement("div");
    progressFill.className = "story-progress-fill";
    progressFill.setAttribute("data-plus-progress", story.id);
    progressWrap.appendChild(progressFill);

    const audioEl = document.createElement("audio");
    audioEl.setAttribute("data-plus-audio", story.id);
    audioEl.preload = "metadata";
    audioEl.src = story.url;
    audioEl.volume = STORY_VOLUME_CAP;
    audioEl.playbackRate = SPOKEN_PLAYBACK_RATE;
    audioEl.preservesPitch = true;

    function updateProgress() {
      function tick() {
        if (audioEl.paused || audioEl.ended) {
          plusProgressRaf = null;
          if (audioEl.ended) progressFill.style.width = "100%";
          return;
        }
        const dur = audioEl.duration;
        if (dur && isFinite(dur) && dur > 0) {
          progressFill.style.width = clamp((audioEl.currentTime / dur) * 100, 0, 100) + "%";
        }
        plusProgressRaf = requestAnimationFrame(tick);
      }
      if (plusProgressRaf) cancelAnimationFrame(plusProgressRaf);
      plusProgressRaf = requestAnimationFrame(tick);
    }

    playBtn.addEventListener("click", function () {
      stopOtherAudio(audioEl);
      try {
        audioEl.currentTime = 0;
      } catch (_) {
        /* ignore */
      }
      audioEl.playbackRate = SPOKEN_PLAYBACK_RATE;
      audioEl.preservesPitch = true;
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          /* ignore autoplay or decode errors */
        });
      }
      updateProgress();
    });

    stopBtn.addEventListener("click", function () {
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch (_) {
        /* ignore */
      }
      progressFill.style.width = "0%";
    });

    audioEl.addEventListener("ended", function () {
      progressFill.style.width = "100%";
    });

    controls.appendChild(playBtn);
    controls.appendChild(stopBtn);
    row.appendChild(controls);
    row.appendChild(progressWrap);
    row.appendChild(audioEl);
  }

  async function probe(url) {
    try {
      const res = await fetch(url, { method: "HEAD", cache: "no-store" });
      return !!(res && res.ok);
    } catch (_) {
      return false;
    }
  }

  async function loadPlusStories() {
    const ids = getPlusStoryIds();
    if (!ids.length) return [];
    try {
      const res = await fetch(MANIFEST_URL, { cache: "no-store" });
      if (!res.ok) return [];
      const manifest = await res.json();
      if (!Array.isArray(manifest)) return [];
      const rows = manifest.filter(function (item) {
        return (
          item &&
          item.section === "stories" &&
          ids.indexOf(item.id) !== -1 &&
          item.status !== "sample" &&
          item.status !== "archived"
        );
      });
      rows.sort(function (a, b) {
        return ids.indexOf(a.id) - ids.indexOf(b.id);
      });
      const loaded = await Promise.all(
        rows.map(async function (item) {
          const url = "audio/" + item.folder + "/" + item.filename;
          return {
            id: item.id,
            title: item.title,
            url: url,
            available: await probe(url)
          };
        })
      );
      return loaded;
    } catch (_) {
      return [];
    }
  }

  function renderRows(stories) {
    if (!plusSection || !plusList) return;
    const link = getPaymentLink();
    if (!link) {
      plusSection.hidden = true;
      plusList.innerHTML = "";
      return;
    }
    plusSection.hidden = false;
    plusList.innerHTML = "";
    const unlocked = isUnlocked();

    stories.forEach(function (story) {
      const row = document.createElement("div");
      row.className = "story-item plus-item";
      row.setAttribute("data-plus-id", story.id);

      const title = document.createElement("span");
      title.className = "story-name";
      title.textContent = story.title + " ";

      const badge = document.createElement("span");
      badge.className = "plus-badge";
      badge.textContent = unlocked ? "Unlocked" : "Plus";
      title.appendChild(badge);
      row.appendChild(title);

      if (!unlocked) {
        const controls = document.createElement("div");
        controls.className = "story-controls";
        const unlockBtn = document.createElement("button");
        unlockBtn.type = "button";
        unlockBtn.className = "btn btn-small btn-primary";
        unlockBtn.textContent = "Unlock";
        unlockBtn.setAttribute("aria-label", "Unlock " + story.title + " with Fluffy Bunnies Plus");
        unlockBtn.addEventListener("click", openPaywall);
        controls.appendChild(unlockBtn);
        row.appendChild(controls);
      } else if (!story.available) {
        const note = document.createElement("p");
        note.className = "plus-note";
        note.textContent = "Audio coming soon.";
        row.appendChild(note);
      } else {
        buildAudioRow(row, story);
      }

      plusList.appendChild(row);
    });
  }

  loadPlusStories().then(renderRows);
})();
