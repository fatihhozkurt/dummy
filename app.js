'use strict';

const ALLOWED_VIBES = new Set([
  '☕ Kahve',
  '🍽️ Akşam yemeği',
  '🌊 Boğaz turu',
  '🥐 Brunch',
  '🍮 Tatlıcı',
  '🎵 Konser',
]);

/* ── Particles ── */
(function () {
  const chars = ['♥', '✦', '·', '♡', '✧'];
  const colors = ['#e06cb0', '#b94fd0', '#c8a0e8', '#f0b8d8'];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('span');
    s.className = 'particle';
    s.textContent = chars[i % chars.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.setProperty('--d', (6 + Math.random() * 9) + 's');
    s.style.setProperty('--delay', (Math.random() * 10) + 's');
    s.style.setProperty('--size', (.6 + Math.random() * .9) + 'rem');
    s.style.color = colors[i % colors.length];
    frag.appendChild(s);
  }
  document.getElementById('particles').appendChild(frag);
})();

/* ── Image error fallback ── */
document.getElementById('heroImg').addEventListener('error', function () {
  this.parentElement.style.background = 'linear-gradient(135deg,#f9c9ec,#caaaf0)';
  this.remove();
});

/* ── Page navigation ── */
function goTo(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

/* ── Confetti ── */
function launchConfetti(originX, originY) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const colors = ['#e06cb0','#b94fd0','#f7c6e8','#c8a0e8','#fff','#f9a8d4','#fde68a'];
  const pieces = Array.from({ length: 90 }, () => ({
    x: originX, y: originY,
    vx: (Math.random() - 0.5) * 18,
    vy: (Math.random() - 2.2) * 14,
    r: 4 + Math.random() * 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI * 2,
    rotV: (Math.random() - 0.5) * 0.3,
    shape: Math.random() > 0.4 ? 'rect' : 'circle',
    w: 6 + Math.random() * 6,
    h: 3 + Math.random() * 4,
    alpha: 1,
  }));

  let start = null;
  function draw(ts) {
    if (!start) start = ts;
    const elapsed = ts - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of pieces) {
      p.vy += 0.45; p.vx *= 0.99;
      p.x += p.vx; p.y += p.vy;
      p.rot += p.rotV;
      p.alpha = Math.max(0, 1 - elapsed / 1100);
      if (p.alpha > 0) alive = true;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    if (alive) requestAnimationFrame(draw);
    else canvas.remove();
  }
  requestAnimationFrame(draw);
}

/* ── YES button ── */
document.getElementById('btnYes').addEventListener('click', function () {
  const r = this.getBoundingClientRect();
  launchConfetti(r.left + r.width / 2, r.top + r.height / 2);
  document.getElementById('datePicker').min = new Date().toISOString().split('T')[0];
  setTimeout(() => goTo('page2'), 900);
});

/* ── Fleeing "no" button ── */
(function () {
  const btn = document.getElementById('btnNo');
  let mouseX = -9999, mouseY = -9999;
  let offX = 0, offY = 0, velX = 0, velY = 0;

  function kick(x, y) {
    const r = btn.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2);
    const dy = y - (r.top + r.height / 2);
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 110) {
      const angle = dist > 5 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
      velX -= Math.cos(angle) * 28;
      velY -= Math.sin(angle) * 28;
    }
  }

  document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });
  document.addEventListener('touchstart', e => {
    const t = e.touches[0];
    mouseX = t.clientX; mouseY = t.clientY;
    kick(t.clientX, t.clientY);
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    mouseX = e.touches[0].clientX;
    mouseY = e.touches[0].clientY;
  }, { passive: true });

  (function loop() {
    requestAnimationFrame(loop);
    if (!document.getElementById('page1').classList.contains('active')) return;
    const r = btn.getBoundingClientRect();
    const dx = mouseX - (r.left + r.width / 2);
    const dy = mouseY - (r.top + r.height / 2);
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 120 && dist > 0) {
      const angle = Math.atan2(dy, dx);
      const strength = Math.pow((120 - dist) / 120, 1.3);
      velX -= Math.cos(angle) * strength * 9;
      velY -= Math.sin(angle) * strength * 9;
    }
    velX += -offX * 0.06; velY += -offY * 0.06;
    velX *= 0.82; velY *= 0.82;
    offX += velX; offY += velY;
    btn.style.transform = `translate(${offX}px,${offY}px)`;
  })();
})();

/* ── Vibe selection ── */
let selectedVibe = '';
const btnVibeNext = document.getElementById('btnVibeNext');

document.querySelectorAll('.vibe-item').forEach(item => {
  item.addEventListener('click', () => {
    const vibe = item.dataset.vibe;
    if (!ALLOWED_VIBES.has(vibe)) return;
    document.querySelectorAll('.vibe-item').forEach(i => {
      i.classList.remove('selected');
      i.setAttribute('aria-selected', 'false');
    });
    item.classList.add('selected');
    item.setAttribute('aria-selected', 'true');
    selectedVibe = vibe;
    btnVibeNext.disabled = false;
    btnVibeNext.classList.remove('btn-disabled');
  });
});

btnVibeNext.addEventListener('click', () => goTo('page3'));

document.getElementById('datePicker').addEventListener('change', () => {
  document.getElementById('dateError').classList.remove('visible');
});

/* ── Confirm date ── */
document.getElementById('btnConfirm').addEventListener('click', () => {
  const d = document.getElementById('datePicker').value;
  const t = document.getElementById('timePicker').value;

  const dateError = document.getElementById('dateError');
  dateError.classList.remove('visible');

  if (!d) { document.getElementById('datePicker').focus(); dateError.classList.add('visible'); return; }

  const selected = new Date(d + 'T00:00:00');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (selected < today) { document.getElementById('datePicker').focus(); dateError.classList.add('visible'); return; }

  if (!t) { document.getElementById('timePicker').focus(); return; }

  const day = selected.getDate();
  const month = selected.toLocaleDateString('tr-TR', { month: 'long' });
  document.getElementById('finalTitle').textContent = `${day} ${month} akşamı alıyorum seni öyleyse`;
  document.getElementById('finalVibe').textContent = selectedVibe;
  document.getElementById('finalDate').textContent = selected.toLocaleDateString('tr-TR', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
  document.getElementById('finalTime').textContent = t;
  goTo('page4');
});
