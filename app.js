/**
 * Don't Think About Fluffy Bunnies
 * Vanilla JS only. Bedtime Mode is the primary feature.
 * No external libraries, no audio files, no analytics.
 */

(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Shared helpers
  // ---------------------------------------------------------------------------

  const pageEl = document.getElementById("page");
  const bunnyTemplate = document.getElementById("bunny-template");

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function randInt(min, max) {
    return Math.floor(rand(min, max + 1));
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /** Clone the SVG bunny from the HTML template. */
  function makeBunnySvg() {
    const frag = bunnyTemplate.content.cloneNode(true);
    return frag.querySelector("svg");
  }

  function formatMmSs(totalSeconds) {
    const s = Math.max(0, Math.ceil(totalSeconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  }

  // ---------------------------------------------------------------------------
  // Web Audio: shared context, adult sounds, bedtime brown noise
  // ---------------------------------------------------------------------------

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  let masterGain = null;
  let bedtimeGain = null;
  let currentAdultSound = null;
  const adultVolumes = { brown: 0.35, rain: 0.35, wind: 0.35 };
  let masterFadeTarget = 1;

  function ensureAudio() {
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 1;
      masterGain.connect(audioCtx.destination);
      bedtimeGain = audioCtx.createGain();
      bedtimeGain.gain.value = 0;
      bedtimeGain.connect(audioCtx.destination);
    }
    return audioCtx;
  }

  async function resumeAudio() {
    const ctx = ensureAudio();
    if (ctx && ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch (_) {
        /* ignore */
      }
    }
    return ctx;
  }

  /** White noise buffer used as a source for filtered sleep sounds. */
  function createNoiseBuffer(ctx, seconds) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Brown noise via integrated white noise (leaky integrator). */
  function createBrownBuffer(ctx, seconds) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    return buffer;
  }

  function stopAdultSound() {
    if (currentAdultSound) {
      try {
        currentAdultSound.nodes.forEach(function (n) {
          if (n.stop) n.stop();
          if (n.disconnect) n.disconnect();
        });
      } catch (_) {
        /* ignore */
      }
      currentAdultSound = null;
    }
  }

  function stopAllSounds() {
    stopAdultSound();
    stopBedtimeNoise(true);
  }

  /**
   * Start one adult sleep sound. Only one plays at a time.
   * kind: "brown" | "rain" | "wind"
   */
  function playAdultSound(kind) {
    const ctx = ensureAudio();
    if (!ctx || !masterGain) return;

    stopAdultSound();
    stopBedtimeNoise(true);

    const gain = ctx.createGain();
    const vol = adultVolumes[kind] != null ? adultVolumes[kind] : 0.35;
    gain.gain.value = vol;
    gain.connect(masterGain);

    const nodes = [gain];
    let source;

    if (kind === "brown") {
      source = ctx.createBufferSource();
      source.buffer = createBrownBuffer(ctx, 3);
      source.loop = true;
      source.connect(gain);
      source.start();
      nodes.push(source);
    } else if (kind === "rain") {
      source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, 2);
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 900;
      filter.Q.value = 0.6;
      source.connect(filter);
      filter.connect(gain);
      source.start();
      nodes.push(source, filter);
    } else if (kind === "wind") {
      source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, 2);
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 400;
      filter.Q.value = 0.7;
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.07;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      source.connect(filter);
      filter.connect(gain);
      source.start();
      lfo.start();
      nodes.push(source, filter, lfo, lfoGain);
    }

    currentAdultSound = { kind: kind, nodes: nodes, gain: gain };
  }

  function setAdultVolume(kind, zeroToOne) {
    adultVolumes[kind] = clamp(zeroToOne, 0, 1);
    if (currentAdultSound && currentAdultSound.kind === kind && currentAdultSound.gain) {
      currentAdultSound.gain.gain.setTargetAtTime(
        adultVolumes[kind],
        audioCtx.currentTime,
        0.05
      );
    }
  }

  function setMasterFade(value) {
    masterFadeTarget = clamp(value, 0, 1);
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(masterFadeTarget, audioCtx.currentTime, 0.4);
    }
  }

  function resetMasterFade() {
    setMasterFade(1);
  }

  // Bedtime brown noise (separate low-capped gain path)
  let bedtimeNoiseNodes = null;
  const BEDTIME_VOLUME_CAP = 0.12;

  function startBedtimeNoise() {
    const ctx = ensureAudio();
    if (!ctx || !bedtimeGain) return;

    stopAdultSound();
    stopBedtimeNoise(true);

    const source = ctx.createBufferSource();
    source.buffer = createBrownBuffer(ctx, 3);
    source.loop = true;
    source.connect(bedtimeGain);

    const now = ctx.currentTime;
    bedtimeGain.gain.cancelScheduledValues(now);
    bedtimeGain.gain.setValueAtTime(0, now);
    bedtimeGain.gain.linearRampToValueAtTime(BEDTIME_VOLUME_CAP, now + 3);

    source.start();
    bedtimeNoiseNodes = [source];
  }

  function fadeBedtimeNoise(seconds) {
    if (!audioCtx || !bedtimeGain) return;
    const now = audioCtx.currentTime;
    const dur = Math.max(0.5, seconds);
    bedtimeGain.gain.cancelScheduledValues(now);
    bedtimeGain.gain.setValueAtTime(bedtimeGain.gain.value, now);
    bedtimeGain.gain.linearRampToValueAtTime(0, now + dur);
  }

  function stopBedtimeNoise(immediate) {
    if (!bedtimeGain) return;
    if (audioCtx) {
      const now = audioCtx.currentTime;
      bedtimeGain.gain.cancelScheduledValues(now);
      if (immediate) {
        bedtimeGain.gain.setValueAtTime(0, now);
      } else {
        bedtimeGain.gain.setValueAtTime(bedtimeGain.gain.value, now);
        bedtimeGain.gain.linearRampToValueAtTime(0, now + 1.2);
      }
    }
    if (bedtimeNoiseNodes) {
      const nodes = bedtimeNoiseNodes;
      bedtimeNoiseNodes = null;
      window.setTimeout(
        function () {
          nodes.forEach(function (n) {
            try {
              if (n.stop) n.stop();
              if (n.disconnect) n.disconnect();
            } catch (_) {
              /* ignore */
            }
          });
        },
        immediate ? 0 : 1300
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Bedtime Mode (primary feature)
  // ---------------------------------------------------------------------------

  const BEDTIME_DURATION_MS = 20 * 60 * 1000;
  const BEDTIME_LINES = [
    "Don't think about fluffy bunnies.",
    "Don't think about their soft ears.",
    "Don't think about them hopping.",
    "Think about clouds instead.",
    "Think about the quiet night sky.",
    "Don't think about tiny warm paws.",
    "Don't think about a soft burrow.",
    "Think about slow clouds drifting by.",
    "Think about a still, quiet room.",
    "Don't think about fluffy tails.",
    "Think about the dark sky above you.",
    "Don't think about bunnies at all.",
    "Think about soft air and quiet.",
    "Let the night be boring and kind."
  ];

  // Spawn gap ranges by 3-minute stage (0..5). Last 2 minutes: no new bunnies.
  const BEDTIME_SPAWN_RANGES = [
    [8, 12],
    [12, 16],
    [16, 22],
    [22, 28],
    [28, 36],
    [36, 48]
  ];

  // Veil opacity at each 3-minute step (plus final black)
  const BEDTIME_VEIL_STEPS = [0, 0.18, 0.32, 0.46, 0.6, 0.72];

  const bedtime = {
    active: false,
    ended: false,
    startTime: 0,
    stage: 0,
    raf: null,
    lineTimer: null,
    spawnTimer: null,
    lineIndex: 0,
    wakeLock: null,
    scrollY: 0
  };

  const bedtimeOverlay = document.getElementById("bedtime-overlay");
  const bedtimeSky = document.getElementById("bedtime-sky");
  const bedtimeVeil = document.getElementById("bedtime-veil");
  const bedtimeLine = document.getElementById("bedtime-line");
  const bedtimeEnd = document.getElementById("bedtime-end");
  const btnBedtimeStart = document.getElementById("btn-bedtime-start");
  const btnBedtimeStop = document.getElementById("btn-bedtime-stop");

  function setBedtimeVeil(opacity) {
    document.documentElement.style.setProperty("--bedtime-veil", String(opacity));
  }

  async function requestWakeLock() {
    if (!("wakeLock" in navigator) || !navigator.wakeLock) return;
    try {
      bedtime.wakeLock = await navigator.wakeLock.request("screen");
      bedtime.wakeLock.addEventListener("release", function () {
        /* released by OS or stop */
      });
    } catch (_) {
      bedtime.wakeLock = null;
    }
  }

  async function releaseWakeLock() {
    if (bedtime.wakeLock) {
      try {
        await bedtime.wakeLock.release();
      } catch (_) {
        /* ignore */
      }
      bedtime.wakeLock = null;
    }
  }

  function clearBedtimeTimers() {
    if (bedtime.raf) {
      cancelAnimationFrame(bedtime.raf);
      bedtime.raf = null;
    }
    if (bedtime.lineTimer) {
      clearTimeout(bedtime.lineTimer);
      bedtime.lineTimer = null;
    }
    if (bedtime.spawnTimer) {
      clearTimeout(bedtime.spawnTimer);
      bedtime.spawnTimer = null;
    }
  }

  function clearBedtimeBunnies() {
    bedtimeSky.querySelectorAll(".bedtime-bunny").forEach(function (el) {
      el.remove();
    });
  }

  function spawnBedtimeBunny(tiny) {
    if (!bedtime.active || bedtime.ended) return;

    const el = document.createElement("div");
    el.className = "bedtime-bunny" + (tiny ? " tiny-tap" : "");
    el.appendChild(makeBunnySvg());
    el.style.left = rand(12, 88) + "%";
    el.style.top = rand(18, 78) + "%";
    bedtimeSky.appendChild(el);

    requestAnimationFrame(function () {
      el.classList.add("visible");
    });

    const linger = prefersReducedMotion() ? 1200 : rand(2800, 4500);
    window.setTimeout(function () {
      el.classList.add("as-cloud", "leaving");
      window.setTimeout(function () {
        el.remove();
      }, prefersReducedMotion() ? 400 : 2600);
    }, linger);
  }

  function scheduleNextBedtimeBunny() {
    if (!bedtime.active || bedtime.ended) return;
    const elapsed = Date.now() - bedtime.startTime;
    if (elapsed >= BEDTIME_DURATION_MS - 2 * 60 * 1000) {
      return;
    }
    const stage = clamp(Math.floor(elapsed / (3 * 60 * 1000)), 0, 5);
    const range = BEDTIME_SPAWN_RANGES[stage];
    const delay = rand(range[0], range[1]) * 1000;
    bedtime.spawnTimer = window.setTimeout(function () {
      spawnBedtimeBunny(false);
      scheduleNextBedtimeBunny();
    }, delay);
  }

  function showNextBedtimeLine() {
    if (!bedtime.active || bedtime.ended) return;
    const elapsed = Date.now() - bedtime.startTime;
    // Stop lines before the final black screen window
    if (elapsed >= BEDTIME_DURATION_MS - 2 * 60 * 1000) {
      bedtimeLine.classList.remove("visible");
      bedtimeLine.textContent = "";
      return;
    }

    const text = BEDTIME_LINES[bedtime.lineIndex % BEDTIME_LINES.length];
    bedtime.lineIndex += 1;
    bedtimeLine.textContent = text;
    bedtimeLine.classList.add("visible");

    // Slow pacing: long readable hold, then a quiet pause before the next line
    const hold = prefersReducedMotion() ? 5000 : 14000;
    const gap = prefersReducedMotion() ? 1200 : 4500;

    bedtime.lineTimer = window.setTimeout(function () {
      bedtimeLine.classList.remove("visible");
      bedtime.lineTimer = window.setTimeout(showNextBedtimeLine, gap);
    }, hold);
  }

  function applyBedtimeStage(stage) {
    bedtime.stage = stage;
    setBedtimeVeil(BEDTIME_VEIL_STEPS[stage] || 0);
  }

  function tickBedtime() {
    if (!bedtime.active) return;

    const elapsed = Date.now() - bedtime.startTime;
    const remaining = BEDTIME_DURATION_MS - elapsed;

    if (remaining <= 0) {
      finishBedtime();
      return;
    }

    // Dim steps every 3 minutes (0, 3, 6, 9, 12, 15)
    const stage = clamp(Math.floor(elapsed / (3 * 60 * 1000)), 0, 5);
    if (stage !== bedtime.stage) {
      applyBedtimeStage(stage);
    }

    // Last 2 minutes: fade sound and veil to black
    if (remaining <= 2 * 60 * 1000) {
      const t = 1 - remaining / (2 * 60 * 1000);
      const veil = clamp(0.72 + t * 0.28, 0.72, 1);
      setBedtimeVeil(veil);
      if (audioCtx && bedtimeGain) {
        const target = BEDTIME_VOLUME_CAP * (1 - t);
        bedtimeGain.gain.setTargetAtTime(Math.max(0, target), audioCtx.currentTime, 0.5);
      }
      bedtimeLine.classList.remove("visible");
    }

    bedtime.raf = requestAnimationFrame(tickBedtime);
  }

  async function finishBedtime() {
    clearBedtimeTimers();
    bedtime.ended = true;
    bedtime.active = true;
    setBedtimeVeil(1);
    stopBedtimeNoise(false);
    await releaseWakeLock();
    bedtimeLine.classList.remove("visible");
    bedtimeLine.textContent = "";
    clearBedtimeBunnies();
    bedtimeEnd.hidden = false;
  }

  async function startBedtimeMode() {
    if (bedtime.active) return;

    // Stop adult timer UI brightness path? Keep adult timer running underneath
    // but stop adult audio so only quiet brown noise plays.
    stopAdultSound();
    resetMasterFade();

    bedtime.active = true;
    bedtime.ended = false;
    bedtime.startTime = Date.now();
    bedtime.stage = 0;
    bedtime.lineIndex = 0;
    bedtime.scrollY = window.scrollY || 0;

    setBedtimeVeil(0);
    bedtimeEnd.hidden = true;
    bedtimeLine.textContent = "";
    bedtimeLine.classList.remove("visible");
    clearBedtimeBunnies();

    document.body.classList.add("bedtime-active");
    bedtimeOverlay.hidden = false;
    // Force reflow so the fade-in transition runs
    void bedtimeOverlay.offsetWidth;
    bedtimeOverlay.classList.add("show");
    // Focus the overlay itself, not Stop, so a stray key does not exit
    bedtimeOverlay.focus({ preventScroll: true });

    await resumeAudio();
    startBedtimeNoise();
    await requestWakeLock();

    showNextBedtimeLine();
    scheduleNextBedtimeBunny();
    bedtime.raf = requestAnimationFrame(tickBedtime);
  }

  async function stopBedtimeMode() {
    if (!bedtime.active && bedtimeOverlay.hidden) return;

    clearBedtimeTimers();
    bedtime.active = false;
    bedtime.ended = false;

    stopBedtimeNoise(false);
    await releaseWakeLock();

    bedtimeOverlay.classList.remove("show");
    window.setTimeout(function () {
      bedtimeOverlay.hidden = true;
      bedtimeEnd.hidden = true;
      bedtimeLine.textContent = "";
      clearBedtimeBunnies();
      setBedtimeVeil(0);
      document.body.classList.remove("bedtime-active");
      window.scrollTo(0, bedtime.scrollY || 0);
    }, prefersReducedMotion() ? 50 : 900);
  }

  btnBedtimeStart.addEventListener("click", function () {
    startBedtimeMode();
  });

  btnBedtimeStop.addEventListener("click", function (e) {
    e.stopPropagation();
    stopBedtimeMode();
  });

  // Child tap: tiny bunny only. Never exit the mode.
  bedtimeSky.addEventListener("pointerdown", function (e) {
    if (e.target.closest("#btn-bedtime-stop")) return;
    if (!bedtime.active || bedtime.ended) return;
    e.preventDefault();
    spawnBedtimeBunny(true);
  });

  // Re-request wake lock if the OS released it while we were hidden
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && bedtime.active && !bedtime.ended) {
      if (!bedtime.wakeLock) requestWakeLock();
    }
  });

  // ---------------------------------------------------------------------------
  // Wind-Down Timer (adult)
  // ---------------------------------------------------------------------------

  const timerDisplay = document.getElementById("timer-display");
  const goodnightOverlay = document.getElementById("goodnight-overlay");
  const btnGoodnightDismiss = document.getElementById("btn-goodnight-dismiss");

  const windTimer = {
    endTime: 0,
    totalMs: 0,
    raf: null,
    running: false
  };

  function setPageBrightness(value) {
    pageEl.style.setProperty("--brightness", String(clamp(value, 0.35, 1)));
  }

  function stopWindTimer(restore) {
    windTimer.running = false;
    windTimer.endTime = 0;
    if (windTimer.raf) {
      cancelAnimationFrame(windTimer.raf);
      windTimer.raf = null;
    }
    timerDisplay.textContent = "--:--";
    if (restore) {
      setPageBrightness(1);
      resetMasterFade();
    }
  }

  function showAdultGoodnight() {
    stopAllSounds();
    setPageBrightness(0.4);
    goodnightOverlay.hidden = false;
    void goodnightOverlay.offsetWidth;
    goodnightOverlay.classList.add("show");
    btnGoodnightDismiss.focus();
  }

  function hideAdultGoodnight() {
    goodnightOverlay.classList.remove("show");
    window.setTimeout(function () {
      goodnightOverlay.hidden = true;
      setPageBrightness(1);
      resetMasterFade();
    }, 800);
  }

  function tickWindTimer() {
    if (!windTimer.running) return;
    const remaining = windTimer.endTime - Date.now();
    if (remaining <= 0) {
      timerDisplay.textContent = "00:00";
      windTimer.running = false;
      showAdultGoodnight();
      return;
    }

    timerDisplay.textContent = formatMmSs(remaining / 1000);

    const progress = 1 - remaining / windTimer.totalMs;
    const brightness = 1 - progress * 0.55;
    setPageBrightness(brightness);

    if (remaining <= 60000) {
      setMasterFade(remaining / 60000);
    }

    windTimer.raf = requestAnimationFrame(tickWindTimer);
  }

  function startWindTimer(minutes) {
    stopWindTimer(true);
    hideAdultGoodnightQuick();
    windTimer.totalMs = minutes * 60 * 1000;
    windTimer.endTime = Date.now() + windTimer.totalMs;
    windTimer.running = true;
    resetMasterFade();
    setPageBrightness(1);
    tickWindTimer();
  }

  function hideAdultGoodnightQuick() {
    goodnightOverlay.classList.remove("show");
    goodnightOverlay.hidden = true;
  }

  document.querySelectorAll("[data-timer-minutes]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const mins = Number(btn.getAttribute("data-timer-minutes"));
      if (mins > 0) startWindTimer(mins);
    });
  });

  document.getElementById("btn-timer-stop").addEventListener("click", function () {
    stopWindTimer(true);
    hideAdultGoodnightQuick();
  });

  btnGoodnightDismiss.addEventListener("click", hideAdultGoodnight);

  // Hero: Start Winding Down -> 20 min timer + scroll to patrol
  document.getElementById("btn-start-wind-down").addEventListener("click", function () {
    startWindTimer(20);
    const patrol = document.getElementById("patrol");
    if (patrol) patrol.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });

  // ---------------------------------------------------------------------------
  // Bunny Patrol
  // ---------------------------------------------------------------------------

  const patrolSky = document.getElementById("patrol-sky");
  const patrolCounter = document.getElementById("patrol-counter");

  const patrol = {
    shooed: 0,
    openMs: 0,
    lastTick: 0,
    visible: false,
    spawnTimer: null
  };

  function patrolElapsedFactor() {
    // After ~8 minutes open, spawn is slowest and opacity lowest
    return clamp(patrol.openMs / (8 * 60 * 1000), 0, 1);
  }

  function schedulePatrolSpawn() {
    if (patrol.spawnTimer) {
      clearTimeout(patrol.spawnTimer);
      patrol.spawnTimer = null;
    }
    if (!patrol.visible) return;

    const f = patrolElapsedFactor();
    const minGap = 3000 + f * 5000;
    const maxGap = 5000 + f * 9000;
    const delay = rand(minGap, maxGap);

    patrol.spawnTimer = window.setTimeout(function () {
      spawnPatrolBunny();
      schedulePatrolSpawn();
    }, delay);
  }

  function spawnPatrolBunny() {
    if (!patrol.visible) return;

    const f = patrolElapsedFactor();
    const opacity = 0.9 - f * 0.45;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "patrol-bunny";
    btn.setAttribute("aria-label", "Shoo fluffy bunny away");
    btn.style.setProperty("--bunny-opacity", String(opacity));
    btn.style.left = rand(10, 90) + "%";
    btn.style.top = rand(12, 88) + "%";
    btn.appendChild(makeBunnySvg());
    patrolSky.appendChild(btn);

    requestAnimationFrame(function () {
      btn.classList.add("visible");
    });

    function shoo() {
      if (btn.classList.contains("leaving")) return;
      btn.classList.add("as-cloud", "leaving");
      btn.setAttribute("aria-label", "Bunny floating away as a cloud");
      patrol.shooed += 1;
      patrolCounter.textContent = "Bunnies shooed: " + patrol.shooed;
      window.setTimeout(function () {
        btn.remove();
      }, prefersReducedMotion() ? 400 : 2500);
    }

    btn.addEventListener("click", shoo);

    // Auto-remove if ignored for a long time so the sky does not fill up
    window.setTimeout(function () {
      if (!btn.isConnected || btn.classList.contains("leaving")) return;
      btn.classList.add("leaving");
      window.setTimeout(function () {
        btn.remove();
      }, 2000);
    }, 18000);
  }

  function patrolVisibilityTick(now) {
    if (patrol.visible) {
      if (patrol.lastTick) {
        patrol.openMs += now - patrol.lastTick;
      }
      patrol.lastTick = now;
    } else {
      patrol.lastTick = 0;
    }
    requestAnimationFrame(patrolVisibilityTick);
  }
  requestAnimationFrame(patrolVisibilityTick);

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          const was = patrol.visible;
          patrol.visible = entry.isIntersecting && entry.intersectionRatio > 0.15;
          if (patrol.visible && !was) {
            schedulePatrolSpawn();
          }
          if (!patrol.visible && was && patrol.spawnTimer) {
            clearTimeout(patrol.spawnTimer);
            patrol.spawnTimer = null;
          }
        });
      },
      { threshold: [0, 0.15, 0.5] }
    );
    io.observe(document.getElementById("patrol"));
  } else {
    patrol.visible = true;
    schedulePatrolSpawn();
  }

  // ---------------------------------------------------------------------------
  // Breathe, No Bunnies (4-7-8)
  // ---------------------------------------------------------------------------

  const breatheCircle = document.getElementById("breathe-circle");
  const breathePhase = document.getElementById("breathe-phase");
  const breatheCount = document.getElementById("breathe-count");
  const breathePeek = document.getElementById("breathe-peek");

  const breath = {
    running: false,
    phaseIndex: 0,
    phaseStart: 0,
    cycles: 0,
    raf: null,
    peekTimer: null
  };

  const PHASES = [
    { name: "Inhale", seconds: 4, className: "phase-inhale" },
    { name: "Hold", seconds: 7, className: "phase-hold" },
    { name: "Exhale", seconds: 8, className: "phase-exhale" }
  ];

  function setBreathPhaseClass(className) {
    breatheCircle.classList.remove("phase-inhale", "phase-hold", "phase-exhale");
    if (className) breatheCircle.classList.add(className);
  }

  function showBreathPeek() {
    breathePeek.hidden = false;
    requestAnimationFrame(function () {
      breathePeek.classList.add("show");
    });
    if (breath.peekTimer) clearTimeout(breath.peekTimer);
    breath.peekTimer = window.setTimeout(function () {
      breathePeek.classList.remove("show");
      window.setTimeout(function () {
        breathePeek.hidden = true;
      }, 1800);
    }, 3500);
  }

  function stopBreathing() {
    breath.running = false;
    if (breath.raf) {
      cancelAnimationFrame(breath.raf);
      breath.raf = null;
    }
    setBreathPhaseClass("");
    breathePhase.textContent = "Ready";
    breatheCount.textContent = "";
  }

  function tickBreath() {
    if (!breath.running) return;

    const phase = PHASES[breath.phaseIndex];
    const elapsed = (Date.now() - breath.phaseStart) / 1000;
    const left = Math.ceil(phase.seconds - elapsed);

    breathePhase.textContent = phase.name;
    breatheCount.textContent = left > 0 ? String(left) : "";

    if (elapsed >= phase.seconds) {
      breath.phaseIndex = (breath.phaseIndex + 1) % PHASES.length;
      if (breath.phaseIndex === 0) {
        breath.cycles += 1;
        if (breath.cycles % 3 === 0) showBreathPeek();
      }
      const next = PHASES[breath.phaseIndex];
      setBreathPhaseClass(next.className);
      breath.phaseStart = Date.now();
    }

    breath.raf = requestAnimationFrame(tickBreath);
  }

  function startBreathing() {
    stopBreathing();
    breath.running = true;
    breath.phaseIndex = 0;
    breath.phaseStart = Date.now();
    breath.cycles = 0;
    setBreathPhaseClass(PHASES[0].className);
    tickBreath();
  }

  document.getElementById("btn-breathe-start").addEventListener("click", startBreathing);
  document.getElementById("btn-breathe-stop").addEventListener("click", stopBreathing);

  // ---------------------------------------------------------------------------
  // Don't Count Bunnies (cloud counter)
  // ---------------------------------------------------------------------------

  const cloudField = document.getElementById("cloud-field");
  const cloudCounter = document.getElementById("cloud-counter");
  const cloudJoke = document.getElementById("cloud-joke");

  let cloudCount = 0;
  let jokeTimer = null;

  function showCloudJoke() {
    cloudJoke.hidden = false;
    cloudJoke.textContent = "That was not a bunny. Keep counting clouds.";
    requestAnimationFrame(function () {
      cloudJoke.classList.add("show");
    });

    // Brief bunny interruption silhouette in the field
    const peek = document.createElement("div");
    peek.className = "bedtime-bunny tiny-tap visible";
    peek.style.left = "50%";
    peek.style.top = "55%";
    peek.style.position = "absolute";
    peek.appendChild(makeBunnySvg());
    cloudField.appendChild(peek);
    window.setTimeout(function () {
      peek.classList.add("as-cloud", "leaving");
      window.setTimeout(function () {
        peek.remove();
      }, 2200);
    }, 900);

    if (jokeTimer) clearTimeout(jokeTimer);
    jokeTimer = window.setTimeout(function () {
      cloudJoke.classList.remove("show");
      window.setTimeout(function () {
        cloudJoke.hidden = true;
        cloudJoke.textContent = "";
      }, 1600);
    }, 4000);
  }

  function addCloud() {
    cloudCount += 1;
    cloudCounter.textContent = "Clouds: " + cloudCount;

    const puff = document.createElement("div");
    puff.className = "cloud-puff";
    puff.style.left = rand(5, 75) + "%";
    puff.style.top = rand(10, 60) + "%";
    cloudField.appendChild(puff);
    requestAnimationFrame(function () {
      puff.classList.add("visible");
    });

    // Keep the field from filling forever
    const puffs = cloudField.querySelectorAll(".cloud-puff");
    if (puffs.length > 20) {
      puffs[0].remove();
    }

    if (cloudCount % 10 === 0) showCloudJoke();
  }

  function resetClouds() {
    cloudCount = 0;
    cloudCounter.textContent = "Clouds: 0";
    cloudField.innerHTML = "";
    cloudJoke.classList.remove("show");
    cloudJoke.hidden = true;
    cloudJoke.textContent = "";
  }

  document.getElementById("btn-add-cloud").addEventListener("click", addCloud);
  document.getElementById("btn-cloud-reset").addEventListener("click", resetClouds);

  // ---------------------------------------------------------------------------
  // Bore Me stories
  // ---------------------------------------------------------------------------

  const STORIES = [
    {
      title: "A Short History of Fences",
      body:
        "Early fences were piles of stones cleared from fields. Later, people used wooden rails stacked in zigzags so they needed fewer posts.\n\nBarbed wire spread across open land in the late 1800s. Most fence talk is about posts, tension, and how often you walk the line to fix a sag. Then you walk it again."
    },
    {
      title: "Types of Clouds",
      body:
        "Cirrus clouds are thin and high. Stratus clouds sit in flat layers. Cumulus clouds look like soft piles of cotton.\n\nNimbostratus brings steady rain. Altocumulus forms in mid-level patches. You can watch one type turn into another for a long time and still not finish naming them."
    },
    {
      title: "How Hay Is Baled",
      body:
        "Grass is cut and left to dry. It is raked into windrows. A baler gathers the dry hay and packs it into rectangles or rounds.\n\nTwine or net wrap holds the bale together. The bales are stacked in a barn or under a cover. Checking moisture takes patience. Waiting for the right day takes more."
    },
    {
      title: "Watching Paint Dry",
      body:
        "Paint forms a film as solvents leave the surface. Thin coats dry faster than thick ones. Airflow and temperature change the pace.\n\nA second coat often waits until the first feels dry to the touch. Then you wait a little longer anyway. The wall does not hurry."
    },
    {
      title: "Quiet Types of Rocks",
      body:
        "Igneous rocks cool from molten material. Sedimentary rocks form from layers of bits pressed together. Metamorphic rocks change under heat and pressure.\n\nGranite is speckled. Sandstone feels grainy. Slate splits into sheets. Holding one rock and looking at it for a while is a complete activity."
    },
    {
      title: "The Slow Business of Sorting Socks",
      body:
        "One sock is turned right-side out. Another is checked for holes. Pairs are matched by color and cuff height.\n\nA leftover sock waits in a drawer for a week. Then another week. This is normal. Nothing urgent happens in the sock drawer."
    }
  ];

  let storyIndex = 0;
  const storyPanel = document.getElementById("story-panel");
  const storyTitle = document.getElementById("story-title");
  const storyBody = document.getElementById("story-body");

  function renderStory(index, animate) {
    const story = STORIES[index % STORIES.length];
    function apply() {
      storyTitle.textContent = story.title;
      storyBody.textContent = story.body;
      storyPanel.classList.remove("fading");
    }
    if (animate) {
      storyPanel.classList.add("fading");
      window.setTimeout(apply, prefersReducedMotion() ? 200 : 900);
    } else {
      apply();
    }
  }

  renderStory(0, false);

  document.getElementById("btn-next-story").addEventListener("click", function () {
    storyIndex = (storyIndex + 1) % STORIES.length;
    renderStory(storyIndex, true);
  });

  // ---------------------------------------------------------------------------
  // Sleep sound controls
  // ---------------------------------------------------------------------------

  document.querySelectorAll("[data-sound-play]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const kind = btn.getAttribute("data-sound-play");
      await resumeAudio();
      playAdultSound(kind);
    });
  });

  document.querySelectorAll("[data-sound-stop]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const kind = btn.getAttribute("data-sound-stop");
      if (currentAdultSound && currentAdultSound.kind === kind) {
        stopAdultSound();
      }
    });
  });

  document.querySelectorAll("[data-sound-volume]").forEach(function (input) {
    const kind = input.getAttribute("data-sound-volume");
    adultVolumes[kind] = Number(input.value) / 100;
    input.addEventListener("input", function () {
      setAdultVolume(kind, Number(input.value) / 100);
    });
  });

  // ---------------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------------

  setPageBrightness(1);
  setBedtimeVeil(0);
})();
