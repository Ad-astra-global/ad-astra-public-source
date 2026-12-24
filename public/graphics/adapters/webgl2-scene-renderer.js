const SYSTEM_COLORS = Object.freeze({
  'neural-field': [0.20, 0.82, 0.92],
  'cosmic-atlas': [0.38, 0.55, 0.96],
  'scientific-field': [0.76, 0.70, 0.98],
  'industrial-twin': [0.91, 0.79, 0.56],
  'knowledge-graph': [0.44, 0.90, 0.76],
  'temporal-flow': [0.94, 0.57, 0.48],
  'data-landscape': [0.50, 0.74, 0.98]
});

// These fields are seven conceptual studies, not live data or native GTX output.
const MOTIFS = Object.freeze({'connected-origin':0,'orbital-field':1,'wave-lattice':2,'process-lattice':3,'semantic-network':4,'chronological-ribbon':5,'quantitative-landscape':6});
const vertexSource = `#version 300 es
in vec2 position; void main(){gl_Position=vec4(position,0.0,1.0);}`;
const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform vec3 color;
uniform float motion;
uniform int motif;
out vec4 outputColor;
float line(float value,float width){return 1.0-smoothstep(0.0,width,abs(value));}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*resolution.xy)/max(1.0,resolution.y);
  float t=time*motion*.25;
  float r=length(p), a=atan(p.y,p.x), field=0.0;
  if(motif==0){float spokes=line(sin(a*9.0+r*11.0-t),.09);float nodes=line(sin(r*25.0),.13);field=spokes*nodes*.85+exp(-r*9.0)*.4;}
  else if(motif==1){vec2 q=vec2(p.x,p.y*1.8);field=line(length(q)-.32,.014)+line(length(q)-.22,.012)*.65+line(length(p-vec2(cos(t)*.24,sin(t)*.13))-.025,.009)*.75;}
  else if(motif==2){field=line(sin((p.x+p.y)*17.0+t),.12)*.55+line(sin((p.x-p.y)*17.0-t),.12)*.55;}
  else if(motif==3){vec2 grid=abs(fract(p*8.0+.5)-.5);field=(line(grid.x-.32,.018)+line(grid.y-.32,.018))*.48;field+=line(p.y-.14*sin(p.x*12.0),.012)*.65;}
  else if(motif==4){vec2 g=fract(p*6.0)-.5;field=exp(-length(g)*22.0)+line(g.x-g.y,.025)*line(sin((floor(p.x*6.0)+floor(p.y*6.0))*1.6),.85)*.45;}
  else if(motif==5){field=line(p.y-.11*sin(p.x*8.0-t),.018)+line(p.y-.11*sin(p.x*8.0-t)-.13,.009)*.44;field+=line(sin(p.x*20.0),.06)*exp(-abs(p.y)*8.0)*.3;}
  else if(motif==6){float bar=floor((p.x+.65)*15.0);float h=.12+.18*(.5+.5*sin(bar*1.3));field=step(-.24,p.y)*step(p.y,-.24+h)*step(.16,fract((p.x+.65)*15.0))*.58;field+=line(p.y+.24,.009)*.45;}
  field=clamp(field*exp(-r*1.4),0.0,1.0);
  outputColor=vec4(color*field,field);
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

// Conservative isolated-QA render-buffer limits, not device acceptance.
// One fullscreen pass, no textures; hardware limits further reduce these caps.
export function computeRenderSize({width,height,dpr=1,budget,maxViewport}={}) {
  if(!budget||!Number.isFinite(budget.maxDpr)||budget.maxDpr<=0)throw Error('graphics-budget-invalid');
  const sane=v=>Number.isFinite(v)&&v>0?v:1;
  const cssW=Math.min(sane(width),1e9),cssH=Math.min(sane(height),1e9),ratio=Math.min(sane(dpr),budget.maxDpr,4);
  const maxPixels=budget.minFps<=30?2073600:budget.minFps<=45?4147200:8294400;
  const limitW=Math.max(1,Math.floor(Math.min(8192,sane(maxViewport?.[0]??8192)))),limitH=Math.max(1,Math.floor(Math.min(8192,sane(maxViewport?.[1]??8192))));
  const w=cssW*ratio,h=cssH*ratio;
  const scale=Math.min(1,limitW/w,limitH/h,Math.sqrt(maxPixels/w/h));
  const pixelWidth=Math.min(limitW,Math.max(1,Math.floor(w*scale)));
  const pixelHeight=Math.min(limitH,Math.max(1,Math.floor(h*scale)));
  // Extremely narrow aspect ratios can round one axis upward to one pixel.
  return {width:Math.max(1,Math.min(pixelWidth,Math.floor(maxPixels/pixelHeight))),height:pixelHeight,maxPixels};
}

export function createWebGL2SceneRenderer({canvas, scene, budget, powerPreference='low-power', onFallback = () => {}} = {}) {
  if (!canvas || !scene || !budget || !Object.hasOwn(MOTIFS,scene.composition?.motif)) throw new Error('graphics-renderer-input-required');
  const gl = canvas.getContext?.('webgl2', {alpha: true, antialias: false, powerPreference: powerPreference==='high-performance'?'high-performance':'low-power'});
  if (!gl) {
    onFallback('WEBGL2_UNAVAILABLE');
    return {renderer: 'static', start() {}, stop() {}, dispose() {}};
  }
  const vertex = shader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = shader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    if(vertex)gl.deleteShader(vertex); if(fragment)gl.deleteShader(fragment); if(program)gl.deleteProgram(program);
    onFallback('SHADER_UNAVAILABLE');
    return {renderer: 'static', start() {}, stop() {}, dispose() {}};
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment);
    onFallback('PROGRAM_LINK_FAILED');
    return {renderer: 'static', start() {}, stop() {}, dispose() {}};
  }
  const buffer = gl.createBuffer();
  if(!buffer){gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);onFallback('BUFFER_UNAVAILABLE');return {renderer:'static',start(){},stop(){},dispose(){}};}
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  const resolution = gl.getUniformLocation(program, 'resolution');
  const time = gl.getUniformLocation(program, 'time');
  const color = gl.getUniformLocation(program, 'color');
  const motion = gl.getUniformLocation(program, 'motion');
  const motif = gl.getUniformLocation(program, 'motif');
  const rgb = SYSTEM_COLORS[scene.system] || SYSTEM_COLORS['neural-field'];
  let raf = 0;
  let running = false;
  let started = 0; let disposed=false; let nextFrame=0; const frameInterval=1000/(budget.minFps<=30?30:60);
  const limits=gl.getParameter?.(gl.MAX_VIEWPORT_DIMS);

  function resize() {
    const rect = canvas.getBoundingClientRect?.() || {width: canvas.clientWidth || 1, height: canvas.clientHeight || 1};
    const {width,height}=computeRenderSize({width:rect.width,height:rect.height,dpr:globalThis.devicePixelRatio||1,budget,maxViewport:limits});
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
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
    gl.uniform1i(motif,MOTIFS[scene.composition.motif]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  function frame(now) {
    if (!running) return;
    if(!nextFrame||now+1>=nextFrame){draw(now);nextFrame=nextFrame?Math.max(nextFrame+frameInterval,now):now+frameInterval;}
    raf = requestAnimationFrame(frame);
  }
  return {
    renderer: 'webgl2',
    profileBudget: budget,
    start() { if (!disposed&&!running) { running = true; started = performance.now(); nextFrame=0; raf = requestAnimationFrame(frame); } },
    stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    dispose() { if(disposed)return;disposed=true;running = false; if (raf) cancelAnimationFrame(raf); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment); }
  };
}
