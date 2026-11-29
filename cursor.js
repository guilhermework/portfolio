/* Cursor e botões magnéticos. Só em telas com mouse e com animação ligada.
   O cursor do sistema continua visível, exceto sobre áreas com data-cursor,
   onde o rótulo roxo toma o lugar dele. */
window.Cursor = (() => {
  'use strict';

  function init() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<i></i><span></span>';
    document.body.appendChild(cursor);
    document.documentElement.classList.add('has-cursor');

    const label = cursor.querySelector('span');
    const x = gsap.quickTo(cursor, 'x', { duration: 0.32, ease: 'power3.out' });
    const y = gsap.quickTo(cursor, 'y', { duration: 0.32, ease: 'power3.out' });
    let seen = false;
    let last = null;

    function read(target) {
      if (!(target instanceof Element)) return;
      const area = target.closest('[data-cursor]');
      const text = area?.dataset.cursor || '';
      if (text) label.textContent = text;
      cursor.classList.toggle('is-label', !!text);
      cursor.classList.toggle('is-link', !text && !target.closest('.bar__nav, .lang, .btn') && !!target.closest('a, button:not(.portrait)'));
    }

    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!seen) { seen = true; gsap.set(cursor, { x: e.clientX, y: e.clientY }); }
      x(e.clientX); y(e.clientY);
      last = e;
      cursor.classList.add('is-visible');
      read(e.target);
    });
    // ao rolar, o que está sob o ponteiro muda sem o mouse se mover
    addEventListener('scroll', () => { if (last) read(document.elementFromPoint(last.clientX, last.clientY)); }, { passive: true });
    addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));

    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      const my = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        // desconta o deslocamento atual para medir a partir do lugar original
        mx((e.clientX - (r.left + r.width / 2 - gsap.getProperty(el, 'x'))) * 0.28);
        my((e.clientY - (r.top + r.height / 2 - gsap.getProperty(el, 'y'))) * 0.34);
      });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  return { init };
})();
