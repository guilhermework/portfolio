(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const animate = hasGsap && !reduced;
  if (!animate) root.classList.remove('motion');

  let lenis = null;
  const anchors = new Map(); // seções que devem abrir já com a animação pronta

  /* ------------------------------------------------------------------
     Barra: menu no celular e cor conforme a seção que está embaixo dela
  ------------------------------------------------------------------ */
  const bar = $('.bar');
  const toggle = $('.bar__toggle');

  function setMenu(open) {
    bar.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fechar' : 'Menu';
    $('main').inert = open;
    root.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  toggle.addEventListener('click', () => setMenu(!bar.classList.contains('is-open')));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bar.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => e.matches && setMenu(false));

  let themeQueued = false;
  function paintBar() {
    themeQueued = false;
    const y = bar.offsetHeight / 2;
    const current = $$('[data-theme]').find((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= y && r.bottom > y;
    });
    if (current) bar.dataset.bar = current.dataset.theme;
  }
  addEventListener('scroll', () => {
    if (!themeQueued) { themeQueued = true; requestAnimationFrame(paintBar); }
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = $(link.getAttribute('href'));
    if (!target) return;
    setMenu(false);
    if (!lenis) return; // sem animação, o navegador cuida da âncora
    e.preventDefault();
    lenis.scrollTo(anchors.get(link.getAttribute('href'))?.() ?? target, { duration: 1.4 });
    history.replaceState(null, '', link.getAttribute('href'));
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* ------------------------------------------------------------------
     Tipografia elástica: o eixo de largura da fonte faz cada linha
     ocupar a tela inteira; a letra perto do ponteiro incha e as vizinhas
     apertam, então a linha mantém o tamanho.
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

    const BASE_WEIGHT = 800;
    const setLine = (l, wdth) => {
      l.line.style.fontVariationSettings = `"wdth" ${wdth}`;
      l.letters.forEach(({ span }) => { span.style.fontVariationSettings = `"wdth" ${wdth}, "wght" ${BASE_WEIGHT}`; });
    };

    function fit() {
      const width = el.clientWidth;
      const portrait = innerWidth < innerHeight;
      const start = portrait ? 66 : 88;
      el.style.fontSize = '100px';
      lines.forEach((l) => { l.line.style.fontSize = ''; setLine(l, start); });
      const sizes = lines.map((l) => (100 * width) / l.line.offsetWidth);
      const byHeight = maxHeight() / (lines.length * 0.91);
      if (portrait) {
        // em tela em pé cada linha ganha o próprio corpo, para a palavra curta crescer
        const total = sizes.reduce((a, b) => a + b, 0) * 0.91;
        const shrink = Math.min(1, maxHeight() / total);
        lines.forEach((l, i) => { l.line.style.fontSize = `${Math.floor(sizes[i] * shrink)}px`; });
        el.style.fontSize = `${Math.floor(Math.min(...sizes) * shrink)}px`;
      } else {
        el.style.fontSize = `${Math.floor(Math.max(40, Math.min(...sizes, byHeight)))}px`;
      }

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
    if (!animate) return fit;

    let pointer = null;
    let visible = true;
    const area = el.closest('section');
    area.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY }; });
    area.addEventListener('pointerleave', () => { pointer = null; });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(el);

    gsap.ticker.add((time) => {
      if (!visible) return;
      const size = parseFloat(el.style.fontSize);
      const sigma = size * 0.55;
      let index = 0;
      // lê todas as posições antes de escrever estilos
      const targets = lines.map((l) => l.letters.map(({ span }) => {
        const i = index++;
        if (pointer) {
          const r = span.getBoundingClientRect();
          const dx = pointer.x - (r.left + r.width / 2);
          const dy = (pointer.y - (r.top + r.height / 2)) * 0.8;
          return Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
        }
        // sem ponteiro: uma onda lenta atravessa o nome
        return Math.pow(Math.max(0, Math.cos(time * 1.5 - i * 0.42)), 8) * 0.8;
      }));

      lines.forEach((l, li) => {
        l.letters.forEach((letter, i) => { letter.f += (targets[li][i] - letter.f) * 0.12; });
        const mean = l.letters.reduce((sum, x) => sum + x.f, 0) / l.letters.length;
        // amplitude limitada pela folga do eixo, senão a linha estoura a tela
        const reach = Math.min(60, (l.base - 50) * 3);
        l.letters.forEach(({ span, f }) => {
          const wdth = Math.min(150, Math.max(50, l.base + (f - mean) * reach));
          const wght = Math.round(BASE_WEIGHT - mean * 200 + f * 200);
          span.style.fontVariationSettings = `"wdth" ${wdth.toFixed(1)}, "wght" ${Math.min(900, wght)}`;
          span.style.color = f > 0.02 ? `color-mix(in srgb, var(--accent) ${Math.round(f * 100)}%, var(--white))` : '';
        });
      });
    });

    return fit;
  }

  const hero = $('.hero');
  const heroHeight = () => {
    const stage = $('.hero__stage');
    const style = getComputedStyle(stage);
    return innerHeight - bar.offsetHeight - $('.hero__floor').offsetHeight
      - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  };

  // o título do contato ocupa o que sobra, para a seção caber inteira na tela
  const contactHeight = () => {
    const section = $('.contact');
    const style = getComputedStyle(section);
    const used = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + 2 * parseFloat(style.rowGap)
      + $('.contact__body').offsetHeight + $('.foot').offsetHeight;
    return Math.max(150, innerHeight - used);
  };

  /* ------------------------------------------------------------------
     Animações de rolagem
  ------------------------------------------------------------------ */
  function intro() {
    const letters = $$('.hero__name .elastic__line > span');
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.curtain', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' }, 0.15)
      .from(letters, { yPercent: 108, duration: 1.1, stagger: 0.035 }, 0.6)
      .from('.hero__floor > *', { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.08, clearProps: 'all' }, 0.95)
      .set('.curtain', { display: 'none' });
  }

  function scrollScenes() {
    const mm = gsap.matchMedia();

    /* abertura: as duas linhas se afastam enquanto o violeta sobe */
    $$('.hero__name .elastic__line').forEach((line, i) => {
      gsap.to(line, {
        xPercent: i ? 14 : -14, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
    });

    /* sobre: a frase acende palavra por palavra */
    const statement = $('.about__statement');
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
    gsap.fromTo(statement.children, { opacity: 0.18 }, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: statement, start: 'top 82%', end: 'bottom 48%', scrub: true },
    });

    gsap.fromTo('.about__frame', { clipPath: 'inset(18% 22% 18% 22% round 24px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none',
      scrollTrigger: { trigger: '.about__photo', start: 'top 92%', end: 'top 35%', scrub: true },
    });
    gsap.fromTo('.about__frame img', { scale: 1.3, yPercent: -6 }, {
      scale: 1.06, yPercent: 3, ease: 'none',
      scrollTrigger: { trigger: '.about__photo', start: 'top bottom', end: 'bottom top', scrub: true },
    });

    const routeTl = gsap.timeline({ scrollTrigger: { trigger: '.route', start: 'top 90%', end: 'bottom 55%', scrub: 0.6 } });
    routeTl.fromTo('.route__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 1 })
      .from('.route__end', { scale: 0.4, opacity: 0, transformOrigin: 'center', duration: 0.2, ease: 'back.out(3)' });

    /* projetos */
    const work = $('.work');
    const track = $('.work__track');
    const projects = $$('.proj');

    mm.add('(min-width: 900px) and (min-height: 620px)', () => {
      work.classList.add('is-horizontal');
      const pin = $('.work__pin');
      const bar2 = $('.work__progress span');
      const distance = () => track.scrollWidth - pin.clientWidth;
      const slide = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top', end: () => `+=${distance()}`,
          pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (st) => { bar2.style.transform = `scaleX(${st.progress})`; },
        },
      });

      projects.forEach((p) => {
        // a captura entra em violeta e ganha as cores reais ao chegar no centro
        gsap.fromTo($('.proj__tint', p), { clipPath: 'inset(0% 0% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 100%)', ease: 'none',
          scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 70%', end: 'left 18%', scrub: true },
        });
        gsap.fromTo($('img', p), { scale: 1.08, xPercent: 3.5 }, {
          scale: 1.08, xPercent: -3.5, ease: 'none',
          scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
        });
        gsap.fromTo($('h3', p), { fontVariationSettings: '"wdth" 55' }, {
          fontVariationSettings: '"wdth" 112', ease: 'none',
          scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 90%', end: 'left 25%', scrub: true },
        });
      });

      // navegação por teclado: leva a rolagem até o projeto focado
      const onFocus = (e) => {
        const panel = e.target.closest('.proj');
        if (!panel || !e.target.matches(':focus-visible')) return;
        const offset = Math.min(distance(), Math.max(0, panel.offsetLeft - (pin.clientWidth - panel.offsetWidth) / 2));
        const y = slide.scrollTrigger.start + offset;
        if (lenis) lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y);
      };
      track.addEventListener('focusin', onFocus);

      return () => {
        track.removeEventListener('focusin', onFocus);
        work.classList.remove('is-horizontal');
      };
    });

    mm.add('(max-width: 899px), (max-height: 619px)', () => {
      projects.forEach((p) => {
        gsap.fromTo($('.proj__tint', p), { clipPath: 'inset(0% 0% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 100%)', ease: 'none',
          scrollTrigger: { trigger: p, start: 'top 75%', end: 'top 30%', scrub: true },
        });
      });
    });

    /* mais código */
    gsap.from('.rows li', {
      xPercent: -4, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07,
      scrollTrigger: { trigger: '.rows', start: 'top 82%', once: true },
    });

    /* prospect: a estrela se monta em pedaços */
    const shards = buildShards($('.star'), 11);
    const word = $('.prospect__word');
    const starTl = gsap.timeline({
      scrollTrigger: { trigger: '.prospect__stage', start: 'top top', end: '+=130%', pin: true, scrub: 0.8, anticipatePin: 1 },
    });
    shards.forEach(({ node, angle }, i) => {
      const reach = 150 + (i % 3) * 70;
      // origem fixada antes: sem isso o GSAP compensa a troca de origem e as fatias não se encontram
      gsap.set(node, { svgOrigin: '116 135', smoothOrigin: false });
      starTl.fromTo(node,
        { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, rotation: (i % 2 ? 1 : -1) * (70 + i * 9), opacity: 0.4 },
        { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1, ease: 'power3.inOut' }, i * 0.03);
    });
    starTl
      .fromTo('.star', { fill: '#6a1fe0' }, { fill: '#000000', duration: 0.35 }, 0.95)
      .fromTo(word, { '--wdth': 50, autoAlpha: 0, y: 40 }, { '--wdth': 120, autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 0.8)
      .fromTo('.prospect__motto', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 1.25)
      .to({}, { duration: 0.35 });
    anchors.set('#prospect', () => {
      const { start, end } = starTl.scrollTrigger;
      return start + (end - start) * 0.92;
    });

    $$('.services li').forEach((li) => {
      gsap.fromTo(li, { fontVariationSettings: '"wdth" 50', color: '#6a1fe0' }, {
        fontVariationSettings: '"wdth" 75', color: '#000000', ease: 'none',
        scrollTrigger: { trigger: li, start: 'top 95%', end: 'top 55%', scrub: true },
      });
    });
    gsap.fromTo('.prospect__shot', { scale: 0.82 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.prospect__shot', start: 'top bottom', end: 'center center', scrub: true },
    });

    /* stack: as camadas se separam e acendem uma de cada vez */
    mm.add('(min-width: 900px) and (min-height: 560px)', () => {
      const stack = $('.stack');
      stack.classList.add('is-pinned');
      const slabs = $$('.slab');
      const layers = $$('.layer');
      let active = 0;
      const select = (n) => {
        if (n === active) return;
        active = n;
        layers.forEach((l, i) => l.classList.toggle('is-active', i === n));
        slabs.forEach((s, i) => s.classList.toggle('is-active', i === n));
        slabs.forEach((s, i) => gsap.to(s, { x: i === n ? 34 : 0, y: i === n ? -34 : 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }));
      };
      gsap.set(slabs[0], { x: 34, y: -34 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.stack__pin', start: 'top top', end: '+=240%', pin: true, scrub: 0.8, anticipatePin: 1,
          onUpdate: (st) => select(Math.min(2, Math.floor(st.progress * 3))),
        },
      });
      // a primeira camada (Interface) fica em cima
      slabs.forEach((s, i) => {
        tl.fromTo(s, { z: (1 - i) * 26 }, { z: (1 - i) * 150, duration: 0.3, ease: 'power2.inOut' }, 0);
      });
      tl.fromTo('.stack__iso', { rotationZ: -52, rotationX: 57 }, { rotationZ: -32, rotationX: 57, duration: 1, ease: 'none' }, 0);

      return () => {
        stack.classList.remove('is-pinned');
        layers.forEach((l, i) => l.classList.toggle('is-active', i === 0));
        slabs.forEach((s, i) => s.classList.toggle('is-active', i === 0));
      };
    });

    /* certificados */
    const certs = $('.certs');
    certs.classList.add('is-scrolling');
    $$('.certs__row').forEach((row, i) => {
      const travel = () => Math.max(0, Math.min(row.scrollWidth - innerWidth, innerWidth * 1.15));
      gsap.fromTo(row, { x: () => (i % 2 ? -travel() : 0) }, {
        x: () => (i % 2 ? 0 : -travel()), ease: 'none',
        scrollTrigger: { trigger: '.certs__rows', start: 'top bottom', end: 'bottom top', scrub: 0.5, invalidateOnRefresh: true },
      });
      // link focado pelo teclado precisa estar dentro da tela
      row.addEventListener('focusin', (e) => {
        if (!e.target.matches(':focus-visible')) return;
        certs.classList.remove('is-scrolling');
        gsap.set('.certs__row', { clearProps: 'transform' });
        ScrollTrigger.getAll().filter((st) => st.trigger === $('.certs__rows')).forEach((st) => st.kill());
        ScrollTrigger.refresh();
        e.target.scrollIntoView({ block: 'center' });
      });
    });

    const count = $('.certs__count');
    const counter = { n: 0 };
    gsap.to(counter, {
      n: 26, duration: 1.4, ease: 'power3.out',
      onUpdate: () => { count.textContent = Math.round(counter.n); },
      scrollTrigger: { trigger: count, start: 'top 85%', once: true },
    });
    count.textContent = '0';

    /* contato: o violeta abre até ocupar a tela */
    gsap.fromTo('.contact', { clipPath: 'inset(0% 7% 0% 7% round 48px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 20%', scrub: true },
    });
    gsap.from('.contact__title .elastic__line > span', {
      yPercent: 60, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.03,
      scrollTrigger: { trigger: '.contact__title', start: 'top 80%', once: true },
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
      const path = inner.appendChild(original.cloneNode(true));
      path.removeAttribute('class');
      shards.push({ node: group, angle: (from + to) / 2 });
    }
    original.remove();
    return shards;
  }

  /* ------------------------------------------------------------------
     Início: espera a fonte para medir o texto corretamente
  ------------------------------------------------------------------ */
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('800 100px Anybody'), document.fonts.load('400 16px "Hanken Grotesk"')]),
    new Promise((resolve) => setTimeout(resolve, 2200)),
  ]).catch(() => {});

  fontsReady.then(() => {
    if (animate) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      if (window.Lenis) {
        lenis = new Lenis({ lerp: 0.11 });
        window.__lenis = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      }
    }

    const fitters = [
      elasticType($('.hero__name'), heroHeight),
      elasticType($('.contact__title'), contactHeight),
    ];

    if (animate) {
      intro();
      scrollScenes();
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
        fitters.forEach((fit) => fit());
        if (animate) ScrollTrigger.refresh();
      }, 160);
    });

    if (location.hash && $(location.hash)) {
      requestAnimationFrame(() => $(location.hash).scrollIntoView());
    }
    paintBar();
  });
})();
