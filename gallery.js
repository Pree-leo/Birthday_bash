(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#ff5d8f", "#ffd166", "#06d6a0", "#00bbf9", "#9b5de5", "#ff9f1c", "#f15bb5"];

  /* ------------------------------------------------------------------
   * 1. Twinkling Background Sparkles
   * ------------------------------------------------------------------ */
  const sparkleLayer = document.getElementById("sparkle-layer");
  const sparkleCount = prefersReducedMotion ? 10 : 30;

  function createStarSVG(color) {
    return `<svg viewBox="0 0 24 24"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" fill="${color}"/></svg>`;
  }

  for (let i = 0; i < sparkleCount; i++) {
    const el = document.createElement("span");
    el.className = "bg-sparkle";
    const size = 10 + Math.random() * 20;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.left = `${Math.random() * 100}%`;
    el.style.top = `${Math.random() * 100}%`;
    el.style.setProperty("--dur", `${2.2 + Math.random() * 3.2}s`);
    el.style.setProperty("--delay", `${Math.random() * 3}s`);
    el.innerHTML = createStarSVG(color);
    sparkleLayer.appendChild(el);
  }

  /* ------------------------------------------------------------------
   * 2. Confetti Burst Engine (gentle arrival celebration)
   * ------------------------------------------------------------------ */
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let rafId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function drawFourPointStar(x, y, radius, rotation, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const outer = (i * Math.PI) / 2;
      const inner = outer + Math.PI / 4;
      const ox = Math.cos(outer) * radius;
      const oy = Math.sin(outer) * radius;
      const ix = Math.cos(inner) * (radius * 0.36);
      const iy = Math.sin(inner) * (radius * 0.36);
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function launchConfetti(x, y, count = 65, spread = 10, upBias = 10) {
    if (prefersReducedMotion) return;
    const shapes = ["rect", "circle", "star"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * spread;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - upBias * (0.4 + Math.random() * 0.7),
        size: 5 + Math.random() * 7,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.28,
        gravity: 0.22 + Math.random() * 0.08,
        drag: 0.985,
        life: 1,
        decay: 0.008 + Math.random() * 0.009,
      });
    }
    if (!rafId) animateConfetti();
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life > 0.02);

    for (const p of particles) {
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life -= p.decay;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));

      if (p.shape === "star") {
        drawFourPointStar(p.x, p.y, p.size * 1.15, p.rotation, p.color);
      } else if (p.shape === "circle") {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.65, -p.size * 0.35, p.size * 1.3, p.size * 0.7);
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
    if (particles.length > 0) rafId = requestAnimationFrame(animateConfetti);
    else rafId = null;
  }

  /* ------------------------------------------------------------------
   * 3. 9-Second Synced Fairy-Light Shuffled Photo Show + Audio
   * ------------------------------------------------------------------ */
  const PHOTOS = [
    "assets/gallery/click-01.png",
    "assets/gallery/click-02.jpg",
    "assets/gallery/click-03.jpg",
    "assets/gallery/click-04.jpg",
    "assets/gallery/click-05.png",
    "assets/gallery/click-06.jpg",
    "assets/gallery/click-07.jpg",
    "assets/gallery/click-08.jpg",
    "assets/gallery/click-09.jpg",
    "assets/gallery/click-10.jpg",
    "assets/gallery/click-11.png",
  ];

  // Preload all images so every photo lights up instantaneously with zero flicker
  PHOTOS.forEach((src) => {
    const pre = new Image();
    pre.src = src;
  });

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const stage = document.getElementById("lights-stage");
  const counterEl = document.getElementById("reel-counter");
  const hudTop = document.getElementById("lights-hud-top");
  const hudBottom = document.getElementById("lights-hud-bottom");
  const galleryAudio = document.getElementById("gallery-audio");
  const audioBtn = document.getElementById("gallery-audio-btn");
  const gaIcon = document.getElementById("ga-icon");
  const gaLabel = document.getElementById("ga-label");

  // Exact match to gallery-music.mp3 (9.19s across 11 photos -> ~835ms per photo)
  const FALLBACK_TOTAL_MS = 9190;
  const GLOW_COLORS = [
    "rgba(255, 209, 102, 0.78)",
    "rgba(255, 93, 143, 0.72)",
    "rgba(6, 214, 160, 0.70)",
    "rgba(0, 187, 249, 0.70)",
    "rgba(155, 93, 229, 0.68)",
    "rgba(255, 159, 28, 0.74)",
  ];

  let deck = shuffleArray(PHOTOS);
  let lastCenter = null;
  let timers = [];
  let isAudioPlaying = false;
  let activeCard = null;
  let runToken = 0;

  function clearAllTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function clearStage() {
    if (activeCard) {
      activeCard.remove();
      activeCard = null;
    }
    stage.innerHTML = "";
  }

  function setAudioUI(playing) {
    isAudioPlaying = playing;
    audioBtn.setAttribute("aria-pressed", String(playing));
    gaIcon.textContent = playing ? "⏹️" : "🔊";
    gaLabel.textContent = playing ? "Stop Music" : "Play with Music";
  }

  function getTotalMs() {
    if (Number.isFinite(galleryAudio.duration) && galleryAudio.duration > 1) {
      return Math.round(galleryAudio.duration * 1000);
    }
    return FALLBACK_TOTAL_MS;
  }

  function pickRandomSpot(cardW, cardH) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const topSafe = (hudTop ? hudTop.getBoundingClientRect().bottom : 140) + 14;
    const bottomSafe = (hudBottom ? hudBottom.getBoundingClientRect().height : 80) + 28;
    const sidePad = Math.max(18, Math.min(34, vw * 0.04));

    const minX = sidePad;
    const maxX = Math.max(minX, vw - cardW - sidePad);
    const minY = topSafe;
    const maxY = Math.max(minY, vh - bottomSafe - cardH);

    const targetMinDist = Math.min(vw, vh) * 0.32;
    let best = { x: minX + (maxX - minX) * Math.random(), y: minY + (maxY - minY) * Math.random() };
    let bestDist = -1;

    for (let i = 0; i < 30; i++) {
      const x = minX + Math.random() * Math.max(0, maxX - minX);
      const y = minY + Math.random() * Math.max(0, maxY - minY);
      const cx = x + cardW / 2;
      const cy = y + cardH / 2;

      if (!lastCenter) {
        best = { x, y };
        break;
      }

      const d = Math.hypot(cx - lastCenter.x, cy - lastCenter.y);
      if (d >= targetMinDist) {
        best = { x, y };
        break;
      }
      if (d > bestDist) {
        bestDist = d;
        best = { x, y };
      }
    }

    lastCenter = { x: best.x + cardW / 2, y: best.y + cardH / 2 };
    return best;
  }

  function renderPhotoCard(idx, slotMs, myToken) {
    if (myToken !== runToken) return;
    if (idx >= deck.length) return;

    clearStage();

    const src = deck[idx];
    counterEl.textContent = `${idx + 1} / ${deck.length}`;

    // All 11 photos appear and fade cleanly inside ~9.19s (~835ms per photo)
    const fadeInMs = Math.max(120, Math.round(slotMs * 0.23));
    const fadeOutMs = Math.max(120, Math.round(slotMs * 0.23));
    const holdMs = Math.max(140, slotMs - fadeInMs - fadeOutMs);

    const isMobile = window.innerWidth < 600;
    const cardW = isMobile ? Math.round(160 + Math.random() * 24) : Math.round(195 + Math.random() * 45);
    const estH = Math.round(cardW * 1.12);
    const { x, y } = pickRandomSpot(cardW, estH);
    const tilt = (Math.random() - 0.5) * 14;
    const glow = GLOW_COLORS[Math.floor(Math.random() * GLOW_COLORS.length)];
    const starColor = COLORS[Math.floor(Math.random() * COLORS.length)];

    const card = document.createElement("figure");
    card.className = "light-photo-card";
    card.style.width = `${cardW}px`;
    card.style.left = `${Math.round(x)}px`;
    card.style.top = `${Math.round(y)}px`;
    card.style.setProperty("--tilt", `${tilt.toFixed(1)}deg`);
    card.style.setProperty("--glow", glow);
    card.style.setProperty("--fade-in", `${fadeInMs}ms`);
    card.style.setProperty("--fade-out", `${fadeOutMs}ms`);

    card.innerHTML = `
      <span class="light-sparkle ls-tl" aria-hidden="true">${createStarSVG(starColor)}</span>
      <span class="light-sparkle ls-br" aria-hidden="true">${createStarSVG("#ffd166")}</span>
      <div class="light-photo-inner">
        <img src="${src}" alt="Iconic click of Perman as Meenamma" />
      </div>
    `;

    stage.appendChild(card);
    activeCard = card;

    const imgEl = card.querySelector("img");
    const keepInsideBounds = () => {
      const rect = card.getBoundingClientRect();
      const bottomSafe = (hudBottom ? hudBottom.getBoundingClientRect().height : 80) + 24;
      const maxTop = Math.max(80, window.innerHeight - bottomSafe - rect.height);
      if (rect.top > maxTop) card.style.top = `${Math.round(maxTop)}px`;
    };
    if (imgEl.complete) keepInsideBounds();
    else imgEl.addEventListener("load", keepInsideBounds, { once: true });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (myToken === runToken) card.classList.add("is-lit");
      });
    });

    timers.push(
      setTimeout(() => {
        if (myToken !== runToken) return;
        card.classList.remove("is-lit");
        card.classList.add("is-fading-out");
      }, fadeInMs + holdMs)
    );
  }

  function startShow(withAudioLoop = true) {
    clearAllTimers();
    runToken += 1;
    const myToken = runToken;

    // Reshuffle order every round, avoiding back-to-back repeats
    const prevLast = deck[deck.length - 1];
    let nextDeck = shuffleArray(PHOTOS);
    if (nextDeck[0] === prevLast && nextDeck.length > 1) {
      [nextDeck[0], nextDeck[1]] = [nextDeck[1], nextDeck[0]];
    }
    deck = nextDeck;

    const totalMs = getTotalMs();
    const slotMs = totalMs / deck.length;

    // Schedule each of the 11 shuffled photos evenly across the exact 9s audio span
    for (let i = 0; i < deck.length; i++) {
      timers.push(
        setTimeout(() => {
          renderPhotoCard(i, slotMs, myToken);
        }, Math.round(i * slotMs))
      );
    }

    // End of 9s span: clear final card and loop cleanly if audio isn't driving the loop
    timers.push(
      setTimeout(() => {
        if (myToken !== runToken) return;
        clearStage();
        if (!withAudioLoop) {
          startShow(false);
        }
      }, totalMs)
    );
  }

  async function playSynced() {
    clearAllTimers();
    try {
      galleryAudio.currentTime = 0;
      await galleryAudio.play();
      setAudioUI(true);
      startShow(true);
    } catch (_) {
      setAudioUI(false);
      startShow(false);
    }
  }

  function stopAudio() {
    galleryAudio.pause();
    galleryAudio.currentTime = 0;
    setAudioUI(false);
  }

  // Loop audio + freshly shuffled 11-photo sequence together when the 9s clip ends
  galleryAudio.addEventListener("ended", () => {
    if (isAudioPlaying) {
      playSynced();
    } else {
      clearStage();
    }
  });

  audioBtn.addEventListener("click", () => {
    if (isAudioPlaying) stopAudio();
    else playSynced();
  });

  // Auto-start synced show & audio on arrival (gracefully falls back to visual loop if browser blocks autoplay)
  window.addEventListener("load", () => {
    playSynced();
    setTimeout(() => {
      launchConfetti(window.innerWidth * 0.5, window.innerHeight * 0.28, 60, 10, 9);
    }, 200);
  });
})();
