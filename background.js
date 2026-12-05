/* Kratos Wrapped 2026 — spectral flow background.
   A WebGL shader in the spirit of Spotify Wrapped 2026: smooth rounded
   "pools" of heat (green → red → violet → blue → cyan → soft ice
   concentric rings) plus wide curved rainbow sweeps, hugging the top
   and bottom edges of an almost-black stage. The centre stays dark and
   highlights stay restrained so story copy reads clearly. Each slide
   morphs into its own arrangement.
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
/* Spectral heat ramp: black → deep green → green → red → violet → blue → cyan → soft ice */
vec3 ramp(float t){
  t = clamp(t, 0.0, 1.0);
  vec3 c = vec3(0.016, 0.028, 0.018);
  c = mix(c, vec3(0.020, 0.145, 0.035), smoothstep(0.00, 0.17, t));
  c = mix(c, vec3(0.190, 0.620, 0.115), smoothstep(0.17, 0.35, t));
  c = mix(c, vec3(0.920, 0.252, 0.120), smoothstep(0.35, 0.48, t));
  c = mix(c, vec3(0.520, 0.490, 0.945), smoothstep(0.48, 0.61, t));
  c = mix(c, vec3(0.195, 0.490, 0.945), smoothstep(0.61, 0.74, t));
  c = mix(c, vec3(0.265, 0.730, 0.850), smoothstep(0.74, 0.87, t));
  c = mix(c, vec3(0.530, 0.790, 0.860), smoothstep(0.87, 0.96, t));
  c = mix(c, vec3(0.680, 0.840, 0.890), smoothstep(0.96, 1.00, t));
  return c * 0.75;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.05;
  float s = uSlide;

  /* gentle organic warp so pool boundaries feel liquid, not geometric */
  vec2 wp = p + 0.04 * vec2(
    noise(p * 2.2 + vec2(0.0, t * 0.6) + s * 0.37),
    noise(p * 2.2 + vec2(5.2, 1.3) - t * 0.5 + s * 0.61));

  /* Spectral pools: smooth Gaussian blobs anchored just beyond the top
     and bottom edges. Their falloff produces the concentric heat rings
     (green glow → red → violet → blue → cyan → subtle ice core). Soft-knee
     compression below keeps overlapping cores distinct instead of blowing
     out to flat white. */
  float v = 0.0;
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float side = (fi < 2.5) ? 1.0 : -1.0;
    float ph = fi * 2.399;
    float cx = 0.30 * sin(s * 1.31 + ph) + 0.05 * sin(t * 0.37 + fi * 1.7);
    float cy = side * (0.47 + 0.14 * sin(s * 0.83 + fi * 1.71))
             + 0.03 * cos(t * 0.29 + fi * 2.3);
    float rx = 0.15 + 0.12 * (0.5 + 0.5 * sin(s * 1.73 + fi * 3.1));
    float ry = 0.10 + 0.07 * (0.5 + 0.5 * sin(s * 1.13 + fi * 2.7));
    float amp = 0.50 + 0.35 * (0.5 + 0.5 * sin(s * 0.67 + fi * 4.1));
    vec2 d = (wp - vec2(cx, cy)) / vec2(rx, ry);
    v += amp * exp(-dot(d, d));
  }

  /* Curved sweep ridges: the wide rainbow arcs that rake across an edge */
  for (int j = 0; j < 2; j++){
    float side = (j == 0) ? 1.0 : -1.0;
    float slope = 0.85 * sin(s * 0.57 + side * 2.0 + t * 0.11);
    float curve = 1.5 * sin(s * 0.79 + side * 3.0);
    float y0 = side * (0.40 + 0.09 * sin(s * 0.91 + side + t * 0.07));
    float w = 0.10 + 0.05 * (0.5 + 0.5 * sin(s * 1.41 + side * 2.6));
    float yy = wp.y - (y0 + slope * wp.x + curve * wp.x * wp.x);
    float amp = 0.42 + 0.30 * (0.5 + 0.5 * sin(s * 1.07 + side * 1.3));
    v += amp * exp(-yy * yy / (w * w));
  }
  /* soft-knee compression keeps overlapping cores colourful instead of clipping to flat white */
  v = clamp(v / (1.0 + 0.46 * v), 0.0, 1.0);

  /* keep the centre dark while letting restrained edge colours frame the stage */
  float wob = 0.05 * noise(vec2(p.x * 1.3 + s * 0.5, t * 0.3));
  float top = smoothstep(0.56 + wob, 0.80, uv.y);
  float bot = smoothstep(0.44 - wob, 0.20, uv.y);
  float m = max(top, bot);
  m = m * m * (3.0 - 2.0 * m);

  vec3 bg = vec3(0.075, 0.076, 0.082);
  vec3 col = mix(bg, ramp(v), m);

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
