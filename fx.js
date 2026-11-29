/* Acabamento em movimento: títulos que sobem letra por letra, imagens que cedem à
   velocidade da rolagem e inclinam sob o ponteiro, seda animada atrás da Prospect,
   selo giratório na capa, curvas das seções que se acomodam e o nome gigante no fim.
   Só roda com animação ligada. */
window.FX = (() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- títulos: cada letra sobe de dentro de uma máscara ---------- */
  function titles() {
    if (!window.SplitText) return;
    $$('.work__head h2, .mz__head h2, .path__head h2, .stack__text h2').forEach((title) => {
      SplitText.create(title, {
        type: 'words,chars', mask: 'chars', charsClass: 'tchar', autoSplit: true,
        onSplit: (self) => gsap.from(self.chars, {
          yPercent: 118, rotation: 9, transformOrigin: '0% 100%', duration: 1.25, ease: 'expo.out', stagger: 0.032,
          scrollTrigger: { trigger: title, start: 'top 88%', once: true },
        }),
      });
    });
  }

  /* ---------- imagens: cedem à velocidade da rolagem ---------- */
  function velocity() {
    const targets = $$('.piece__media, .about__frame, .mz__screen, .prospect__shot');
    const apply = gsap.quickSetter(targets, 'skewY', 'deg');
    const state = { skew: 0 };
    const limit = gsap.utils.clamp(-3.2, 3.2);
    const st = ScrollTrigger.create({
      onUpdate: (self) => {
        const next = limit(self.getVelocity() / -520);
        if (Math.abs(next) <= Math.abs(state.skew)) return;
        state.skew = next;
        gsap.to(state, { skew: 0, duration: 0.9, ease: 'power3.out', overwrite: true, onUpdate: () => apply(state.skew) });
      },
    });
    return () => { st.kill(); gsap.set(targets, { skewY: 0 }); };
  }

  /* ---------- projetos: inclinação suave sob o ponteiro ---------- */
  function tilt() {
    const cleanups = $$('.piece__media, .mz__hero img').map((el) => {
      gsap.set(el, { transformPerspective: 1100 });
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        rx(((e.clientY - r.top) / r.height - 0.5) * -5);
        ry(((e.clientX - r.left) / r.width - 0.5) * 6);
      };
      const leave = () => { rx(0); ry(0); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
    });
    return () => cleanups.forEach((fn) => fn());
  }

  /* ---------- seda: dobras de luz roxa atrás da estrela da Prospect ---------- */
  function silk() {
    const stage = $('.prospect__stage');
    const canvas = document.createElement('canvas');
    canvas.className = 'silk';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const fragment = `
      precision mediump float;
      uniform vec2 uSize; uniform float uTime;
      void main() {
        vec2 screen = gl_FragCoord.xy / uSize;
        vec2 p = (screen - .5) * vec2(uSize.x / uSize.y, 1.) * 1.5;
        float t = uTime * .11;
        for (int i = 1; i < 5; i++) {
          float f = float(i);
          p.x += .38 / f * sin(f * 2.1 * p.y + t * 2. + f);
          p.y += .32 / f * cos(f * 1.7 * p.x + t * 1.5);
        }
        float fold = sin(p.x * 2.4 + p.y * 1.9 + t) * .5 + .5;
        vec3 base = vec3(.0314, .0314, .0392);
        vec3 color = base + vec3(.30, .11, .60) * pow(fold, 2.6) * .62 + vec3(.66, .55, .98) * pow(fold, 14.) * .16;
        // some nas bordas para emendar com as seções vizinhas
        float edge = smoothstep(0., .28, screen.y) * smoothstep(1., .72, screen.y);
        gl_FragColor = vec4(mix(base, color, edge), 1.);
      }`;
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const size = gl.getUniformLocation(program, 'uSize');
    const time = gl.getUniformLocation(program, 'uTime');
    stage.prepend(canvas);

    // meia resolução basta para dobras suaves
    const resize = () => {
      canvas.width = Math.max(1, Math.round(stage.clientWidth * 0.5));
      canvas.height = Math.max(1, Math.round(stage.clientHeight * 0.5));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
    };
    resize();
    new ResizeObserver(resize).observe(stage);
    let visible = false, frame = 0;
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(stage);
    gsap.ticker.add((seconds) => {
      if (!visible || (frame++ % 2)) return; // 30 quadros por segundo
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }

  /* ---------- selo giratório da capa: leva ao "sobre" ---------- */
  function seal() {
    const link = $('.hero__scroll');
    const phrase = `${$('.hero__headline').textContent.trim().replace(/\.$/, '')} • Guilherme Duarte •`;
    link.setAttribute('aria-label', link.textContent.trim());
    link.classList.add('seal');
    link.innerHTML = `
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><path id="seal-path" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0"/></defs>
        <text><textPath href="#seal-path" textLength="292" lengthAdjust="spacingAndGlyphs"></textPath></text>
      </svg>
      <i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v13M6.5 12.5 12 18l5.5-5.5"/></svg></i>`;
    $('textPath', link).textContent = phrase;
    const spin = gsap.to($('svg', link), { rotation: 360, transformOrigin: '50% 50%', duration: 20, ease: 'none', repeat: -1 });
    const calm = gsap.quickTo(spin, 'timeScale', { duration: 1.2, ease: 'power2.out' });
    ScrollTrigger.create({
      trigger: '.hero', start: 'top top', end: 'bottom top',
      onToggle: (st) => spin.paused(!st.isActive && st.progress === 1),
      onUpdate: (st) => { spin.timeScale(1 + Math.min(7, Math.abs(st.getVelocity()) / 180)); calm(1); },
    });
  }

  /* ---------- curvas das seções: entram largas e se acomodam ---------- */
  function curves() {
    $$('.marquee, .work, .mz, .prospect, .stack, .path, .contact').forEach((section) => {
      // mesmo valor de --corner-section: clamp(2.5rem, 9vw, 8.5rem)
      const rest = () => Math.min(136, Math.max(40, innerWidth * 0.09));
      gsap.fromTo(section, { borderTopRightRadius: () => innerWidth * 0.34 }, {
        borderTopRightRadius: rest, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 25%', scrub: true, invalidateOnRefresh: true },
      });
    });
  }

  /* ---------- fim da página: o nome sobe letra por letra ---------- */
  function signature() {
    gsap.from('.foot__name .elastic__line > span', {
      yPercent: 105, ease: 'power3.out', stagger: 0.04,
      scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
    });
  }

  function init(mm) {
    titles();
    seal();
    silk();
    curves();
    signature();
    mm.add('(min-width: 900px)', velocity);
    mm.add('(min-width: 900px) and (hover: hover) and (pointer: fine)', tilt);
  }

  return { init };
})();
