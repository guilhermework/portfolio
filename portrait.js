/* A transformação do retrato.
   Com o mouse: a segunda foto aparece só por onde o ponteiro passa, como um líquido
   que escorre, se espalha e volta devagar.
   Com toque ou teclado: a foto inteira troca, a partir do ponto tocado.
   Sem WebGL (ou abrindo o arquivo direto do disco): máscara circular em CSS.
   Para trocar as fotos, substitua assets/retrato*.webp e assets/mascara*.webp
   mantendo o mesmo enquadramento. */
window.Portrait = (() => {
  'use strict';

  const MAP_W = 200, MAP_H = 160; // mapa do líquido, na proporção da foto

  const VERTEX = `
    attribute vec2 p;
    varying vec2 vUv;
    void main() { vUv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

  const FRAGMENT = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uA, uB, uMap;
    uniform float uProgress, uTime, uAspect;
    uniform vec2 uOrigin, uTexel;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
    }
    float fbm(vec2 p) { return noise(p) * .6 + noise(p * 2.3) * .28 + noise(p * 5.1) * .12; }

    vec4 split(sampler2D t, vec2 uv, vec2 shift) {
      vec4 c = texture2D(t, uv);
      c.r = texture2D(t, uv + shift).r;
      c.b = texture2D(t, uv - shift).b;
      return c;
    }

    void main() {
      vec2 scale = vec2(uAspect, 1.);
      float n = fbm(vUv * scale * 6. + vec2(0., uTime * .7));

      /* troca inteira (toque e teclado): onda a partir do ponto tocado */
      vec2 delta = (vUv - uOrigin) * scale;
      float dist = length(delta);
      float edge = dist + (n - .5) * .34;
      float reach = length(max(uOrigin, 1. - uOrigin) * scale);
      float front = uProgress * (reach + .5) - .22;
      float waveShown = 1. - smoothstep(front - .025, front + .025, edge);
      float waveBand = exp(-pow((edge - front) / .11, 2.)) * sin(clamp(uProgress, 0., 1.) * 3.14159265);

      /* líquido (mouse): o mapa pintado pelo ponteiro, com borda viva e ondulada */
      float liquidNoise = fbm(vUv * scale * 9. + vec2(uTime * .35, -uTime * .5));
      float m = texture2D(uMap, vUv).r + (liquidNoise - .5) * .32;
      float liquidShown = smoothstep(.36, .44, m);
      float liquidBand = exp(-pow((m - .4) / .07, 2.)) * step(.02, texture2D(uMap, vUv).r);
      vec2 grad = vec2(
        texture2D(uMap, vUv + vec2(uTexel.x, 0.)).r - texture2D(uMap, vUv - vec2(uTexel.x, 0.)).r,
        texture2D(uMap, vUv + vec2(0., uTexel.y)).r - texture2D(uMap, vUv - vec2(0., uTexel.y)).r);

      float shown = max(waveShown, liquidShown);
      float band = max(waveBand, liquidBand);
      vec2 dir = dist > .001 ? delta / dist : vec2(0.);

      vec2 anchor = vec2(.48, .28);
      vec2 uv = anchor + (vUv - anchor) / (1. + .045 * uProgress);
      float slice = hash(vec2(floor(vUv.y * 64.), floor(uTime * 18.))) - .5;
      vec2 push = dir * waveBand * (n - .35) * .07 + vec2(slice * waveBand * .055, 0.)
                - grad * liquidBand * .9 + vec2(0., liquidBand * .006);
      vec2 shift = vec2(band * .012, 0.);

      vec4 color = mix(split(uA, uv + push, shift), split(uB, uv - push * .7, shift), shown);
      color.rgb = mix(color.rgb, vec3(.486, .227, .929) * color.a, clamp(band * band * .8, 0., 1.));
      gl_FragColor = color;
    }`;

  function createRenderer(canvas, images, map) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

    const texture = (unit, source, premultiply) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
        .forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      return tex;
    };
    images.forEach((image, unit) => texture(unit, image, true));
    const mapTexture = texture(2, map, false);

    const uniform = (name) => gl.getUniformLocation(program, name);
    const u = { progress: uniform('uProgress'), time: uniform('uTime'), aspect: uniform('uAspect'), origin: uniform('uOrigin') };
    gl.uniform1i(uniform('uA'), 0);
    gl.uniform1i(uniform('uB'), 1);
    gl.uniform1i(uniform('uMap'), 2);
    gl.uniform2f(uniform('uTexel'), 1.5 / MAP_W, 1.5 / MAP_H);

    return (state, mapChanged) => {
      if (mapChanged) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, mapTexture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(u.progress, state.progress);
      gl.uniform1f(u.time, performance.now() / 1000 % 100);
      gl.uniform1f(u.aspect, canvas.width / Math.max(1, canvas.height));
      gl.uniform2f(u.origin, state.x, state.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  /* mapa de transparência das duas fotos: o efeito só dispara sobre a pessoa */
  function silhouette(images) {
    const w = 140, h = 112;
    const ctx = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
    images.forEach((image) => ctx.drawImage(image, 0, 0, w, h));
    const data = ctx.getImageData(0, 0, w, h).data;
    return (x, y) => x >= 0 && x < 1 && y >= 0 && y < 1 && data[(Math.floor(y * h) * w + Math.floor(x * w)) * 4 + 3] > 90;
  }

  /* o líquido: gotas pintadas no rastro do ponteiro, que se espalham e evaporam */
  function createLiquid() {
    const map = Object.assign(document.createElement('canvas'), { width: MAP_W, height: MAP_H });
    const ctx = map.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, MAP_W, MAP_H);
    let last = null, lastPaint = 0, hovering = false;

    function drop(x, y, radius, strength) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, `rgba(255,255,255,${strength})`);
      g.addColorStop(0.55, `rgba(255,255,255,${strength * 0.55})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    return {
      canvas: map,
      paint(point) {
        const x = point.x * MAP_W, y = point.y * MAP_H;
        const from = last || { x, y };
        const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 4));
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 1; i <= steps; i++) {
          const px = from.x + ((x - from.x) * i) / steps, py = from.y + ((y - from.y) * i) / steps;
          drop(px, py, 15 + Math.random() * 6, 0.16);
          // respingos em volta do rastro
          if (Math.random() < 0.18) drop(px + (Math.random() - 0.5) * 34, py + (Math.random() - 0.5) * 34, 5 + Math.random() * 6, 0.32);
        }
        ctx.globalCompositeOperation = 'source-over';
        last = { x, y };
        lastPaint = performance.now();
      },
      lift() { last = null; },
      hover(value) { hovering = value; if (!value) last = null; },
      /* a cada quadro o líquido escorre um pouco, espalha e evapora */
      step() {
        const idle = performance.now() - lastPaint;
        ctx.globalCompositeOperation = 'source-over';
        ctx.filter = 'blur(0.6px)';
        ctx.drawImage(map, 0, 0.35); // escorre para baixo
        ctx.filter = 'none';
        // parado sobre a foto o líquido fica; fora dela evapora em uns três segundos
        ctx.fillStyle = `rgba(0,0,0,${hovering ? (idle < 2500 ? 0.003 : 0.008) : 0.016})`;
        ctx.fillRect(0, 0, MAP_W, MAP_H);
        return idle < 9000;
      },
      clear() { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, MAP_W, MAP_H); },
    };
  }

  function init(button, { animate }) {
    const images = [...button.querySelectorAll('img')];
    const canvas = button.querySelector('canvas');
    const state = { progress: 0, x: 0.48, y: 0.3 };
    const liquid = createLiquid();
    let on = false;
    let render = null;
    let hit = () => true;
    let pointerType = '';
    let looping = false;

    function loop() {
      if (!render) { looping = false; return; }
      const alive = liquid.step();
      render(state, true);
      if (alive) requestAnimationFrame(loop);
      else { liquid.clear(); render(state, true); looping = false; }
    }
    const wake = () => { if (!looping && render) { looping = true; requestAnimationFrame(loop); } };

    function set(next, point) {
      if (next === on) return;
      on = next;
      if (point) {
        state.x = point.x; state.y = point.y;
        button.style.setProperty('--ox', `${point.x * 100}%`);
        button.style.setProperty('--oy', `${point.y * 100}%`);
      }
      button.setAttribute('aria-pressed', String(on));
      button.classList.toggle('is-on', on);
      button.closest('section').classList.toggle('is-masked', on);
      if (render) {
        gsap.to(state, { progress: on ? 1 : 0, duration: on ? 0.9 : 0.65, ease: 'power2.inOut', overwrite: true, onUpdate: () => render?.(state, false) });
      }
    }

    const locate = (e) => {
      const r = button.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };

    button.addEventListener('pointerdown', (e) => { pointerType = e.pointerType; });
    button.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const point = locate(e);
      const inside = hit(point.x, point.y);
      button.dataset.cursor = inside ? window.I18N.t('revelar') : '';
      if (!render) { set(inside, point); return; } // sem WebGL: troca inteira, como antes
      liquid.hover(true);
      if (inside) { liquid.paint(point); wake(); } else liquid.lift();
    });
    button.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      button.dataset.cursor = '';
      liquid.hover(false);
      if (!render) set(false);
    });
    // toque e teclado trocam a foto inteira; o mouse revela pelo rastro
    button.addEventListener('click', (e) => {
      const keyboard = e.detail === 0;
      if (!keyboard && pointerType === 'mouse') return;
      set(!on, keyboard ? { x: 0.48, y: 0.3 } : locate(e));
    });
    button.addEventListener('blur', () => { if (pointerType !== 'touch') set(false); });

    Promise.all(images.map((image) => image.decode())).then(() => {
      try { hit = silhouette(images); } catch { /* arquivo aberto do disco: a área inteira reage */ }
      if (!animate) return;
      try {
        const draw = createRenderer(canvas, images, liquid.canvas);
        if (!draw) return;
        const resize = () => {
          const dpr = Math.min(devicePixelRatio || 1, 2);
          canvas.width = Math.round(button.clientWidth * dpr);
          canvas.height = Math.round(button.clientHeight * dpr);
          render?.(state, false);
        };
        state.progress = on ? 1 : 0;
        render = draw;
        resize();
        new ResizeObserver(resize).observe(button);
        button.classList.add('is-gl');
        canvas.addEventListener('webglcontextlost', () => { render = null; button.classList.remove('is-gl'); });
      } catch (error) {
        console.info('Retrato sem WebGL, usando a máscara em CSS.', error.message);
      }
    }).catch(() => {});

    return { set };
  }

  return { init };
})();
