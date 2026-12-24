const SYSTEM_COLORS = Object.freeze({
  'neural-field': [0.20, 0.82, 0.92],
  'cosmic-atlas': [0.38, 0.55, 0.96],
  'scientific-field': [0.76, 0.70, 0.98],
  'industrial-twin': [0.91, 0.79, 0.56],
  'knowledge-graph': [0.44, 0.90, 0.76],
  'temporal-flow': [0.94, 0.57, 0.48],
  'data-landscape': [0.50, 0.74, 0.98]
});

const vertexSource = `attribute vec2 position; void main(){gl_Position=vec4(position,0.0,1.0);}`;
const fragmentSource = `
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform vec3 color;
uniform float motion;
void main(){
  vec2 p=(gl_FragCoord.xy-.5*resolution.xy)/resolution.y;
  float r=length(p);
  float wave=sin(18.0*r-time*motion)+sin(7.0*p.x+time*motion*.4)*.25;
  float field=exp(-r*3.4)*(0.42+0.22*wave)+smoothstep(.82,.08,r)*.08;
  gl_FragColor=vec4(color*field,field);
}`;

function shader(gl, type, source) {
  const item = gl.createShader(type);
  if (!item) return null;
  gl.shaderSource(item, source);
  gl.compileShader(item);
  if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) {
    gl.deleteShader(item);
    return null;
  }
  return item;
}

export function createWebGL2SceneRenderer({canvas, scene, budget, onFallback = () => {}} = {}) {
  if (!canvas || !scene || !budget) throw new Error('graphics-renderer-input-required');
  const gl = canvas.getContext?.('webgl2', {alpha: true, antialias: false, powerPreference: 'low-power'});
  if (!gl) {
    onFallback('WEBGL2_UNAVAILABLE');
    return {renderer: 'static', start() {}, stop() {}, dispose() {}};
  }
  const vertex = shader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = shader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    onFallback('SHADER_UNAVAILABLE');
    return {renderer: 'static', start() {}, stop() {}, dispose() {}};
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    onFallback('PROGRAM_LINK_FAILED');
    return {renderer: 'static', start() {}, stop() {}, dispose() {}};
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  const resolution = gl.getUniformLocation(program, 'resolution');
  const time = gl.getUniformLocation(program, 'time');
  const color = gl.getUniformLocation(program, 'color');
  const motion = gl.getUniformLocation(program, 'motion');
  const rgb = SYSTEM_COLORS[scene.system] || SYSTEM_COLORS['neural-field'];
  let raf = 0;
  let running = false;
  let started = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect?.() || {width: canvas.clientWidth || 1, height: canvas.clientHeight || 1};
    const dpr = Math.min(globalThis.devicePixelRatio || 1, budget.maxDpr);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function draw(now = 0) {
    resize();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    gl.uniform1f(time, Math.max(0, now - started) / 1000);
    gl.uniform3fv(color, rgb);
    gl.uniform1f(motion, budget.postprocessing ? 1.0 : 0.45);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  function frame(now) {
    if (!running) return;
    draw(now);
    raf = requestAnimationFrame(frame);
  }
  return {
    renderer: 'webgl2',
    profileBudget: budget,
    start() { if (!running) { running = true; started = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; draw(0); },
    dispose() { running = false; if (raf) cancelAnimationFrame(raf); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment); }
  };
}
