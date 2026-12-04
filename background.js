/* Kratos Wrapped 2026 — spectral flow background.
   A WebGL "heat-ribbon" shader in the spirit of Spotify Wrapped:
   green → red → violet → blue → cyan → white ribbons flowing along the
   top and bottom edges of an almost-black stage, with the centre kept
   dark so story copy stays readable. The field morphs as slides change.
   Falls back to layered CSS gradients when WebGL is unavailable. */
(() => {
  const host = document.querySelector('.flow-bg');
  const canvas = document.querySelector('#flow-canvas');
  if (!host || !canvas) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const VERT = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

  const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uSlide;

vec2 hash2(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(dot(hash2(i), f),
                 dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
             mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
                 dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.58;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++){
    v += a * noise(p);
    p = rot * p * 1.94 + vec2(3.7, 1.9);
    a *= 0.48;
  }
  return v;
}
/* Spectral heat ramp: black → deep green → green → red → violet → blue → cyan → ice white */
vec3 ramp(float t){
  t = clamp(t, 0.0, 1.0);
  vec3 c = vec3(0.016, 0.028, 0.018);
  c = mix(c, vec3(0.020, 0.145, 0.035), smoothstep(0.00, 0.17, t));
  c = mix(c, vec3(0.180, 0.630, 0.110), smoothstep(0.17, 0.35, t));
  c = mix(c, vec3(0.960, 0.260, 0.130), smoothstep(0.35, 0.48, t));
  c = mix(c, vec3(0.560, 0.470, 1.000), smoothstep(0.48, 0.61, t));
  c = mix(c, vec3(0.220, 0.540, 1.000), smoothstep(0.61, 0.73, t));
  c = mix(c, vec3(0.400, 0.920, 1.000), smoothstep(0.73, 0.85, t));
  c = mix(c, vec3(0.880, 0.990, 1.000), smoothstep(0.85, 0.94, t));
  c = mix(c, vec3(1.000), smoothstep(0.94, 1.00, t));
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.055;
  vec2 drift = vec2(uSlide * 1.93, uSlide * 1.37);

  /* domain-warped flow field — low frequency, wide smooth bands,
     stretched horizontally so features read as ribbons, not blobs */
  vec2 bp = p * vec2(0.92, 1.42) + drift;
  vec2 q = vec2(fbm(bp + vec2(0.0, t)),
                fbm(bp + vec2(5.2, 1.3) - 0.7 * t));
  vec2 r = vec2(fbm(bp + 2.2 * q + vec2(1.7, 9.2) + 0.32 * t),
                fbm(bp + 2.2 * q + vec2(8.3, 2.8) - 0.21 * t));
  float v = fbm(bp + 1.9 * r);
  /* stretch so cores reach ice-white and pockets fall to black */
  v = smoothstep(-0.28, 0.31, v);
  v = clamp(v + 0.03 * sin(uSlide * 1.7), 0.0, 1.0);

  /* ribbons hug the top / bottom edges; wobble keeps the boundary organic */
  float wob = fbm(vec2(p.x * 1.05 + drift.x * 0.6, uSlide * 0.71 + t * 0.4)) * 0.11;
  float top = smoothstep(0.64 + wob, 0.985, uv.y);
  float bot = smoothstep(0.36 - wob, 0.015, uv.y);
  float m = max(top, bot);
  m *= m * (3.0 - 2.0 * m); /* extra softness into the centre */

  vec3 bg = vec3(0.075, 0.076, 0.082);
  vec3 col = mix(bg, ramp(v), m);
  /* faint bloom where the core is hottest */
  col += ramp(v) * m * smoothstep(0.8, 1.0, v) * 0.18;

  /* dither against banding */
  float dith = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(col + dith, 1.0);
}
`;

  let gl = null;
  let program = null;
  let uniforms = {};
  let raf = 0;
  let running = false;
  let slideTarget = 0;
  let slideCur = 0;
  let lastTs = 0;
  let time = 14;

  const fallback = () => {
    host.classList.add('no-webgl');
    canvas.remove();
  };

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('flow-bg shader:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  };

  const init = () => {
    gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' })
      || canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;
    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uniforms = {
      res: gl.getUniformLocation(program, 'uRes'),
      time: gl.getUniformLocation(program, 'uTime'),
      slide: gl.getUniformLocation(program, 'uSlide'),
    };
    return true;
  };

  const resize = () => {
    if (!gl) return;
    /* Render below native resolution: the look is soft/blurry anyway, and it keeps phones cool. */
    const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
    const w = Math.max(2, Math.min(1024, Math.round(host.clientWidth * scale)));
    const h = Math.max(2, Math.min(1600, Math.round(host.clientHeight * scale)));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    draw();
  };

  const draw = () => {
    if (!gl) return;
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, time);
    gl.uniform1f(uniforms.slide, slideCur);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const frame = ts => {
    if (!running) return;
    const dt = Math.min(0.1, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    time += dt;
    slideCur += (slideTarget - slideCur) * (1 - Math.exp(-dt * 2.4));
    draw();
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (!gl || running || reduceMotion.matches || document.hidden) return;
    running = true;
    lastTs = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  if (!init()) { fallback(); return; }

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); fallback(); });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) { stop(); slideCur = slideTarget; draw(); }
    else start();
  });

  window.FlowBG = {
    setSlide(i) {
      slideTarget = i;
      if (reduceMotion.matches) { slideCur = i; draw(); }
      else start();
    },
  };

  resize();
  if (reduceMotion.matches) draw();
  else start();
})();
