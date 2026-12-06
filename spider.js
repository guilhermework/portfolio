/* Botão de teia, recriado em JavaScript próprio a partir da ideia do Spider Button da Originkit:
   uma pílula vermelha envernizada, com teias velhas nos cantos, que dispara fios
   quase esticados no ponteiro quando ele chega perto, amarra os fios com linhas
   cruzadas e os arrebenta quando o ponteiro se afasta demais.
   Só desenha linhas de teia: sem personagens nem logotipos. */
window.Spider = (() => {
  'use strict';

  const STRANDS = 7, SEGMENTS = 10;
  const REACH = 150, SENSE = 250, RELEASE = 360;
  const SILK = '42, 40, 48'; // fio escuro, legível no fundo claro da capa

  const COBWEB = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M0 0 40 6M0 0 30 22M0 0 18 34M0 0 4 40M10 1.5 8.7 6 6 9.5 2 11M20 3 17 12 12 18.6 3 22M29.6 4.4 25 17 17 26.7 3.6 32"/></svg>';

  /* contorno da pílula em pontos, para escolher de onde os fios saem */
  function outline(rect, count = 72) {
    const r = rect.height / 2, straight = rect.width - rect.height;
    const total = 2 * straight + 2 * Math.PI * r;
    const pts = [];
    for (let i = 0; i < count; i++) {
      let d = (i / count) * total, x, y;
      if (d < straight) { x = rect.left + r + d; y = rect.top; }
      else if ((d -= straight) < Math.PI * r) { const a = -Math.PI / 2 + d / r; x = rect.right - r + Math.cos(a) * r; y = rect.top + r + Math.sin(a) * r; }
      else if ((d -= Math.PI * r) < straight) { x = rect.right - r - d; y = rect.bottom; }
      else { d -= straight; const a = Math.PI / 2 + d / r; x = rect.left + r + Math.cos(a) * r; y = rect.top + r + Math.sin(a) * r; }
      pts.push({ x, y, u: i / count });
    }
    return pts;
  }

  function distanceToPill(rect, x, y) {
    const r = rect.height / 2;
    const cx = Math.min(Math.max(x, rect.left + r), rect.right - r), cy = rect.top + r;
    return Math.hypot(x - cx, y - cy) - r;
  }

  function init({ animate }) {
    const button = document.querySelector('.web-btn');
    if (!button) return;
    button.insertAdjacentHTML('afterbegin', `<span class="web-btn__web web-btn__web--l">${COBWEB}</span><span class="web-btn__web web-btn__web--r">${COBWEB}</span>`);
    if (!animate || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'web-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const fit = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener('resize', fit);

    let pointer = null, strands = [], snapped = [], armed = true, running = false, sense = 0;

    function fire(rect) {
      const cx = (rect.left + rect.right) / 2, cy = (rect.top + rect.bottom) / 2;
      const toward = Math.atan2(pointer.y - cy, pointer.x - cx);
      const facing = outline(rect).filter((p) => {
        const a = Math.atan2(p.y - cy, p.x - cx);
        return Math.abs(Math.atan2(Math.sin(a - toward), Math.cos(a - toward))) < 0.85;
      });
      if (!facing.length) return;
      strands = Array.from({ length: STRANDS }, (_, i) => {
        const anchor = facing[Math.round((i / (STRANDS - 1)) * (facing.length - 1))];
        const grip = { x: Math.cos(i * 2.4) * 7, y: Math.sin(i * 2.4) * 7 };
        const pts = Array.from({ length: SEGMENTS }, () => ({ x: anchor.x, y: anchor.y, px: anchor.x, py: anchor.y }));
        return { u: anchor.u, grip, pts, rest: 0, born: performance.now() };
      });
      armed = false;
    }

    function snap() {
      const now = performance.now();
      strands.forEach((s) => { s.snapped = now; snapped.push(s); });
      strands = [];
    }

    /* corda de Verlet: a ponta segue o ponteiro, o resto acompanha com um pouco de peso */
    function simulate(s, anchor, target, free) {
      const pts = s.pts, end = pts[pts.length - 1];
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        const vx = (p.x - p.px) * 0.9, vy = (p.y - p.py) * 0.9;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + (free ? 0.35 : 0.12);
      }
      if (!free) s.rest = Math.hypot(target.x - anchor.x, target.y - anchor.y) * 0.985;
      const seg = (free ? s.rest * 0.6 : s.rest) / (pts.length - 1);
      for (let k = 0; k < 6; k++) {
        pts[0].x = anchor.x; pts[0].y = anchor.y;
        if (!free) { end.x = target.x; end.y = target.y; }
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, diff = (d - seg) / d;
          const wa = i === 1 ? 0 : 0.5, wb = !free && i === pts.length - 1 ? 0 : 0.5;
          const share = wa + wb || 1;
          a.x += dx * diff * (wa / share); a.y += dy * diff * (wa / share);
          b.x -= dx * diff * (wb / share); b.y -= dy * diff * (wb / share);
        }
      }
      pts[0].x = anchor.x; pts[0].y = anchor.y;
      if (!free) { end.x = target.x; end.y = target.y; }
    }

    function line(pts, width, alpha) {
      ctx.strokeStyle = `rgba(${SILK}, ${alpha})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
    }

    function splat(x, y, size, alpha) {
      ctx.strokeStyle = `rgba(${SILK}, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.4; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * size, y + Math.sin(a) * size); }
      for (let ring = 1; ring <= 2; ring++) {
        const r = (size * ring) / 2.4;
        for (let i = 0; i <= 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.4, b = ((i + 1) / 8) * Math.PI * 2 + 0.4, m = (a + b) / 2;
          if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          ctx.quadraticCurveTo(x + Math.cos(m) * r * 0.8, y + Math.sin(m) * r * 0.8, x + Math.cos(b) * r, y + Math.sin(b) * r);
        }
      }
      ctx.stroke();
    }

    /* sentido aranha: rabiscos que tremem do lado por onde o ponteiro chega */
    function senseMarks(rect, now) {
      if (sense < 0.02 || !pointer) return;
      const cx = (rect.left + rect.right) / 2, cy = (rect.top + rect.bottom) / 2;
      const a = Math.atan2(pointer.y - cy, pointer.x - cx);
      ctx.strokeStyle = `rgba(124, 58, 237, ${sense * 0.9})`;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      [-0.45, 0, 0.45].forEach((spread, i) => {
        const dir = a + spread, flick = Math.sin(now / 45 + i * 2) * 2;
        const sx = cx + Math.cos(dir) * (rect.width / 2 + 10), sy = cy + Math.sin(dir) * (rect.height / 2 + 10);
        const len = 12 + sense * 10;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        for (let k = 1; k <= 4; k++) {
          const t = k / 4, side = (k % 2 ? 1 : -1) * 3;
          ctx.lineTo(sx + Math.cos(dir) * len * t - Math.sin(dir) * (side + flick), sy + Math.sin(dir) * len * t + Math.cos(dir) * (side + flick));
        }
        ctx.stroke();
      });
    }

    function frame(now) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const rect = button.getBoundingClientRect();
      const pts = outline(rect);
      const anchorOf = (u) => pts[Math.round(u * pts.length) % pts.length];

      if (pointer) {
        const d = distanceToPill(rect, pointer.x, pointer.y);
        sense += ((d < SENSE && !strands.length ? 1 - Math.max(0, d) / SENSE : 0) - sense) * 0.2;
        if (armed && d < REACH) fire(rect);
        if (strands.length && d > RELEASE) snap();
        if (!armed && !strands.length && d > REACH * 1.15) armed = true;
      } else sense *= 0.8;

      senseMarks(rect, now);

      // fios presos: saem disparados e ficam quase esticados
      if (strands.length && pointer) {
        const d = distanceToPill(rect, pointer.x, pointer.y);
        const strain = Math.max(0, Math.min(1, (d - REACH) / (RELEASE - REACH)));
        strands.forEach((s) => {
          const anchor = anchorOf(s.u);
          const fly = Math.min(1, (now - s.born) / 130);
          const target = { x: anchor.x + (pointer.x + s.grip.x - anchor.x) * fly, y: anchor.y + (pointer.y + s.grip.y - anchor.y) * fly };
          simulate(s, anchor, target, false);
          line(s.pts, 1.5 - strain * 0.9, 0.85 - strain * 0.3);
        });
        // linhas cruzadas amarram os fios numa rede
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = `rgba(${SILK}, 0.55)`;
        ctx.beginPath();
        [0.45, 0.72].forEach((at) => {
          const idx = Math.round(at * (SEGMENTS - 1));
          strands.forEach((s, i) => {
            const p = s.pts[idx];
            if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
          });
        });
        ctx.stroke();
        if (now - strands[0].born > 130) splat(pointer.x, pointer.y, 16, 0.8 - strain * 0.4);
      }

      // fios arrebentados: caem, recolhem e somem
      snapped = snapped.filter((s) => {
        const age = (now - s.snapped) / 1000;
        if (age > 0.55) return false;
        const anchor = anchorOf(s.u);
        simulate(s, anchor, null, true);
        const end = s.pts[s.pts.length - 1];
        end.x += (anchor.x - end.x) * 0.12; end.y += (anchor.y - end.y) * 0.12;
        line(s.pts, 0.9, 0.7 * (1 - age / 0.55));
        return true;
      });

      if (pointer || strands.length || snapped.length || sense > 0.02) requestAnimationFrame(frame);
      else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
    }

    const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    const hero = button.closest('section');
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer = { x: e.clientX, y: e.clientY };
      wake();
    });
    hero.addEventListener('pointerleave', () => { pointer = null; if (strands.length) snap(); armed = true; });
    addEventListener('scroll', () => { if (strands.length) { snap(); wake(); } }, { passive: true });
  }

  return { init };
})();
