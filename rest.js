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
   * 2. Confetti Burst Engine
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
   * 3. Full-Screen Roaming "No" Button (Impossible to Press!)
   * ------------------------------------------------------------------ */
  const yesBtn = document.getElementById("rest-yes-btn");
  const noBtn = document.getElementById("rest-no-btn");
  const teaseLine = document.getElementById("rest-tease-line");

  const TEASE_MESSAGES = [
    "Nope! You have to see the Meenamma clicks! 😂",
    "Whoa! Too slow — catch me if you can! 🏃💨",
    "Not letting you skip this masterpiece! 📸✨",
    "The No button ran across the whole screen! 😜",
    "Just press YES already! 👑",
    "Perman as Meenamma is worth it! Trust! 💃✨",
  ];

  let dodges = 0;
  let lastJump = 0;
  let isRoaming = false;
  let targetX = 0;
  let targetY = 0;

  function rectsOverlap(a, b, margin = 20) {
    return !(
      a.right + margin < b.left ||
      a.left - margin > b.right ||
      a.bottom + margin < b.top ||
      a.top - margin > b.bottom
    );
  }

  function applyPosition(x, y) {
    targetX = Math.round(x);
    targetY = Math.round(y);
    noBtn.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
  }

  function roamEverywhere(pointerX, pointerY, force = false) {
    const now = performance.now();
    // Let each glide finish smoothly instead of re-triggering mid-flight
    if (!force && now - lastJump < 360) return;
    lastJump = now;

    // Move button onto body so backdrop-filter stacking contexts don't trap position:fixed
    if (!isRoaming) {
      const rect = noBtn.getBoundingClientRect();
      targetX = rect.left;
      targetY = rect.top;
      document.body.appendChild(noBtn);
      noBtn.classList.add("is-roaming");
      noBtn.style.transition = "none";
      noBtn.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      void noBtn.offsetWidth;
      noBtn.style.transition = "";
      isRoaming = true;
    }

    const pad = 24;
    const btnW = noBtn.offsetWidth || 148;
    const btnH = noBtn.offsetHeight || 58;
    const maxX = Math.max(pad, window.innerWidth - btnW - pad);
    const maxY = Math.max(pad, window.innerHeight - btnH - pad);

    const yesRect = yesBtn.getBoundingClientRect();

    let bestX = targetX;
    let bestY = targetY;
    let bestScore = -1;

    // Pick a smooth, playful glide distance rather than erratic corner snaps
    const minDist = Math.min(200, Math.max(window.innerWidth, window.innerHeight) * 0.22);
    const maxDist = Math.min(440, Math.max(window.innerWidth, window.innerHeight) * 0.55);

    for (let i = 0; i < 48; i++) {
      const cx = pad + Math.random() * Math.max(0, maxX - pad);
      const cy = pad + Math.random() * Math.max(0, maxY - pad);
      const candidate = { left: cx, top: cy, right: cx + btnW, bottom: cy + btnH };

      if (rectsOverlap(candidate, yesRect, 28)) continue;

      const distFromCur = Math.hypot(cx - targetX, cy - targetY);
      if (distFromCur < minDist * 0.65) continue;

      const distPenalty = distFromCur > maxDist ? (distFromCur - maxDist) * 0.6 : 0;
      let score = distFromCur - distPenalty;

      if (typeof pointerX === "number" && typeof pointerY === "number") {
        const distFromPointer = Math.hypot(cx + btnW / 2 - pointerX, cy + btnH / 2 - pointerY);
        if (distFromPointer < 150) continue;
        score += distFromPointer * 0.9;
      }

      if (score > bestScore) {
        bestScore = score;
        bestX = cx;
        bestY = cy;
      }
    }

    // Fallback if all samples were too close on a tiny viewport
    if (bestScore < 0) {
      bestX = targetX < window.innerWidth / 2 ? maxX : pad;
      bestY = targetY < window.innerHeight / 2 ? maxY : pad;
    }

    applyPosition(bestX, bestY);

    dodges += 1;
    teaseLine.textContent = TEASE_MESSAGES[(dodges - 1) % TEASE_MESSAGES.length];

    const scale = Math.min(1.26, 1 + dodges * 0.035);
    yesBtn.style.transform = `scale(${scale})`;

    if (document.activeElement === noBtn) noBtn.blur();
  }

  // Keep button safely inside viewport when resizing
  window.addEventListener("resize", () => {
    if (!isRoaming) return;
    const pad = 24;
    const maxX = Math.max(pad, window.innerWidth - (noBtn.offsetWidth || 148) - pad);
    const maxY = Math.max(pad, window.innerHeight - (noBtn.offsetHeight || 58) - pad);
    applyPosition(Math.min(maxX, Math.max(pad, targetX)), Math.min(maxY, Math.max(pad, targetY)));
  });

  // Dodge smoothly on hover, touch, click attempt, or keyboard focus
  noBtn.addEventListener("pointerenter", (e) => {
    roamEverywhere(e.clientX, e.clientY, true);
  });

  noBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    roamEverywhere(e.clientX, e.clientY, true);
  });

  noBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    roamEverywhere(touch?.clientX, touch?.clientY, true);
  }, { passive: false });

  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    roamEverywhere(e.clientX, e.clientY, true);
  });

  noBtn.addEventListener("focus", () => {
    roamEverywhere(undefined, undefined, true);
  });

  // Smooth proximity dodge based on target center (avoids mid-glide jitter)
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const w = noBtn.offsetWidth || 148;
    const h = noBtn.offsetHeight || 58;
    const cx = isRoaming ? targetX + w / 2 : noBtn.getBoundingClientRect().left + w / 2;
    const cy = isRoaming ? targetY + h / 2 : noBtn.getBoundingClientRect().top + h / 2;
    if (Math.hypot(e.clientX - cx, e.clientY - cy) < 110) {
      roamEverywhere(e.clientX, e.clientY, false);
    }
  });

  yesBtn.addEventListener("click", () => {
    window.location.href = "gallery.html";
  });
})();
