/* ═══════════════════════════════════════════════════════════
   AYUSH VAIBHAV PORTFOLIO — main.js
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ── TYPING EFFECT ─────────────────────────────────────────
  const WORDS = [
    'Enterprise Web Apps',
    'Scalable Microservices',
    'Angular 18 Dashboards',
    'Java Spring Boot APIs',
    'AI-Powered Solutions',
    'Cloud-Native Systems',
    'Production-Grade Code',
  ];
  let wIdx = 0, cIdx = 0, deleting = false;
  const typeEl = document.getElementById('typeTarget');

  function type() {
    if (!typeEl) return;
    const word = WORDS[wIdx];
    if (deleting) {
      typeEl.textContent = word.substring(0, cIdx - 1);
      cIdx--;
      if (cIdx === 0) {
        deleting = false;
        wIdx = (wIdx + 1) % WORDS.length;
        setTimeout(type, 400);
        return;
      }
      setTimeout(type, 42);
    } else {
      typeEl.textContent = word.substring(0, cIdx + 1);
      cIdx++;
      if (cIdx === word.length) {
        deleting = true;
        setTimeout(type, 2200);
        return;
      }
      setTimeout(type, 90);
    }
  }
  setTimeout(type, 1200);

  // ── SCROLL PROGRESS BAR ───────────────────────────────────
  const progressBar = document.getElementById('scrollProgress');
  function updateProgress() {
    if (!progressBar) return;
    const scrolled = document.documentElement.scrollTop;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (scrolled / total * 100) + '%';
  }

  // ── STICKY NAV ────────────────────────────────────────────
  const nav = document.getElementById('nav');
  function updateNav() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }

  // ── NAV ACTIVE LINK ───────────────────────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nl');
  function updateActiveLink() {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 140) current = sec.getAttribute('id');
    });
    navLinks.forEach(link => {
      link.classList.remove('active-nl');
      if (link.getAttribute('href') === '#' + current) link.classList.add('active-nl');
    });
  }

  // ── MOBILE MENU ───────────────────────────────────────────
  const navTog = document.getElementById('navTog');
  const navLinksEl = document.getElementById('navLinks');
  if (navTog && navLinksEl) {
    navTog.addEventListener('click', () => {
      navTog.classList.toggle('open');
      navLinksEl.classList.toggle('open');
    });
    navLinksEl.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navTog.classList.remove('open');
        navLinksEl.classList.remove('open');
      });
    });
    // close on outside click
    document.addEventListener('click', e => {
      if (!nav.contains(e.target)) {
        navTog.classList.remove('open');
        navLinksEl.classList.remove('open');
      }
    });
  }

  // ── SMOOTH SCROLL ─────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── CUSTOM CURSOR ─────────────────────────────────────────
  const curDot = document.getElementById('curDot');
  const curRing = document.getElementById('curRing');
  let mx = -100, my = -100, rx = -100, ry = -100;

  if (curDot && curRing && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      curDot.style.left = mx + 'px';
      curDot.style.top = my + 'px';
    });

    function animRing() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      curRing.style.left = rx + 'px';
      curRing.style.top = ry + 'px';
      requestAnimationFrame(animRing);
    }
    animRing();

    const hoverEls = document.querySelectorAll('a, button, [data-tilt], .sk-tab');
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => curRing.classList.add('hovered'));
      el.addEventListener('mouseleave', () => curRing.classList.remove('hovered'));
    });
  }

  // ── INTERSECTION OBSERVER — REVEAL ────────────────────────
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // stagger siblings
        const siblings = entry.target.parentElement.querySelectorAll('.reveal');
        let delay = 0;
        siblings.forEach((s, idx) => {
          if (s === entry.target) delay = idx * 80;
        });
        setTimeout(() => entry.target.classList.add('visible'), delay);
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => revealObs.observe(el));

  // ── SKILL BAR FILL ────────────────────────────────────────
  const skillObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('filled');
        skillObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.sk-item').forEach(el => skillObs.observe(el));

  // ── SKILL TABS ────────────────────────────────────────────
  document.querySelectorAll('.sk-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.sk-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.sk-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = document.getElementById('sk-' + target);
      if (panel) {
        panel.classList.add('active');
        // re-trigger skill bars for newly visible panel
        panel.querySelectorAll('.sk-item').forEach(item => {
          item.classList.remove('filled');
          setTimeout(() => item.classList.add('filled'), 100);
        });
        // re-trigger reveal for panel items
        panel.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
      }
    });
  });

  // ── COUNT-UP ANIMATION ────────────────────────────────────
  function countUp(el, target, duration) {
    let start = 0;
    const step = target / (duration / 16);
    function tick() {
      start = Math.min(start + step, target);
      el.textContent = Math.floor(start);
      if (start < target) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const countEls = document.querySelectorAll('[data-target]');
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        countUp(el, parseInt(el.dataset.target), 1200);
        countObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  countEls.forEach(el => countObs.observe(el));

  // ── CARD TILT EFFECT ─────────────────────────────────────
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotX = ((y - cy) / cy) * -6;
      const rotY = ((x - cx) / cx) * 6;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  // ── SCROLL EVENTS ─────────────────────────────────────────
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateProgress();
        updateNav();
        updateActiveLink();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // ── NAV LINK ACTIVE STYLE ─────────────────────────────────
  const style = document.createElement('style');
  style.textContent = '.active-nl { color: var(--accent) !important; }';
  document.head.appendChild(style);

  // ── INIT ──────────────────────────────────────────────────
  updateProgress();
  updateNav();
  updateActiveLink();

})();
