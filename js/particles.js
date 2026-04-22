/* ═══════════════════════════════════════════════════════════
   AYUSH VAIBHAV PORTFOLIO — particles.js
   Circuit board particle system for hero background
   ═══════════════════════════════════════════════════════════ */

(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const CONFIG = {
    particleCount: 80,
    maxDist: 140,
    particleColor: 'rgba(0,180,255,',
    lineColor: 'rgba(0,150,220,',
    nodeColor: 'rgba(0,200,255,',
    speed: 0.35,
    minSize: 1,
    maxSize: 2.8,
    pulseSpeed: 0.015,
    packetChance: 0.0008,
  };

  let W, H, dpr, particles, packets, animId;

  // ── RESIZE ────────────────────────────────────────────────
  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
  }

  // ── PARTICLE CLASS ────────────────────────────────────────
  class Particle {
    constructor() { this.reset(true); }

    reset(init) {
      this.x = init ? Math.random() * W : (Math.random() < 0.5 ? 0 : W);
      this.y = init ? Math.random() * H : Math.random() * H;
      this.vx = (Math.random() - 0.5) * CONFIG.speed;
      this.vy = (Math.random() - 0.5) * CONFIG.speed;
      if (Math.abs(this.vx) < 0.05) this.vx = 0.05 * (this.vx < 0 ? -1 : 1);
      this.size = CONFIG.minSize + Math.random() * (CONFIG.maxSize - CONFIG.minSize);
      this.baseOpacity = 0.2 + Math.random() * 0.5;
      this.opacity = this.baseOpacity;
      this.phase = Math.random() * Math.PI * 2;
      this.t = 0;
      // circuit-style movement: sometimes snap to grid
      this.gridAligned = Math.random() < 0.3;
      if (this.gridAligned) {
        this.vy = 0;
        this.vx = (Math.random() < 0.5 ? -1 : 1) * CONFIG.speed * (0.5 + Math.random() * 0.5);
      }
    }

    update(dt) {
      this.t += dt;
      this.x += this.vx;
      this.y += this.vy;
      this.opacity = this.baseOpacity * (0.6 + 0.4 * Math.sin(this.t * CONFIG.pulseSpeed * 60 + this.phase));

      if (this.x < -10 || this.x > W + 10 || this.y < -10 || this.y > H + 10) {
        this.reset(false);
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = CONFIG.particleColor + this.opacity + ')';
      ctx.fill();

      // glow on larger nodes
      if (this.size > 2) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = CONFIG.nodeColor + (this.opacity * 0.12) + ')';
        ctx.fill();
      }
    }
  }

  // ── DATA PACKET (travels along connection lines) ──────────
  class Packet {
    constructor(p1, p2) {
      this.p1 = p1;
      this.p2 = p2;
      this.t = 0;
      this.speed = 0.012 + Math.random() * 0.018;
      this.size = 2;
    }

    update() {
      this.t += this.speed;
      return this.t >= 1;
    }

    draw() {
      const x = this.p1.x + (this.p2.x - this.p1.x) * this.t;
      const y = this.p1.y + (this.p2.y - this.p1.y) * this.t;
      const alpha = Math.sin(this.t * Math.PI);
      ctx.beginPath();
      ctx.arc(x, y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,240,100,${alpha * 0.8})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, this.size * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,220,0,${alpha * 0.12})`;
      ctx.fill();
    }
  }

  // ── DRAW CONNECTIONS ─────────────────────────────────────
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p1 = particles[i], p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.maxDist) {
          const alpha = (1 - dist / CONFIG.maxDist) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = CONFIG.lineColor + alpha + ')';
          ctx.lineWidth = 0.6;
          ctx.stroke();

          // occasionally spawn a data packet
          if (Math.random() < CONFIG.packetChance) {
            packets.push(new Packet(p1, p2));
          }
        }
      }
    }
  }

  // ── INIT ──────────────────────────────────────────────────
  function init() {
    resize();
    particles = Array.from({ length: CONFIG.particleCount }, () => new Particle());
    packets = [];
  }

  // ── ANIMATION LOOP ────────────────────────────────────────
  let last = 0;
  function loop(ts) {
    const dt = Math.min((ts - last) / 16, 3);
    last = ts;

    ctx.clearRect(0, 0, W, H);

    // subtle vignette
    const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.85);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(3,8,15,0.6)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    drawConnections();
    particles.forEach(p => { p.update(dt); p.draw(); });

    // update and draw packets
    packets = packets.filter(pk => {
      const done = pk.update();
      if (!done) pk.draw();
      return !done;
    });

    animId = requestAnimationFrame(loop);
  }

  // ── RESIZE HANDLER ────────────────────────────────────────
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      cancelAnimationFrame(animId);
      init();
      requestAnimationFrame(loop);
    }, 200);
  });

  // ── START ─────────────────────────────────────────────────
  init();
  requestAnimationFrame(loop);
})();
