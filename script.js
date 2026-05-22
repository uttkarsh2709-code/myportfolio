// ── CURSOR ──
const cursor = document.getElementById('cursor');
const trail = document.getElementById('cursor-trail');
let mx = 0, my = 0, tx = 0, ty = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top = my + 'px';
});

function updateTrail() {
  tx += (mx - tx) * 0.12;
  ty += (my - ty) * 0.12;
  trail.style.left = tx + 'px';
  trail.style.top = ty + 'px';
  requestAnimationFrame(updateTrail);
}
updateTrail();

document.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(2)';
    cursor.style.borderColor = '#ff00aa';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
    cursor.style.borderColor = 'var(--neon-cyan)';
  });
});

// ── CANVAS CIRCUIT BACKGROUND ──
const canvas = document.getElementById('canvas-bg');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// Nodes
const nodes = [];
const N = 60;

for (let i = 0; i < N; i++) {
  nodes.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 2 + 1,
    pulse: Math.random() * Math.PI * 2
  });
}

// Robot arm segments (decorative)
const arms = [];
for (let i = 0; i < 3; i++) {
  arms.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    segments: [
      { len: 60, angle: Math.random() * Math.PI * 2, speed: (Math.random() - 0.5) * 0.005 },
      { len: 40, angle: Math.random() * Math.PI * 2, speed: (Math.random() - 0.5) * 0.008 },
      { len: 25, angle: Math.random() * Math.PI * 2, speed: (Math.random() - 0.5) * 0.012 }
    ]
  });
}

function drawArm(arm) {
  let x = arm.x, y = arm.y;
  ctx.lineWidth = 1;
  arm.segments.forEach((seg, i) => {
    seg.angle += seg.speed;
    const nx = x + Math.cos(seg.angle) * seg.len;
    const ny = y + Math.sin(seg.angle) * seg.len;
    const alpha = 0.15 - i * 0.04;
    ctx.strokeStyle = `rgba(0,245,255,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    // Joint circle
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0,245,255,${alpha + 0.05})`;
    ctx.fill();
    x = nx; y = ny;
  });
  // End effector
  ctx.beginPath();
  ctx.arc(x, y, 2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,255,136,0.2)';
  ctx.fill();
}

// Data packets moving along edges
const packets = [];
for (let i = 0; i < 8; i++) {
  packets.push({ progress: Math.random(), fromIdx: Math.floor(Math.random() * N), speed: 0.002 + Math.random() * 0.003 });
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Update nodes
  nodes.forEach(n => {
    n.x += n.vx; n.y += n.vy;
    n.pulse += 0.02;
    if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
    if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
  });

  // Draw edges
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 140) {
        const alpha = (1 - dist/140) * 0.18;
        ctx.strokeStyle = `rgba(0,128,255,${alpha})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  // Draw nodes
  nodes.forEach(n => {
    const glow = 0.4 + 0.3 * Math.sin(n.pulse);
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0,245,255,${glow * 0.5})`;
    ctx.fill();
    // Cross mark
    ctx.strokeStyle = `rgba(0,245,255,${glow * 0.3})`;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(n.x - 4, n.y); ctx.lineTo(n.x + 4, n.y);
    ctx.moveTo(n.x, n.y - 4); ctx.lineTo(n.x, n.y + 4);
    ctx.stroke();
  });

  // Draw packets
  packets.forEach(p => {
    p.progress += p.speed;
    if (p.progress >= 1) {
      p.progress = 0;
      p.fromIdx = Math.floor(Math.random() * N);
    }
    const toIdx = (p.fromIdx + 1) % N;
    const from = nodes[p.fromIdx], to = nodes[toIdx];
    const dist = Math.sqrt((from.x-to.x)**2 + (from.y-to.y)**2);
    if (dist < 140) {
      const px = from.x + (to.x - from.x) * p.progress;
      const py = from.y + (to.y - from.y) * p.progress;
      ctx.beginPath();
      ctx.arc(px, py, 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,255,136,0.6)';
      ctx.fill();
    }
  });

  // Draw robot arms
  arms.forEach(drawArm);

  requestAnimationFrame(animate);
}
animate();

// ── TYPED TEXT ──
const roles = ['Full Stack Developer', 'MERN Stack Engineer', 'AI App Builder', 'Problem Solver', 'Java Developer'];
let roleIdx = 0, charIdx = 0, deleting = false;
const typedEl = document.getElementById('typed-text');

function typeEffect() {
  const current = roles[roleIdx];
  if (!deleting) {
    typedEl.textContent = current.slice(0, ++charIdx);
    if (charIdx === current.length) { deleting = true; setTimeout(typeEffect, 2000); return; }
  } else {
    typedEl.textContent = current.slice(0, --charIdx);
    if (charIdx === 0) { deleting = false; roleIdx = (roleIdx + 1) % roles.length; }
  }
  setTimeout(typeEffect, deleting ? 50 : 90);
}
typeEffect();

// ── COUNTERS ──
function animateCounter(el, target) {
  let count = 0;
  const step = target / 40;
  const timer = setInterval(() => {
    count = Math.min(count + step, target);
    el.textContent = Math.round(count) + (target === 15 ? '+' : '+');
    if (count >= target) clearInterval(timer);
  }, 40);
}

setTimeout(() => {
  animateCounter(document.getElementById('counter-projects'), 3);
  animateCounter(document.getElementById('counter-skills'), 15);
  animateCounter(document.getElementById('counter-certs'), 4);
}, 1400);

// ── SCROLL REVEAL ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Animate skill bars
      entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.width + '%';
      });
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.reveal, .timeline-item, .project-card').forEach(el => observer.observe(el));

// Also observe skill bars globally
document.querySelectorAll('.skill-bar-fill').forEach(bar => {
  const mo = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      bar.style.width = bar.dataset.width + '%';
      mo.disconnect();
    }
  }, { threshold: 0.3 });
  mo.observe(bar);
});

// ── NAV active state ──
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 200) current = sec.id;
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + current ? 'var(--neon-cyan)' : '';
  });
});