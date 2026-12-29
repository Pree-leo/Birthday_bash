(() => {
  const TIME_KEY = "meenamma_bg_melody_time_v1";
  const MUTED_KEY = "meenamma_bg_melody_muted_v1";
  const TARGET_VOLUME = 0.36;
  const SRC = "assets/bg-melody.mp3";

  // Small unobtrusive corner toggle pill
  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "bg-music-fab";
  toggleBtn.id = "bg-music-fab";
  toggleBtn.setAttribute("aria-label", "Toggle background music");
  document.body.appendChild(toggleBtn);

  let userMuted = false;
  try {
    userMuted = sessionStorage.getItem(MUTED_KEY) === "1";
  } catch (_) {
    userMuted = false;
  }

  let blockedByClip = false;
  let isPlaying = false;

  // Web Audio API state (gapless infinite loop — immune to HTTP range/seek bugs)
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  let gainNode = null;
  let audioBuffer = null;
  let bufferLoadPromise = null;
  let sourceNode = null;
  let startedAtCtxTime = 0;
  let offsetSec = 0;
  let usingFallback = false;

  // Fallback <audio> element (used only if fetch/Web Audio is unavailable, e.g. file://)
  let fallbackAudio = null;

  function readSavedTime() {
    try {
      const val = parseFloat(sessionStorage.getItem(TIME_KEY) || "0");
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (_) {
      return 0;
    }
  }

  function getCurrentTime() {
    if (usingFallback && fallbackAudio) {
      return Number.isFinite(fallbackAudio.currentTime) ? fallbackAudio.currentTime : 0;
    }
    if (isPlaying && audioCtx && audioBuffer) {
      const elapsed = Math.max(0, audioCtx.currentTime - startedAtCtxTime);
      return (offsetSec + elapsed) % audioBuffer.duration;
    }
    return offsetSec;
  }

  function saveState() {
    try {
      const t = getCurrentTime();
      if (Number.isFinite(t) && t >= 0) {
        sessionStorage.setItem(TIME_KEY, t.toFixed(2));
      }
      sessionStorage.setItem(MUTED_KEY, userMuted ? "1" : "0");
    } catch (_) {
      // ignore storage errors
    }
  }

  offsetSec = readSavedTime();

  const SPEAKER_ON_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.18"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`;
  const SPEAKER_OFF_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.14"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`;

  function updateUI() {
    const active = isPlaying && !userMuted;
    toggleBtn.classList.toggle("is-on", active);
    toggleBtn.classList.toggle("is-muted", userMuted);
    toggleBtn.setAttribute("aria-pressed", String(userMuted));
    toggleBtn.setAttribute("aria-label", userMuted ? "Enable background music" : "Disable background music");
    toggleBtn.innerHTML = userMuted ? SPEAKER_OFF_SVG : SPEAKER_ON_SVG;
    toggleBtn.title = userMuted ? "Enable background music" : "Disable background music";
  }

  function ensureFallbackAudio() {
    if (fallbackAudio) return fallbackAudio;
    fallbackAudio = document.createElement("audio");
    fallbackAudio.id = "site-bg-melody";
    fallbackAudio.src = SRC;
    fallbackAudio.loop = true;
    fallbackAudio.preload = "auto";
    fallbackAudio.volume = TARGET_VOLUME;
    document.body.appendChild(fallbackAudio);

    fallbackAudio.addEventListener("loadedmetadata", () => {
      const saved = readSavedTime();
      if (saved > 0 && Number.isFinite(fallbackAudio.duration) && fallbackAudio.duration > 1) {
        try {
          fallbackAudio.currentTime = saved % fallbackAudio.duration;
        } catch (_) {
          // ignore
        }
      }
    });

    // Extra safety net so fallback loops even if a server drops the native loop event
    fallbackAudio.addEventListener("ended", () => {
      if (!userMuted && !blockedByClip) {
        fallbackAudio.currentTime = 0;
        fallbackAudio.play().catch(() => {});
      }
    });

    fallbackAudio.addEventListener("play", () => {
      isPlaying = true;
      updateUI();
    });
    fallbackAudio.addEventListener("pause", () => {
      isPlaying = false;
      updateUI();
    });

    return fallbackAudio;
  }

  function ensureAudioContext() {
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      gainNode = audioCtx.createGain();
      gainNode.gain.value = TARGET_VOLUME;
      gainNode.connect(audioCtx.destination);
    }
    return audioCtx;
  }

  function loadBuffer() {
    if (audioBuffer) return Promise.resolve(audioBuffer);
    if (bufferLoadPromise) return bufferLoadPromise;

    const ctx = ensureAudioContext();
    if (!ctx) return Promise.reject(new Error("No Web Audio"));

    bufferLoadPromise = fetch(SRC)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        audioBuffer = decoded;
        offsetSec = offsetSec % decoded.duration;
        return decoded;
      })
      .catch((err) => {
        bufferLoadPromise = null;
        throw err;
      });

    return bufferLoadPromise;
  }

  function stopSourceNode() {
    if (!sourceNode) return;
    try {
      offsetSec = getCurrentTime();
      sourceNode.stop();
    } catch (_) {
      // already stopped
    }
    sourceNode.disconnect();
    sourceNode = null;
    isPlaying = false;
  }

  async function startWebAudio() {
    const ctx = ensureAudioContext();
    if (!ctx) throw new Error("No Web Audio");

    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    const buffer = await loadBuffer();
    if (userMuted || blockedByClip) {
      updateUI();
      return;
    }

    stopSourceNode();

    const startOffset = offsetSec % buffer.duration;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = buffer.duration;
    src.connect(gainNode);

    // Gentle click-free fade-in
    const now = ctx.currentTime;
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(Math.max(0.001, gainNode.gain.value * 0.2), now);
    gainNode.gain.linearRampToValueAtTime(TARGET_VOLUME, now + 0.18);

    startedAtCtxTime = now;
    offsetSec = startOffset;
    sourceNode = src;
    src.start(0, startOffset);
    isPlaying = true;
    updateUI();
  }

  async function startFallback() {
    usingFallback = true;
    const a = ensureFallbackAudio();
    try {
      a.volume = TARGET_VOLUME;
      await a.play();
      isPlaying = true;
    } catch (_) {
      isPlaying = false;
    }
    updateUI();
  }

  async function tryPlay() {
    if (userMuted || blockedByClip) {
      updateUI();
      return;
    }
    if (isPlaying) {
      updateUI();
      return;
    }

    if (window.location.protocol === "file:" || !AudioCtx) {
      await startFallback();
      return;
    }

    try {
      await startWebAudio();
    } catch (_) {
      // Autoplay blocked or decode failed: fall back gracefully when needed
      if (audioCtx && audioCtx.state === "suspended") {
        isPlaying = false;
        updateUI();
      } else {
        await startFallback();
      }
    }
  }

  function pausePlayback() {
    saveState();
    if (usingFallback && fallbackAudio) {
      fallbackAudio.pause();
      isPlaying = false;
    } else if (sourceNode) {
      stopSourceNode();
    } else {
      isPlaying = false;
    }
    updateUI();
  }

  // Persist offset frequently & before leaving the page
  const saveTimer = setInterval(() => {
    if (isPlaying) saveState();
  }, 200);

  window.addEventListener("pagehide", saveState);
  window.addEventListener("beforeunload", saveState);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveState();
  });

  // Unlock smoothly on first user interaction if browser prevented immediate autoplay
  const unlock = () => {
    if (!userMuted && !blockedByClip && !isPlaying) {
      tryPlay();
    }
  };
  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    userMuted = !userMuted;
    saveState();
    if (userMuted) {
      pausePlayback();
    } else if (!blockedByClip) {
      tryPlay();
    }
    updateUI();
  });

  // Public helper so page-specific audio clips can cleanly pause & resume the melody
  window.bgMusic = {
    pauseForClip() {
      blockedByClip = true;
      pausePlayback();
    },
    resumeAfterClip() {
      blockedByClip = false;
      if (!userMuted) {
        tryPlay();
      } else {
        updateUI();
      }
    },
    stopCleanup() {
      clearInterval(saveTimer);
    },
  };

  // Preload buffer right away and attempt immediate playback
  if (window.location.protocol !== "file:" && AudioCtx) {
    loadBuffer().catch(() => {});
  }
  updateUI();
  tryPlay();
})();
