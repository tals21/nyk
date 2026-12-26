(() => {
  // Optional personalization via URL query params: ?to=Sarah&from=Akhil
  const params = new URLSearchParams(window.location.search);
  const toName = (params.get("to") || "").trim();
  const fromName = (params.get("from") || "").trim();

  // Target the upcoming New Year dynamically
  const nowInitial = new Date();
  const targetYear =
    nowInitial.getMonth() === 0 && nowInitial.getDate() === 1 && nowInitial.getHours() < 6
      ? nowInitial.getFullYear()
      : nowInitial.getFullYear() + 1;
  const newYearDate = new Date(targetYear, 0, 1, 0, 0, 0);

  // Elements
  const questionCard = document.getElementById("questionCard");
  const celebrateCard = document.getElementById("celebrateCard");
  const salutation = document.getElementById("salutation");
  const badgeYear = document.getElementById("badgeYear");
  const celebrateBadge = document.getElementById("celebrateBadge");
  const ticketDate = document.getElementById("ticketDate");
  const ticketWith = document.getElementById("ticketWith");
  const countdownEl = document.getElementById("countdown");
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const teaseNote = document.getElementById("teaseNote");
  const moreFireworksBtn = document.getElementById("moreFireworksBtn");
  const replayBtn = document.getElementById("replayBtn");

  // Apply year & personalization
  badgeYear.textContent = `MIDNIGHT • ${targetYear}`;
  celebrateBadge.textContent = `IT’S OFFICIAL • ${targetYear}`;
  ticketDate.textContent = `January 1, ${targetYear} • 12:00 AM`;

  if (toName) {
    salutation.textContent = `Hey ${toName},`;
    salutation.hidden = false;
    document.title = `For ${toName} • A New Year's Question ✨`;
  }
  if (toName && fromName) {
    ticketWith.textContent = `${toName} & ${fromName}`;
  } else if (toName) {
    ticketWith.textContent = `${toName} & Me`;
  } else if (fromName) {
    ticketWith.textContent = `You & ${fromName}`;
  }

  // Live countdown
  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function updateCountdown() {
    const diff = newYearDate.getTime() - Date.now();
    if (diff <= 0) {
      countdownEl.innerHTML = `<span class="countdown-live">Happy New Year ${targetYear}! 🥂</span>`;
      return;
    }
    const days = diff / (1000 * 60 * 60 * 24);
    const hours = (diff / (1000 * 60 * 60)) % 24;
    const mins = (diff / (1000 * 60)) % 60;
    const secs = (diff / 1000) % 60;
    cdDays.textContent = pad2(days);
    cdHours.textContent = pad2(hours);
    cdMins.textContent = pad2(mins);
    cdSecs.textContent = pad2(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Playful runaway "No" button logic
  const noLabels = [
    "No",
    "Are you sure?",
    "Nice try",
    "Too slow!",
    "Not an option",
    "Oops, missed",
    "Try again",
    "Wrong button",
    "Still nope",
    "Just say yes",
  ];

  const teaseMessages = [
    "Wait… did your hand just slip?",
    "That button is feeling shy tonight.",
    "Nice try, but midnight says yes.",
    "You’re not actually catching that one.",
    "Plot twist: there’s only one right answer.",
    "The stars literally won’t let you press No.",
    "Okay, this is getting cute… just press Yes!",
    "Even the champagne knows it’s a Yes.",
    "At this point you’re just chasing it for fun.",
    "I’ll keep moving it until midnight if I have to.",
  ];

  let dodgeCount = 0;
  let lastDodgeAt = 0;
  let hasEscaped = false;
  let isCelebrating = false;
  let pointer = { x: -9999, y: -9999 };
  let lastPointer = null;
  let placeholder = null;
  const maxSparkles = 260;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function distanceToRect(px, py, rect) {
    const cx = Math.max(rect.left, Math.min(px, rect.right));
    const cy = Math.max(rect.top, Math.min(py, rect.bottom));
    return Math.hypot(px - cx, py - cy);
  }

  function rectsOverlapWithBuffer(a, b, buffer) {
    return !(
      a.right + buffer < b.left ||
      a.left - buffer > b.right ||
      a.bottom + buffer < b.top ||
      a.top - buffer > b.bottom
    );
  }

  const sparkleColors = ["#ffffff", "#fff3d1", "#f5cb7f", "#ffd0dc", "#f3a6b8"];

  function pushSparkle(s) {
    if (sparkles.length >= maxSparkles) {
      sparkles.shift();
    }
    sparkles.push(s);
  }

  function spawnSparkle(x, y, isStar = false, speedScale = 1, sizeScale = 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.2 + Math.random() * 0.9) * speedScale;
    pushSparkle({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (isStar ? 0.35 : 0.2),
      size: (isStar ? 4.2 + Math.random() * 4.4 : 1.2 + Math.random() * 2.1) * sizeScale,
      alpha: isStar ? 1 : 0.85 + Math.random() * 0.15,
      decay: isStar ? 0.016 + Math.random() * 0.01 : 0.014 + Math.random() * 0.014,
      color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)],
      isStar,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function spawnEscapeTrail(fromX, fromY, toX, toY) {
    if (prefersReducedMotion) return;
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = fromX + (toX - fromX) * t + (Math.random() - 0.5) * 18;
      const y = fromY + (toY - fromY) * t + (Math.random() - 0.5) * 18;
      spawnSparkle(x, y, i % 3 === 0, 1.4, 1.15);
    }
  }

  function escapeButton(px = pointer.x, py = pointer.y, force = false) {
    if (isCelebrating) return;
    const now = performance.now();
    if (!force && now - lastDodgeAt < 115) return;
    lastDodgeAt = now;

    const currentRect = noBtn.getBoundingClientRect();
    const fromCenterX = currentRect.left + currentRect.width / 2;
    const fromCenterY = currentRect.top + currentRect.height / 2;

    // First escape: detach cleanly into fixed positioning at its current coordinates
    if (!hasEscaped) {
      hasEscaped = true;
      placeholder = document.createElement("span");
      placeholder.style.display = "inline-block";
      placeholder.style.width = `${currentRect.width}px`;
      placeholder.style.height = `${currentRect.height}px`;
      placeholder.style.flexShrink = "0";
      placeholder.style.pointerEvents = "none";
      placeholder.setAttribute("aria-hidden", "true");
      noBtn.parentNode.insertBefore(placeholder, noBtn);

      document.body.appendChild(noBtn);
      noBtn.style.left = `${currentRect.left}px`;
      noBtn.style.top = `${currentRect.top}px`;
      noBtn.classList.add("is-escaped");
      // Force reflow so the jump transitions smoothly from the starting spot
      void noBtn.offsetWidth;
    }

    dodgeCount += 1;

    // Gently scale up the Yes button as she keeps trying No
    const yesScale = Math.min(1 + dodgeCount * 0.045, 1.38);
    yesBtn.style.transform = `scale(${yesScale.toFixed(3)})`;

    // Update playful label & message
    if (dodgeCount <= noLabels.length - 1) {
      noBtn.textContent = noLabels[dodgeCount];
    } else {
      noBtn.textContent = noLabels[1 + (dodgeCount % (noLabels.length - 1))];
    }

    const msg = teaseMessages[(dodgeCount - 1) % teaseMessages.length];
    teaseNote.textContent = msg;
    teaseNote.classList.add("visible");

    // Re-measure after label change
    const btnW = noBtn.offsetWidth;
    const btnH = noBtn.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = Math.min(28, vw * 0.05);
    const maxX = Math.max(pad, vw - btnW - pad);
    const maxY = Math.max(pad, vh - btnH - pad);

    const yesRect = yesBtn.getBoundingClientRect();
    const minPointerDist = Math.min(230, Math.hypot(vw, vh) * 0.22);
    const minJumpDist = Math.min(170, Math.min(vw, vh) * 0.24);

    let bestX = currentRect.left;
    let bestY = currentRect.top;
    let bestScore = -Infinity;

    for (let i = 0; i < 48; i++) {
      const candX = pad + Math.random() * (maxX - pad);
      const candY = pad + Math.random() * (maxY - pad);
      const candRect = {
        left: candX,
        top: candY,
        right: candX + btnW,
        bottom: candY + btnH,
      };

      const distPointer =
        px > -1000 ? distanceToRect(px, py, candRect) : Math.hypot(vw, vh);
      const distPrev = Math.hypot(candX - currentRect.left, candY - currentRect.top);
      const overlapsYes = rectsOverlapWithBuffer(candRect, yesRect, 34);

      if (!overlapsYes && distPointer >= minPointerDist && distPrev >= minJumpDist) {
        bestX = candX;
        bestY = candY;
        break;
      }

      // Fallback scoring in case viewport is tiny
      const score =
        (overlapsYes ? -10000 : 0) +
        Math.min(distPointer, 420) * 1.4 +
        Math.min(distPrev, 320) * 0.6;
      if (score > bestScore) {
        bestScore = score;
        bestX = candX;
        bestY = candY;
      }
    }

    noBtn.style.left = `${bestX}px`;
    noBtn.style.top = `${bestY}px`;
    spawnEscapeTrail(fromCenterX, fromCenterY, bestX + btnW / 2, bestY + btnH / 2);
  }

  // Dodge smoothly whenever mouse moves toward the "No" button + glowing cursor sparkle trail
  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;

      if (!prefersReducedMotion) {
        if (lastPointer) {
          const dx = e.clientX - lastPointer.x;
          const dy = e.clientY - lastPointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 2) {
            const count = Math.min(6, Math.max(1, Math.floor(dist / 9)));
            for (let i = 0; i < count; i++) {
              const t = i / count;
              const sx = lastPointer.x + dx * t + (Math.random() - 0.5) * 10;
              const sy = lastPointer.y + dy * t + (Math.random() - 0.5) * 10;
              const isStar = Math.random() > 0.72;
              spawnSparkle(sx, sy, isStar, 0.9, 1);
            }
          }
        } else {
          spawnSparkle(e.clientX, e.clientY, true, 0.8, 1);
        }
        lastPointer = { x: e.clientX, y: e.clientY };
      }

      if (isCelebrating) return;

      const rect = noBtn.getBoundingClientRect();
      const proximityRadius = hasEscaped ? 105 : 78;
      if (distanceToRect(e.clientX, e.clientY, rect) < proximityRadius) {
        escapeButton(e.clientX, e.clientY);
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    lastPointer = null;
  });

  // Extra guards: hover, touch, click, keyboard focus
  noBtn.addEventListener("pointerenter", (e) => {
    escapeButton(e.clientX, e.clientY, true);
  });

  noBtn.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      const t = e.touches[0];
      escapeButton(t ? t.clientX : pointer.x, t ? t.clientY : pointer.y, true);
    },
    { passive: false }
  );

  noBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    escapeButton(e.clientX, e.clientY, true);
  });

  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    escapeButton(pointer.x, pointer.y, true);
  });

  noBtn.addEventListener("focus", () => {
    noBtn.blur();
    escapeButton(pointer.x, pointer.y, true);
  });

  // Keep escaped button inside viewport on resize
  window.addEventListener("resize", () => {
    if (!hasEscaped || isCelebrating) return;
    const pad = 20;
    const maxX = Math.max(pad, window.innerWidth - noBtn.offsetWidth - pad);
    const maxY = Math.max(pad, window.innerHeight - noBtn.offsetHeight - pad);
    const curX = parseFloat(noBtn.style.left) || pad;
    const curY = parseFloat(noBtn.style.top) || pad;
    noBtn.style.left = `${Math.min(Math.max(pad, curX), maxX)}px`;
    noBtn.style.top = `${Math.min(Math.max(pad, curY), maxY)}px`;
  });

  // Celebration & fireworks canvas (background) + crisp sparkle trail overlay (foreground)
  const canvas = document.getElementById("skyCanvas");
  const ctx = canvas.getContext("2d");
  const sparkleCanvas = document.getElementById("sparkleCanvas");
  const sparkleCtx = sparkleCanvas.getContext("2d");
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const stars = [];
  const bokeh = [];
  const particles = [];
  const sparkles = [];
  const rockets = [];
  let fireworkTimer = null;

  const palettes = [
    ["#fff9e6", "#ffd57e", "#f0a943"], // Champagne gold
    ["#fff0f4", "#ffb0c4", "#ea6b93"], // Rose quartz
    ["#ffffff", "#fff2cc", "#f6d7a0"], // Diamond & warm gold
    ["#fbe4ff", "#e8a8f5", "#ff99b8"], // Orchid blush
    ["#e6f7ff", "#b8e6ff", "#ffdca2"], // Starlight silver-blue & gold
    ["#ffe9d6", "#ffad85", "#ffd57e"], // Peach sunset gold
  ];

  const flashes = [];
  const maxParticles = 1400;

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sparkleCanvas.width = Math.floor(width * dpr);
    sparkleCanvas.height = Math.floor(height * dpr);
    sparkleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedSky() {
    stars.length = 0;
    bokeh.length = 0;
    const starCount = Math.min(130, Math.floor((width * height) / 9500));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 1.4,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.5,
      });
    }
    for (let i = 0; i < 22; i++) {
      bokeh.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 2 + Math.random() * 5,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.1 - Math.random() * 0.22,
        alpha: 0.08 + Math.random() * 0.18,
        gold: Math.random() > 0.35,
      });
    }
  }

  function addParticle(p) {
    if (particles.length >= maxParticles) {
      particles.shift();
    }
    particles.push(p);
  }

  function launchRocket(targetX, targetY, forcedType = null) {
    const startX =
      targetX != null ? targetX + (Math.random() - 0.5) * 40 : width * (0.1 + Math.random() * 0.8);
    const goalY =
      targetY != null ? targetY : height * (0.1 + Math.random() * 0.36);
    const colorSet = palettes[Math.floor(Math.random() * palettes.length)];
    const types = ["chrysanthemum", "chrysanthemum", "ring", "willow", "crackle", "heart"];
    const type = forcedType || types[Math.floor(Math.random() * types.length)];
    const dx = (targetX != null ? targetX : startX + (Math.random() - 0.5) * 90) - startX;
    const dy = goalY - (height + 16);
    const flightFrames = 42 + Math.random() * 14;
    const gravity = 0.14;
    const vx = dx / flightFrames;
    const vy = (dy - 0.5 * gravity * flightFrames * flightFrames) / flightFrames;

    rockets.push({
      x: startX,
      y: height + 16,
      vx,
      vy,
      gravity,
      ty: goalY,
      life: 0,
      maxLife: flightFrames,
      color: colorSet[0],
      palette: colorSet,
      type,
      trail: [],
    });
  }

  function explode(x, y, palette, type = "chrysanthemum") {
    // Bright sky bloom flash
    flashes.push({
      x,
      y,
      r: type === "willow" ? 190 : 155,
      alpha: 0.58,
      color: palette[1],
    });

    if (type === "ring") {
      const outerCount = 52;
      const innerCount = 30;
      const secondaryPalette = palettes[Math.floor(Math.random() * palettes.length)];
      for (let i = 0; i < outerCount; i++) {
        const angle = (Math.PI * 2 * i) / outerCount;
        const speed = 5.4 + (Math.random() - 0.5) * 0.35;
        addParticle({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.005,
          size: 2.2,
          color: palette[i % 2 === 0 ? 0 : 1],
          sparkle: true,
          gravity: 0.036,
          drag: 0.982,
          trail: [],
          maxTrail: 7,
        });
      }
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        const speed = 2.8 + (Math.random() - 0.5) * 0.25;
        addParticle({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.013 + Math.random() * 0.006,
          size: 2.0,
          color: secondaryPalette[1],
          sparkle: true,
          gravity: 0.034,
          drag: 0.98,
          trail: [],
          maxTrail: 6,
        });
      }
      return;
    }

    if (type === "willow") {
      const count = 88;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 5.2;
        addParticle({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          alpha: 1,
          decay: 0.0065 + Math.random() * 0.005,
          size: 1.8 + Math.random() * 1.4,
          color: i % 4 === 0 ? "#fff8e0" : "#ffd27a",
          sparkle: Math.random() > 0.45,
          gravity: 0.068,
          drag: 0.986,
          trail: [],
          maxTrail: 12,
        });
      }
      return;
    }

    if (type === "heart") {
      const heartPoints = 46;
      for (let i = 0; i < heartPoints; i++) {
        const t = (Math.PI * 2 * i) / heartPoints;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        addParticle({
          x,
          y,
          vx: hx * 0.25 + (Math.random() - 0.5) * 0.16,
          vy: hy * 0.25 + (Math.random() - 0.5) * 0.16,
          alpha: 1,
          decay: 0.0095 + Math.random() * 0.004,
          size: 2.5,
          color: i % 3 === 0 ? "#fff0f4" : "#ff96b6",
          sparkle: true,
          gravity: 0.028,
          drag: 0.983,
          trail: [],
          maxTrail: 8,
        });
      }
      // Halo of champagne glitter around the heart
      for (let i = 0; i < 28; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 4.6 + Math.random() * 2.2;
        addParticle({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          alpha: 0.95,
          decay: 0.014 + Math.random() * 0.008,
          size: 1.6,
          color: "#ffe4a8",
          sparkle: true,
          gravity: 0.04,
          drag: 0.98,
          trail: [],
          maxTrail: 5,
        });
      }
      return;
    }

    // Chrysanthemum or Crackle shell
    const isCrackle = type === "crackle";
    const count = isCrackle ? 76 : 104 + Math.floor(Math.random() * 28);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const ringBias = i % 2 === 0 ? 1 : 0.62;
      const speed = (2.1 + Math.random() * 5.1) * ringBias;
      addParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.0085 + Math.random() * 0.0085,
        size: 1.6 + Math.random() * 2.2,
        color: palette[Math.floor(Math.random() * palette.length)],
        sparkle: Math.random() > 0.45,
        gravity: 0.048,
        drag: 0.982,
        trail: [],
        maxTrail: 8,
        canCrackle: isCrackle && Math.random() > 0.42,
      });
    }
  }

  function launchSalvo(count = 5) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => launchRocket(), i * 190);
    }
  }

  function launchGrandFinale() {
    const plan = [
      { delay: 0, x: width * 0.18, y: height * 0.26, type: "chrysanthemum" },
      { delay: 140, x: width * 0.82, y: height * 0.24, type: "chrysanthemum" },
      { delay: 320, x: width * 0.5, y: height * 0.2, type: "heart" },
      { delay: 560, x: width * 0.34, y: height * 0.22, type: "ring" },
      { delay: 700, x: width * 0.66, y: height * 0.2, type: "ring" },
      { delay: 980, x: width * 0.5, y: height * 0.16, type: "willow" },
      { delay: 1180, x: width * 0.24, y: height * 0.3, type: "crackle" },
      { delay: 1320, x: width * 0.76, y: height * 0.28, type: "crackle" },
    ];
    plan.forEach((shot) => {
      setTimeout(() => launchRocket(shot.x, shot.y, shot.type), shot.delay);
    });
  }

  function tick(timeMs) {
    const t = timeMs * 0.001;
    ctx.clearRect(0, 0, width, height);

    // Stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      ctx.fillStyle = `rgba(255, 246, 224, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating champagne bokeh
    for (let i = 0; i < bokeh.length; i++) {
      const b = bokeh[i];
      b.x += b.vx;
      b.y += b.vy;
      if (b.y < -16) {
        b.y = height + 16;
        b.x = Math.random() * width;
      }
      if (b.x < -16) b.x = width + 16;
      if (b.x > width + 16) b.x = -16;

      ctx.fillStyle = b.gold
        ? `rgba(240, 194, 123, ${b.alpha})`
        : `rgba(243, 166, 184, ${b.alpha})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sky burst flashes (additive glow)
    if (flashes.length > 0 || rockets.length > 0 || particles.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        grad.addColorStop(0, `rgba(255, 250, 236, ${f.alpha.toFixed(3)})`);
        grad.addColorStop(0.28, `rgba(245, 203, 127, ${(f.alpha * 0.48).toFixed(3)})`);
        grad.addColorStop(1, "rgba(245, 203, 127, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        f.alpha -= 0.032;
        f.r += 2.2;
        if (f.alpha <= 0) flashes.splice(i, 1);
      }

      // Rockets with glowing comet trails
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += r.gravity;
        r.life += 1;

        if (r.trail.length > 1) {
          for (let j = 1; j < r.trail.length; j++) {
            const frac = j / r.trail.length;
            ctx.strokeStyle = `rgba(255, 224, 158, ${(frac * 0.72).toFixed(3)})`;
            ctx.lineWidth = 1 + frac * 2.2;
            ctx.beginPath();
            ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.life >= r.maxLife || r.y <= r.ty) {
          explode(r.x, r.y, r.palette, r.type);
          rockets.splice(i, 1);
        }
      }

      // Firework particles with silky glowing streaks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > (p.maxTrail || 7)) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag || 0.982;
        p.vy = p.vy * (p.drag || 0.982) + (p.gravity || 0.045);
        p.alpha -= p.decay;

        if (p.canCrackle && p.alpha < 0.34) {
          p.canCrackle = false;
          for (let c = 0; c < 5; c++) {
            const ca = Math.random() * Math.PI * 2;
            const csp = 0.8 + Math.random() * 1.8;
            addParticle({
              x: p.x,
              y: p.y,
              vx: Math.cos(ca) * csp,
              vy: Math.sin(ca) * csp,
              alpha: 0.95,
              decay: 0.036 + Math.random() * 0.018,
              size: 1.5,
              color: "#fff8e0",
              sparkle: true,
              gravity: 0.05,
              drag: 0.95,
              trail: [],
              maxTrail: 3,
            });
          }
        }

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const blink = p.sparkle ? 0.52 + 0.48 * Math.sin(t * 28 + i) : 1;
        const a = Math.max(0, p.alpha * blink);

        if (p.trail.length > 1) {
          ctx.lineCap = "round";
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = a * 0.58;
          ctx.lineWidth = Math.max(1, p.size * 0.92);
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let j = 1; j < p.trail.length; j++) {
            ctx.lineTo(p.trail[j].x, p.trail[j].y);
          }
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }

        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.size >= 2.0 && p.alpha > 0.35) {
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = a * 0.85;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // Glowing 4-point star sparkles & stardust trail (rendered above the card)
    sparkleCtx.clearRect(0, 0, width, height);
    if (sparkles.length > 0) {
      sparkleCtx.save();
      sparkleCtx.globalCompositeOperation = "lighter";
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.965;
        s.vy = s.vy * 0.965 + 0.018;
        s.rotation += s.spin;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparkles.splice(i, 1);
          continue;
        }

        const twinkle = 0.68 + 0.32 * Math.sin(t * 14 + s.phase);
        const a = Math.max(0, s.alpha * twinkle);
        sparkleCtx.save();
        sparkleCtx.translate(s.x, s.y);
        sparkleCtx.globalAlpha = a;

        if (s.isStar) {
          // Soft radiant halo
          const halo = sparkleCtx.createRadialGradient(0, 0, 0, 0, 0, s.size * 1.9);
          halo.addColorStop(0, s.color);
          halo.addColorStop(0.35, "rgba(245, 203, 127, 0.35)");
          halo.addColorStop(1, "rgba(245, 203, 127, 0)");
          sparkleCtx.fillStyle = halo;
          sparkleCtx.beginPath();
          sparkleCtx.arc(0, 0, s.size * 1.9, 0, Math.PI * 2);
          sparkleCtx.fill();

          // Crisp 4-point twinkling star
          sparkleCtx.rotate(s.rotation);
          const outer = s.size;
          const inner = s.size * 0.24;
          sparkleCtx.fillStyle = "#fffdf6";
          sparkleCtx.beginPath();
          for (let p = 0; p < 8; p++) {
            const r = p % 2 === 0 ? outer : inner;
            const ang = (Math.PI * p) / 4;
            const px = Math.cos(ang) * r;
            const py = Math.sin(ang) * r;
            if (p === 0) sparkleCtx.moveTo(px, py);
            else sparkleCtx.lineTo(px, py);
          }
          sparkleCtx.closePath();
          sparkleCtx.fill();
        } else {
          const dotHalo = sparkleCtx.createRadialGradient(0, 0, 0, 0, 0, s.size * 2.4);
          dotHalo.addColorStop(0, "#ffffff");
          dotHalo.addColorStop(0.4, s.color);
          dotHalo.addColorStop(1, "rgba(243, 166, 184, 0)");
          sparkleCtx.fillStyle = dotHalo;
          sparkleCtx.beginPath();
          sparkleCtx.arc(0, 0, s.size * 2.4, 0, Math.PI * 2);
          sparkleCtx.fill();
        }
        sparkleCtx.restore();
      }
      sparkleCtx.restore();
    }

    requestAnimationFrame(tick);
  }

  resizeCanvas();
  seedSky();
  window.addEventListener("resize", () => {
    resizeCanvas();
    seedSky();
  });
  requestAnimationFrame(tick);

  // Subtle ambient firework occasionally while waiting
  setTimeout(() => {
    if (!isCelebrating) launchRocket();
  }, 1800);

  // Yes button -> Celebration!
  function triggerCelebration() {
    isCelebrating = true;
    noBtn.hidden = true;
    questionCard.hidden = true;
    celebrateCard.hidden = false;

    launchGrandFinale();
    if (fireworkTimer) clearInterval(fireworkTimer);
    fireworkTimer = setInterval(() => {
      launchSalvo(3);
    }, 1450);
  }

  yesBtn.addEventListener("click", triggerCelebration);

  moreFireworksBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    launchGrandFinale();
  });

  // Tap/click anywhere in the sky during celebration to launch a firework there
  document.addEventListener("click", (e) => {
    if (!isCelebrating) return;
    if (e.target.closest("button")) return;
    launchRocket(e.clientX, e.clientY);
  });

  replayBtn.addEventListener("click", () => {
    isCelebrating = false;
    if (fireworkTimer) {
      clearInterval(fireworkTimer);
      fireworkTimer = null;
    }

    // Restore No button back to its original resting spot
    dodgeCount = 0;
    noBtn.textContent = noLabels[0];
    noBtn.hidden = false;
    noBtn.classList.remove("is-escaped");
    noBtn.style.left = "";
    noBtn.style.top = "";

    if (placeholder && placeholder.parentNode) {
      placeholder.parentNode.insertBefore(noBtn, placeholder);
      placeholder.remove();
      placeholder = null;
    }
    hasEscaped = false;
    yesBtn.style.transform = "";
    teaseNote.textContent = "";
    teaseNote.classList.remove("visible");

    celebrateCard.hidden = true;
    questionCard.hidden = false;
  });
})();
