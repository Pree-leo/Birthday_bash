(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#ff5d8f", "#ffd166", "#06d6a0", "#00bbf9", "#9b5de5", "#ff9f1c", "#f15bb5"];

  /* ------------------------------------------------------------------
   * 1. Twinkling Background Sparkles
   * ------------------------------------------------------------------ */
  const sparkleLayer = document.getElementById("sparkle-layer");
  const sparkleCount = prefersReducedMotion ? 10 : 26;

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
   * 2. Confetti & Sparkle Burst Engine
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

  function launchConfetti(x, y, count = 80, spread = 11, upBias = 11) {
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

  function celebrationBurst() {
    launchConfetti(window.innerWidth * 0.25, window.innerHeight * 0.5, 70, 11, 13);
    launchConfetti(window.innerWidth * 0.75, window.innerHeight * 0.5, 70, 11, 13);
  }

  /* ------------------------------------------------------------------
   * 3. Yes / No Options & Help Request Textbox
   * ------------------------------------------------------------------ */
  const STORAGE_KEY = "meenamma_perman_help_v1";

  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const permanPhotoCard = document.getElementById("perman-photo-card");
  const permanPhotoStage = document.getElementById("perman-photo-stage");
  const questionStage = document.getElementById("question-stage");
  const permanSubtitle = document.getElementById("perman-subtitle");
  const helpBox = document.getElementById("perman-help-box");
  const helpPrompt = document.getElementById("help-prompt");
  const helpForm = document.getElementById("help-form");
  const helpInput = document.getElementById("help-input");
  const helpBackBtn = document.getElementById("help-back-btn");
  const helpSentCard = document.getElementById("help-sent-card");
  const sentQuote = document.getElementById("sent-quote");
  const emailStatus = document.getElementById("email-status");
  const EMAIL_ENDPOINT = "https://formsubmit.co/ajax/visheshpoojary158@gmail.com";

  async function sendHelpEmail(message) {
    if (emailStatus) {
      emailStatus.textContent = "Sending to Perman's email...";
      emailStatus.className = "email-status is-sending";
    }

    try {
      const res = await fetch(EMAIL_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: "Help Request from Meenamma! 🦸‍♂️",
          _captcha: "false",
          _template: "table",
          From: "Meenamma (Birthday Website)",
          Help_Message: message,
        }),
      });

      const data = await res.json().catch(() => ({}));
      const ok = res.ok && (data.success === "true" || data.success === true);

      if (emailStatus) {
        if (ok) {
          emailStatus.textContent = "Sent to Perman's email! ✉️";
          emailStatus.className = "email-status is-sent";
        } else if (typeof data.message === "string" && data.message.toLowerCase().includes("activation")) {
          emailStatus.textContent = "Check Perman's inbox once to activate email delivery! ✉️";
          emailStatus.className = "email-status is-pending";
        } else {
          emailStatus.textContent = "Could not deliver email right now — saved here!";
          emailStatus.className = "email-status is-error";
        }
      }
    } catch (_) {
      if (emailStatus) {
        emailStatus.textContent = "Offline right now — message saved locally!";
        emailStatus.className = "email-status is-error";
      }
    }
  }
  const arrivalAudio = document.getElementById("arrival-audio");
  const arrivalAudioBtn = document.getElementById("arrival-audio-btn");
  const arrivalAudioIcon = document.getElementById("arrival-audio-icon");
  const arrivalAudioLabel = document.getElementById("arrival-audio-label");
  const thankYouBtn = document.getElementById("thank-you-btn");

  function setArrivalAudioUI(playing) {
    if (!arrivalAudioBtn) return;
    arrivalAudioBtn.setAttribute("aria-pressed", String(playing));
    arrivalAudioBtn.classList.toggle("is-playing", playing);
    arrivalAudioIcon.textContent = playing ? "⏹️" : "🔊";
    arrivalAudioLabel.textContent = playing ? "Stop Audio" : "Play Audio";
  }

  function stopArrivalAudio() {
    if (!arrivalAudio) return;
    arrivalAudio.pause();
    arrivalAudio.currentTime = 0;
    setArrivalAudioUI(false);
  }

  async function playArrivalAudio() {
    if (!arrivalAudio) return;
    try {
      arrivalAudio.currentTime = 0;
      await arrivalAudio.play();
      setArrivalAudioUI(true);
    } catch (_) {
      setArrivalAudioUI(false);
    }
  }

  if (arrivalAudio) {
    arrivalAudio.addEventListener("ended", () => setArrivalAudioUI(false));
    arrivalAudio.addEventListener("pause", () => {
      if (arrivalAudio.ended || arrivalAudio.currentTime === 0) setArrivalAudioUI(false);
    });
  }

  if (arrivalAudioBtn) {
    arrivalAudioBtn.addEventListener("click", () => {
      if (arrivalAudio.paused) playArrivalAudio();
      else stopArrivalAudio();
    });
  }
  const sentChangeAnswerBtn = document.getElementById("sent-change-answer-btn");
  const shyCard = document.getElementById("shy-card");
  const shyChangeAnswerBtn = document.getElementById("shy-change-answer-btn");
  const shyAudio = document.getElementById("shy-audio");
  const shyAudioBtn = document.getElementById("shy-audio-btn");
  const shyAudioIcon = document.getElementById("shy-audio-icon");
  const shyAudioLabel = document.getElementById("shy-audio-label");

  function setShyAudioUI(playing) {
    if (!shyAudioBtn) return;
    shyAudioBtn.setAttribute("aria-pressed", String(playing));
    shyAudioBtn.classList.toggle("is-playing", playing);
    shyAudioIcon.textContent = playing ? "⏹️" : "🔊";
    shyAudioLabel.textContent = playing ? "Stop Audio" : "Play Audio";
  }

  function stopShyAudio() {
    if (!shyAudio) return;
    shyAudio.pause();
    shyAudio.currentTime = 0;
    setShyAudioUI(false);
  }

  async function playShyAudio() {
    if (!shyAudio) return;
    try {
      shyAudio.currentTime = 0;
      await shyAudio.play();
      setShyAudioUI(true);
    } catch (_) {
      setShyAudioUI(false);
    }
  }

  if (shyAudio) {
    shyAudio.addEventListener("ended", () => setShyAudioUI(false));
    shyAudio.addEventListener("pause", () => {
      if (shyAudio.ended || shyAudio.currentTime === 0) setShyAudioUI(false);
    });
  }

  if (shyAudioBtn) {
    shyAudioBtn.addEventListener("click", () => {
      if (shyAudio.paused) playShyAudio();
      else stopShyAudio();
    });
  }

  function openHelpTextbox() {
    stopArrivalAudio();
    stopShyAudio();
    if (window.bgMusic) window.bgMusic.resumeAfterClip();
    questionStage.hidden = true;
    helpSentCard.hidden = true;
    if (shyCard) shyCard.hidden = true;
    if (permanPhotoStage) permanPhotoStage.hidden = false;
    if (helpPrompt) helpPrompt.hidden = false;
    helpForm.hidden = false;
    helpBox.hidden = false;
    permanSubtitle.textContent = "Tell Perman what help you need! ✨";
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && !helpInput.value) helpInput.value = saved;
    } catch (_) {
      // ignore storage errors
    }
    setTimeout(() => helpInput.focus(), 80);
  }

  function showQuestion() {
    stopArrivalAudio();
    stopShyAudio();
    if (window.bgMusic) window.bgMusic.resumeAfterClip();
    helpBox.hidden = true;
    if (shyCard) shyCard.hidden = true;
    if (permanPhotoStage) permanPhotoStage.hidden = false;
    if (helpPrompt) helpPrompt.hidden = false;
    questionStage.hidden = false;
    permanSubtitle.textContent = "Pick your answer below! ✨";
  }

  yesBtn.addEventListener("click", () => {
    openHelpTextbox();
    launchConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 55, 9, 10);
  });

  noBtn.addEventListener("click", () => {
    window.location.href = "rest.html";
  });

  helpBackBtn.addEventListener("click", showQuestion);

  helpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const message = helpInput.value.trim();
    if (!message) {
      helpInput.focus();
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, message);
    } catch (_) {
      // ignore storage errors
    }

    sentQuote.textContent = `“${message}”`;
    if (permanPhotoStage) permanPhotoStage.hidden = true;
    if (helpPrompt) helpPrompt.hidden = true;
    helpForm.hidden = true;
    helpSentCard.hidden = false;
    permanSubtitle.textContent = "Message received loud and clear! 🚀";
    if (window.bgMusic) window.bgMusic.pauseForClip();
    celebrationBurst();
    playArrivalAudio();
    sendHelpEmail(message);
  });

  thankYouBtn.addEventListener("click", () => {
    stopArrivalAudio();
    if (window.bgMusic) window.bgMusic.pauseForClip();
    helpSentCard.hidden = true;
    shyCard.hidden = false;
    permanSubtitle.textContent = "Happy to help! ✨";
    celebrationBurst();
    playShyAudio();
  });

  sentChangeAnswerBtn.addEventListener("click", showQuestion);
  shyChangeAnswerBtn.addEventListener("click", showQuestion);

  if (permanPhotoCard) {
    permanPhotoCard.addEventListener("click", () => {
      const rect = permanPhotoCard.getBoundingClientRect();
      launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 70, 11, 9);
    });
  }

  // Gentle welcome sparkle burst on page arrival
  window.addEventListener("load", () => {
    setTimeout(() => {
      launchConfetti(window.innerWidth * 0.5, window.innerHeight * 0.3, 60, 10, 9);
    }, 250);
  });
})();
