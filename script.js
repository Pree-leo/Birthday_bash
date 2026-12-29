(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#ff5d8f", "#ffd166", "#06d6a0", "#00bbf9", "#9b5de5", "#ff9f1c", "#f15bb5"];

  /* ------------------------------------------------------------------
   * 1. Twinkling Background Sparkles
   * ------------------------------------------------------------------ */
  const sparkleLayer = document.getElementById("sparkle-layer");
  const sparkleCount = prefersReducedMotion ? 10 : 28;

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
   * 2. Joyful Cursor Sparkle Trail
   * ------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    let lastTrail = 0;
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - lastTrail < 75) return;
      lastTrail = now;

      const s = document.createElement("span");
      s.className = "cursor-sparkle";
      const size = 10 + Math.random() * 10;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.innerHTML = createStarSVG(color);
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 820);
    });
  }

  /* ------------------------------------------------------------------
   * 3. Canvas Confetti & Star Burst Engine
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

  function launchConfetti(options = {}) {
    if (prefersReducedMotion) return;
    const {
      x = window.innerWidth / 2,
      y = window.innerHeight * 0.38,
      count = 90,
      spread = 11,
      upBias = 11,
    } = options;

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
    if (particles.length > 0) {
      rafId = requestAnimationFrame(animateConfetti);
    } else {
      rafId = null;
    }
  }

  // Cheerful side cannons
  function celebrationBurst() {
    launchConfetti({ x: window.innerWidth * 0.2, y: window.innerHeight * 0.5, count: 65, spread: 10, upBias: 13 });
    launchConfetti({ x: window.innerWidth * 0.8, y: window.innerHeight * 0.5, count: 65, spread: 10, upBias: 13 });
  }

  // Gentle welcome burst when the page loads
  window.addEventListener("load", () => {
    setTimeout(() => {
      launchConfetti({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.3, count: 80, spread: 12, upBias: 9 });
    }, 350);
  });

  // Trigger confetti from photo card & button
  const confettiBtn = document.getElementById("confetti-btn");
  const photoCard = document.getElementById("photo-card");

  confettiBtn.addEventListener("click", () => {
    celebrationBurst();
    showToast("Yay! Happy Birthday Meenamma! 🎉✨");
  });

  photoCard.addEventListener("click", () => {
    const rect = photoCard.getBoundingClientRect();
    launchConfetti({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      count: 75,
      spread: 11,
      upBias: 9,
    });
    showToast("Sparkles for our favourite superstar! 🌸✨");
  });

  /* ------------------------------------------------------------------
   * 4. Toast Notification
   * ------------------------------------------------------------------ */
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  /* ------------------------------------------------------------------
   * 5. Interactive Birthday Cake Candles
   * ------------------------------------------------------------------ */
  const candles = Array.from(document.querySelectorAll(".candle"));
  const blowBtn = document.getElementById("blow-btn");
  const blowLabel = document.getElementById("blow-label");
  const cakeStatus = document.getElementById("cake-status");
  const wishBanner = document.getElementById("wish-banner");

  function updateCakeState() {
    const litCount = candles.filter((c) => c.dataset.lit === "true").length;
    if (litCount === 0) {
      blowLabel.textContent = "Relight Candles";
      cakeStatus.textContent = "All candles blown out! Time for cake & joyful memories!";
      wishBanner.hidden = false;
    } else {
      blowLabel.textContent = "Blow All Candles";
      cakeStatus.textContent =
        litCount === candles.length
          ? "Tap each flickering candle — or hit the button below — to make your brightest wish!"
          : `${litCount} glowing ${litCount === 1 ? "candle" : "candles"} left! Keep going!`;
      wishBanner.hidden = true;
    }
  }

  function extinguishCandle(candle) {
    if (candle.dataset.lit === "false") return;
    candle.dataset.lit = "false";
    candle.setAttribute("aria-label", candle.getAttribute("aria-label").replace("lit", "blown out"));
    candle.classList.remove("just-blown");
    void candle.offsetWidth;
    candle.classList.add("just-blown");

    const rect = candle.getBoundingClientRect();
    launchConfetti({
      x: rect.left + rect.width / 2,
      y: rect.top,
      count: 18,
      spread: 5,
      upBias: 6,
    });
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      if (candle.dataset.lit === "true") {
        extinguishCandle(candle);
        updateCakeState();
        if (candles.every((c) => c.dataset.lit === "false")) {
          celebrationBurst();
        }
      } else {
        candle.dataset.lit = "true";
        candle.setAttribute("aria-label", candle.getAttribute("aria-label").replace("blown out", "lit"));
        updateCakeState();
      }
    });
  });

  blowBtn.addEventListener("click", () => {
    const anyLit = candles.some((c) => c.dataset.lit === "true");
    if (anyLit) {
      candles.forEach((c, idx) => {
        setTimeout(() => {
          extinguishCandle(c);
          updateCakeState();
        }, idx * 90);
      });
      setTimeout(celebrationBurst, candles.length * 90 + 100);
    } else {
      candles.forEach((c) => {
        c.dataset.lit = "true";
        c.classList.remove("just-blown");
        c.setAttribute("aria-label", c.getAttribute("aria-label").replace("blown out", "lit"));
      });
      updateCakeState();
      showToast("Candles relit — make another wish! 🕯️✨");
    }
  });

  /* ------------------------------------------------------------------
   * 6. Cheerful Wish Cards
   * ------------------------------------------------------------------ */
  document.querySelectorAll(".wish-card").forEach((card) => {
    card.addEventListener("click", () => {
      const rect = card.getBoundingClientRect();
      launchConfetti({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        count: 35,
        spread: 8,
        upBias: 8,
      });
      showToast(card.dataset.note);
    });
  });

  /* ------------------------------------------------------------------
   * 7. Happy Birthday Meenamma Audio Clip
   * ------------------------------------------------------------------ */
  const musicBtn = document.getElementById("music-btn");
  const musicIcon = document.getElementById("music-icon");
  const musicLabel = document.getElementById("music-label");
  const birthdayAudio = document.getElementById("birthday-audio");

  function resetAudioUI() {
    musicBtn.classList.remove("playing");
    musicBtn.setAttribute("aria-pressed", "false");
    musicIcon.textContent = "🎶";
    musicLabel.textContent = "Play Birthday Wish";
  }

  function stopBirthdayAudio() {
    birthdayAudio.pause();
    birthdayAudio.currentTime = 0;
    resetAudioUI();
    if (window.bgMusic) window.bgMusic.resumeAfterClip();
  }

  birthdayAudio.addEventListener("ended", () => {
    resetAudioUI();
    celebrationBurst();
    if (window.bgMusic) window.bgMusic.resumeAfterClip();
  });

  birthdayAudio.addEventListener("error", () => {
    resetAudioUI();
    showToast("Couldn't play the birthday audio clip right now.");
    if (window.bgMusic) window.bgMusic.resumeAfterClip();
  });

  musicBtn.addEventListener("click", async () => {
    if (!birthdayAudio.paused) {
      stopBirthdayAudio();
      return;
    }

    try {
      if (window.bgMusic) window.bgMusic.pauseForClip();
      birthdayAudio.currentTime = 0;
      await birthdayAudio.play();
      musicBtn.classList.add("playing");
      musicBtn.setAttribute("aria-pressed", "true");
      musicIcon.textContent = "⏹️";
      musicLabel.textContent = "Stop Birthday Wish";
      showToast("Happy Birthday Meenamma! 🎶✨");
    } catch (_) {
      resetAudioUI();
      if (window.bgMusic) window.bgMusic.resumeAfterClip();
      showToast("Tap again to allow audio playback.");
    }
  });

  /* ------------------------------------------------------------------
   * 8. Secret Password Keypad Section (Passcode: 5870)
   * ------------------------------------------------------------------ */
  const SECRET_PASSCODE = "5870";
  const pinDisplay = document.getElementById("pin-display");
  const pinSlots = Array.from(document.querySelectorAll(".pin-slot"));
  const lockFeedback = document.getElementById("lock-feedback");
  const unlockBtn = document.getElementById("unlock-btn");
  const keyButtons = Array.from(document.querySelectorAll(".key-btn"));

  let enteredCode = "";
  let checking = false;

  function updatePinDisplay() {
    pinSlots.forEach((slot, idx) => {
      slot.classList.toggle("filled", idx < enteredCode.length);
    });
    pinDisplay.setAttribute("aria-label", `Entered digits: ${enteredCode.length} of ${SECRET_PASSCODE.length}`);
  }

  function triggerWrongCode() {
    checking = true;
    lockFeedback.textContent = "Oops! Wrong password — try again! 💫";
    pinDisplay.classList.remove("shake");
    void pinDisplay.offsetWidth;
    pinDisplay.classList.add("shake");

    setTimeout(() => {
      enteredCode = "";
      updatePinDisplay();
      checking = false;
    }, 520);
  }

  function verifyCode() {
    if (checking) return;
    if (enteredCode.length < SECRET_PASSCODE.length) {
      lockFeedback.textContent = `Please enter all ${SECRET_PASSCODE.length} digits!`;
      pinDisplay.classList.remove("shake");
      void pinDisplay.offsetWidth;
      pinDisplay.classList.add("shake");
      return;
    }

    if (enteredCode === SECRET_PASSCODE) {
      checking = true;
      lockFeedback.textContent = "";
      window.location.href = "perman.html";
    } else {
      triggerWrongCode();
    }
  }

  function handleDigit(digit) {
    if (checking) return;
    if (enteredCode.length >= SECRET_PASSCODE.length) return;
    enteredCode += digit;
    lockFeedback.textContent = "";
    updatePinDisplay();

    if (enteredCode.length === SECRET_PASSCODE.length) {
      verifyCode();
    }
  }

  function handleClear() {
    if (checking) return;
    enteredCode = "";
    lockFeedback.textContent = "";
    updatePinDisplay();
  }

  function handleBackspace() {
    if (checking) return;
    enteredCode = enteredCode.slice(0, -1);
    lockFeedback.textContent = "";
    updatePinDisplay();
  }

  keyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.digit !== undefined) {
        handleDigit(btn.dataset.digit);
      } else if (btn.dataset.action === "clear") {
        handleClear();
      } else if (btn.dataset.action === "back") {
        handleBackspace();
      }
    });
  });

  unlockBtn.addEventListener("click", verifyCode);

  // Allow keyboard typing on the keypad section too
  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key >= "0" && e.key <= "9") {
      handleDigit(e.key);
    } else if (e.key === "Backspace") {
      handleBackspace();
    } else if (e.key === "Escape") {
      handleClear();
    } else if (e.key === "Enter" && enteredCode.length > 0) {
      verifyCode();
    }
  });
})();
