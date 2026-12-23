/**
 * Don't Think About Fluffy Bunnies
 * Vanilla JS only. Tonight's Routine is the main feature.
 * For ages 8 to 11. No external libraries, no analytics, no ElevenLabs API.
 * Spoken MP3s live under audio/ and are optional until files are present.
 */

(function () {
  "use strict";

  const bunnyTemplate = document.getElementById("bunny-template");

  // Soft bedtime fur colors for spawned bunnies.
  const BUNNY_COLORS = [
    {
      name: "white",
      fur: "#f4f1ec",
      soft: "#faf8f5",
      ear: "#e8c4c0",
      belly: "#ffffff",
      cheek: "#edd4d0",
      foot: "#ebe6df",
      nose: "#d4a09a",
      smile: "#c49890",
      tail: "#ffffff"
    },
    {
      name: "cream",
      fur: "#efe2c8",
      soft: "#f7efdc",
      ear: "#e0b89a",
      belly: "#faf3e4",
      cheek: "#e8c4a8",
      foot: "#e6d8c0",
      nose: "#c89878",
      smile: "#b88870",
      tail: "#fff8ee"
    },
    {
      name: "fawn",
      fur: "#e2c4a0",
      soft: "#eed9bc",
      ear: "#d4a888",
      belly: "#f2e4cc",
      cheek: "#dcb898",
      foot: "#d4b898",
      nose: "#b88868",
      smile: "#a87858",
      tail: "#f8f0e4"
    },
    {
      name: "ginger",
      fur: "#d9a878",
      soft: "#e8c49a",
      ear: "#c88860",
      belly: "#f0d8b4",
      cheek: "#d4a078",
      foot: "#c89870",
      nose: "#a87050",
      smile: "#986048",
      tail: "#f5ebe0"
    },
    {
      name: "chestnut",
      fur: "#c49870",
      soft: "#d4b090",
      ear: "#b07858",
      belly: "#e4c8a8",
      cheek: "#c09070",
      foot: "#b88868",
      nose: "#986048",
      smile: "#885038",
      tail: "#f0e4d4"
    },
    {
      name: "cocoa",
      fur: "#a88870",
      soft: "#c0a088",
      ear: "#947058",
      belly: "#d8c0a8",
      cheek: "#b09078",
      foot: "#9a7860",
      nose: "#806048",
      smile: "#705038",
      tail: "#efe4d8"
    },
    {
      name: "gray",
      fur: "#c8c4c0",
      soft: "#dcd8d4",
      ear: "#b0a8a4",
      belly: "#ebe8e4",
      cheek: "#c4bab4",
      foot: "#b8b0a8",
      nose: "#908880",
      smile: "#807870",
      tail: "#f4f2f0"
    },
    {
      name: "charcoal",
      fur: "#8a8682",
      soft: "#a09c98",
      ear: "#787470",
      belly: "#c8c4c0",
      cheek: "#9a9490",
      foot: "#7a7672",
      nose: "#6a6460",
      smile: "#5a5450",
      tail: "#e8e4e0"
    }
  ];

  let bunnyColorCursor = Math.floor(Math.random() * BUNNY_COLORS.length);

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function nextBunnyColor() {
    // Shuffle through the palette so nearby bunnies tend to differ.
    bunnyColorCursor = (bunnyColorCursor + 1 + Math.floor(Math.random() * (BUNNY_COLORS.length - 1))) % BUNNY_COLORS.length;
    return BUNNY_COLORS[bunnyColorCursor];
  }

  function applyBunnyColor(svg, color) {
    if (!svg || !color) return;
    svg.style.setProperty("--bunny-fur", color.fur);
    svg.style.setProperty("--bunny-soft", color.soft);
    svg.style.setProperty("--bunny-ear", color.ear);
    svg.style.setProperty("--bunny-belly", color.belly);
    svg.style.setProperty("--bunny-cheek", color.cheek);
    svg.style.setProperty("--bunny-foot", color.foot);
    svg.style.setProperty("--bunny-nose", color.nose);
    svg.style.setProperty("--bunny-smile", color.smile);
    svg.style.setProperty("--bunny-tail", color.tail || "#fff8f2");
    svg.setAttribute("data-bunny-color", color.name);
  }

  function makeBunnySvg() {
    const frag = bunnyTemplate.content.cloneNode(true);
    const svg = frag.querySelector("svg");
    applyBunnyColor(svg, nextBunnyColor());
    return svg;
  }

  /**
   * Sleepy exit: stay a bunny, close eyes, drift up slowly, fade, tiny star.
   */
  function dismissBunny(el, options) {
    if (!el || !el.isConnected || el.classList.contains("leaving") || el.classList.contains("sleepy")) {
      return;
    }

    const opts = options || {};
    const parent = el.parentElement;
    const left = el.style.left || "50%";
    const top = el.style.top || "50%";
    const nodMs = prefersReducedMotion() ? 80 : 700;
    const driftMs = prefersReducedMotion() ? 350 : 2200;

    el.style.filter = "none";
    el.style.background = "transparent";
    el.classList.add("sleepy");
    if (opts.ariaLabel) el.setAttribute("aria-label", opts.ariaLabel);

    window.setTimeout(function () {
      if (!el.isConnected) return;
      el.classList.add("leaving", "fading");

      window.setTimeout(function () {
        if (parent && parent.isConnected) {
          const star = document.createElement("span");
          star.className = "bunny-star-twinkle";
          star.setAttribute("aria-hidden", "true");
          star.style.left = left;
          star.style.top = top;
          parent.appendChild(star);
          requestAnimationFrame(function () {
            star.classList.add("show");
          });
          window.setTimeout(function () {
            star.classList.remove("show");
            window.setTimeout(function () {
              star.remove();
            }, 1000);
          }, 140);
        }
        el.remove();
        if (typeof opts.onDone === "function") opts.onDone();
      }, driftMs);
    }, nodMs);
  }

  // ---------------------------------------------------------------------------
  // Prefs
  // ---------------------------------------------------------------------------

  const STORAGE = {
    routineMinutes: "fluffy-routine-minutes",
    routineSound: "fluffy-routine-sound",
    soundKind: "fluffy-sound-kind",
    soundVolume: "fluffy-sound-volume"
  };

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

  // ---------------------------------------------------------------------------
  // Web Audio
  // ---------------------------------------------------------------------------

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  let masterGain = null;
  let routineGain = null;
  let currentSound = null;
  const soundVolumes = { brown: 0.35, rain: 0.35, wind: 0.35 };
  let routineNoiseNodes = null;
  const ROUTINE_VOLUME_CAP = 0.12;
  const STANDALONE_VOLUME_CAP = 0.4;

  function ensureAudio() {
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 1;
      masterGain.connect(audioCtx.destination);
      routineGain = audioCtx.createGain();
      routineGain.gain.value = 0;
      routineGain.connect(audioCtx.destination);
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

  function createNoiseBuffer(ctx, seconds) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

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

  function stopStandaloneSound() {
    if (currentSound) {
      try {
        currentSound.nodes.forEach(function (n) {
          if (n.stop) n.stop();
          if (n.disconnect) n.disconnect();
        });
      } catch (_) {
        /* ignore */
      }
      currentSound = null;
    }
  }

  function stopRoutineNoise(immediate) {
    if (!routineGain) return;
    if (audioCtx) {
      const now = audioCtx.currentTime;
      routineGain.gain.cancelScheduledValues(now);
      if (immediate) {
        routineGain.gain.setValueAtTime(0, now);
      } else {
        routineGain.gain.setValueAtTime(routineGain.gain.value, now);
        routineGain.gain.linearRampToValueAtTime(0, now + 1.2);
      }
    }
    if (routineNoiseNodes) {
      const nodes = routineNoiseNodes;
      routineNoiseNodes = null;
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

  function stopAllSounds() {
    stopStandaloneSound();
    stopRoutineNoise(true);
    if (typeof stopAllSpoken === "function") stopAllSpoken();
  }

  function buildSoundNodes(ctx, kind, destination) {
    const nodes = [];
    const source = ctx.createBufferSource();
    source.loop = true;

    if (kind === "rain") {
      source.buffer = createNoiseBuffer(ctx, 2);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 900;
      filter.Q.value = 0.6;
      source.connect(filter);
      filter.connect(destination);
      nodes.push(source, filter);
    } else if (kind === "wind") {
      source.buffer = createNoiseBuffer(ctx, 2);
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
      filter.connect(destination);
      lfo.start();
      nodes.push(source, filter, lfo, lfoGain);
    } else {
      source.buffer = createBrownBuffer(ctx, 3);
      source.connect(destination);
      nodes.push(source);
    }

    source.start();
    return nodes;
  }

  function cappedStandaloneVolume(zeroToOne) {
    return clamp(zeroToOne, 0, 1) * STANDALONE_VOLUME_CAP;
  }

  function playStandaloneSound(kind) {
    const ctx = ensureAudio();
    if (!ctx || !masterGain) return;
    stopStandaloneSound();
    stopRoutineNoise(true);

    const gain = ctx.createGain();
    const vol = soundVolumes[kind] != null ? soundVolumes[kind] : 0.35;
    gain.gain.value = cappedStandaloneVolume(vol);
    gain.connect(masterGain);
    const nodes = buildSoundNodes(ctx, kind, gain);
    nodes.unshift(gain);
    currentSound = { kind: kind, nodes: nodes, gain: gain };
  }

  function setStandaloneVolume(kind, zeroToOne) {
    soundVolumes[kind] = clamp(zeroToOne, 0, 1);
    if (currentSound && currentSound.kind === kind && currentSound.gain && audioCtx) {
      currentSound.gain.gain.setTargetAtTime(
        cappedStandaloneVolume(soundVolumes[kind]),
        audioCtx.currentTime,
        0.05
      );
    }
  }

  function startRoutineNoise(kind) {
    if (kind === "none") return;
    const ctx = ensureAudio();
    if (!ctx || !routineGain) return;
    const sound = kind === "rain" || kind === "wind" ? kind : "brown";
    stopStandaloneSound();
    stopRoutineNoise(true);
    routineNoiseNodes = buildSoundNodes(ctx, sound, routineGain);
    const now = ctx.currentTime;
    routineGain.gain.cancelScheduledValues(now);
    routineGain.gain.setValueAtTime(0, now);
    routineGain.gain.linearRampToValueAtTime(ROUTINE_VOLUME_CAP, now + 3);
  }

  // ---------------------------------------------------------------------------
  // Spoken MP3s from audio/manifest (optional until files exist)
  // ---------------------------------------------------------------------------

  const SPOKEN_VOLUME_CAP = 0.22;
  const STORY_VOLUME_CAP = 0.65;
  const ROUTINE_SPOKEN_VOLUME_CAP = 0.1;
  const SPOKEN_PLAYBACK_RATE = 0.85;
  const MANIFEST_URL = "audio/audio-manifest.json";
  const audioAvailability = Object.create(null);
  let audioManifest = [];
  let breathingClips = [];
  let bedtimeClips = [];
  let storyEntries = [];
  let narratorSamples = [];
  const NARRATOR_SAMPLE_FILES = [
    "sample-01-lauren.mp3",
    "sample-02-alice.mp3",
    "sample-03-lily.mp3",
    "sample-04-matilda.mp3",
    "sample-05-bella.mp3",
    "sample-06-jessica.mp3",
    "sample-07-george.mp3",
    "sample-08-brian.mp3",
    "sample-09-roger.mp3",
    "sample-10-river.mp3"
  ];
  let guidedVoiceOff = false;
  let bedtimeVoiceEnabled = false;
  let bedtimeVoiceGain = 1;
  let activeSpoken = null;
  let spokenFadeTimer = null;
  let activeStoryId = null;
  let storyProgressRaf = null;
  let meditationEntries = [];
  let activeMeditationId = null;
  let meditationProgressRaf = null;
  let pageGuidedActive = false;
  let pageGuidedPaused = false;

  function audioPath(folder, filename) {
    return "audio/" + folder + "/" + filename;
  }

  function getGuidedMeditationUrl() {
    for (let i = 0; i < meditationEntries.length; i++) {
      if (meditationEntries[i].filename === "guided-breathing-meditation.mp3") {
        return meditationEntries[i].url;
      }
    }
    return "audio/meditation/guided-breathing-meditation.mp3";
  }

  function probeAudioFile(url) {
    if (Object.prototype.hasOwnProperty.call(audioAvailability, url)) {
      return Promise.resolve(audioAvailability[url]);
    }
    return fetch(url, { method: "HEAD", cache: "no-store" })
      .then(function (res) {
        const ok = !!(res && res.ok);
        audioAvailability[url] = ok;
        return ok;
      })
      .catch(function () {
        audioAvailability[url] = false;
        return false;
      });
  }

  function clearSpokenFade() {
    if (spokenFadeTimer) {
      clearInterval(spokenFadeTimer);
      spokenFadeTimer = null;
    }
  }

  function hardStopAudioEl(el) {
    if (!el) return;
    try {
      el.pause();
      el.removeAttribute("src");
      el.load();
    } catch (_) {
      /* ignore */
    }
  }

  function stopSpokenClip(immediate) {
    clearSpokenFade();
    if (!activeSpoken) return;
    const el = activeSpoken;
    activeSpoken = null;
    if (immediate || prefersReducedMotion()) {
      hardStopAudioEl(el);
      return;
    }
    const startVol = el.volume;
    const steps = 8;
    let step = 0;
    const fadeOut = setInterval(function () {
      step += 1;
      try {
        el.volume = Math.max(0, startVol * (1 - step / steps));
      } catch (_) {
        /* ignore */
      }
      if (step >= steps) {
        clearInterval(fadeOut);
        hardStopAudioEl(el);
      }
    }, 40);
  }

  function playSpokenClip(url, volumeScale, options) {
    if (!url || !audioAvailability[url]) return null;
    const opts = options || {};
    const cap = opts.routine ? ROUTINE_SPOKEN_VOLUME_CAP : SPOKEN_VOLUME_CAP;
    stopSpokenClip(false);
    const el = new Audio(url);
    el.playbackRate = SPOKEN_PLAYBACK_RATE;
    el.preservesPitch = true;
    el.preload = "auto";
    const scale = volumeScale == null ? 1 : clamp(volumeScale, 0, 1);
    const target = clamp(cap * scale, 0, cap);
    el.volume = prefersReducedMotion() ? target : 0;
    activeSpoken = el;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {
        /* ignore autoplay or missing decode issues */
      });
    }
    if (!prefersReducedMotion() && target > 0) {
      const steps = 12;
      let step = 0;
      clearSpokenFade();
      spokenFadeTimer = setInterval(function () {
        if (activeSpoken !== el) {
          clearSpokenFade();
          return;
        }
        step += 1;
        try {
          el.volume = target * (step / steps);
        } catch (_) {
          /* ignore */
        }
        if (step >= steps) clearSpokenFade();
      }, 40);
    }
    el.addEventListener("ended", function () {
      if (activeSpoken === el) activeSpoken = null;
    });
    el.addEventListener("error", function () {
      if (activeSpoken === el) activeSpoken = null;
    });
    return el;
  }

  function stopStoryPlayback() {
    if (storyProgressRaf) {
      cancelAnimationFrame(storyProgressRaf);
      storyProgressRaf = null;
    }
    const players = document.querySelectorAll("[data-story-audio]");
    players.forEach(function (audioEl) {
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch (_) {
        /* ignore */
      }
    });
    activeStoryId = null;
    document.querySelectorAll("[data-story-progress]").forEach(function (bar) {
      bar.style.width = "0%";
    });
  }

  function stopMeditationPlayback() {
    if (meditationProgressRaf) {
      cancelAnimationFrame(meditationProgressRaf);
      meditationProgressRaf = null;
    }
    document.querySelectorAll("[data-meditation-audio]").forEach(function (audioEl) {
      try {
        audioEl.pause();
      } catch (_) {
        /* ignore */
      }
      const btn = document.querySelector(
        '[data-meditation-toggle="' + audioEl.getAttribute("data-meditation-audio") + '"]'
      );
      if (btn) btn.textContent = "Play";
    });
    activeMeditationId = null;
  }

  function stopAllSpoken() {
    stopSpokenClip();
    stopStoryPlayback();
    stopMeditationPlayback();
  }

  function loadAudioManifest() {
    return fetch(MANIFEST_URL, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("manifest missing");
        return res.json();
      })
      .then(function (data) {
        audioManifest = Array.isArray(data) ? data : [];
        const breathing = audioManifest.filter(function (item) {
          return item && item.section === "breathing";
        });
        const bedtime = audioManifest.filter(function (item) {
          return item && item.section === "bedtime";
        });
        const stories = audioManifest.filter(function (item) {
          return item && item.section === "stories";
        });
        const meditations = audioManifest.filter(function (item) {
          return item && item.section === "meditation";
        });
        const samples = audioManifest.filter(function (item) {
          return item && item.section === "samples";
        });

        return Promise.all(
          breathing.concat(bedtime).concat(stories).concat(meditations).concat(samples).map(function (item) {
            const url = audioPath(item.folder, item.filename);
            return probeAudioFile(url).then(function (ok) {
              return { item: item, url: url, ok: ok };
            });
          })
        ).then(function (results) {
          breathingClips = results
            .filter(function (r) {
              return (
                r.ok &&
                r.item.section === "breathing" &&
                r.item.status !== "archived"
              );
            })
            .map(function (r) {
              return {
                id: r.item.id,
                filename: r.item.filename,
                url: r.url
              };
            });
          bedtimeClips = results
            .filter(function (r) {
              return (
                r.ok &&
                r.item.section === "bedtime" &&
                r.item.status !== "archived"
              );
            })
            .map(function (r) {
              return {
                id: r.item.id,
                filename: r.item.filename,
                url: r.url,
                title: r.item.title
              };
            });
          bedtimeVoiceEnabled = bedtimeClips.length > 0;
          storyEntries = results
            .filter(function (r) {
              return (
                r.ok &&
                r.item.section === "stories" &&
                r.item.status !== "sample" &&
                r.item.status !== "archived"
              );
            })
            .map(function (r) {
              return {
                id: r.item.id,
                filename: r.item.filename,
                url: r.url,
                title: r.item.title
              };
            });
          narratorSamples = results
            .filter(function (r) {
              return (
                r.ok &&
                r.item.section === "samples" &&
                r.item.status === "sample" &&
                NARRATOR_SAMPLE_FILES.indexOf(r.item.filename) !== -1
              );
            })
            .map(function (r) {
              return {
                id: r.item.id,
                filename: r.item.filename,
                url: r.url,
                title: r.item.title,
                voice: r.item.voice || ""
              };
            });
          meditationEntries = results
            .filter(function (r) {
              return (
                r.ok &&
                r.item.section === "meditation" &&
                r.item.status !== "archived" &&
                r.item.status !== "sample"
              );
            })
            .map(function (r) {
              return {
                id: r.item.id,
                filename: r.item.filename,
                url: r.url,
                title: r.item.title
              };
            });
          return {
            breathingCount: breathingClips.length,
            bedtimeCount: bedtimeClips.length,
            storyCount: storyEntries.length,
            meditationCount: meditationEntries.length
          };
        });
      })
      .catch(function () {
        audioManifest = [];
        breathingClips = [];
        bedtimeClips = [];
        storyEntries = [];
        narratorSamples = [];
        meditationEntries = [];
        bedtimeVoiceEnabled = false;
        return { breathingCount: 0, bedtimeCount: 0, storyCount: 0, meditationCount: 0 };
      });
  }

  function playBedtimeClipAtIndex(index) {
    if (isRoutineNoSound()) return;
    if (!bedtimeVoiceEnabled || !bedtimeClips.length) return;
    if (index < 0 || index >= bedtimeClips.length) return;
    playSpokenClip(bedtimeClips[index].url, bedtimeVoiceGain * 0.85, { routine: true });
  }

  // ---------------------------------------------------------------------------
  // Shared breathe (Inhale 4, Hold 2, Exhale 6)
  // ---------------------------------------------------------------------------

  const BREATH_PHASES = [
    { name: "Inhale", seconds: 4, className: "phase-inhale" },
    { name: "Hold", seconds: 2, className: "phase-hold" },
    { name: "Exhale", seconds: 6, className: "phase-exhale" }
  ];

  function createBreather(circleEl, phaseEl, countEl, peekEl, options) {
    const opts = options || {};
    const state = {
      running: false,
      paused: false,
      phaseIndex: 0,
      phaseStart: 0,
      timeScale: 1,
      cycles: 0,
      raf: null,
      peekTimer: null,
      endAt: 0,
      pauseStarted: 0
    };

    function setPhaseClass(className) {
      circleEl.classList.remove("phase-inhale", "phase-hold", "phase-exhale");
      if (className) circleEl.classList.add(className);
    }

    function showPeek() {
      if (!peekEl) return;
      peekEl.hidden = false;
      requestAnimationFrame(function () {
        peekEl.classList.add("show");
      });
      if (state.peekTimer) clearTimeout(state.peekTimer);
      state.peekTimer = window.setTimeout(function () {
        peekEl.classList.remove("show");
        window.setTimeout(function () {
          peekEl.hidden = true;
        }, 1800);
      }, 3500);
    }

    function notifyPhase(phase) {
      if (typeof opts.onPhaseStart === "function") {
        opts.onPhaseStart(phase.name.toLowerCase(), {
          cycles: state.cycles,
          endAt: state.endAt || 0,
          phaseIndex: state.phaseIndex
        });
      }
    }

    function clearBreath(notifyStop) {
      state.running = false;
      state.paused = false;
      state.endAt = 0;
      state.pauseStarted = 0;
      if (state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = null;
      }
      setPhaseClass("");
      phaseEl.textContent = "Ready";
      countEl.textContent = "";
      if (notifyStop && typeof opts.onStop === "function") opts.onStop();
    }

    function stop() {
      clearBreath(true);
    }

    function pause() {
      if (!state.running || state.paused) return;
      state.paused = true;
      state.pauseStarted = Date.now();
      if (state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = null;
      }
    }

    function resume() {
      if (!state.running || !state.paused) return;
      const pausedFor = Date.now() - state.pauseStarted;
      state.phaseStart += pausedFor;
      if (state.endAt) state.endAt += pausedFor;
      state.paused = false;
      state.pauseStarted = 0;
      tick();
    }

    function tick() {
      if (!state.running || state.paused) return;
      if (state.endAt && Date.now() >= state.endAt) {
        stop();
        return;
      }
      const phase = BREATH_PHASES[state.phaseIndex];
      const phaseSeconds = phase.seconds * state.timeScale;
      const elapsed = (Date.now() - state.phaseStart) / 1000;
      const left = Math.ceil(phaseSeconds - elapsed);
      phaseEl.textContent = phase.name;
      countEl.textContent = left > 0 ? String(left) : "";

      if (elapsed >= phaseSeconds) {
        state.phaseIndex = (state.phaseIndex + 1) % BREATH_PHASES.length;
        if (state.phaseIndex === 0) {
          state.cycles += 1;
          if (peekEl && state.cycles % 3 === 0) showPeek();
        }
        const next = BREATH_PHASES[state.phaseIndex];
        setPhaseClass(next.className);
        state.phaseStart = Date.now();
        notifyPhase(next);
      }
      state.raf = requestAnimationFrame(tick);
    }

    function start(startOptions) {
      const startOpts = startOptions || {};
      clearBreath(false);
      state.running = true;
      state.paused = false;
      state.phaseIndex = 0;
      state.phaseStart = Date.now();
      state.timeScale = startOpts.timeScale > 0 ? startOpts.timeScale : 1;
      state.cycles = 0;
      state.endAt = startOpts.durationMs ? Date.now() + startOpts.durationMs : 0;
      setPhaseClass(BREATH_PHASES[0].className);
      notifyPhase(BREATH_PHASES[0]);
      tick();
    }

    return {
      start: start,
      stop: stop,
      pause: pause,
      resume: resume,
      isRunning: function () {
        return state.running;
      },
      isPaused: function () {
        return state.paused;
      }
    };
  }

  // ---------------------------------------------------------------------------
  // Tonight's Routine
  // ---------------------------------------------------------------------------

  const BREATHE_PHASE_MS = 3 * 60 * 1000;
  const FINAL_FADE_MS = 2 * 60 * 1000;
  const HOLD_EXIT_MS = 2000;
  const ROUTINE_LENGTHS = [10, 15, 20];
  const ROUTINE_SOUNDS = ["brown", "rain", "wind", "none"];

  function isRoutineNoSound() {
    return routine.sound === "none";
  }

  const ROUTINE_LINES = [
    "Don't think about fluffy bunnies.",
    "Don't think about their soft, floppy ears.",
    "Don't think about their little pink noses.",
    "Don't think about them hopping, hop, hop, hop.",
    "Don't think about them curling up in a pile.",
    "Don't think about the smallest one yawning.",
    "Don't think about them closing their eyes.",
    "Don't think about how warm and sleepy they are.",
    "Only think about your own slow breathing.",
    "Only think about how heavy your eyes feel.",
    "The bunnies are all asleep now.",
    "Goodnight. Don't think about fluffy bunnies."
  ];

  const ROUTINE_SPAWN_RANGES = [
    [8, 12],
    [12, 16],
    [16, 22],
    [22, 28],
    [28, 36],
    [36, 48]
  ];
  const ROUTINE_VEIL_STEPS = [0, 0.18, 0.32, 0.46, 0.6, 0.72];

  const routine = {
    active: false,
    ended: false,
    phase: "idle",
    startTime: 0,
    durationMs: 15 * 60 * 1000,
    minutes: 15,
    sound: "brown",
    stage: 0,
    raf: null,
    lineTimer: null,
    spawnTimer: null,
    tipTimer: null,
    lineIndex: 0,
    wakeLock: null,
    wakeTipShown: false,
    scrollY: 0
  };

  const routineOverlay = document.getElementById("routine-overlay");
  const routinePhaseBreathe = document.getElementById("routine-phase-breathe");
  const routinePhaseSky = document.getElementById("routine-phase-sky");
  const routineSky = document.getElementById("routine-sky");
  const routineVeil = document.getElementById("routine-veil");
  const routineLine = document.getElementById("routine-line");
  const routineEnd = document.getElementById("routine-end");
  const routineWakeTip = document.getElementById("routine-wake-tip");
  const btnRoutineStart = document.getElementById("btn-routine-start");
  const btnRoutineStop = document.getElementById("btn-routine-stop");

  const pageBreather = createBreather(
    document.getElementById("breathe-circle"),
    document.getElementById("breathe-phase"),
    document.getElementById("breathe-count"),
    document.getElementById("breathe-peek"),
    {
      onStop: function () {
        if (pageGuidedActive) {
          pageGuidedActive = false;
          pageGuidedPaused = false;
          stopSpokenClip(false);
          if (btnGuidedBreathe) btnGuidedBreathe.textContent = "Play Guided Breathing";
        }
      }
    }
  );

  const routineBreather = createBreather(
    document.getElementById("routine-breathe-circle"),
    document.getElementById("routine-breathe-phase"),
    document.getElementById("routine-breathe-count"),
    null,
    null
  );

  function parseRoutineMinutes(raw) {
    const n = Number(raw);
    return ROUTINE_LENGTHS.indexOf(n) >= 0 ? n : 15;
  }

  function parseRoutineSound(raw) {
    return ROUTINE_SOUNDS.indexOf(raw) >= 0 ? raw : "brown";
  }

  function parseNoiseSound(raw) {
    return raw === "rain" || raw === "wind" || raw === "brown" ? raw : "brown";
  }

  function setSelectedChoice(selector, attr, value) {
    document.querySelectorAll(selector).forEach(function (btn) {
      const match = btn.getAttribute(attr) === String(value);
      btn.classList.toggle("is-selected", match);
      btn.setAttribute("aria-pressed", match ? "true" : "false");
    });
  }

  function loadRoutinePrefs() {
    routine.minutes = parseRoutineMinutes(readStorage(STORAGE.routineMinutes, "15"));
    routine.sound = parseRoutineSound(readStorage(STORAGE.routineSound, "brown"));
    setSelectedChoice("[data-routine-minutes]", "data-routine-minutes", routine.minutes);
    setSelectedChoice("[data-routine-sound]", "data-routine-sound", routine.sound);
    btnRoutineStart.setAttribute(
      "aria-label",
      "Start Tonight's Routine for " + routine.minutes + " minutes"
    );
  }

  loadRoutinePrefs();

  document.querySelectorAll("[data-routine-minutes]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      routine.minutes = parseRoutineMinutes(btn.getAttribute("data-routine-minutes"));
      writeStorage(STORAGE.routineMinutes, routine.minutes);
      setSelectedChoice("[data-routine-minutes]", "data-routine-minutes", routine.minutes);
      btnRoutineStart.setAttribute(
        "aria-label",
        "Start Tonight's Routine for " + routine.minutes + " minutes"
      );
    });
  });

  document.querySelectorAll("[data-routine-sound]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      routine.sound = parseRoutineSound(btn.getAttribute("data-routine-sound"));
      writeStorage(STORAGE.routineSound, routine.sound);
      setSelectedChoice("[data-routine-sound]", "data-routine-sound", routine.sound);
    });
  });

  function setRoutineVeil(opacity) {
    document.documentElement.style.setProperty("--routine-veil", String(opacity));
  }

  function hideWakeTip() {
    if (routine.tipTimer) {
      clearTimeout(routine.tipTimer);
      routine.tipTimer = null;
    }
    if (!routineWakeTip) return;
    routineWakeTip.classList.remove("show");
    routineWakeTip.hidden = true;
  }

  function showWakeTipOnce() {
    if (!routineWakeTip || routine.wakeTipShown) return;
    routine.wakeTipShown = true;
    routineWakeTip.hidden = false;
    void routineWakeTip.offsetWidth;
    routineWakeTip.classList.add("show");
    routine.tipTimer = window.setTimeout(function () {
      routineWakeTip.classList.remove("show");
      routine.tipTimer = window.setTimeout(function () {
        routineWakeTip.hidden = true;
        routine.tipTimer = null;
      }, 2600);
    }, 7000);
  }

  async function requestWakeLock() {
    if (!("wakeLock" in navigator) || !navigator.wakeLock) return false;
    try {
      routine.wakeLock = await navigator.wakeLock.request("screen");
      routine.wakeLock.addEventListener("release", function () {
        routine.wakeLock = null;
      });
      return true;
    } catch (_) {
      routine.wakeLock = null;
      return false;
    }
  }

  async function releaseWakeLock() {
    if (routine.wakeLock) {
      try {
        await routine.wakeLock.release();
      } catch (_) {
        /* ignore */
      }
      routine.wakeLock = null;
    }
  }

  function clearRoutineTimers() {
    if (routine.raf) {
      cancelAnimationFrame(routine.raf);
      routine.raf = null;
    }
    if (routine.lineTimer) {
      clearTimeout(routine.lineTimer);
      routine.lineTimer = null;
    }
    if (routine.spawnTimer) {
      clearTimeout(routine.spawnTimer);
      routine.spawnTimer = null;
    }
  }

  function clearRoutineBunnies() {
    routineSky.querySelectorAll(".routine-bunny").forEach(function (el) {
      el.remove();
    });
    routineOverlay.querySelectorAll(".routine-bunny").forEach(function (el) {
      el.remove();
    });
  }

  function getActiveSkyMs() {
    return Math.max(60 * 1000, routine.durationMs - BREATHE_PHASE_MS - FINAL_FADE_MS);
  }

  function getSkyStageMs() {
    return Math.max(1000, getActiveSkyMs() / ROUTINE_VEIL_STEPS.length);
  }

  function spawnRoutineBunny(tiny) {
    if (!routine.active || routine.ended) return;
    if (!tiny && routine.phase !== "sky") return;
    const host = tiny ? routineOverlay : routineSky;
    if (!host) return;
    const el = document.createElement("div");
    el.className = "routine-bunny" + (tiny ? " tiny-tap" : "");
    el.appendChild(makeBunnySvg());
    el.style.left = rand(12, 88) + "%";
    el.style.top = rand(18, 78) + "%";
    el.style.zIndex = tiny ? "9" : "";
    host.appendChild(el);
    requestAnimationFrame(function () {
      el.classList.add("visible");
    });
    const linger = prefersReducedMotion() ? 1200 : (tiny ? 900 : rand(2800, 4500));
    window.setTimeout(function () {
      dismissBunny(el);
    }, linger);
  }

  function scheduleNextRoutineBunny() {
    if (!routine.active || routine.ended || routine.phase !== "sky") return;
    const skyElapsed = Date.now() - routine.startTime - BREATHE_PHASE_MS;
    if (skyElapsed >= getActiveSkyMs()) return;
    const stage = clamp(Math.floor(skyElapsed / getSkyStageMs()), 0, 5);
    const range = ROUTINE_SPAWN_RANGES[stage];
    const delay = rand(range[0], range[1]) * 1000;
    routine.spawnTimer = window.setTimeout(function () {
      spawnRoutineBunny(false);
      scheduleNextRoutineBunny();
    }, delay);
  }

  function showNextRoutineLine() {
    if (!routine.active || routine.ended || routine.phase !== "sky") return;
    const skyElapsed = Date.now() - routine.startTime - BREATHE_PHASE_MS;
    if (skyElapsed >= getActiveSkyMs()) {
      routineLine.classList.remove("visible");
      routineLine.textContent = "";
      stopSpokenClip();
      return;
    }
    const clipIndex = routine.lineIndex;
    const text = ROUTINE_LINES[clipIndex % ROUTINE_LINES.length];
    routine.lineIndex += 1;
    routineLine.textContent = text;
    routineLine.classList.add("visible");
    playBedtimeClipAtIndex(clipIndex);
    const hold = prefersReducedMotion() ? 5000 : 14000;
    const gap = prefersReducedMotion() ? 1200 : 4500;
    routine.lineTimer = window.setTimeout(function () {
      routineLine.classList.remove("visible");
      routine.lineTimer = window.setTimeout(showNextRoutineLine, gap);
    }, hold);
  }

  function enterSkyPhase() {
    stopSpokenClip(true);
    routine.phase = "sky";
    routineBreather.stop();
    routinePhaseBreathe.hidden = true;
    routinePhaseSky.hidden = false;
    setRoutineVeil(0);
    routine.stage = 0;
    showNextRoutineLine();
    scheduleNextRoutineBunny();
  }

  function tickRoutine() {
    if (!routine.active) return;
    const elapsed = Date.now() - routine.startTime;
    const remaining = routine.durationMs - elapsed;

    if (remaining <= 0) {
      finishRoutine();
      return;
    }

    if (routine.phase === "breathe" && elapsed >= BREATHE_PHASE_MS) {
      enterSkyPhase();
    }

    if (routine.phase === "sky") {
      const skyElapsed = elapsed - BREATHE_PHASE_MS;
      if (remaining > FINAL_FADE_MS) {
        const stage = clamp(Math.floor(skyElapsed / getSkyStageMs()), 0, 5);
        if (stage !== routine.stage) {
          routine.stage = stage;
          setRoutineVeil(ROUTINE_VEIL_STEPS[stage] || 0);
        }
      }

      if (remaining <= FINAL_FADE_MS) {
        const t = 1 - remaining / FINAL_FADE_MS;
        setRoutineVeil(clamp(0.72 + t * 0.28, 0.72, 1));
        bedtimeVoiceGain = clamp(1 - t, 0, 1);
        if (activeSpoken) {
          activeSpoken.volume = clamp(
            ROUTINE_SPOKEN_VOLUME_CAP * bedtimeVoiceGain,
            0,
            ROUTINE_SPOKEN_VOLUME_CAP
          );
        }
        if (audioCtx && routineGain) {
          const target = ROUTINE_VOLUME_CAP * (1 - t);
          routineGain.gain.setTargetAtTime(Math.max(0, target), audioCtx.currentTime, 0.5);
        }
        routineLine.classList.remove("visible");
      }
    }

    routine.raf = requestAnimationFrame(tickRoutine);
  }

  async function finishRoutine() {
    clearRoutineTimers();
    hideWakeTip();
    routineBreather.stop();
    routine.ended = true;
    routine.active = true;
    routine.phase = "end";
    routinePhaseBreathe.hidden = true;
    routinePhaseSky.hidden = false;
    setRoutineVeil(1);
    stopRoutineNoise(false);
    stopSpokenClip();
    await releaseWakeLock();
    routineLine.classList.remove("visible");
    routineLine.textContent = "";
    clearRoutineBunnies();
    routineEnd.hidden = false;
    resetHoldUi(btnRoutineStop);
    resetHoldUi(routineEnd);
  }

  async function startRoutine() {
    if (routine.active) return;

    pageBreather.stop();
    stopAllSounds();
    stopMeditationPlayback();
    stopStoryPlayback();

    routine.active = true;
    routine.ended = false;
    routine.minutes = parseRoutineMinutes(routine.minutes);
    routine.sound = parseRoutineSound(routine.sound);
    routine.durationMs = routine.minutes * 60 * 1000;
    routine.startTime = Date.now();
    routine.phase = "breathe";
    routine.stage = 0;
    routine.lineIndex = 0;
    bedtimeVoiceGain = 1;
    routine.scrollY = window.scrollY || 0;
    routine.wakeTipShown = false;

    setRoutineVeil(0);
    routineEnd.hidden = true;
    hideWakeTip();
    routineLine.textContent = "";
    routineLine.classList.remove("visible");
    clearRoutineBunnies();
    resetHoldUi(btnRoutineStop);
    resetHoldUi(routineEnd);

    document.body.classList.add("routine-active");
    routineOverlay.hidden = false;
    void routineOverlay.offsetWidth;
    routineOverlay.classList.add("show");
    routineOverlay.focus({ preventScroll: true });

    routinePhaseSky.hidden = true;
    routinePhaseBreathe.hidden = false;

    if (!isRoutineNoSound()) {
      await resumeAudio();
      startRoutineNoise(routine.sound);
      const guidedUrl = getGuidedMeditationUrl();
      const guidedOk = await probeAudioFile(guidedUrl);
      if (guidedOk) {
        playSpokenClip(guidedUrl, 1, { routine: true });
      }
    }
    const locked = await requestWakeLock();
    if (!locked) showWakeTipOnce();

    routineBreather.start({ durationMs: BREATHE_PHASE_MS, timeScale: isRoutineNoSound() ? 1 : 1 / SPOKEN_PLAYBACK_RATE });
    routine.raf = requestAnimationFrame(tickRoutine);
  }

  async function stopRoutine() {
    if (!routine.active && routineOverlay.hidden) return;

    clearRoutineTimers();
    hideWakeTip();
    routineBreather.stop();
    routine.active = false;
    routine.ended = false;
    routine.phase = "idle";
    bedtimeVoiceGain = 1;

    stopRoutineNoise(false);
    stopSpokenClip();
    await releaseWakeLock();
    resetHoldUi(btnRoutineStop);
    resetHoldUi(routineEnd);

    routineOverlay.classList.remove("show");
    window.setTimeout(function () {
      routineOverlay.hidden = true;
      routinePhaseBreathe.hidden = true;
      routinePhaseSky.hidden = true;
      routineEnd.hidden = true;
      routineLine.textContent = "";
      clearRoutineBunnies();
      setRoutineVeil(0);
      document.body.classList.remove("routine-active");
      window.scrollTo(0, routine.scrollY || 0);
    }, prefersReducedMotion() ? 50 : 900);
  }

  function resetHoldUi(el) {
    if (!el) return;
    el.classList.remove("is-holding");
    el.style.removeProperty("--hold-progress");
  }

  function bindHoldToExit(el, options) {
    const opts = options || {};
    let pointerId = null;
    let startAt = 0;
    let raf = null;
    let completed = false;

    function clearHold(spawnOnCancel) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = null;
      }
      if (pointerId != null && el.hasPointerCapture && el.hasPointerCapture(pointerId)) {
        try {
          el.releasePointerCapture(pointerId);
        } catch (_) {
          /* ignore */
        }
      }
      const wasHolding = startAt > 0 && !completed;
      pointerId = null;
      startAt = 0;
      completed = false;
      resetHoldUi(el);
      if (wasHolding && spawnOnCancel && opts.onShortPress) opts.onShortPress();
    }

    function tickHold() {
      if (!startAt) return;
      const progress = clamp((Date.now() - startAt) / HOLD_EXIT_MS, 0, 1);
      el.style.setProperty("--hold-progress", String(progress));
      if (progress >= 1) {
        completed = true;
        clearHold(false);
        stopRoutine();
        return;
      }
      raf = requestAnimationFrame(tickHold);
    }

    el.addEventListener("pointerdown", function (e) {
      if (!routine.active) return;
      if (opts.requireEnded && !routine.ended) return;
      if (e.button != null && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      pointerId = e.pointerId;
      startAt = Date.now();
      completed = false;
      el.classList.add("is-holding");
      el.style.setProperty("--hold-progress", "0");
      try {
        el.setPointerCapture(pointerId);
      } catch (_) {
        /* ignore */
      }
      raf = requestAnimationFrame(tickHold);
    });

    el.addEventListener("pointerup", function (e) {
      if (pointerId != null && e.pointerId !== pointerId) return;
      clearHold(true);
    });

    el.addEventListener("pointercancel", function (e) {
      if (pointerId != null && e.pointerId !== pointerId) return;
      clearHold(false);
    });

    el.addEventListener("lostpointercapture", function () {
      if (startAt) clearHold(false);
    });

    el.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
    });
  }

  btnRoutineStart.addEventListener("click", function () {
    startRoutine();
  });

  bindHoldToExit(btnRoutineStop, {
    onShortPress: function () {
      if (routine.active && !routine.ended) {
        spawnRoutineBunny(true);
      }
    }
  });

  bindHoldToExit(routineEnd, { requireEnded: true });

  function handleRoutineTap(e) {
    if (e.target.closest("#btn-routine-stop") || e.target.closest("#routine-end")) return;
    if (!routine.active || routine.ended) return;
    e.preventDefault();
    spawnRoutineBunny(true);
  }

  routineOverlay.addEventListener("pointerdown", handleRoutineTap);

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && routine.active && !routine.ended) {
      requestWakeLock();
    }
  });

  // ---------------------------------------------------------------------------
  // Page Breathe
  // ---------------------------------------------------------------------------

  const btnGuidedBreathe = document.getElementById("btn-guided-breathe");
  const voiceToggleWrap = document.getElementById("voice-toggle-wrap");
  const voiceOffToggle = document.getElementById("voice-off-toggle");
  const meditationArea = document.getElementById("meditation-area");
  const meditationList = document.getElementById("meditation-list");

  function resetGuidedButtonLabel() {
    if (btnGuidedBreathe) btnGuidedBreathe.textContent = "Play Guided Breathing";
  }

  function stopPageBreathEverything() {
    pageGuidedActive = false;
    pageGuidedPaused = false;
    pageBreather.stop();
    stopSpokenClip();
    resetGuidedButtonLabel();
  }

  async function startSilentBreathLoop() {
    pageGuidedActive = false;
    pageGuidedPaused = false;
    resetGuidedButtonLabel();
    stopMeditationPlayback();
    stopStoryPlayback();
    stopStandaloneSound();
    stopSpokenClip();
    pageBreather.start({});
  }

  async function startGuidedBreathingSession() {
    stopMeditationPlayback();
    stopStoryPlayback();
    stopStandaloneSound();
    stopSpokenClip(true);
    guidedVoiceOff = !!(voiceOffToggle && voiceOffToggle.checked);
    pageGuidedActive = true;
    pageGuidedPaused = false;
    pageBreather.start({
      timeScale: guidedVoiceOff ? 1 : 1 / SPOKEN_PLAYBACK_RATE
    });
    if (btnGuidedBreathe) btnGuidedBreathe.textContent = "Pause";

    if (guidedVoiceOff) return;

    await resumeAudio();
    const guidedUrl = getGuidedMeditationUrl();
    const guidedOk = await probeAudioFile(guidedUrl);
    if (!guidedOk || !pageGuidedActive) return;

    const el = playSpokenClip(guidedUrl, 1, {});
    if (!el) return;
    el.addEventListener("ended", function () {
      if (!pageGuidedActive) return;
      pageGuidedActive = false;
      pageGuidedPaused = false;
      pageBreather.stop();
      resetGuidedButtonLabel();
    });
  }

  function toggleGuidedPauseResume() {
    if (!pageGuidedActive) return;
    if (pageGuidedPaused) {
      pageBreather.resume();
      if (activeSpoken) {
        const playPromise = activeSpoken.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(function () {
            /* ignore */
          });
        }
      }
      pageGuidedPaused = false;
      if (btnGuidedBreathe) btnGuidedBreathe.textContent = "Pause";
      return;
    }
    pageBreather.pause();
    if (activeSpoken) {
      try {
        activeSpoken.pause();
      } catch (_) {
        /* ignore */
      }
    }
    pageGuidedPaused = true;
    if (btnGuidedBreathe) btnGuidedBreathe.textContent = "Resume";
  }

  document.getElementById("btn-breathe-start").addEventListener("click", function () {
    startSilentBreathLoop();
  });
  document.getElementById("btn-breathe-stop").addEventListener("click", function () {
    stopPageBreathEverything();
  });

  if (btnGuidedBreathe) {
    btnGuidedBreathe.addEventListener("click", function () {
      if (pageGuidedActive) {
        toggleGuidedPauseResume();
        return;
      }
      startGuidedBreathingSession();
    });
  }

  if (voiceOffToggle) {
    voiceOffToggle.addEventListener("change", async function () {
      guidedVoiceOff = !!voiceOffToggle.checked;
      if (guidedVoiceOff) {
        stopSpokenClip();
        return;
      }
      if (!pageGuidedActive || pageGuidedPaused || activeSpoken) return;
      await resumeAudio();
      const guidedUrl = getGuidedMeditationUrl();
      const guidedOk = await probeAudioFile(guidedUrl);
      if (!guidedOk || !pageGuidedActive || pageGuidedPaused) return;
      const el = playSpokenClip(guidedUrl, 1, {});
      if (!el) return;
      el.addEventListener("ended", function () {
        if (!pageGuidedActive) return;
        pageGuidedActive = false;
        pageGuidedPaused = false;
        pageBreather.stop();
        resetGuidedButtonLabel();
      });
    });
  }

  function updateMeditationProgress(audioEl, fillEl) {
    if (!audioEl || !fillEl) return;
    function tick() {
      if (audioEl.paused || audioEl.ended) {
        meditationProgressRaf = null;
        if (audioEl.ended) fillEl.style.width = "100%";
        return;
      }
      const dur = audioEl.duration;
      if (dur && isFinite(dur) && dur > 0) {
        fillEl.style.width = clamp((audioEl.currentTime / dur) * 100, 0, 100) + "%";
      }
      meditationProgressRaf = requestAnimationFrame(tick);
    }
    if (meditationProgressRaf) cancelAnimationFrame(meditationProgressRaf);
    meditationProgressRaf = requestAnimationFrame(tick);
  }

  function renderMeditations() {
    if (!meditationList || !meditationArea) return;
    meditationList.innerHTML = "";
    if (!meditationEntries.length) {
      meditationArea.hidden = true;
      return;
    }
    meditationArea.hidden = false;

    meditationEntries.forEach(function (item) {
      const row = document.createElement("div");
      row.className = "meditation-item";

      const titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "btn-meditation";
      titleBtn.textContent = item.title;
      titleBtn.setAttribute("aria-label", "Play " + item.title);

      const controls = document.createElement("div");
      controls.className = "meditation-controls";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "btn btn-small";
      toggleBtn.setAttribute("data-meditation-toggle", item.id);
      toggleBtn.setAttribute("aria-label", "Play or pause " + item.title);
      toggleBtn.textContent = "Play";

      const progressWrap = document.createElement("div");
      progressWrap.className = "story-progress meditation-progress";
      progressWrap.setAttribute("aria-hidden", "true");
      const progressFill = document.createElement("div");
      progressFill.className = "story-progress-fill";
      progressFill.setAttribute("data-meditation-progress", item.id);
      progressWrap.appendChild(progressFill);

      const audioEl = document.createElement("audio");
      audioEl.setAttribute("data-meditation-audio", item.id);
      audioEl.preload = "none";
      audioEl.src = item.url;
      audioEl.volume = SPOKEN_VOLUME_CAP;
      audioEl.playbackRate = SPOKEN_PLAYBACK_RATE;
      audioEl.preservesPitch = true;

      async function playThis() {
        pageBreather.stop();
        stopSpokenClip();
        stopStoryPlayback();
        stopStandaloneSound();
        stopMeditationPlayback();
        await resumeAudio();
        activeMeditationId = item.id;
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
            activeMeditationId = null;
            toggleBtn.textContent = "Play";
          });
        }
        toggleBtn.textContent = "Pause";
        updateMeditationProgress(audioEl, progressFill);
      }

      function pauseThis() {
        try {
          audioEl.pause();
        } catch (_) {
          /* ignore */
        }
        toggleBtn.textContent = "Play";
        if (activeMeditationId === item.id) activeMeditationId = null;
      }

      titleBtn.addEventListener("click", function () {
        if (activeMeditationId === item.id && !audioEl.paused) pauseThis();
        else playThis();
      });

      toggleBtn.addEventListener("click", function () {
        if (!audioEl.paused && activeMeditationId === item.id) pauseThis();
        else playThis();
      });

      audioEl.addEventListener("ended", function () {
        toggleBtn.textContent = "Play";
        progressFill.style.width = "100%";
        if (activeMeditationId === item.id) activeMeditationId = null;
      });

      controls.appendChild(toggleBtn);
      row.appendChild(titleBtn);
      row.appendChild(controls);
      row.appendChild(progressWrap);
      row.appendChild(audioEl);
      meditationList.appendChild(row);
    });
  }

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
    return clamp(patrol.openMs / (8 * 60 * 1000), 0, 1);
  }

  function schedulePatrolSpawn() {
    if (patrol.spawnTimer) {
      clearTimeout(patrol.spawnTimer);
      patrol.spawnTimer = null;
    }
    if (!patrol.visible) return;
    const f = patrolElapsedFactor();
    const minGap = 3000 + f * 2000;
    const maxGap = 5000 + f * 4000;
    patrol.spawnTimer = window.setTimeout(function () {
      spawnPatrolBunny();
      schedulePatrolSpawn();
    }, rand(minGap, maxGap));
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
      if (btn.classList.contains("leaving") || btn.classList.contains("sleepy")) return;
      patrol.shooed += 1;
      patrolCounter.textContent = "Bunnies shooed: " + patrol.shooed;
      dismissBunny(btn, { ariaLabel: "Sleepy bunny drifting away" });
    }

    btn.addEventListener("click", shoo);
    window.setTimeout(function () {
      if (!btn.isConnected || btn.classList.contains("leaving") || btn.classList.contains("sleepy")) return;
      dismissBunny(btn);
    }, 18000);
  }

  function patrolVisibilityTick(now) {
    if (patrol.visible) {
      if (patrol.lastTick) patrol.openMs += now - patrol.lastTick;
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
          if (patrol.visible && !was) schedulePatrolSpawn();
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
  // Sounds
  // ---------------------------------------------------------------------------

  const savedSoundKind = parseNoiseSound(readStorage(STORAGE.soundKind, "brown"));
  const savedSoundVolume = clamp(Number(readStorage(STORAGE.soundVolume, "35")) / 100, 0, 1);
  soundVolumes[savedSoundKind] = savedSoundVolume;

  document.querySelectorAll("[data-sound-volume]").forEach(function (input) {
    const kind = input.getAttribute("data-sound-volume");
    if (kind === savedSoundKind) {
      input.value = String(Math.round(savedSoundVolume * 100));
    }
    soundVolumes[kind] = Number(input.value) / 100;
    input.addEventListener("input", function () {
      const vol = Number(input.value) / 100;
      setStandaloneVolume(kind, vol);
      if (currentSound && currentSound.kind === kind) {
        writeStorage(STORAGE.soundKind, kind);
        writeStorage(STORAGE.soundVolume, Math.round(vol * 100));
      }
    });
  });

  document.querySelectorAll("[data-sound-play]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const kind = btn.getAttribute("data-sound-play");
      stopStoryPlayback();
      stopSpokenClip();
      await resumeAudio();
      playStandaloneSound(kind);
      writeStorage(STORAGE.soundKind, kind);
      writeStorage(
        STORAGE.soundVolume,
        Math.round((soundVolumes[kind] != null ? soundVolumes[kind] : 0.35) * 100)
      );
    });
  });

  document.querySelectorAll("[data-sound-stop]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const kind = btn.getAttribute("data-sound-stop");
      if (currentSound && currentSound.kind === kind) stopStandaloneSound();
    });
  });

  // ---------------------------------------------------------------------------
  // Stories
  // ---------------------------------------------------------------------------

  const storyList = document.getElementById("story-list");

  function updateStoryProgress(audioEl, fillEl) {
    if (!audioEl || !fillEl) return;
    function tick() {
      if (audioEl.paused || audioEl.ended) {
        storyProgressRaf = null;
        if (audioEl.ended) fillEl.style.width = "100%";
        return;
      }
      const dur = audioEl.duration;
      if (dur && isFinite(dur) && dur > 0) {
        fillEl.style.width = clamp((audioEl.currentTime / dur) * 100, 0, 100) + "%";
      }
      storyProgressRaf = requestAnimationFrame(tick);
    }
    if (storyProgressRaf) cancelAnimationFrame(storyProgressRaf);
    storyProgressRaf = requestAnimationFrame(tick);
  }

  function renderStories() {
    if (!storyList) return;
    storyList.innerHTML = "";
    if (!storyEntries.length) return;

    storyEntries.forEach(function (story) {
      const row = document.createElement("div");
      row.className = "story-item";
      row.setAttribute("data-story-id", story.id);

      const title = document.createElement("span");
      title.className = "story-name";
      title.textContent = story.title;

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
      progressFill.setAttribute("data-story-progress", story.id);
      progressWrap.appendChild(progressFill);

      const audioEl = document.createElement("audio");
      audioEl.setAttribute("data-story-audio", story.id);
      audioEl.preload = "metadata";
      audioEl.src = story.url;
      audioEl.volume = STORY_VOLUME_CAP;
      audioEl.playbackRate = SPOKEN_PLAYBACK_RATE;
      audioEl.preservesPitch = true;

      playBtn.addEventListener("click", async function () {
        stopStandaloneSound();
        stopSpokenClip();
        stopStoryPlayback();
        await resumeAudio();
        activeStoryId = story.id;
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
            activeStoryId = null;
          });
        }
        updateStoryProgress(audioEl, progressFill);
      });

      stopBtn.addEventListener("click", function () {
        try {
          audioEl.pause();
          audioEl.currentTime = 0;
        } catch (_) {
          /* ignore */
        }
        progressFill.style.width = "0%";
        if (activeStoryId === story.id) activeStoryId = null;
      });

      audioEl.addEventListener("ended", function () {
        progressFill.style.width = "100%";
        if (activeStoryId === story.id) activeStoryId = null;
      });

      controls.appendChild(playBtn);
      controls.appendChild(stopBtn);
      row.appendChild(title);
      row.appendChild(controls);
      row.appendChild(progressWrap);
      row.appendChild(audioEl);
      storyList.appendChild(row);
    });
  }


  const narratorList = document.getElementById("narrator-list");

  function stopNarratorSamples(except) {
    if (!narratorList) return;
    narratorList.querySelectorAll("audio").forEach(function (el) {
      if (el !== except) {
        try {
          el.pause();
          el.currentTime = 0;
        } catch (_) {
          /* ignore */
        }
      }
    });
  }

  function renderNarratorSamples() {
    if (!narratorList) return;
    narratorList.innerHTML = "";
    if (!narratorSamples.length) return;

    narratorSamples.forEach(function (sample, idx) {
      const row = document.createElement("div");
      row.className = "story-item";

      const title = document.createElement("span");
      title.className = "story-name";
      const name = (sample.title || sample.filename).replace(/^Sample \d+ /, "");
      title.textContent = idx + 1 + ". " + name;

      const controls = document.createElement("div");
      controls.className = "story-controls";

      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "btn btn-small";
      playBtn.setAttribute("aria-label", "Play voice sample " + name);
      playBtn.textContent = "Play";

      const stopBtn = document.createElement("button");
      stopBtn.type = "button";
      stopBtn.className = "btn btn-small btn-ghost";
      stopBtn.setAttribute("aria-label", "Stop voice sample " + name);
      stopBtn.textContent = "Stop";

      const audioEl = document.createElement("audio");
      audioEl.setAttribute("data-narrator-audio", sample.id);
      audioEl.preload = "metadata";
      audioEl.src = sample.url;
      audioEl.volume = STORY_VOLUME_CAP;

      playBtn.addEventListener("click", async function () {
        stopStandaloneSound();
        stopSpokenClip();
        stopStoryPlayback();
        stopNarratorSamples(audioEl);
        await resumeAudio();
        try {
          audioEl.currentTime = 0;
        } catch (_) {
          /* ignore */
        }
        const p = audioEl.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      });

      stopBtn.addEventListener("click", function () {
        try {
          audioEl.pause();
          audioEl.currentTime = 0;
        } catch (_) {
          /* ignore */
        }
      });

      controls.appendChild(playBtn);
      controls.appendChild(stopBtn);
      row.appendChild(title);
      row.appendChild(controls);
      row.appendChild(audioEl);
      narratorList.appendChild(row);
    });
  }

  function hasGuidedMeditation() {
    return !!getGuidedMeditationUrl() && meditationEntries.some(function (item) {
      return item.filename === "guided-breathing-meditation.mp3";
    });
  }

  function revealGuidedBreathingUi() {
    if (hasGuidedMeditation() && btnGuidedBreathe) {
      btnGuidedBreathe.hidden = false;
    }
    if (hasGuidedMeditation() && voiceToggleWrap) {
      voiceToggleWrap.hidden = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Service worker
  // ---------------------------------------------------------------------------

  if ("serviceWorker" in navigator) {
    var fluffyReloadKey = "fluffy-sw-reloaded-v34-head-plus-body";
    var reloading = false;

    function fluffyReloadOnce() {
      if (reloading) return;
      try {
        if (sessionStorage.getItem(fluffyReloadKey)) return;
        sessionStorage.setItem(fluffyReloadKey, "1");
      } catch (_) {
        /* ignore */
      }
      reloading = true;
      window.location.reload();
    }

    navigator.serviceWorker.addEventListener("message", function (event) {
      if (event.data && event.data.type === "FLUFFY_SW_UPDATED") fluffyReloadOnce();
    });
    navigator.serviceWorker.addEventListener("controllerchange", fluffyReloadOnce);

    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").then(function (reg) {
        if (reg && typeof reg.update === "function") reg.update();
      }).catch(function () {
        /* ignore */
      });
    });
  }

  setRoutineVeil(0);

  loadAudioManifest().then(function () {
    revealGuidedBreathingUi();
    renderMeditations();
    renderStories();
    renderNarratorSamples();
  });
})();
