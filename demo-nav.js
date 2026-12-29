(() => {
  // 1. Royal Violet Static Starfield + Glowing Planet Rim Video (desktop) / Polar Canvas Fallback
  const starCanvas = document.createElement('canvas');
  starCanvas.className = 'sky-stars-canvas';
  starCanvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(starCanvas);

  const rimWrap = document.createElement('div');
  rimWrap.className = 'rim-backdrop';
  rimWrap.setAttribute('aria-hidden', 'true');
  rimWrap.innerHTML = `
    <canvas class="rim-fallback-canvas" width="1672" height="620"></canvas>
    <video class="rim-video" muted loop playsinline preload="auto" aria-hidden="true"></video>
  `;
  document.body.prepend(rimWrap);

  function drawStaticStars() {
    const ctx = starCanvas.getContext('2d');
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
    ctx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 220; i++) {
      const x = rand() * starCanvas.width;
      const y = rand() * starCanvas.height;
      const r = rand() * 1.25 + 0.25;
      const a = rand() * 0.7 + 0.15;
      const palette = ['#ffffff', '#bae6fd', '#38bdf8'];
      const color = palette[Math.floor(rand() * palette.length)];
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  drawStaticStars();
  window.addEventListener('resize', drawStaticStars);

  const rimCanvas = rimWrap.querySelector('.rim-fallback-canvas');
  const rimVideo = rimWrap.querySelector('.rim-video');
  const ctxRim = rimCanvas.getContext('2d');
  const w = rimCanvas.width;
  const h = rimCanvas.height;
  const cx = w * 0.5;
  const cy = h * 2.35;
  const radius = h * 2.15;
  const grad = ctxRim.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.12);
  grad.addColorStop(0.0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(0.42, 'rgba(2, 132, 199, 0.25)');
  grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.85)');
  grad.addColorStop(0.62, 'rgba(224, 242, 254, 0.92)');
  grad.addColorStop(0.74, 'rgba(34, 211, 238, 0.28)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctxRim.fillStyle = grad;
  ctxRim.fillRect(0, 0, w, h);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = window.innerWidth >= 900 && window.innerWidth >= window.innerHeight;
  if (!reduced && isDesktop) {
    rimVideo.src = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e859f229-8ebd-43fb-a5a0-58006ba75327.mp4';
    rimVideo.addEventListener('canplay', () => {
      rimVideo.play().catch(() => {});
      rimVideo.classList.add('ready');
      rimCanvas.style.opacity = '0.22';
    }, { once: true });
  }

  // 2. DIU-Inspired Circular Emblem Preloader (Royal Violet Palette)
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.innerHTML = `
    <div class="logo-wrapper">
      <svg class="progress-ring" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <linearGradient id="loaderGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e0f2fe"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="45" />
      </svg>
      <div class="logo-circle">oU1</div>
    </div>
    <div class="loading-text">
      <div class="loading-title">oU1TS Hub</div>
      <div class="loading-sub">Preparing your experience<span class="loading-dots"></span></div>
    </div>
  `;
  document.body.appendChild(loader);

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || link.target === '_blank') return;
    if (href.endsWith('.html') || href.includes('.html#') || href.includes('.html?')) {
      e.preventDefault();
      loader.classList.add('active');
      setTimeout(() => {
        window.location.href = href;
      }, 360);
    }
  });

  window.addEventListener('pageshow', () => {
    loader.classList.remove('active');
  });

  // 3. Interactive Cursor & Touch Particle Field (Constellation Orbit + Trail Sparks + Tap/Click Burst)
  if (!reduced) {
    const pCanvas = document.createElement('canvas');
    pCanvas.className = 'cursor-particle-canvas';
    pCanvas.setAttribute('aria-hidden', 'true');
    pCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;mix-blend-mode:screen;';
    document.body.appendChild(pCanvas);

    const pCtx = pCanvas.getContext('2d');
    let pw = (pCanvas.width = window.innerWidth);
    let ph = (pCanvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      pw = pCanvas.width = window.innerWidth;
      ph = pCanvas.height = window.innerHeight;
    });

    const colors = ['#e0f2fe', '#38bdf8', '#22d3ee', '#2dd4bf'];
    const ambientCount = pw < 768 ? 32 : 52;
    const ambient = Array.from({ length: ambientCount }, () => ({
      x: Math.random() * pw,
      y: Math.random() * ph,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 0.8,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.45 + 0.2
    }));

    const sparks = [];
    const mouse = { x: -9999, y: -9999, px: -9999, py: -9999, active: false };

    function updatePointer(x, y) {
      mouse.px = mouse.active ? mouse.x : x;
      mouse.py = mouse.active ? mouse.y : y;
      mouse.x = x;
      mouse.y = y;
      mouse.active = true;

      const dx = mouse.x - mouse.px;
      const dy = mouse.y - mouse.py;
      const speed = Math.hypot(dx, dy);
      const spawnCount = Math.min(3, Math.max(1, Math.floor(speed / 12)));
      for (let i = 0; i < spawnCount; i++) {
        sparks.push({
          x: mouse.x + (Math.random() - 0.5) * 6,
          y: mouse.y + (Math.random() - 0.5) * 6,
          vx: dx * 0.08 + (Math.random() - 0.5) * 1.1,
          vy: dy * 0.08 + (Math.random() - 0.5) * 1.1,
          r: Math.random() * 2.1 + 0.9,
          life: 1,
          decay: 0.022 + Math.random() * 0.018,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      if (sparks.length > 140) sparks.splice(0, sparks.length - 140);
    }

    function emitBurst(x, y) {
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * 2.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: Math.random() * 2.2 + 1.2,
          life: 1,
          decay: 0.02 + Math.random() * 0.012,
          color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8'
        });
      }
    }

    window.addEventListener('mousemove', e => updatePointer(e.clientX, e.clientY), { passive: true });
    window.addEventListener('mouseleave', () => { mouse.active = false; });
    window.addEventListener('mousedown', e => emitBurst(e.clientX, e.clientY), { passive: true });

    window.addEventListener('touchstart', e => {
      const t = e.touches[0];
      if (!t) return;
      updatePointer(t.clientX, t.clientY);
      emitBurst(t.clientX, t.clientY);
    }, { passive: true });

    window.addEventListener('touchmove', e => {
      const t = e.touches[0];
      if (!t) return;
      updatePointer(t.clientX, t.clientY);
    }, { passive: true });

    window.addEventListener('touchend', () => {
      setTimeout(() => { mouse.active = false; }, 350);
    }, { passive: true });

    function tickParticles() {
      pCtx.clearRect(0, 0, pw, ph);

      for (let i = 0; i < ambient.length; i++) {
        const p = ambient[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = pw;
        if (p.x > pw) p.x = 0;
        if (p.y < 0) p.y = ph;
        if (p.y > ph) p.y = 0;

        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 165 && dist > 1) {
            const pull = (1 - dist / 165) * 0.028;
            // Slight tangential swirl + gentle attraction
            p.vx += (dx / dist) * pull - (dy / dist) * pull * 0.45;
            p.vy += (dy / dist) * pull + (dx / dist) * pull * 0.45;

            pCtx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 165) * 0.34})`;
            pCtx.lineWidth = 1;
            pCtx.beginPath();
            pCtx.moveTo(p.x, p.y);
            pCtx.lineTo(mouse.x, mouse.y);
            pCtx.stroke();
          }
        }

        // Gentle velocity damping
        p.vx *= 0.985;
        p.vy *= 0.985;
        if (Math.hypot(p.vx, p.vy) < 0.12) {
          p.vx += (Math.random() - 0.5) * 0.04;
          p.vy += (Math.random() - 0.5) * 0.04;
        }

        pCtx.globalAlpha = p.alpha;
        pCtx.fillStyle = p.color;
        pCtx.beginPath();
        pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        pCtx.fill();

        // Connect nearby ambient particles near cursor
        for (let j = i + 1; j < ambient.length; j++) {
          const q = ambient[j];
          const d2 = Math.hypot(p.x - q.x, p.y - q.y);
          if (d2 < 95) {
            pCtx.globalAlpha = (1 - d2 / 95) * 0.14;
            pCtx.strokeStyle = '#38bdf8';
            pCtx.lineWidth = 0.7;
            pCtx.beginPath();
            pCtx.moveTo(p.x, p.y);
            pCtx.lineTo(q.x, q.y);
            pCtx.stroke();
          }
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        pCtx.globalAlpha = s.life * 0.85;
        pCtx.fillStyle = s.color;
        pCtx.beginPath();
        pCtx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        pCtx.fill();
      }

      pCtx.globalAlpha = 1;
      requestAnimationFrame(tickParticles);
    }

    requestAnimationFrame(tickParticles);
  }

  // 4. 2D Motion Graphics Layer & Scroll-Triggered Kinetic Reveals
  if (!reduced) {
    const mgLayer = document.createElement('div');
    mgLayer.className = 'motion-graphics-layer';
    mgLayer.setAttribute('aria-hidden', 'true');
    mgLayer.innerHTML = `
      <svg class="mg-orbit-1" viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="88" stroke="rgba(56,189,248,0.18)" stroke-width="1" stroke-dasharray="6 8"/>
        <circle cx="100" cy="100" r="64" stroke="rgba(34,211,238,0.14)" stroke-width="1" stroke-dasharray="2 10"/>
        <circle cx="188" cy="100" r="3.5" fill="#38bdf8" opacity="0.7"/>
        <circle cx="100" cy="36" r="2.5" fill="#e0f2fe" opacity="0.6"/>
      </svg>
      <svg class="mg-orbit-2" viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="82" stroke="rgba(45,212,191,0.16)" stroke-width="1" stroke-dasharray="10 6"/>
        <polygon points="100,26 164,63 164,137 100,174 36,137 36,63" stroke="rgba(56,189,248,0.12)" stroke-width="1"/>
        <circle cx="182" cy="100" r="3" fill="#2dd4bf" opacity="0.65"/>
      </svg>
      <svg class="mg-float-node" style="top:24%;left:8%;width:36px;height:36px;" viewBox="0 0 40 40" fill="none">
        <rect x="8" y="8" width="24" height="24" rx="4" transform="rotate(45 20 20)" stroke="rgba(56,189,248,0.28)" stroke-width="1.2"/>
      </svg>
      <svg class="mg-float-node" style="bottom:22%;right:10%;width:42px;height:42px;animation-delay:-4s;" viewBox="0 0 40 40" fill="none">
        <polygon points="20,4 36,20 20,36 4,20" stroke="rgba(34,211,238,0.24)" stroke-width="1.2"/>
        <circle cx="20" cy="20" r="3" fill="rgba(224,242,254,0.45)"/>
      </svg>
    `;
    document.body.prepend(mgLayer);

    const targets = document.querySelectorAll('.preview-card, .info-card, .section-head, footer');
    if (targets.length) {
      targets.forEach((el, idx) => {
        el.classList.add('motion-reveal');
        el.style.transitionDelay = `${Math.min(idx % 4, 3) * 70}ms`;
      });

      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

      targets.forEach(el => io.observe(el));
    }
  }
})();
