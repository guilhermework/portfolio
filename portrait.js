/* A transformação do retrato.
   Com WebGL: a segunda foto se espalha a partir do ponteiro, com borda irregular,
   fatias deslocadas, separação de cor e um pequeno zoom.
   Sem WebGL (ou abrindo o arquivo direto do disco): máscara circular em CSS.
   Para trocar as fotos, substitua assets/retrato*.webp e assets/mascara*.webp
   mantendo o mesmo enquadramento. */
window.Portrait = (() => {
  'use strict';

  const VERTEX = `
    attribute vec2 p;
    varying vec2 vUv;
    void main() { vUv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

  const FRAGMENT = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uA, uB;
    uniform float uProgress, uTime, uAspect;
    uniform vec2 uOrigin;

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
      vec2 delta = (vUv - uOrigin) * scale;
      float dist = length(delta);
      vec2 dir = delta / max(dist, .001);
      float n = fbm(vUv * scale * 6. + vec2(0., uTime * .7));
      float edge = dist + (n - .5) * .34;
      float reach = length(max(uOrigin, 1. - uOrigin) * scale);
      float front = uProgress * (reach + .5) - .22;
      float shown = 1. - smoothstep(front - .025, front + .025, edge);
      float moving = sin(clamp(uProgress, 0., 1.) * 3.14159265);
      float band = exp(-pow((edge - front) / .11, 2.)) * moving;

      vec2 anchor = vec2(.48, .28);
      vec2 uv = anchor + (vUv - anchor) / (1. + .045 * uProgress);
      float slice = hash(vec2(floor(vUv.y * 64.), floor(uTime * 18.))) - .5;
      vec2 push = dir * band * (n - .35) * .07 + vec2(slice * band * .055, 0.);
      vec2 shift = vec2(band * .014, 0.);

      vec4 color = mix(split(uA, uv + push, shift), split(uB, uv - push * .7, shift), shown);
      color.rgb = mix(color.rgb, vec3(.486, .227, .929) * color.a, clamp(band * band * .85, 0., 1.));
      gl_FragColor = color;
    }`;

  function createRenderer(canvas, images) {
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

    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    images.forEach((image, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
        .forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    });

    const uniform = (name) => gl.getUniformLocation(program, name);
    const u = { progress: uniform('uProgress'), time: uniform('uTime'), aspect: uniform('uAspect'), origin: uniform('uOrigin') };
    gl.uniform1i(uniform('uA'), 0);
    gl.uniform1i(uniform('uB'), 1);

    return (state) => {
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

  function init(button, { animate }) {
    const images = [...button.querySelectorAll('img')];
    const canvas = button.querySelector('canvas');
    const state = { progress: 0, x: 0.48, y: 0.3 };
    let on = false;
    let render = null;
    let hit = () => true;
    let pointerType = '';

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
        gsap.to(state, { progress: on ? 1 : 0, duration: on ? 0.9 : 0.65, ease: 'power2.inOut', overwrite: true, onUpdate: () => render?.(state) });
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
      set(inside, point);
    });
    button.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      button.dataset.cursor = '';
      set(false);
    });
    // toque e teclado alternam; o mouse já é tratado pela passagem do ponteiro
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
        const draw = createRenderer(canvas, images);
        if (!draw) return;
        const resize = () => {
          const dpr = Math.min(devicePixelRatio || 1, 2);
          canvas.width = Math.round(button.clientWidth * dpr);
          canvas.height = Math.round(button.clientHeight * dpr);
          render?.(state);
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
