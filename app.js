(() => {
  'use strict';

  const STORAGE_KEY = 'maing_photobooth_v2';

  // All 15 JPEG photos currently in E:\MAIng
  const DEFAULT_PHOTOS = [
    { src: '1.jpeg', label: 'Frame 01' },
    { src: '2.jpeg', label: 'Frame 02' },
    { src: '3.jpeg', label: 'Frame 03' },
    { src: '4.jpeg', label: 'Frame 04' },
    { src: '6.jpeg', label: 'Frame 05' },
    { src: '7.jpeg', label: 'Frame 06' },
    { src: '8.jpeg', label: 'Frame 07' },
    { src: '9.jpeg', label: 'Frame 08' },
    { src: '10.jpeg', label: 'Frame 09' },
    { src: '11.jpeg', label: 'Frame 10' },
    { src: '12.jpeg', label: 'Frame 11' },
    { src: '13.jpeg', label: 'Frame 12' },
    { src: '14.jpeg', label: 'Frame 13' },
    { src: '15.jpeg', label: 'Frame 14' },
    { src: 'WhatsApp%20Image%202026-12-08%20at%2006.36.34.jpeg', label: 'Frame 15' },
  ];

  const ABOUT_YOU_LYRICS = [
    'I know a place…',
    "It's somewhere I go when I need to remember your face…",
    'We get married in our heads…',
    'Something to do while we try to recall how we met…',
    'Do you think I have forgotten about you?',
    "And there was something about you that now I can't remember…",
    "It's the same damn thing that made my heart surrender…",
  ];

  const JAR_REASONS = [
    'Senyum kamu selalu berhasil bikin hari yang capek langsung terasa ringan. 💗',
    'Cara kamu cerita hal-hal kecil setiap hari itu hal favorit aku buat didengerin.',
    'Kamu tetap bertahan dan milih aku, bahkan saat kita lagi beda pendapat. 🫂',
    'Ketawa bareng kamu itu bikin waktu berasa jalan terlalu cepet.',
    'Kamu cantik banget—apalagi pas lagi senyum lepas tanpa sadar. ✨',
    'Kehadiran kamu bikin hal sederhana jadi terasa spesial dan layak dirayain.',
    'Aku suka gimana kamu selalu jadi diri kamu sendiri di depan aku.',
    'Satu bulan ini ngajarin aku kalau tumbuh bareng kamu itu hal yang paling aku mau. 👑',
  ];

  /* -----------------------------------------------------------
   * Toast Helper
   * --------------------------------------------------------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg, duration = 3400) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove('is-hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('is-hidden'), duration);
  }

  /* -----------------------------------------------------------
   * 1. Starfield Generator
   * --------------------------------------------------------- */
  function populateStars(container, count) {
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.className = 'star';
      const size = (Math.random() * 2.2 + 0.8).toFixed(2);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.setProperty('--dur', `${(Math.random() * 4 + 2.5).toFixed(2)}s`);
      star.style.setProperty('--delay', `${(Math.random() * 4).toFixed(2)}s`);
      star.style.setProperty('--min-op', (Math.random() * 0.25 + 0.1).toFixed(2));
      star.style.setProperty('--max-op', (Math.random() * 0.55 + 0.45).toFixed(2));
      frag.appendChild(star);
    }
    container.appendChild(frag);
  }

  populateStars(document.getElementById('stars-layer'), 110);
  populateStars(document.querySelector('.stars-overlay'), 80);

  /* -----------------------------------------------------------
   * 2. Confetti & Fireworks Canvas Engine
   * --------------------------------------------------------- */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const ctx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  const CONFETTI_COLORS = ['#f8e3ae', '#e9b95f', '#ff6f91', '#ffb3c6', '#c8a8ff', '#8cf0c8', '#ffd166'];
  let particles = [];
  let rockets = [];
  let canvasAnimId = null;

  function resizeConfettiCanvas() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfettiCanvas();
  window.addEventListener('resize', resizeConfettiCanvas);

  function ensureCanvasLoop() {
    if (!canvasAnimId && confettiCanvas && ctx) {
      canvasAnimId = requestAnimationFrame(renderCanvas);
    }
  }

  function burstConfetti(originXRatio = 0.5, originYRatio = 0.5, count = 90) {
    if (!confettiCanvas || !ctx) return;
    const ox = confettiCanvas.width * originXRatio;
    const oy = confettiCanvas.height * originYRatio;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 3;
      particles.push({
        kind: 'confetti',
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: Math.random() * 8 + 4,
        h: Math.random() * 5 + 3,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 14,
        alpha: 1,
      });
    }
    ensureCanvasLoop();
  }

  function explodeFirework(x, y, color) {
    const count = 58;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = Math.random() * 5.2 + 2;
      particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 2.2 + 1.4,
        color,
        alpha: 1,
      });
    }
  }

  function launchFireworkRocket() {
    if (!confettiCanvas || !ctx) return;
    const startX = confettiCanvas.width * (0.18 + Math.random() * 0.64);
    const targetY = confettiCanvas.height * (0.14 + Math.random() * 0.34);
    rockets.push({
      x: startX,
      y: confettiCanvas.height + 10,
      vx: (Math.random() - 0.5) * 2.2,
      vy: -(Math.random() * 4 + 9.5),
      targetY,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    });
    ensureCanvasLoop();
  }

  function launchFireworksShow() {
    for (let i = 0; i < 6; i++) {
      setTimeout(launchFireworkRocket, i * 240);
    }
  }

  // Interactive Scroll-Up Fireworks & Starlight Parallax
  const starsLayerEl = document.getElementById('stars-layer');
  let lastScrollY = window.scrollY;
  let lastScrollFireworkAt = 0;
  let scrollUpAccumulator = 0;
  let hasScrolledDeep = false;

  window.addEventListener(
    'scroll',
    () => {
      const currentY = window.scrollY;
      if (starsLayerEl) {
        starsLayerEl.style.transform = `translateY(${(-currentY * 0.04).toFixed(1)}px)`;
      }

      if (document.body.classList.contains('locked')) {
        lastScrollY = currentY;
        return;
      }

      if (currentY > 280) {
        hasScrolledDeep = true;
      }

      const delta = currentY - lastScrollY;
      lastScrollY = currentY;

      // Launch fireworks interactively when scrolling upward
      if (delta < 0) {
        scrollUpAccumulator += Math.abs(delta);
        const now = Date.now();
        if (scrollUpAccumulator >= 120 && now - lastScrollFireworkAt >= 240) {
          const burstCount = Math.abs(delta) > 45 ? 2 : 1;
          for (let i = 0; i < burstCount; i++) {
            setTimeout(launchFireworkRocket, i * 110);
          }
          scrollUpAccumulator = 0;
          lastScrollFireworkAt = now;
        }

        // Extra celebratory volley when returning back to the top hero
        if (currentY <= 35 && hasScrolledDeep) {
          hasScrolledDeep = false;
          for (let i = 0; i < 3; i++) {
            setTimeout(launchFireworkRocket, i * 160);
          }
        }
      } else if (delta > 0) {
        scrollUpAccumulator = 0;
      }
    },
    { passive: true }
  );

  function renderCanvas() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    const remainingRockets = [];
    for (const r of rockets) {
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.14;

      ctx.save();
      ctx.fillStyle = r.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = r.color;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (r.y <= r.targetY || r.vy >= -0.8) {
        explodeFirework(r.x, r.y, r.color);
      } else {
        remainingRockets.push(r);
      }
    }
    rockets = remainingRockets;

    particles = particles.filter((p) => p.alpha > 0.02 && p.y < confettiCanvas.height + 50);
    for (const p of particles) {
      if (p.kind === 'spark') {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.07;
        p.vx *= 0.975;
        p.alpha -= 0.015;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.vx *= 0.985;
        p.rot += p.vRot;
        p.alpha -= 0.008;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    if (particles.length > 0 || rockets.length > 0) {
      canvasAnimId = requestAnimationFrame(renderCanvas);
    } else {
      canvasAnimId = null;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* -----------------------------------------------------------
   * 3. Interactive Sky Tap Sparkles + Wax Seal Secret
   * --------------------------------------------------------- */
  const SPARKLE_GLYPHS = ['✦', '💗', '✨', '❀', '💛'];
  let lastSparkleAt = 0;

  document.addEventListener('pointerdown', (e) => {
    if (document.body.classList.contains('locked')) return;
    if (e.target.closest('button, a, input, video, canvas, .gift-box, .strip-frame-btn, .collage-card, .lightbox')) {
      return;
    }
    const now = Date.now();
    if (now - lastSparkleAt < 80) return;
    lastSparkleAt = now;

    for (let i = 0; i < 3; i++) {
      const el = document.createElement('span');
      el.className = 'tap-sparkle';
      el.textContent = SPARKLE_GLYPHS[Math.floor(Math.random() * SPARKLE_GLYPHS.length)];
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      el.style.setProperty('--tx', `${((Math.random() - 0.5) * 60).toFixed(0)}px`);
      el.style.setProperty('--ty', `${(-24 - Math.random() * 44).toFixed(0)}px`);
      el.style.setProperty('--rot', `${((Math.random() - 0.5) * 50).toFixed(0)}deg`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 980);
    }
  });

  const waxSealBtn = document.getElementById('wax-seal-btn');
  const waxSecret = document.getElementById('wax-secret');
  waxSealBtn?.addEventListener('click', () => {
    waxSecret?.classList.toggle('is-hidden');
    const rect = waxSealBtn.getBoundingClientRect();
    burstConfetti(
      (rect.left + rect.width / 2) / window.innerWidth,
      (rect.top + rect.height / 2) / window.innerHeight,
      32
    );
  });

  /* -----------------------------------------------------------
   * 4. Launch Overlay, Audio Player (about uu.mp3) & Flowing Lyrics
   * --------------------------------------------------------- */
  const launchOverlay = document.getElementById('launch-overlay');
  const openCardBtn = document.getElementById('open-card-btn');
  const bgMusic = document.getElementById('bg-music');
  const musicDock = document.getElementById('music-dock');
  const musicPill = document.getElementById('music-pill');
  const musicToggle = document.getElementById('music-toggle');
  const musicDisc = document.getElementById('music-disc');
  const musicMute = document.getElementById('music-mute');
  const lyricsPill = document.getElementById('lyrics-pill');
  const lyricsLine = document.getElementById('lyrics-line');
  const lyricsClose = document.getElementById('lyrics-close');
  const fireworksPill = document.getElementById('fireworks-pill');
  const chapterNav = document.getElementById('chapter-nav');

  let lyricIndex = 0;
  let lyricInterval = null;

  function cycleLyrics() {
    if (!lyricsLine || !bgMusic || bgMusic.paused) return;
    lyricsLine.classList.add('is-fading');
    setTimeout(() => {
      lyricIndex = (lyricIndex + 1) % ABOUT_YOU_LYRICS.length;
      lyricsLine.textContent = ABOUT_YOU_LYRICS[lyricIndex];
      lyricsLine.classList.remove('is-fading');
    }, 360);
  }

  function startLyricsLoop() {
    if (lyricInterval) return;
    lyricInterval = setInterval(cycleLyrics, 4800);
  }

  function syncMusicUI() {
    if (!bgMusic || !musicPill) return;
    const playing = !bgMusic.paused;
    musicPill.classList.toggle('is-playing', playing);
    musicDisc.classList.toggle('is-spinning', playing);
    musicDisc.textContent = playing ? '♪' : '▶';
    musicMute.textContent = bgMusic.muted ? '🔇' : '🔊';
  }

  if (bgMusic) {
    bgMusic.volume = 0.65;
    bgMusic.addEventListener('play', () => {
      syncMusicUI();
      startLyricsLoop();
    });
    bgMusic.addEventListener('pause', syncMusicUI);
  }

  openCardBtn?.addEventListener('click', () => {
    launchOverlay.classList.add('is-closing');
    document.body.classList.remove('locked');
    musicDock?.classList.remove('is-hidden');
    fireworksPill?.classList.remove('is-hidden');
    chapterNav?.classList.remove('is-hidden');

    if (bgMusic) {
      bgMusic.play().catch(() => syncMusicUI());
    }

    burstConfetti(0.5, 0.45, 110);
    setTimeout(() => burstConfetti(0.25, 0.35, 50), 220);
    setTimeout(() => burstConfetti(0.75, 0.35, 50), 340);
  });

  musicToggle?.addEventListener('click', () => {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
    } else {
      bgMusic.pause();
    }
    syncMusicUI();
  });

  musicMute?.addEventListener('click', () => {
    if (!bgMusic) return;
    bgMusic.muted = !bgMusic.muted;
    syncMusicUI();
  });

  lyricsClose?.addEventListener('click', () => {
    lyricsPill?.classList.add('is-hidden');
  });

  fireworksPill?.addEventListener('click', launchFireworksShow);

  /* -----------------------------------------------------------
   * 5. Scroll Reveal & Active Chapter Dot Observer
   * --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => observer.observe(el));

    const chapterDots = document.querySelectorAll('.chapter-dot');
    const sections = ['top', 'letter', 'wish', 'surprises', 'gift']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            chapterDots.forEach((dot) => {
              dot.classList.toggle('is-active', dot.dataset.section === id);
            });
          }
        });
      },
      { threshold: 0.35 }
    );
    sections.forEach((sec) => navObs.observe(sec));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* -----------------------------------------------------------
   * 6. Interactive Wish Candle (Hold-to-Blow & Microphone Breath)
   * --------------------------------------------------------- */
  const candleFlame = document.getElementById('candle-flame');
  const flameTilt = document.getElementById('flame-tilt');
  const candleGlow = document.getElementById('candle-glow');
  const candleSmoke = document.getElementById('candle-smoke');
  const blowProgressBar = document.getElementById('blow-progress-bar');
  const holdBlowBtn = document.getElementById('hold-blow-btn');
  const holdBlowFill = document.getElementById('hold-blow-fill');
  const micBlowBtn = document.getElementById('mic-blow-btn');
  const candleControls = document.getElementById('candle-controls');
  const candleStatusText = document.getElementById('candle-status-text');
  const wishRevealed = document.getElementById('wish-revealed');
  const relightBtn = document.getElementById('relight-btn');

  let blowProgress = 0;
  let isHoldingBlow = false;
  let candleBlownOut = false;
  let micStream = null;
  let micAnimId = null;
  let micAudioCtx = null;

  function renderCandleState() {
    const ratio = Math.min(1, Math.max(0, blowProgress / 100));
    if (blowProgressBar) blowProgressBar.style.width = `${(ratio * 100).toFixed(1)}%`;
    if (holdBlowFill) holdBlowFill.style.transform = `scaleX(${ratio.toFixed(3)})`;

    if (!candleBlownOut) {
      if (flameTilt) flameTilt.style.transform = `rotate(${(-18 * ratio).toFixed(1)}deg)`;
      if (candleFlame) candleFlame.style.height = `${(56 - 38 * ratio).toFixed(1)}px`;
      if (candleGlow) candleGlow.style.opacity = (0.55 * (1 - ratio * 0.7)).toFixed(2);
    }
  }

  function extinguishCandle() {
    if (candleBlownOut) return;
    candleBlownOut = true;
    blowProgress = 100;
    isHoldingBlow = false;
    stopMicListening();
    renderCandleState();

    candleFlame?.classList.add('is-out');
    candleGlow?.classList.add('is-out');
    candleSmoke?.classList.remove('is-puffing');
    void candleSmoke?.offsetWidth;
    candleSmoke?.classList.add('is-puffing');

    candleControls?.classList.add('is-hidden');
    wishRevealed?.classList.remove('is-hidden');

    burstConfetti(0.5, 0.55, 95);
    launchFireworksShow();
  }

  function relightCandle() {
    candleBlownOut = false;
    blowProgress = 0;
    candleFlame?.classList.remove('is-out');
    candleGlow?.classList.remove('is-out');
    candleSmoke?.classList.remove('is-puffing');
    wishRevealed?.classList.add('is-hidden');
    candleControls?.classList.remove('is-hidden');
    if (candleStatusText) {
      candleStatusText.textContent = 'Hold the button — or use your microphone and actually blow.';
    }
    renderCandleState();
  }

  function candleLoop() {
    if (!candleBlownOut) {
      if (isHoldingBlow) {
        blowProgress = Math.min(100, blowProgress + 1.8);
        if (blowProgress >= 100) extinguishCandle();
      } else if (!micStream && blowProgress > 0) {
        blowProgress = Math.max(0, blowProgress - 0.9);
      }
      renderCandleState();
    }
    requestAnimationFrame(candleLoop);
  }
  requestAnimationFrame(candleLoop);

  if (holdBlowBtn) {
    const startHold = (e) => {
      if (candleBlownOut) return;
      e.preventDefault();
      isHoldingBlow = true;
    };
    const endHold = () => {
      isHoldingBlow = false;
    };
    holdBlowBtn.addEventListener('pointerdown', startHold);
    window.addEventListener('pointerup', endHold);
    window.addEventListener('pointercancel', endHold);
    holdBlowBtn.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') startHold(e);
    });
    holdBlowBtn.addEventListener('keyup', endHold);
  }

  function stopMicListening() {
    if (micAnimId) {
      cancelAnimationFrame(micAnimId);
      micAnimId = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micAudioCtx) {
      micAudioCtx.close().catch(() => {});
      micAudioCtx = null;
    }
    if (micBlowBtn) {
      micBlowBtn.classList.remove('is-listening');
      micBlowBtn.textContent = '🎙 Blow with your breath';
    }
  }

  async function toggleMicBlow() {
    if (micStream) {
      stopMicListening();
      if (candleStatusText) {
        candleStatusText.textContent = 'Hold the button — or use your microphone and actually blow.';
      }
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (candleStatusText) {
        candleStatusText.textContent = 'Microphone not supported here — just hold the "Hold to blow" button!';
      }
      return;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      micAudioCtx = new AudioCtx();
      const source = micAudioCtx.createMediaStreamSource(micStream);
      const analyser = micAudioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      micBlowBtn.classList.add('is-listening');
      micBlowBtn.textContent = '🎙 Listening… blow into mic!';
      if (candleStatusText) {
        candleStatusText.textContent = 'Blow gently toward your microphone to put out the flame!';
      }

      const detect = () => {
        if (!micStream || candleBlownOut) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;

        if (avg > 28) {
          blowProgress = Math.min(100, blowProgress + (avg - 22) * 0.14);
        } else {
          blowProgress = Math.max(0, blowProgress - 0.65);
        }
        renderCandleState();
        if (blowProgress >= 100) {
          extinguishCandle();
          return;
        }
        micAnimId = requestAnimationFrame(detect);
      };
      micAnimId = requestAnimationFrame(detect);
    } catch {
      stopMicListening();
      if (candleStatusText) {
        candleStatusText.textContent = 'Mic permission declined — you can hold "Hold to blow" instead!';
      }
    }
  }

  micBlowBtn?.addEventListener('click', toggleMicBlow);
  relightBtn?.addEventListener('click', relightCandle);

  /* -----------------------------------------------------------
   * 7. Little Surprises: Scratch-off Card & Jar of Little Things
   * --------------------------------------------------------- */
  const scratchCanvas = document.getElementById('scratch-canvas');
  const scratchStatus = document.getElementById('scratch-status');
  const scratchResetBtn = document.getElementById('scratch-reset-btn');
  let isScratching = false;
  let scratchCleared = false;
  let scratchStrokeCount = 0;

  function initScratchCard() {
    if (!scratchCanvas) return;
    const box = scratchCanvas.parentElement;
    const w = box.clientWidth || 340;
    const h = box.clientHeight || 175;
    scratchCanvas.width = w;
    scratchCanvas.height = h;
    scratchCanvas.classList.remove('is-cleared');
    scratchCleared = false;
    scratchStrokeCount = 0;
    if (scratchStatus) scratchStatus.textContent = 'Gosok perlahan ya ✨';

    const sCtx = scratchCanvas.getContext('2d');
    const grad = sCtx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c88d2c');
    grad.addColorStop(0.35, '#f8e3ae');
    grad.addColorStop(0.65, '#e9b95f');
    grad.addColorStop(1, '#b97d22');
    sCtx.globalCompositeOperation = 'source-over';
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, w, h);

    // Subtle shimmer stripes
    sCtx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    sCtx.lineWidth = 2;
    for (let x = -h; x < w + h; x += 18) {
      sCtx.beginPath();
      sCtx.moveTo(x, 0);
      sCtx.lineTo(x + h, h);
      sCtx.stroke();
    }

    sCtx.fillStyle = '#2d1c07';
    sCtx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillText('✨ GOSOK DI SINI ✨', w / 2, h / 2 - 10);
    sCtx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    sCtx.fillStyle = 'rgba(45, 28, 7, 0.72)';
    sCtx.fillText('Ada voucher rahasia buat kamu', w / 2, h / 2 + 12);
  }

  function scratchAt(clientX, clientY) {
    if (!scratchCanvas || scratchCleared) return;
    const rect = scratchCanvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * scratchCanvas.width;
    const y = ((clientY - rect.top) / rect.height) * scratchCanvas.height;

    const sCtx = scratchCanvas.getContext('2d');
    sCtx.globalCompositeOperation = 'destination-out';
    sCtx.beginPath();
    sCtx.arc(x, y, 22, 0, Math.PI * 2);
    sCtx.fill();

    scratchStrokeCount++;
    if (scratchStrokeCount % 12 === 0) {
      checkScratchProgress();
    }
  }

  function checkScratchProgress() {
    if (!scratchCanvas || scratchCleared) return;
    const sCtx = scratchCanvas.getContext('2d');
    const imgData = sCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let transparentPixels = 0;
    const totalSampled = imgData.length / 16; // sample every 4th pixel for speed
    for (let i = 3; i < imgData.length; i += 16) {
      if (imgData[i] < 128) transparentPixels++;
    }
    if (transparentPixels / totalSampled > 0.48) {
      scratchCleared = true;
      scratchCanvas.classList.add('is-cleared');
      if (scratchStatus) scratchStatus.textContent = 'Yay! Voucher terbuka 💗';
      const rect = scratchCanvas.getBoundingClientRect();
      burstConfetti(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight,
        55
      );
    }
  }

  if (scratchCanvas) {
    initScratchCard();
    scratchCanvas.addEventListener('pointerdown', (e) => {
      isScratching = true;
      scratchAt(e.clientX, e.clientY);
    });
    window.addEventListener('pointermove', (e) => {
      if (!isScratching) return;
      scratchAt(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', () => {
      if (isScratching) {
        isScratching = false;
        checkScratchProgress();
      }
    });
  }
  scratchResetBtn?.addEventListener('click', initScratchCard);

  // Jar of Little Things
  const drawNoteBtn = document.getElementById('draw-note-btn');
  const jarNoteCard = document.getElementById('jar-note-card');
  const jarNoteIndex = document.getElementById('jar-note-index');
  const jarNoteText = document.getElementById('jar-note-text');
  let lastJarIndex = -1;

  drawNoteBtn?.addEventListener('click', () => {
    let next;
    do {
      next = Math.floor(Math.random() * JAR_REASONS.length);
    } while (next === lastJarIndex && JAR_REASONS.length > 1);
    lastJarIndex = next;

    if (jarNoteIndex) jarNoteIndex.textContent = `Alasan #${next + 1}`;
    if (jarNoteText) jarNoteText.textContent = JAR_REASONS[next];

    jarNoteCard?.classList.remove('is-pop');
    void jarNoteCard?.offsetWidth;
    jarNoteCard?.classList.add('is-pop');

    const rect = drawNoteBtn.getBoundingClientRect();
    burstConfetti(
      (rect.left + rect.width / 2) / window.innerWidth,
      (rect.top + rect.height / 2) / window.innerHeight,
      24
    );
  });

  /* -----------------------------------------------------------
   * 8. Gift Tabs (Photo Booth + Video Memories) & Strip PNG Export
   * --------------------------------------------------------- */
  const giftWrappedStage = document.getElementById('gift-wrapped-stage');
  const giftBox = document.getElementById('gift-box');
  const giftGalleryStage = document.getElementById('gift-gallery-stage');
  const rewrapBtn = document.getElementById('rewrap-btn');
  const photoBoothBoard = document.getElementById('photo-booth-board');
  const photoCountPill = document.getElementById('photo-count-pill');

  const tabPhotosBtn = document.getElementById('tab-photos-btn');
  const tabVideosBtn = document.getElementById('tab-videos-btn');
  const panelPhotos = document.getElementById('panel-photos');
  const panelVideos = document.getElementById('panel-videos');

  const shuffleBoothBtn = document.getElementById('shuffle-booth-btn');
  const toggleManageBtn = document.getElementById('toggle-manage-btn');
  const manageDropzone = document.getElementById('manage-dropzone');
  const addPhotosBtn = document.getElementById('add-photos-btn');
  const resetPhotosBtn = document.getElementById('reset-photos-btn');
  const photoFileInput = document.getElementById('photo-file-input');

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let photos = loadStoredPhotos();
  let viewMode = 'strips'; // 'strips' | 'collage'
  let boothTheme = 'cream'; // 'cream' | 'midnight'
  let boothFilter = 'none'; // 'none' | 'warm' | 'bw'
  let isManaging = false;
  let currentLbIndex = 0;

  // Auto-pause background song when watching video memories
  let musicWasPlayingBeforeVideo = false;
  document.querySelectorAll('.memory-video').forEach((vid) => {
    vid.addEventListener('play', () => {
      document.querySelectorAll('.memory-video').forEach((other) => {
        if (other !== vid && !other.paused) other.pause();
      });
      if (bgMusic && !bgMusic.paused) {
        musicWasPlayingBeforeVideo = true;
        bgMusic.pause();
      }
    });
    const resumeIfNeeded = () => {
      const anyPlaying = Array.from(document.querySelectorAll('.memory-video')).some((v) => !v.paused);
      if (!anyPlaying && musicWasPlayingBeforeVideo && bgMusic) {
        musicWasPlayingBeforeVideo = false;
        bgMusic.play().catch(() => {});
      }
    };
    vid.addEventListener('pause', resumeIfNeeded);
    vid.addEventListener('ended', resumeIfNeeded);
  });

  function switchGiftTab(tab) {
    const isPhotos = tab === 'photos';
    tabPhotosBtn?.classList.toggle('is-active', isPhotos);
    tabVideosBtn?.classList.toggle('is-active', !isPhotos);
    tabPhotosBtn?.setAttribute('aria-selected', String(isPhotos));
    tabVideosBtn?.setAttribute('aria-selected', String(!isPhotos));
    panelPhotos?.classList.toggle('is-hidden', !isPhotos);
    panelVideos?.classList.toggle('is-hidden', isPhotos);
  }

  tabPhotosBtn?.addEventListener('click', () => switchGiftTab('photos'));
  tabVideosBtn?.addEventListener('click', () => switchGiftTab('videos'));

  function loadStoredPhotos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PHOTOS.slice();
  }

  function savePhotos() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
    } catch {
      // ignore storage quota exceeded
    }
  }

  function createRemoveBtn(idx) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'photo-remove-btn';
    btn.textContent = '✕';
    btn.setAttribute('aria-label', `Remove photo ${idx + 1}`);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      photos.splice(idx, 1);
      savePhotos();
      renderBooth();
    });
    return btn;
  }

  // Export an individual 3-photo strip as a high-res PNG
  async function downloadStripAsPng(stripPhotos, stripNumber) {
    const stripW = 520;
    const pad = 28;
    const headerH = 44;
    const footerH = 54;
    const gap = 18;
    const frameW = stripW - pad * 2;
    const frameH = Math.round(frameW * 0.75); // 4:3 frames
    const stripH = pad + headerH + stripPhotos.length * frameH + Math.max(0, stripPhotos.length - 1) * gap + footerH + pad;

    const canvas = document.createElement('canvas');
    canvas.width = stripW;
    canvas.height = stripH;
    const c = canvas.getContext('2d');

    const isMidnight = boothTheme === 'midnight';
    c.fillStyle = isMidnight ? '#0d0b28' : '#faf5eb';
    c.fillRect(0, 0, stripW, stripH);

    // Subtle border
    c.strokeStyle = isMidnight ? 'rgba(233,185,95,0.45)' : 'rgba(93,75,99,0.22)';
    c.lineWidth = 3;
    c.strokeRect(4, 4, stripW - 8, stripH - 8);

    // Header text & sprocket dots
    c.fillStyle = isMidnight ? '#f8e3ae' : '#5d4b63';
    c.font = '700 13px "Plus Jakarta Sans", sans-serif';
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillText('PHOTO BOOTH', pad, pad + 18);
    c.textAlign = 'right';
    c.fillText('07·12·26', stripW - pad, pad + 18);

    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.arc(stripW / 2 + i * 14, pad + 18, 4, 0, Math.PI * 2);
      c.fillStyle = isMidnight ? 'rgba(248,227,174,0.35)' : 'rgba(120,105,130,0.35)';
      c.fill();
    }

    const loadImg = (src) =>
      new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = src;
      });

    try {
      const loaded = await Promise.all(stripPhotos.map((p) => loadImg(p.src)));

      loaded.forEach((im, idx) => {
        const y = pad + headerH + idx * (frameH + gap);
        c.save();
        c.beginPath();
        c.roundRect(pad, y, frameW, frameH, 8);
        c.clip();

        if (boothFilter === 'warm') {
          c.filter = 'sepia(0.22) saturate(1.18) contrast(1.04) brightness(1.02)';
        } else if (boothFilter === 'bw') {
          c.filter = 'grayscale(1) contrast(1.12) brightness(1.02)';
        }

        // Cover-fit crop
        const imgRatio = im.width / im.height;
        const boxRatio = frameW / frameH;
        let dw = frameW;
        let dh = frameH;
        let dx = pad;
        let dy = y;
        if (imgRatio > boxRatio) {
          dw = frameH * imgRatio;
          dx = pad - (dw - frameW) / 2;
        } else {
          dh = frameW / imgRatio;
          dy = y - (dh - frameH) / 2;
        }
        c.drawImage(im, dx, dy, dw, dh);
        c.restore();
      });

      // Footer stamp
      const fy = stripH - pad - 18;
      c.fillStyle = isMidnight ? '#f8e3ae' : '#5d4b63';
      c.font = '700 14px "Plus Jakarta Sans", sans-serif';
      c.textAlign = 'left';
      c.fillText('INGG & YOU 💗', pad, fy);
      c.textAlign = 'right';
      c.fillStyle = isMidnight ? '#ffb3c6' : '#b54566';
      c.fillText(`STRIP #${String(stripNumber).padStart(2, '0')}`, stripW - pad, fy);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `photobooth-strip-${String(stripNumber).padStart(2, '0')}.png`;
      a.click();
      showToast(`Strip #${String(stripNumber).padStart(2, '0')} berhasil disimpan! 📸`);
    } catch {
      showToast('Untuk download PNG otomatis, buka lewat server lokal (http://localhost) atau screenshot strip ini ya 💗', 4800);
    }
  }

  function renderBooth() {
    if (!photoBoothBoard) return;
    photoBoothBoard.innerHTML = '';
    photoBoothBoard.className = `photo-booth-board theme-${boothTheme} filter-${boothFilter}${isManaging ? ' is-managing' : ''}`;

    if (viewMode === 'strips') {
      const grid = document.createElement('div');
      grid.className = 'strips-grid';

      const STRIP_SIZE = 3;
      const stripCount = Math.ceil(photos.length / STRIP_SIZE);

      for (let s = 0; s < stripCount; s++) {
        const strip = document.createElement('article');
        strip.className = 'booth-strip';

        const header = document.createElement('div');
        header.className = 'strip-header';
        header.innerHTML = `
          <span>PHOTO BOOTH</span>
          <div class="strip-holes" aria-hidden="true"><span></span><span></span><span></span></div>
          <span>07·12·26</span>
        `;
        strip.appendChild(header);

        const framesWrap = document.createElement('div');
        framesWrap.className = 'strip-frames';

        const start = s * STRIP_SIZE;
        const end = Math.min(photos.length, start + STRIP_SIZE);
        const slice = photos.slice(start, end);

        for (let idx = start; idx < end; idx++) {
          const photo = photos[idx];
          const frameBtn = document.createElement('button');
          frameBtn.type = 'button';
          frameBtn.className = 'strip-frame-btn';
          frameBtn.setAttribute('aria-label', `Open ${photo.label || `Frame ${idx + 1}`}`);

          const img = document.createElement('img');
          img.src = photo.src;
          img.alt = photo.label || `Memory ${idx + 1}`;
          img.loading = 'lazy';

          const tag = document.createElement('span');
          tag.className = 'frame-num-tag';
          tag.textContent = `#${String(idx + 1).padStart(2, '0')}`;

          frameBtn.appendChild(createRemoveBtn(idx));
          frameBtn.appendChild(img);
          frameBtn.appendChild(tag);
          frameBtn.addEventListener('click', () => openLightbox(idx));

          framesWrap.appendChild(frameBtn);
        }

        const footer = document.createElement('div');
        footer.className = 'strip-footer';
        footer.innerHTML = `
          <span>INGG &amp; YOU 💗</span>
          <span class="strip-stamp">STRIP #${String(s + 1).padStart(2, '0')}</span>
        `;

        const dlBtn = document.createElement('button');
        dlBtn.type = 'button';
        dlBtn.className = 'strip-download-btn';
        dlBtn.textContent = '⬇️ Simpan Strip';
        dlBtn.addEventListener('click', () => downloadStripAsPng(slice, s + 1));

        strip.appendChild(framesWrap);
        strip.appendChild(footer);
        strip.appendChild(dlBtn);
        grid.appendChild(strip);
      }

      photoBoothBoard.appendChild(grid);
    } else {
      const grid = document.createElement('div');
      grid.className = 'collage-grid';

      photos.forEach((photo, idx) => {
        const card = document.createElement('div');
        card.className = 'collage-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `Open ${photo.label || `Frame ${idx + 1}`}`);

        const imgWrap = document.createElement('div');
        imgWrap.className = 'collage-img-wrap';

        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.label || `Memory ${idx + 1}`;
        img.loading = 'lazy';

        imgWrap.appendChild(createRemoveBtn(idx));
        imgWrap.appendChild(img);

        const cap = document.createElement('div');
        cap.className = 'collage-caption';
        cap.innerHTML = `<span>#${String(idx + 1).padStart(2, '0')}</span><span>07·12·26 💗</span>`;

        card.appendChild(imgWrap);
        card.appendChild(cap);

        card.addEventListener('click', () => openLightbox(idx));
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(idx);
          }
        });

        grid.appendChild(card);
      });

      photoBoothBoard.appendChild(grid);
    }

    if (photoCountPill) {
      photoCountPill.textContent = `${photos.length} photos · 2 videos`;
    }
    if (tabPhotosBtn) {
      tabPhotosBtn.textContent = `🎞️ Photo Booth (${photos.length})`;
    }
  }

  document.querySelectorAll('.booth-chip[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      viewMode = btn.dataset.view;
      document.querySelectorAll('.booth-chip[data-view]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderBooth();
    });
  });

  document.querySelectorAll('.booth-chip[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      boothTheme = btn.dataset.theme;
      document.querySelectorAll('.booth-chip[data-theme]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderBooth();
    });
  });

  document.querySelectorAll('.booth-chip[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      boothFilter = btn.dataset.filter;
      document.querySelectorAll('.booth-chip[data-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderBooth();
    });
  });

  shuffleBoothBtn?.addEventListener('click', () => {
    for (let i = photos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [photos[i], photos[j]] = [photos[j], photos[i]];
    }
    renderBooth();
  });

  function unwrapGift() {
    if (!giftBox || giftBox.classList.contains('is-opening')) return;
    giftBox.classList.add('is-opening');
    burstConfetti(0.5, 0.55, 105);

    setTimeout(() => {
      giftWrappedStage?.classList.add('is-hidden');
      giftGalleryStage?.classList.remove('is-hidden');
      renderBooth();
    }, 520);
  }

  function rewrapGift() {
    giftGalleryStage?.classList.add('is-hidden');
    giftBox?.classList.remove('is-opening');
    giftWrappedStage?.classList.remove('is-hidden');
  }

  if (giftBox) {
    giftBox.addEventListener('click', unwrapGift);
    giftBox.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        unwrapGift();
      }
    });
  }

  rewrapBtn?.addEventListener('click', rewrapGift);

  toggleManageBtn?.addEventListener('click', () => {
    isManaging = !isManaging;
    manageDropzone?.classList.toggle('is-hidden', !isManaging);
    toggleManageBtn.textContent = isManaging
      ? '✓ Selesai atur foto'
      : '✨ Tambah / atur foto sendiri';
    renderBooth();
  });

  function handleIncomingFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        photos.push({
          src: ev.target.result,
          label: `Frame ${String(photos.length + 1).padStart(2, '0')}`,
        });
        savePhotos();
        renderBooth();
      };
      reader.readAsDataURL(file);
    });
  }

  addPhotosBtn?.addEventListener('click', () => photoFileInput?.click());
  photoFileInput?.addEventListener('change', (e) => {
    handleIncomingFiles(e.target.files);
    e.target.value = '';
  });

  resetPhotosBtn?.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    photos = DEFAULT_PHOTOS.slice();
    renderBooth();
  });

  if (manageDropzone) {
    manageDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      manageDropzone.classList.add('is-dragover');
    });
    manageDropzone.addEventListener('dragleave', () => {
      manageDropzone.classList.remove('is-dragover');
    });
    manageDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      manageDropzone.classList.remove('is-dragover');
      handleIncomingFiles(e.dataTransfer?.files);
    });
  }

  // Lightbox Controls
  function openLightbox(index) {
    if (!lightbox || photos.length === 0) return;
    currentLbIndex = (index + photos.length) % photos.length;
    const item = photos[currentLbIndex];
    lbImg.src = item.src;
    lbImg.style.filter =
      boothFilter === 'warm'
        ? 'sepia(0.22) saturate(1.18) contrast(1.04) brightness(1.02)'
        : boothFilter === 'bw'
          ? 'grayscale(1) contrast(1.12) brightness(1.02)'
          : 'none';
    lbCaption.textContent = `Memory ${currentLbIndex + 1} of ${photos.length} · 07·12·26`;
    lightbox.classList.remove('is-hidden');
  }

  function closeLightbox() {
    lightbox?.classList.add('is-hidden');
  }

  function stepLightbox(delta) {
    if (photos.length === 0) return;
    openLightbox(currentLbIndex + delta);
  }

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => stepLightbox(-1));
  lbNext?.addEventListener('click', () => stepLightbox(1));

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  window.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.classList.contains('is-hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  renderBooth();
})();
