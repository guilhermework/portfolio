/* Abertura em três atos, desenhada em um único canvas:
   1. "olá" em várias línguas, em letras gigantes com ecos vazados;
   2. o nome se monta letra por letra;
   3. as letras viram janelas e a câmera atravessa o "I" até a página.
   Tudo é calculado a partir do tempo, então pular é só avançar o relógio. */
window.Intro = (() => {
  'use strict';

  const INK = '#08080a', PAPER = '#f5f4f7', PURPLE = '#7c3aed', LILAC = '#a78bfa';
  const NAME = 'GUILHERME', SURNAME = 'DUARTE';
  const PIVOT = 2; // o "I": uma barra cheia, que ao crescer ocupa a tela inteira
  const GREETINGS = [
    ['Olá', 'Português'], ['Hello', 'English'], ['Hola', 'Español'], ['Bonjour', 'Français'], ['Ciao', 'Italiano'],
    ['こんにちは', '日本語'], ['안녕하세요', '한국어'], ['مرحبا', 'العربية'],
  ];

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const span = (t, from, to) => clamp((t - from) / (to - from));
  const outExpo = (v) => (v >= 1 ? 1 : 1 - 2 ** (-10 * v));
  const outQuart = (v) => 1 - (1 - v) ** 4;
  const inOut = (v) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);

  /* devolve em quantos segundos a página deve começar a se montar (0 = sem abertura) */
  function play(timeline) {
    const overlay = document.querySelector('.hello');
    if (!overlay || getComputedStyle(overlay).display === 'none') return 0;
    const canvas = overlay.querySelector('canvas');
    const button = overlay.querySelector('.hello__skip');
    const ctx = canvas.getContext('2d');
    if (!ctx) { overlay.style.display = 'none'; return 0; }

    // a língua do visitante fecha a primeira parte
    const mine = window.I18N.LANGS[window.I18N.lang];
    const list = [...GREETINGS.filter(([word]) => word !== mine.hello), [mine.hello, mine.name]];
    const words = [];
    let clock = 0.3;
    list.forEach((entry, i) => {
      const length = i === 0 ? 0.36 : i === list.length - 1 ? 0.5 : 0.2;
      words.push({ word: entry[0], language: entry[1], from: clock, to: clock + length });
      clock += length;
    });
    const nameAt = clock;              // segundo ato
    const portalAt = nameAt + 1.15;    // terceiro ato
    const end = portalAt + 1.25;

    let W = 0, H = 0;
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const font = (size, weight = 900) => `${weight} ${size}px Anybody, system-ui, sans-serif`;
    function fitted(text, wanted, room) {
      ctx.font = font(wanted);
      const width = ctx.measureText(text).width;
      return width > room ? (wanted * room) / width : wanted;
    }

    /* cópias vazadas acima e abaixo da palavra */
    function echoes(text, x, y, size, spread, strength) {
      if (spread <= 0.01 || strength <= 0.01) return;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = PURPLE;
      const rows = Math.min(6, Math.ceil(H / (size * 1.1)));
      for (let i = 1; i <= rows; i++) {
        ctx.globalAlpha = strength * (1 - (i - 1) / rows);
        const offset = i * size * 0.86 * spread;
        const drift = Math.sin(i * 1.3 + spread * 3) * size * 0.12 * spread;
        ctx.strokeText(text, x + drift, y - offset);
        ctx.strokeText(text, x - drift, y + offset);
      }
      ctx.globalAlpha = 1;
    }

    /* círculo que se abre a cada saudação: marca o ritmo sem piscar a tela */
    function ripple(v) {
      if (v <= 0 || v >= 1) return;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, outQuart(v) * Math.hypot(W, H) * 0.55, 0, Math.PI * 2);
      ctx.strokeStyle = PURPLE;
      ctx.globalAlpha = (1 - v) * 0.5;
      ctx.lineWidth = 2 + (1 - v) * 10;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    function greeting(t) {
      const current = words.find((w) => t >= w.from && t < w.to);
      if (!current) return;
      const last = current === words[words.length - 1];
      const enter = outExpo(span(t, current.from, current.from + (last ? 0.34 : 0.18)));
      const size = fitted(current.word, Math.min(W * 0.24, H * 0.34), W * 0.84);
      ripple(span(t, current.from, current.from + 0.55));
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.font = font(size);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // chega esticada e se assenta
      ctx.scale(1 + (1 - enter) * 0.5, 0.6 + enter * 0.4);
      echoes(current.word, 0, 0, size, enter, 0.55);
      ctx.fillStyle = PAPER;
      ctx.fillText(current.word, 0, (1 - enter) * size * 0.35);
      ctx.restore();
      ctx.font = `italic 400 ${Math.max(18, Math.min(W * 0.022, 30))}px "Instrument Serif", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = LILAC;
      ctx.globalAlpha = enter;
      ctx.fillText(current.language, W / 2, H / 2 + size * 0.78);
      ctx.globalAlpha = 1;
    }

    /* posições do nome gigante, usadas no segundo e no terceiro ato */
    function layout() {
      const size = fitted(NAME, Math.min(W * 0.2, H * 0.42), W * 0.9);
      ctx.font = font(size);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const width = ctx.measureText(NAME).width;
      const left = (W - width) / 2;
      const base = H / 2 + size * 0.36;
      const letters = [...NAME].map((ch, i) => ({ ch, x: left + ctx.measureText(NAME.slice(0, i)).width }));
      const bar = ctx.measureText(NAME[PIVOT]);
      const pivot = {
        left: letters[PIVOT].x - bar.actualBoundingBoxLeft, right: letters[PIVOT].x + bar.actualBoundingBoxRight,
        top: base - bar.actualBoundingBoxAscent, bottom: base,
      };
      return { size, width, left, base, letters, pivot };
    }

    function name(t) {
      const { size, width, left, base, letters } = layout();
      const settle = outExpo(span(t, nameAt, nameAt + 0.9));
      echoes(NAME, left, base, size, 1 - settle, 0.7);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, base - size * 0.98, W, size * 1.04); // máscara: as letras sobem de dentro da linha
      ctx.clip();
      ctx.fillStyle = PAPER;
      letters.forEach(({ ch, x }, i) => {
        const p = outExpo(span(t, nameAt + i * 0.045, nameAt + i * 0.045 + 0.6));
        ctx.save();
        ctx.translate(x, base + (1 - p) * size * 1.15);
        ctx.transform(1, 0, (1 - p) * -0.45, 1, 0, 0); // inclinada ao subir
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      });
      ctx.restore();
      // sobrenome espalhado de ponta a ponta
      const reveal = span(t, nameAt + 0.45, nameAt + 0.95);
      ctx.font = font(Math.max(15, size * 0.17), 700);
      ctx.fillStyle = LILAC;
      const gap = (width - ctx.measureText(SURNAME).width) / (SURNAME.length - 1);
      let x = left;
      [...SURNAME].forEach((ch, i) => {
        const p = outQuart(clamp(reveal * 1.6 - i * 0.1));
        ctx.globalAlpha = p;
        ctx.fillText(ch, x, base + size * 0.3 + (1 - p) * 24);
        x += ctx.measureText(ch).width + gap;
      });
      ctx.globalAlpha = 1;
    }

    /* o nome vira janela e cresce em direção à barra do "I" */
    function portal(t) {
      const { size, base, letters, pivot } = layout();
      const open = span(t, portalAt, portalAt + 0.3);
      const zoom = inOut(span(t, portalAt + 0.1, end));
      const px = (pivot.left + pivot.right) / 2, py = (pivot.top + pivot.bottom) / 2;
      const target = 1.35 * Math.max(W / (pivot.right - pivot.left), H / (pivot.bottom - pivot.top));
      const scale = target ** zoom; // crescimento exponencial parece velocidade constante
      const x = px + (W / 2 - px) * zoom, y = py + (H / 2 - py) * zoom;

      const draw = () => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.translate(-px, -py);
        ctx.font = font(size);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        letters.forEach((l) => ctx.fillText(l.ch, l.x, base));
        if (scale > 6) ctx.fillRect(pivot.left, pivot.top, pivot.right - pivot.left, pivot.bottom - pivot.top);
        ctx.restore();
      };
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = open;
      ctx.fillStyle = '#000';
      draw();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1 - open;
      ctx.fillStyle = PAPER;
      if (open < 1) draw();
      // contorno roxo acompanha a janela enquanto ela se abre
      ctx.globalAlpha = (1 - zoom) * open;
      ctx.save();
      ctx.translate(x, y); ctx.scale(scale, scale); ctx.translate(-px, -py);
      ctx.font = font(size);
      ctx.strokeStyle = PURPLE;
      ctx.lineWidth = 3 / scale;
      letters.forEach((l) => ctx.strokeText(l.ch, l.x, base));
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function chrome(t) {
      const fade = 1 - span(t, portalAt, portalAt + 0.25);
      if (fade <= 0) return;
      const progress = inOut(span(t, 0, portalAt));
      const pad = Math.max(20, W * 0.045);
      ctx.globalAlpha = fade;
      ctx.fillStyle = PURPLE;
      ctx.fillRect(0, H - 5, W * progress, 5);
      ctx.font = font(Math.max(40, Math.min(W * 0.075, H * 0.13)), 800);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = PAPER;
      ctx.fillText(String(Math.round(progress * 100)).padStart(3, '0'), pad, H - pad);
      ctx.globalAlpha = 1;
    }

    function frame(t) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1 - span(t, end - 0.12, end);
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      // linha de abertura
      const line = span(t, 0, 0.34);
      if (line < 1) {
        ctx.fillStyle = PURPLE;
        const w = outQuart(line) * W;
        ctx.fillRect((W - w) / 2, H / 2 - 2, w, 4 * (1 - line) + 1);
      }
      if (t < nameAt) greeting(t);
      else if (t < portalAt) name(t);
      else portal(t);
      chrome(t);
      button.style.visibility = t < portalAt ? '' : 'hidden';
    }

    resize();
    frame(0);
    overlay.style.animation = 'none';
    overlay.style.background = 'transparent'; // a partir daqui o canvas desenha o fundo
    addEventListener('resize', resize);

    const state = { t: 0 };
    window.__lenis?.stop();
    const finish = () => {
      if (overlay.style.display === 'none') return;
      overlay.style.display = 'none';
      removeEventListener('resize', resize);
      removeEventListener('keydown', skip);
      window.__lenis?.start();
    };
    timeline.to(state, { t: end, duration: end, ease: 'none', onUpdate: () => frame(state.t), onComplete: finish }, 0);

    // clique ou tecla pulam direto para a travessia
    function skip() { if (timeline.time() < portalAt) timeline.seek(portalAt, false); }
    overlay.addEventListener('pointerdown', skip);
    addEventListener('keydown', skip);

    // a página começa a se montar antes, para já aparecer através das letras
    return portalAt - 0.35;
  }

  return { play };
})();
