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
