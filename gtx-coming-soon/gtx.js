(() => {
  'use strict';
  const canvas = document.getElementById('gtx');
  const fps = document.getElementById('fps');
  const mode = document.getElementById('mode');
  const quality = document.getElementById('quality');
  const toggle = document.getElementById('motion-toggle');
  const status = document.getElementById('motion-status');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const profiles = [{ratio:1.5, pixels:2304000, label:'HIGH'}, {ratio:1, pixels:1048576,label:'LOW'}];
  const slowThreshold = 24, windowMs = 1000, slowWindows = 2;
  let gl = null, program = null, buffer = null, vao = null, timeLoc, resLoc;
  let raf = null, level = 0, samples = 0, slow = 0, since = null, epoch = null;
  let paused = false, terminal = false, contextLost = false, acquired = false;
  // Static fallback is always visible under the canvas; no context is allocated
  // until accessibility, data and visibility policy allows it.
  const prefersStatic = () => preference.matches || Boolean(connection && connection.saveData);
  function halt() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null; since = null; epoch = null; samples = 0; slow = 0;
  }
  function staticView(reason, permanent = false) {
    halt();
    if (permanent) terminal = true;
    canvas.hidden = true;
    fps.textContent = '—'; mode.textContent = 'FALLBACK'; quality.textContent = 'STATIC';
    status.textContent = reason;
    toggle.disabled = terminal || prefersStatic() || document.hidden;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Resume visual' : 'Pause visual';
  }
  function release() {
    if (!gl || contextLost) return;
    try {
      if (vao) gl.deleteVertexArray(vao);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      const ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
    } catch (_) { /* fallback remains available */ }
    gl = null; vao = buffer = program = null;
  }
  function fail(reason) { staticView(reason, true); release(); }
      const vertex = `#version 300 es\n in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
      const fragment = `#version 300 es\n precision highp float; in vec2 uv; out vec4 outColor; uniform vec2 resolution; uniform float time;\n float hash21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }\n float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y); }\n void main(){ vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y; float t=time; vec3 col=vec3(.012,.018,.035);\n   float horizon=exp(-abs(p.y+.18)*10.); float grid=0.; vec2 g=p; g.y += .18; g.x *= 1.35; float z=1./max(.08,g.y+.34); vec2 gp=vec2(g.x*z,z); grid += smoothstep(.94,1.,sin(gp.x*12.)); grid += smoothstep(.94,1.,sin(gp.y*2.8));\n   float lines=exp(-abs(p.y+.14)*3.)*grid*.055; col += vec3(.18,.48,.62)*(horizon*.13+lines);\n   vec2 q=p; q.x += .13*sin(t*.11); q.y += .07*cos(t*.14); float r=length(q-vec2(.28,-.05)); float sphere=exp(-r*r*5.5); float bands=sin(18.*atan(q.y+.05,q.x-.28)+r*34.-t*.35); col += sphere*vec3(.06,.14,.23)*(1.0+.35*bands);\n   float net=noise(p*3.2+vec2(t*.025,-t*.018)); float signal=smoothstep(.76,.98,net)*exp(-length(p-vec2(-.18,.12))*1.3); col += signal*vec3(.12,.38,.53);\n   float scan=exp(-pow((p.y-sin(t*.18)*.18)*22.,2.)); col += scan*vec3(.08,.22,.29);\n   float stars=smoothstep(.997,.999,hash21(floor((p+vec2(2.))*resolution/4.))); col += stars*vec3(.25,.45,.7);\n   float fade=1.-smoothstep(.55,1.15,length(p*vec2(.75,1.))); col*=.45+.55*fade; outColor=vec4(col,1.); }`;
  function compile(type, src) {
    const shader = gl.createShader(type);
    if (!shader) throw Error('shader unavailable');
    gl.shaderSource(shader,src); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) { gl.deleteShader(shader); throw Error('shader compilation failed'); }
    return shader;
  }
  function allocate() {
    acquired = true;
    let vs, fs;
    try {
      gl = canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
      if (!gl) throw Error('WebGL unavailable');
      vs=compile(gl.VERTEX_SHADER,vertex); fs=compile(gl.FRAGMENT_SHADER,fragment);
      program=gl.createProgram(); if (!program) throw Error('program unavailable');
      gl.attachShader(program,vs); gl.attachShader(program,fs); gl.linkProgram(program);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('link failed');
      buffer=gl.createBuffer(); vao=gl.createVertexArray();
      if (!buffer || !vao) throw Error('buffer unavailable');
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(program,'p');
      timeLoc=gl.getUniformLocation(program,'time'); resLoc=gl.getUniformLocation(program,'resolution');
      if (loc < 0 || timeLoc === null || resLoc === null) throw Error('shader bindings unavailable');
      gl.useProgram(program); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      return true;
    } catch (_) { return false; }
    finally { if (gl) { if(vs) gl.deleteShader(vs); if(fs) gl.deleteShader(fs); } }
  }
  function resize() {
    const profile = profiles[level], w = Math.max(1,canvas.clientWidth), h = Math.max(1,canvas.clientHeight);
    const dimensionLimit = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),4096);
    const ratio = Math.min(devicePixelRatio || 1, profile.ratio, Math.sqrt(profile.pixels/(w*h)),dimensionLimit/w,dimensionLimit/h);
    const width=Math.max(1,Math.floor(w*ratio)), height=Math.max(1,Math.floor(h*ratio));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);}
  }
  function blocked() { return terminal || contextLost || paused || document.hidden || prefersStatic(); }
  function schedule() { if(raf===null && !blocked()) raf=requestAnimationFrame(draw); }
  function draw(now) {
    raf=null;
    if(blocked()) { staticView('Animation paused. Static fallback remains available.'); return; }
    try {
      if (gl.isContextLost()) { contextLost=true; staticView('Graphics context lost. Static fallback remains available.',true); return; }
      if (epoch===null) { epoch=now; since=now; }
      resize(); gl.uniform1f(timeLoc,(now-epoch)/1000); gl.uniform2f(resLoc,canvas.width,canvas.height); gl.drawArrays(gl.TRIANGLES,0,3);
      samples++;
      if(now-since>=windowMs) {
        const measured=samples*1000/(now-since);
        fps.textContent=String(Math.round(measured));
        slow=measured<slowThreshold ? slow+1 : 0; since=now; samples=0;
        if(slow>=slowWindows) {
          slow=0;
          if(level+1>=profiles.length) { fail('Sustained low frame rate. Static fallback remains available.'); return; }
          level++; quality.textContent=profiles[level].label;
        }
      }
      schedule();
    } catch (_) { fail('Graphics rendering failed. Static fallback remains available.'); }
  }
  function reconcile() {
    if(terminal || contextLost) return;
    if(prefersStatic()) {
      staticView(preference.matches?'Reduced motion is enabled. Static visual available.':'Save data is enabled. Static visual available.');
      if (acquired) { terminal=true; toggle.disabled=true; release(); }
      return;
    }
    if(document.hidden || paused) { staticView('Animation paused. Static fallback remains available.'); return; }
    if(!acquired && !allocate()) { fail('WebGL2 unavailable. Static fallback remains available.'); return; }
    if(!gl) { fail('Graphics unavailable. Static fallback remains available.'); return; }
    canvas.hidden=false; mode.textContent='WebGL2'; quality.textContent=profiles[level].label;
    status.textContent='Local graphics preview running. No physical GPU qualification is claimed.';
    toggle.disabled=false; toggle.setAttribute('aria-pressed','false');toggle.textContent='Pause visual'; schedule();
  }
  toggle.addEventListener('click',()=>{if(terminal||prefersStatic())return;paused=!paused;reconcile();});
  preference.addEventListener('change',reconcile);
  if(connection && typeof connection.addEventListener==='function') connection.addEventListener('change',reconcile);
  document.addEventListener('visibilitychange',reconcile);
  canvas.addEventListener('webglcontextlost',()=>{contextLost=true;staticView('Graphics context lost. Static fallback remains available.',true);});
  // Deliberately never auto-reallocate a lost GPU context; the accessible
  // fallback remains until the visitor explicitly reloads the isolated page.
  canvas.addEventListener('webglcontextrestored',()=>{staticView('Graphics context restored; reload is required to retry. Static visual available.',true);});
  reconcile();
})();
