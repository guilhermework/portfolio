/* Peças de interface recriadas em JavaScript puro a partir de padrões da comunidade 21st.dev:
   menu com marcador deslizante (Slide Tabs),
   botão interativo (Interactive Hover Button), cartão com foco de luz (Spotlight Card)
   e seletor de idioma. */
window.UI = (() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/></svg>';

  /* ---------- menu com marcador que desliza ---------- */
  function slideTabs(nav) {
    const pill = $('.bar__pill', nav);
    const links = $$('a', nav);
    let hovered = null;
    function place() {
      const target = hovered || links.find((a) => a.getAttribute('aria-current') === 'true');
      links.forEach((a) => a.classList.toggle('is-under', a === target));
      pill.style.opacity = target ? '1' : '0';
      if (!target) return;
      pill.style.width = `${target.offsetWidth}px`;
      pill.style.transform = `translateX(${target.offsetLeft}px)`;
    }
    links.forEach((a) => {
      a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = a; place(); } });
      a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { hovered = a; place(); } });
      a.addEventListener('blur', () => { hovered = null; place(); });
    });
    nav.addEventListener('pointerleave', () => { hovered = null; place(); });
    addEventListener('resize', place);
    document.fonts.ready.then(place);
    return place;
  }

  /* ---------- botão: o ponto cresce e o texto dá lugar à seta ---------- */
  function hoverButtons() {
    $$('.btn').forEach((button) => {
      const text = button.textContent.trim();
      button.textContent = '';
      const label = button.appendChild(document.createElement('span'));
      label.className = 'btn__label';
      label.textContent = text;
      const go = button.appendChild(document.createElement('span'));
      go.className = 'btn__go';
      go.setAttribute('aria-hidden', 'true');
      go.textContent = text;
      go.insertAdjacentHTML('beforeend', ARROW);
    });
  }

  /* ---------- foco de luz que acompanha o ponteiro ---------- */
  function spotlight(selector) {
    $$(selector).forEach((card) => {
      card.classList.add('spot');
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = card.getBoundingClientRect();
        // mede na escala do próprio cartão, mesmo quando ele está reduzido na pilha
        card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    });
  }

  /* ---------- seletor de idioma ---------- */
  function languages(root, currentSection) {
    const { lang, LANGS, set } = window.I18N;
    const button = $('.lang__button', root);
    const list = $('.lang__list', root);
    $('.lang__code', root).textContent = lang.toUpperCase();
    Object.entries(LANGS).forEach(([code, info]) => {
      const item = list.appendChild(document.createElement('li'));
      const option = item.appendChild(document.createElement('button'));
      option.type = 'button';
      option.lang = info.html;
      option.textContent = info.name;
      if (code === lang) option.setAttribute('aria-current', 'true');
      option.addEventListener('click', () => { open(false); set(code, currentSection()); });
    });
    function open(value) {
      root.classList.toggle('is-open', value);
      button.setAttribute('aria-expanded', String(value));
    }
    button.addEventListener('click', () => open(!root.classList.contains('is-open')));
    document.addEventListener('click', (e) => { if (!root.contains(e.target)) open(false); });
    root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) open(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('is-open')) { open(false); button.focus(); } });
    addEventListener('scroll', () => open(false), { passive: true });
  }

  /* ---------- links: o texto rola letra por letra ---------- */
  function rollText(selector) {
    $$(selector).forEach((el) => {
      const text = el.textContent.trim();
      if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
      el.textContent = '';
      const roll = el.appendChild(document.createElement('span'));
      roll.className = 'roll';
      roll.setAttribute('aria-hidden', 'true');
      [...text].forEach((ch, i) => {
        const letter = roll.appendChild(document.createElement('span'));
        letter.style.setProperty('--i', i);
        letter.textContent = ch;
      });
    });
  }

  /* ---------- certificados: abre a imagem grande sem sair da página ---------- */
  function viewer(dialog, selector, lock) {
    const cards = $$(selector);
    const image = $('img', dialog);
    let at = 0;
    function show(i) {
      at = (i + cards.length) % cards.length;
      const { full, title, date } = cards[at].dataset;
      image.src = full;
      image.alt = cards[at].querySelector('img').alt;
      $('strong', dialog).textContent = title;
      $('time', dialog).textContent = date;
      $('.viewer__count', dialog).textContent = `${at + 1} / ${cards.length}`;
      $('a', dialog).href = cards[at].href;
    }
    cards.forEach((card, i) => card.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !dialog.showModal) return; // nova aba continua funcionando
      e.preventDefault();
      show(i);
      dialog.showModal();
      dialog.focus(); // o teclado começa na janela, sem destacar um botão
      lock(true);
    }));
    $$('[data-step]', dialog).forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.step))));
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(at + 1);
      if (e.key === 'ArrowLeft') show(at - 1);
    });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => lock(false));
  }

  /* ---------- etapas do processo: cada uma se marca como feita ao passar ---------- */
  function stepper(selector) {
    const steps = $$(selector);
    let queued = false;
    const update = () => {
      queued = false;
      const line = innerHeight * 0.6;
      steps.forEach((step) => step.classList.toggle('is-done', step.getBoundingClientRect().top < line));
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  return { stepper, viewer, slideTabs, hoverButtons, spotlight, languages, rollText };
})();
