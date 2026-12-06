(() => {
  'use strict';

  /* ==================================================================
     PREENCHA AQUI. O que ficar vazio não aparece no site.
  ================================================================== */
  const SITE = {
    availability: '', // ex.: 'Disponível para novos projetos'
    email: '',        // ex.: 'voce@exemplo.com'
    linkedin: '',     // endereço completo do perfil
    instagram: '',    // endereço completo do perfil
  };

  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const animate = hasGsap && !reduced;
  if (!animate) root.classList.remove('motion');

  let lenis = null;
  const anchors = new Map(); // seções fixadas abrem já com a animação pronta
  let currentSection = '#topo';
  let placePill = () => {};

  /* ---------- conteúdo editável ---------- */
  function fillSite() {
    $('[data-current-year]').textContent = new Date().getFullYear();
    if (SITE.availability) {
      const status = $('[data-availability]');
      status.textContent = SITE.availability;
      status.hidden = false;
    }
    const extra = [
      SITE.email && ['Email', SITE.email, `mailto:${SITE.email}`],
      SITE.linkedin && ['LinkedIn', SITE.linkedin.replace(/\/$/, '').split('/').pop(), SITE.linkedin],
      SITE.instagram && ['Instagram', SITE.instagram.replace(/\/$/, '').split('/').pop(), SITE.instagram],
    ].filter(Boolean);
    extra.forEach(([name, text, href]) => {
      const external = href.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
      $('[data-contacts]').insertAdjacentHTML('beforeend', `<li><a${external}><span></span><strong></strong></a></li>`);
      const item = $('[data-contacts]').lastElementChild;
      $('a', item).href = href;
      $('span', item).textContent = name;
      $('strong', item).textContent = text;
      $('[data-socials]').insertAdjacentHTML('beforeend', `<li><a class="link"${external}></a></li>`);
      const social = $('[data-socials]').lastElementChild.firstElementChild;
      social.href = href;
      social.textContent = name;
    });
  }

  /* ---------- barra, menu, indicador e âncoras ---------- */
  const bar = $('.bar');
  const rail = $('.rail');
  const toggle = $('.bar__toggle');

  function setMenu(open) {
    if (open === bar.classList.contains('is-open')) return;
    bar.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = window.I18N.t(open ? 'Fechar' : 'Menu');
    $('main').inert = open;
    $('.foot').inert = open;
    root.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  toggle.addEventListener('click', () => setMenu(!bar.classList.contains('is-open')));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bar.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => e.matches && setMenu(false));

  let queued = false;
  function paintChrome() {
    queued = false;
    const themed = $$('[data-theme]');
    const under = (y) => themed.filter((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }).pop();
    const top = under(bar.offsetHeight / 2);
    if (top) bar.dataset.bar = top.dataset.theme;
    const middle = under(innerHeight / 2);
    if (middle) rail.dataset.bar = middle.dataset.theme;

    let current = '#topo';
    $$('a', rail).forEach((a) => {
      const section = $(a.getAttribute('href'));
      // seções fixadas ficam dentro de um espaçador, então a medida é a da própria seção
      if (section.getBoundingClientRect().top <= innerHeight / 2) current = a.getAttribute('href');
    });
    $$('.rail a, .bar__nav a').forEach((a) => {
      // a Mentiliza não tem item próprio no menu do topo: ela conta como "Projetos"
      const wanted = current === '#mentiliza' && a.closest('.bar__nav') ? '#projetos' : current;
      if (a.getAttribute('href') === wanted) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (currentSection !== current) { currentSection = current; placePill(); }
  }
  const queuePaint = () => { if (!queued) { queued = true; requestAnimationFrame(paintChrome); } };
  addEventListener('scroll', queuePaint, { passive: true });
  addEventListener('resize', queuePaint);

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    const target = $(hash);
    if (!target) return;
    setMenu(false);
    if (!lenis) return; // sem animação, o navegador cuida da âncora
    e.preventDefault();
    lenis.scrollTo(anchors.get(hash)?.() ?? target, { duration: 1.3 });
    history.replaceState(null, '', hash);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* tecnologias: mostra onde cada uma foi usada */
  $$('.layer').forEach((layer) => {
    const note = $('.layer__use', layer);
    const pick = (button) => {
      $$('button', layer).forEach((b) => b.classList.toggle('is-picked', b === button));
      note.textContent = button.dataset.use;
    };
    $$('button', layer).forEach((button) => {
      button.addEventListener('click', () => pick(button));
      button.addEventListener('focus', () => pick(button));
      button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(button); });
    });
  });

  /* ------------------------------------------------------------------
     Tipografia elástica: o eixo de largura da fonte faz cada linha
     ocupar a tela; a letra perto do ponteiro incha e as vizinhas
     apertam. Em telas de toque uma onda lenta passa pelas letras.
  ------------------------------------------------------------------ */
  function elasticType(el, maxHeight) {
    const lines = $$('.elastic__line', el).map((line) => {
      const text = line.textContent;
      line.textContent = '';
      const letters = [...text].map((ch) => {
        const span = document.createElement('span');
        span.textContent = ch;
        line.appendChild(span);
        return { span, f: 0 };
      });
      return { line, letters, base: 100 };
    });

    const WEIGHT = 800;
    const setLine = (l, wdth) => {
      l.line.style.fontVariationSettings = `"wdth" ${wdth}`;
      l.letters.forEach(({ span }) => { span.style.fontVariationSettings = `"wdth" ${wdth}, "wght" ${WEIGHT}`; });
    };

    function fit() {
      const width = el.clientWidth;
      const portrait = innerWidth < innerHeight;
      const start = portrait ? 64 : 90;
      el.style.fontSize = '100px';
      lines.forEach((l) => { l.line.style.fontSize = ''; setLine(l, start); });
      const sizes = lines.map((l) => (100 * width) / l.line.offsetWidth);
      const byHeight = maxHeight() / (lines.length * 0.91);
      el.style.fontSize = `${Math.floor(Math.max(36, Math.min(...sizes, byHeight)))}px`;
      lines.forEach((l) => {
        let lo = 50, hi = 150;
        for (let i = 0; i < 11; i++) {
          const mid = (lo + hi) / 2;
          setLine(l, mid);
          if (l.line.offsetWidth > width) hi = mid; else lo = mid;
        }
        l.base = lo;
        setLine(l, lo);
      });
    }

    fit();
    const api = { fit, wave() {} };
    if (!animate) return api;

    const touch = matchMedia('(hover: none)').matches;
    const total = lines.reduce((n, l) => n + l.letters.length, 0);
    const sweep = { at: -4 };
    let pointer = null;
    let visible = false;
    let resting = true;
    const area = el.closest('section, footer');
    area.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY }; });
    area.addEventListener('pointerleave', () => { pointer = null; });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(el);
    api.wave = () => gsap.fromTo(sweep, { at: -3 }, { at: total + 3, duration: 1.5, ease: 'power1.inOut', onComplete: () => { sweep.at = -4; } });

    gsap.ticker.add((time) => {
      if (!visible) return;
      const sweeping = sweep.at > -4;
      if (!pointer && !touch && !sweeping && resting) return; // nada se move: nenhum cálculo
      const sigma = parseFloat(el.style.fontSize) * 0.5;
      let index = 0;
      const targets = lines.map((l) => l.letters.map(({ span }) => { // lê tudo antes de escrever
        const i = index++;
        let f = 0;
        if (pointer) {
          const r = span.getBoundingClientRect();
          const dx = pointer.x - (r.left + r.width / 2);
          const dy = (pointer.y - (r.top + r.height / 2)) * 0.8;
          f = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
        } else if (touch) {
          f = Math.pow(Math.max(0, Math.cos(time * 1.3 - i * 0.45)), 8) * 0.7;
        }
        if (sweeping) f = Math.max(f, Math.exp(-((i - sweep.at) ** 2) / 2));
        return f;
      }));

      resting = true;
      lines.forEach((l, li) => {
        l.letters.forEach((letter, i) => {
          letter.f += (targets[li][i] - letter.f) * 0.14;
          if (letter.f < 0.002) letter.f = 0; else resting = false;
        });
        const mean = l.letters.reduce((sum, x) => sum + x.f, 0) / l.letters.length;
        const reach = Math.min(56, (l.base - 50) * 3); // limita à folga do eixo para não estourar a tela
        l.letters.forEach(({ span, f }) => {
          const wdth = Math.min(150, Math.max(50, l.base + (f - mean) * reach));
          const wght = Math.min(900, Math.round(WEIGHT - mean * 200 + f * 200));
          span.style.fontVariationSettings = `"wdth" ${wdth.toFixed(1)}, "wght" ${wght}`;
          span.style.color = f > 0.02 ? `color-mix(in srgb, var(--elastic-accent) ${Math.round(f * 100)}%, currentColor)` : '';
        });
      });
    });

    return api;
  }

  function fitAbout() {
    const title = $('.about__title');
    title.style.fontSize = '';
    if (!matchMedia('(min-width: 900px)').matches) return;
    const widest = Math.max(...$$('.about__line', title).map((l) => l.scrollWidth));
    if (widest > title.clientWidth) title.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(title).fontSize) * title.clientWidth / widest)}px`;
  }

  const mastheadHeight = () => innerHeight * (innerWidth < innerHeight ? 0.2 : 0.34);
  const contactHeight = () => Math.max(140, innerHeight * (innerWidth < 900 ? 0.3 : 0.34));

  /* ------------------------------------------------------------------
     Abertura
  ------------------------------------------------------------------ */
  function intro(masthead, split) {
    const timeline = gsap.timeline({ defaults: { ease: 'expo.out' } });
    const start = window.Intro?.play(timeline) || 0; // 0 quando a abertura não aparece
    const at = (t) => start + t;
    timeline
      .from('.masthead .elastic__line > span', { yPercent: 108, duration: 0.9, stagger: 0.035 }, at(0.35))
      .fromTo('.portrait', { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.14 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.15, clearProps: 'clipPath', transformOrigin: '50% 100%' }, at(0.5))
      .from('.hero__headline .split-line, .hero__headline.is-whole', { yPercent: 110, duration: 0.9, stagger: 0.09 }, at(0.65))
      .from('.hero__aside > *', { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.12 }, at(0.95))
      .from('.hero__actions > *', { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.08, clearProps: 'opacity,visibility' }, at(1.05))
      .from('.hero__scroll, .hero__hint', { autoAlpha: 0, duration: 0.6 }, at(1.3))
      .add(() => masthead.wave(), at(1.25))
      .add(() => split?.revert(), at(2));
  }

  /* ------------------------------------------------------------------
     Cenas de rolagem, na ordem em que aparecem na página
  ------------------------------------------------------------------ */
  function scenes() {
    const mm = gsap.matchMedia();
    const wide = '(min-width: 900px) and (min-height: 560px)';
    const narrow = '(max-width: 899px), (max-height: 559px)';
    const scrub = (trigger, start = 'top bottom', end = 'bottom top') => ({ trigger, start, end, scrub: true });

    /* hero: camadas em velocidades diferentes */
    const hero = $('.hero');
    mm.add('(min-width: 900px) and (orientation: landscape)', () => {
      const away = () => scrub(hero, 'top top', 'bottom top');
      gsap.to('.masthead', { yPercent: 55, ease: 'none', scrollTrigger: away() });
      gsap.to('.portrait', { yPercent: 9, ease: 'none', scrollTrigger: away() });
      gsap.to('.hero__headline', { y: -90, ease: 'none', scrollTrigger: away() });
      gsap.to('.hero__aside', { y: -160, ease: 'none', scrollTrigger: away() });
    });
    mm.add('(hover: hover) and (pointer: fine)', () => {
      const layers = [['.portrait', 18, 8], ['.masthead', -14, -6], ['.about__mark', 40, 40]]
        .map(([s, ax, ay]) => ({ x: gsap.quickTo(s, 'x', { duration: 0.9, ease: 'power3.out' }), y: gsap.quickTo(s, 'y', { duration: 0.9, ease: 'power3.out' }), ax, ay }));
      const move = (e) => {
        const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
        layers.forEach((l) => { l.x(dx * l.ax); l.y(dy * l.ay); });
      };
      addEventListener('pointermove', move, { passive: true });
      return () => removeEventListener('pointermove', move);
    });

    /* faixa: acelera e muda de sentido conforme a rolagem */
    const loop = gsap.to('.marquee__track', { xPercent: -50, duration: 26, ease: 'none', repeat: -1, paused: true });
    loop.totalTime(loop.duration() * 100); // folga para poder rodar ao contrário
    const settle = gsap.quickTo(loop, 'timeScale', { duration: 0.8, ease: 'power2.out' });
    ScrollTrigger.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onToggle: (st) => loop.paused(!st.isActive),
      onUpdate: (st) => {
        const speed = gsap.utils.clamp(-5, 5, st.getVelocity() / 260);
        loop.timeScale(st.direction + speed);
        settle(st.direction);
      },
    });

    /* sobre: as linhas chegam espalhadas e se organizam */
    const lines = $$('.about__line');
    const scattered = [{ x: 0.42, wdth: 50 }, { x: -0.3, wdth: 135 }, { x: 0.34, wdth: 50 }];
    const compose = (tl, stretch) => {
      lines.forEach((line, i) => {
        const from = { x: () => scattered[i].x * innerWidth * (stretch ? 1 : 0.5) };
        const to = { x: 0, ease: 'power2.out', duration: 1 };
        if (stretch) { from.fontVariationSettings = `"wdth" ${scattered[i].wdth}`; to.fontVariationSettings = '"wdth" 82'; }
        tl.fromTo(line, from, to, i * 0.08);
      });
      return tl.fromTo('.about__mark', { rotation: -180, scale: 0.4 }, { rotation: 0, scale: 1, ease: 'none', duration: 1.16 }, 0);
    };
    mm.add(wide, () => {
      const tl = compose(gsap.timeline({ scrollTrigger: { trigger: '.about__stage', start: 'center center', end: '+=90%', pin: true, refreshPriority: 3, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } }), true);
      tl.to({}, { duration: 0.25 });
      anchors.set('#sobre', () => tl.scrollTrigger.end - 4);
      return () => anchors.delete('#sobre');
    });
    mm.add(narrow, () => { compose(gsap.timeline({ scrollTrigger: scrub('.about__stage', 'top 85%', 'center 45%') }), false); });

    gsap.fromTo('.about__frame', { clipPath: 'inset(22% 18% 22% 18%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: scrub('.about__photo', 'top 95%', 'top 40%') });
    gsap.fromTo('.about__frame img', { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: scrub('.about__photo') });
    gsap.timeline({ scrollTrigger: { trigger: '.route', start: 'top 92%', end: 'bottom 60%', scrub: 0.6 } })
      .fromTo('.route__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 1 })
      .from('.route__end', { scale: 0.3, opacity: 0, transformOrigin: 'center', duration: 0.2 });
    $$('.process__list li').forEach((li) => {
      gsap.fromTo(li, { '--draw': 0 }, { '--draw': 1, ease: 'none', scrollTrigger: scrub(li, 'top 96%', 'top 62%') });
      gsap.fromTo($('strong', li), { '--wdth': 55 }, { '--wdth': 112, ease: 'none', scrollTrigger: scrub(li, 'top bottom', 'top 45%') });
    });

    /* elementos que flutuam em outra velocidade */
    mm.add('(min-width: 900px)', () => {
      $$('[data-speed]').forEach((el) => {
        const move = Number(el.dataset.speed);
        gsap.fromTo(el, { y: -move }, { y: move, ease: 'none', scrollTrigger: scrub(el.parentElement) });
      });
    });

    /* projetos */
    $$('.piece').forEach((piece) => {
      const media = $('.piece__media', piece);
      const title = $('.piece__title', piece);
      const full = piece.classList.contains('piece--full');
      const from = full ? 'inset(0% 24% 0% 24%)'
        : piece.classList.contains('piece--left') ? 'inset(0% 100% 0% 0%)'
          : piece.classList.contains('piece--right') ? 'inset(0% 0% 0% 100%)' : 'inset(100% 0% 0% 0%)';
      gsap.fromTo(media, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', ease: full ? 'none' : 'power2.out', scrollTrigger: scrub(media, 'top 92%', full ? 'top 15%' : 'top 35%') });
      gsap.fromTo($('img', media), { scale: full ? 1.32 : 1.18, yPercent: -4 }, { scale: 1.04, yPercent: 2, ease: 'none', scrollTrigger: scrub(media, 'top bottom', 'bottom 25%') });
      gsap.fromTo(title, { '--wdth': 50 }, { '--wdth': piece.classList.contains('piece--type') ? 68 : 78, ease: 'none', scrollTrigger: scrub(title, 'top bottom', 'top 35%') });
      mm.add('(min-width: 900px)', () => {
        const drift = piece.classList.contains('piece--left') ? 1 : -1;
        if (!piece.classList.contains('piece--right')) gsap.fromTo(title, { x: -28 * drift }, { x: 28 * drift, ease: 'none', scrollTrigger: scrub(piece) });
      });
      gsap.from($$('.piece__meta > div', piece), { x: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: $('.piece__meta', piece), start: 'top 90%', once: true } });
    });
    gsap.from('.rows li', { xPercent: -4, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: '.rows', start: 'top 84%', once: true } });

    /* mentiliza: a esfera abre até ocupar a largura; cada tela recua quando a próxima a cobre */
    gsap.fromTo('.mz__hero img', { clipPath: 'inset(12% 22% 12% 22%)', scale: 1.08 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none', scrollTrigger: scrub('.mz__hero', 'top 90%', 'center 55%') });
    mm.add('(min-width: 900px) and (min-height: 600px)', () => {
      const cards = $$('.mz__card');
      cards.slice(0, -1).forEach((card, i) => {
        gsap.to(card, { scale: 0.94 + i * 0.012, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 20%', scrub: true } });
      });
    });

    /* prospect: a estrela se monta em fatias */
    const shards = buildShards($('.star'), 11);
    const assemble = (tl) => {
      shards.forEach(({ node, angle }, i) => {
        const reach = 150 + (i % 3) * 70;
        // origem fixada antes: sem isso o GSAP compensa a troca de origem e as fatias não se encontram
        gsap.set(node, { svgOrigin: '116 135', smoothOrigin: false });
        tl.fromTo(node, { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, rotation: (i % 2 ? 1 : -1) * (70 + i * 9), opacity: 0.35 },
          { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1, ease: 'power3.inOut' }, i * 0.03);
      });
      return tl
        .fromTo('.star', { fill: '#7c3aed' }, { fill: '#f5f4f7', duration: 0.35 }, 0.95)
        .fromTo('.prospect__word', { '--wdth': 50, autoAlpha: 0, y: 40 }, { '--wdth': 120, autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 0.8)
        .fromTo('.prospect__motto', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 1.25);
    };
    mm.add(wide, () => {
      const tl = assemble(gsap.timeline({ scrollTrigger: { trigger: '.prospect__stage', start: 'top top', end: '+=120%', pin: true, refreshPriority: 2, scrub: 0.8, anticipatePin: 1 } }));
      tl.to({}, { duration: 0.35 });
      anchors.set('#prospect', () => { const { start, end } = tl.scrollTrigger; return start + (end - start) * 0.92; });
      return () => anchors.delete('#prospect');
    });
    mm.add(narrow, () => { assemble(gsap.timeline({ scrollTrigger: { trigger: '.prospect__stage', start: 'top 75%', end: 'center 45%', scrub: 0.6 } })); });

    $$('.services li').forEach((li) => {
      gsap.fromTo(li, { '--wdth': 50, color: '#7c3aed' }, { '--wdth': 78, color: '#f5f4f7', ease: 'none', scrollTrigger: scrub(li, 'top 96%', 'top 58%') });
    });
    gsap.fromTo('.prospect__shot', { clipPath: 'inset(8% 22% 8% 22%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: scrub('.prospect__shot', 'top bottom', 'center 55%') });
    gsap.fromTo('.prospect__shot img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: scrub('.prospect__shot', 'top bottom', 'center 55%') });

    /* stack: as camadas se separam e acendem uma de cada vez */
    mm.add(wide, () => {
      const stack = $('.stack');
      stack.classList.add('is-pinned');
      const slabs = $$('.slab');
      const layers = $$('.layer');
      let active = 0;
      const select = (n) => {
        if (n === active) return;
        active = n;
        layers.forEach((l, i) => l.classList.toggle('is-active', i === n));
        slabs.forEach((s, i) => {
          s.classList.toggle('is-active', i === n);
          gsap.to(s, { x: i === n ? 34 : 0, y: i === n ? -34 : 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
        });
      };
      gsap.set(slabs[0], { x: 34, y: -34 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.stack__pin', start: 'top top', end: '+=290%', pin: true, refreshPriority: 1, scrub: 0.8, anticipatePin: 1, onUpdate: (st) => select(Math.min(layers.length - 1, Math.floor(st.progress * layers.length))) },
      });
      const middle = (slabs.length - 1) / 2; // a primeira camada fica em cima
      slabs.forEach((s, i) => tl.fromTo(s, { z: (middle - i) * 22 }, { z: (middle - i) * 105, duration: 0.3, ease: 'power2.inOut' }, 0));
      tl.fromTo('.stack__iso', { rotationZ: -52, rotationX: 57 }, { rotationZ: -32, rotationX: 57, duration: 1, ease: 'none' }, 0);
      return () => {
        stack.classList.remove('is-pinned');
        layers.forEach((l, i) => l.classList.toggle('is-active', i === 0));
        slabs.forEach((s, i) => s.classList.toggle('is-active', i === 0));
      };
    });

    /* trajetória */
    gsap.fromTo('.timeline', { '--draw': 0 }, { '--draw': 1, ease: 'none', scrollTrigger: scrub('.timeline', 'top 70%', 'bottom 70%') });
    const year = $('.path__year span');
    const showYear = (value) => {
      if (year.textContent === value) return;
      year.textContent = value;
      gsap.fromTo(year, { yPercent: value === '2026' ? 100 : -100 }, { yPercent: 0, duration: 0.6, ease: 'expo.out', overwrite: true });
    };
    $$('.timeline li').forEach((li) => {
      gsap.from(li.children, { y: 36, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: li, start: 'top 82%', once: true } });
      ScrollTrigger.create({ trigger: li, start: 'top 55%', end: 'bottom 55%', onToggle: (st) => st.isActive && showYear(li.dataset.year) });
    });

    /* certificados */
    const certs = $('.certs');
    mm.add('(min-width: 900px) and (hover: hover)', () => {
      certs.classList.add('is-scrolling');
      const moves = $$('.certs__row').map((row, i) => {
        const travel = () => Math.max(0, row.scrollWidth - innerWidth);
        return gsap.fromTo(row, { x: () => (i % 2 ? -travel() : 0) }, {
          x: () => (i % 2 ? 0 : -travel()), ease: 'none',
          scrollTrigger: { trigger: '.certs__rows', start: 'top 90%', end: 'bottom 20%', scrub: 0.5, invalidateOnRefresh: true },
        });
      });
      // um certificado focado pelo teclado precisa estar dentro da tela
      const onFocus = (e) => {
        if (!certs.classList.contains('is-scrolling') || !e.target.matches('.cert:focus-visible')) return;
        moves.forEach((t) => { t.scrollTrigger.kill(); t.kill(); });
        certs.classList.remove('is-scrolling');
        gsap.set('.certs__row', { clearProps: 'transform' });
        ScrollTrigger.refresh();
        e.target.scrollIntoView({ block: 'center' });
      };
      certs.addEventListener('focusin', onFocus);
      return () => { certs.removeEventListener('focusin', onFocus); certs.classList.remove('is-scrolling'); };
    });
    mm.add('(max-width: 899px), (hover: none)', () => {
      certs.classList.add('is-swipe');
      return () => certs.classList.remove('is-swipe');
    });
    const count = $('.certs__count');
    const counter = { n: 0 };
    count.textContent = '0';
    gsap.to(counter, { n: 26, duration: 1.4, ease: 'power3.out', onUpdate: () => { count.textContent = Math.round(counter.n); }, scrollTrigger: { trigger: count, start: 'top 88%', once: true } });

    /* contato e rodapé */
    gsap.from('.contact__title .elastic__line > span', { yPercent: 70, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.03, scrollTrigger: { trigger: '.contact__title', start: 'top 82%', once: true } });
    gsap.fromTo('.contact__cta', { scale: 0.6, rotation: -35 }, { scale: 1, rotation: 0, ease: 'none', scrollTrigger: scrub('.contact__body', 'top bottom', 'center 65%') });
    gsap.from('.contact__list li', { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.9, ease: 'power3.inOut', stagger: 0.1, clearProps: 'clipPath', scrollTrigger: { trigger: '.contact__list', start: 'top 92%', once: true } });
    gsap.from('.foot__mark', { rotation: -120, duration: 1.2, ease: 'expo.out', transformOrigin: '50% 50%', scrollTrigger: { trigger: '.foot', start: 'top 98%', once: true } });
  }

  /* textos revelados linha por linha */
  function revealLines() {
    if (!window.SplitText) return;
    $$('[data-lines]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'none', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, { yPercent: 112, duration: 0.95, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
      });
    });
  }

  /* recorta a estrela da Prospect em fatias a partir do centro */
  function buildShards(svg, total) {
    const NS = 'http://www.w3.org/2000/svg';
    const original = $('.star__path', svg);
    const cx = 116, cy = 135, radius = 320;
    const defs = svg.appendChild(document.createElementNS(NS, 'defs'));
    const shards = [];
    for (let i = 0; i < total; i++) {
      const from = (i / total) * Math.PI * 2 - 0.006;
      const to = ((i + 1) / total) * Math.PI * 2 + 0.006;
      const point = (a) => `${cx + Math.cos(a) * radius},${cy + Math.sin(a) * radius}`;
      const clip = defs.appendChild(document.createElementNS(NS, 'clipPath'));
      clip.id = `shard-${i}`;
      const poly = clip.appendChild(document.createElementNS(NS, 'polygon'));
      poly.setAttribute('points', `${cx},${cy} ${point(from)} ${point((from + to) / 2)} ${point(to)}`);
      const group = svg.appendChild(document.createElementNS(NS, 'g'));
      const inner = group.appendChild(document.createElementNS(NS, 'g'));
      inner.setAttribute('clip-path', `url(#shard-${i})`);
      inner.appendChild(original.cloneNode(true)).removeAttribute('class');
      shards.push({ node: group, angle: (from + to) / 2 });
    }
    original.remove();
    return shards;
  }

  /* ------------------------------------------------------------------
     Início: espera a fonte para medir o texto corretamente
  ------------------------------------------------------------------ */
  fillSite();
  window.UI.hoverButtons();
  window.UI.rollText('.bar__nav a, .link');
  window.UI.viewer($('.viewer'), '.cert', (open) => {
    root.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  window.UI.spotlight('.mz__card, .timeline li, .process__list li');
  window.UI.languages($('.lang'), () => currentSection);
  placePill = window.UI.slideTabs($('.bar__nav'));
  const portrait = window.Portrait?.init($('.portrait'), { animate });
  window.Spider?.init({ portrait, animate });
  window.UI.stepper('.process__list li');

  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('800 100px Anybody'), document.fonts.load('400 16px "Hanken Grotesk"'), document.fonts.load('italic 400 24px "Instrument Serif"')]).then(() => document.fonts.ready),
    new Promise((resolve) => setTimeout(resolve, 1800)),
  ]).catch(() => {});

  fontsReady.then(() => {
    if (animate) {
      gsap.registerPlugin(ScrollTrigger);
      if (window.SplitText) gsap.registerPlugin(SplitText);
      ScrollTrigger.config({ ignoreMobileResize: true });
      ScrollTrigger.clearScrollMemory('manual');
      if (window.Lenis) {
        lenis = new Lenis({ lerp: 0.11 });
        window.__lenis = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      }
    }

    const masthead = elasticType($('.masthead__type'), mastheadHeight);
    const contact = elasticType($('.contact__title'), contactHeight);
    const signature = elasticType($('.foot__name'), () => innerHeight * 0.3);
    fitAbout();

    if (animate) {
      const headline = $('.hero__headline');
      const split = window.SplitText ? SplitText.create(headline, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'none' }) : null;
      if (!split) headline.classList.add('is-whole');
      window.Cursor?.init();
      intro(masthead, split);
      scenes();
      revealLines();
      window.FX?.init(gsap.matchMedia());
      // a ordem de criação define o cálculo das seções fixadas
      ScrollTrigger.sort();
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      addEventListener('load', () => ScrollTrigger.refresh());
    }

    // refaz o encaixe só quando a largura muda (a barra do navegador no celular altera a altura)
    let lastWidth = innerWidth, timer;
    addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (innerWidth === lastWidth && matchMedia('(pointer: coarse)').matches) return;
        lastWidth = innerWidth;
        masthead.fit();
        contact.fit();
        signature.fit();
        fitAbout();
        if (animate) ScrollTrigger.refresh();
      }, 160);
    });

    // depois de trocar de idioma, volta para a seção em que a pessoa estava
    let switched = '';
    try { switched = sessionStorage.getItem('lang-switch') || ''; sessionStorage.removeItem('lang-switch'); } catch { /* sem armazenamento */ }
    const target = switched || location.hash;
    if (!target) scrollTo(0, 0);
    if (target && target !== '#topo' && $(target)) {
      setTimeout(() => {
        const y = anchors.get(target)?.() ?? $(target).getBoundingClientRect().top + scrollY;
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
      }, 250);
    }
    paintChrome();
  });
})();
