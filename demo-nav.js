(() => {
  // 0. Production HTTPS Enforcement & Security Helpers
  if (location.protocol === 'http:' && !['localhost', '127.0.0.1', ''].includes(location.hostname)) {
    location.replace('https://' + location.href.slice(7));
    return;
  }

  window.oU1TSSecurity = {
    escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
    sanitizeUrl(raw) {
      const val = String(raw || '').trim();
      if (!val) return '';
      const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(val) ? val : `https://${val}`;
      try {
        const u = new URL(candidate);
        return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '';
      } catch {
        return '';
      }
    },
    async _getKey() {
      const seed = navigator.userAgent + '|' + location.origin + '|oU1TS-sec-v1';
      const raw = new TextEncoder().encode(seed);
      const hash = await crypto.subtle.digest('SHA-256', raw);
      return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
    },
    async encryptJson(obj) {
      if (!window.crypto?.subtle) return JSON.stringify(obj);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await this._getKey();
      const data = new TextEncoder().encode(JSON.stringify(obj));
      const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
      return JSON.stringify({
        iv: Array.from(iv),
        ct: Array.from(new Uint8Array(cipher))
      });
    },
    async decryptJson(payload) {
      if (!payload) return {};
      const parsed = JSON.parse(payload);
      if (!parsed.iv || !parsed.ct || !window.crypto?.subtle) return parsed;
      const key = await this._getKey();
      const plain = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: new Uint8Array(parsed.iv) },
        key,
        new Uint8Array(parsed.ct)
      );
      return JSON.parse(new TextDecoder().decode(plain));
    }
  };

  // 1. Static Starfield
  const starCanvas = document.createElement('canvas');
  starCanvas.className = 'sky-stars-canvas';
  starCanvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(starCanvas);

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

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      }, window.innerWidth < 768 ? 180 : 320);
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
    const isMobileViewport = pw < 768;
    const ambientCount = isMobileViewport ? 22 : 52;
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
      if (document.hidden) {
        requestAnimationFrame(tickParticles);
        return;
      }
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

        // Connect nearby ambient particles on larger screens
        if (!isMobileViewport) {
          for (let j = i + 1; j < ambient.length; j++) {
            const q = ambient[j];
            const dx2 = p.x - q.x;
            const dy2 = p.y - q.y;
            const d2Sq = dx2 * dx2 + dy2 * dy2;
            if (d2Sq < 9025) {
              const d2 = Math.sqrt(d2Sq);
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

  // 5. PWA Service Worker, Mobile App Bottom Tab Bar & Install Prompt
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const pageFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isHome = pageFile === '' || pageFile === 'index.html' || pageFile === 'demo.html';
  const bottomNav = document.createElement('nav');
  bottomNav.className = 'mobile-bottom-nav';
  bottomNav.setAttribute('aria-label', 'Mobile App Navigation');
  bottomNav.innerHTML = `
    <a href="index.html" class="mobile-tab ${isHome ? 'active' : ''}">
      <svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      <span>Home</span>
    </a>
    <a href="portals.html" class="mobile-tab ${pageFile === 'portals.html' ? 'active' : ''}">
      <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
      <span>Portals</span>
    </a>
    <a href="qbank.html" class="mobile-tab ${pageFile === 'qbank.html' ? 'active' : ''}">
      <svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
      <span>QBank</span>
    </a>
    <a href="clubs.html" class="mobile-tab ${pageFile === 'clubs.html' ? 'active' : ''}">
      <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
      <span>Community</span>
    </a>
    <button type="button" class="mobile-tab" id="mobileBottomMoreBtn" aria-label="Open App Menu">
      <svg viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      <span>Menu</span>
    </button>
  `;
  document.body.appendChild(bottomNav);

  const bottomMoreBtn = document.getElementById('mobileBottomMoreBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const topMobileBtn = document.getElementById('mobileBtn');
  if (bottomMoreBtn && mobileDrawer) {
    const closeMenu = () => {
      mobileDrawer.classList.remove('open');
      bottomMoreBtn.classList.remove('active');
    };

    bottomMoreBtn.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', willOpen);
      bottomMoreBtn.classList.toggle('active', willOpen);
    });

    document.addEventListener('click', e => {
      if (!mobileDrawer.classList.contains('open')) return;
      if (mobileDrawer.contains(e.target) || bottomMoreBtn.contains(e.target) || (topMobileBtn && topMobileBtn.contains(e.target))) {
        return;
      }
      closeMenu();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  // 5b. Global Top-Right Search Bar across all pages
  const navActions = document.querySelector('#navbar .nav-actions');
  if (navActions && !document.getElementById('demoNavSearch')) {
    const searchWrap = document.createElement('div');
    searchWrap.className = 'demo-search-wrap';
    searchWrap.innerHTML = `
      <svg class="demo-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input type="search" id="demoNavSearch" class="demo-search-input" placeholder="Search oU1TS..." autocomplete="off" aria-label="Search oU1TS" />
      <div class="demo-search-results" id="demoSearchResults"></div>
    `;
    navActions.prepend(searchWrap);

    const SEARCH_INDEX = [
      { title: 'Home', cat: 'Page', url: 'index.html' },
      { title: 'Portals', cat: 'Page', url: 'portals.html' },
      { title: 'Project Hub', cat: 'Portal', url: 'portals.html' },
      { title: 'Bus Tracker', cat: 'Portal', url: 'portals.html' },
      { title: 'Academic Calendar & Scheduler', cat: 'Portal', url: 'portals.html' },
      { title: 'Blood Donation', cat: 'Portal', url: 'portals.html' },
      { title: 'Collab Lounge oU1TS', cat: 'Portal', url: 'portals.html' },
      { title: 'Resale Hub', cat: 'Portal', url: 'portals.html' },
      { title: 'oU1TS Publications / Wiki', cat: 'Portal', url: 'wiki.html' },
      { title: 'Question Bank (CSE, EEE, BBA, Civil, English, Pharmacy, Law)', cat: 'Page', url: 'qbank.html' },
      { title: 'UITS Course Mastery', cat: 'Page', url: 'course-mastery.html' },
      { title: 'Events & Write-ups', cat: 'Page', url: 'events.html' },
      { title: 'oU1TS Community (CP, Web Dev, Cyber Security, Game Dev)', cat: 'Page', url: 'clubs.html' },
      { title: 'Achievements', cat: 'Page', url: 'achievements.html' },
      { title: 'Careers & Job Hunters', cat: 'Page', url: 'careers.html' },
      { title: 'Student Guides', cat: 'Page', url: 'guides.html' },
      { title: 'About oU1TS', cat: 'Page', url: 'about.html' }
    ];

    const searchInput = document.getElementById('demoNavSearch');
    const searchResults = document.getElementById('demoSearchResults');

    function renderSearch(q) {
      const term = q.trim().toLowerCase();
      if (!term) {
        searchResults.classList.remove('open');
        searchResults.innerHTML = '';
        return;
      }
      const matches = SEARCH_INDEX.filter(i => i.title.toLowerCase().includes(term) || i.cat.toLowerCase().includes(term)).slice(0, 7);
      searchResults.innerHTML = matches.length
        ? matches.map(m => `<a class="demo-search-item" href="${m.url}"><strong>${m.title}</strong><span>${m.cat}</span></a>`).join('')
        : '<div class="demo-search-item" style="color: var(--ink-muted);">No matching sections found</div>';
      searchResults.classList.add('open');
    }

    searchInput.addEventListener('input', e => renderSearch(e.target.value));
    searchInput.addEventListener('focus', e => { if (e.target.value.trim()) renderSearch(e.target.value); });
    document.addEventListener('click', e => {
      if (!e.target.closest('.demo-search-wrap')) searchResults.classList.remove('open');
    });
  }

  let deferredPrompt = null;
  const installWrap = document.createElement('div');
  installWrap.className = 'pwa-install-wrap';
  installWrap.innerHTML = `
    <span style="font-size: 12px; font-weight: 600; color: #e0f2fe;">Install oU1TS App</span>
    <div style="display: flex; align-items: center; gap: 6px;">
      <button type="button" id="pwaInstallBtn" class="pill-btn ice" style="padding: 5px 12px; font-size: 11.5px;">Install</button>
      <button type="button" id="pwaDismissBtn" aria-label="Dismiss" style="background: transparent; border: none; color: var(--ink-soft); font-size: 14px; cursor: pointer; padding: 2px 4px;">✕</button>
    </div>
  `;
  document.body.appendChild(installWrap);

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    if (sessionStorage.getItem('ou1ts_pwa_dismissed') !== '1') {
      installWrap.classList.add('show');
    }
  });

  document.getElementById('pwaInstallBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installWrap.classList.remove('show');
  });

  document.getElementById('pwaDismissBtn').addEventListener('click', () => {
    installWrap.classList.remove('show');
    try { sessionStorage.setItem('ou1ts_pwa_dismissed', '1'); } catch {}
  });

  // 6. Client-Side Traffic Control, Rate Limiter & Crash-Protection Guard
  const TrafficGuard = (() => {
    const MAX_CONCURRENT = 4;
    const TOKEN_CAPACITY = 12;
    const REFILL_PER_SEC = 4;
    let tokens = TOKEN_CAPACITY;
    let lastRefill = Date.now();
    let activeCount = 0;
    const queue = [];

    function refillTokens() {
      const now = Date.now();
      const elapsed = (now - lastRefill) / 1000;
      if (elapsed > 0) {
        tokens = Math.min(TOKEN_CAPACITY, tokens + elapsed * REFILL_PER_SEC);
        lastRefill = now;
      }
    }

    function drain() {
      refillTokens();
      while (activeCount < MAX_CONCURRENT && tokens >= 1 && queue.length > 0) {
        const job = queue.shift();
        tokens -= 1;
        activeCount += 1;
        Promise.resolve()
          .then(job.fn)
          .then(job.resolve, job.reject)
          .finally(() => {
            activeCount -= 1;
            drain();
          });
      }
      if (queue.length > 0) {
        setTimeout(drain, 260);
      }
    }

    function schedule(fn) {
      return new Promise((resolve, reject) => {
        if (queue.length >= 30) {
          reject(new Error('Traffic queue full — please wait a moment.'));
          return;
        }
        queue.push({ fn, resolve, reject });
        drain();
      });
    }

    // Prevent rapid double-submit / spam-click floods on forms & action buttons
    let lastActionAt = 0;
    document.addEventListener('submit', e => {
      const now = Date.now();
      if (now - lastActionAt < 800) {
        e.preventDefault();
        return;
      }
      lastActionAt = now;
    }, true);

    return { schedule };
  })();

  window.oU1TSTrafficGuard = TrafficGuard;
})();
