// Continuous GTX compositor. All draws use the same WebGL2 context.
// Bounded RGBA8 + depth and quarter-resolution bloom. No ray-tracing claim.
const quadVS=`#version 300 es
precision highp float;out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const bloomFS=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D scene;uniform vec2 texel;out vec4 outColor;
vec3 bright(vec2 a){vec3 c=texture(scene,a).rgb;float lum=max(max(c.r,c.g),c.b);return c*smoothstep(.58,.93,lum);}
void main(){vec3 c=bright(uv)*.28;for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 d=vec2(cos(a),sin(a))*texel*4.5;c+=bright(uv+d)*.09;}outColor=vec4(c,1.);}`;
const finishFS=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D scene;uniform sampler2D glow;uniform vec2 glowTexel;uniform float flight;out vec4 outColor;
void main(){vec3 c=texture(scene,uv).rgb;vec3 b=texture(glow,uv).rgb*.40;
b+=(texture(glow,uv+vec2(glowTexel.x*2.,0.)).rgb+texture(glow,uv-vec2(glowTexel.x*2.,0.)).rgb+texture(glow,uv+vec2(0.,glowTexel.y*2.)).rgb+texture(glow,uv-vec2(0.,glowTexel.y*2.)).rgb)*.15;
float space=smoothstep(.23,.72,flight);c+=b*(.18+.23*space);float radius=length((uv-.5)*vec2(1.,.85));c*=1.-.12*smoothstep(.28,.7,radius);
c=mix(c,c*vec3(1.025,1.005,.975),1.-space);c=mix(c,c*vec3(.985,1.,1.035),space);c=clamp(c,0.,1.);outColor=vec4(c,1.);}`;
const starsVS=`#version 300 es
precision highp float;uniform float flight;uniform float aspect;uniform float sizeScale;out vec3 tint;out float opacity;
float h(float x){return fract(sin(x*123.731+81.731)*43758.5453);}
void main(){float id=float(gl_VertexID)+1.;float angle=h(id*1.27)*6.2831853;float radial=sqrt(h(id*3.21));float z=fract(h(id*5.73)-flight*(2.0+1.5*flight));float depth=.22+z*4.8;vec2 world=vec2(cos(angle),sin(angle))*radial*2.7;world+=vec2(.1*sin(flight*6.),.05*cos(flight*3.));vec2 pos=world/depth;pos.x/=aspect;
float appear=smoothstep(.38,.62,flight);float life=smoothstep(.0,.12,z)*(1.-smoothstep(.86,1.,z));
if(length(pos)>.99)life*=1.-smoothstep(.98,1.2,length(pos));gl_Position=vec4(pos,0.,1.);gl_PointSize=clamp((1.2+h(id*7.1)*3.8)/depth*sizeScale,1.,9.);
tint=mix(vec3(.49,.70,1.),vec3(1.,.74,.42),h(id*.37));opacity=appear*life*(.10+.63*h(id*11.37));}`;
const starsFS=`#version 300 es
precision highp float;in vec3 tint;in float opacity;out vec4 outColor;
void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.);outColor=vec4(tint,a*opacity);}`;
export function createCinematicCompositor(gl,program,objects,quad,mobile){
 const bright=program(quadVS,bloomFS),final=program(quadVS,finishFS),dust=program(starsVS,starsFS);
 const loc=(p,...keys)=>Object.fromEntries(keys.map(k=>[k,gl.getUniformLocation(p,k)]));
 const bu=loc(bright,'scene','texel'),fu=loc(final,'scene','glow','glowTexel','flight'),du=loc(dust,'flight','aspect','sizeScale');
 let width=0,height=0,bw=0,bh=0,scene=null,glow=null,depth=null,sceneFbo=null,bloomFbo=null,passes=0,drawnParticles=0;
 function deleteTargets(){for(const t of [scene,glow])if(t)gl.deleteTexture(t);for(const f of [sceneFbo,bloomFbo])if(f)gl.deleteFramebuffer(f);if(depth)gl.deleteRenderbuffer(depth);scene=glow=depth=sceneFbo=bloomFbo=null;}
 function texture(w,h){let t=gl.createTexture();if(!t)throw Error('compositor texture allocation failed');gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t;}
 function check(){if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('compositor framebuffer incomplete');}
 function resize(w,h){if(w===width&&h===height&&sceneFbo)return;deleteTargets();width=w;height=h;bw=Math.max(1,Math.floor(w/4));bh=Math.max(1,Math.floor(h/4));try{scene=texture(w,h);glow=texture(bw,bh);depth=gl.createRenderbuffer();sceneFbo=gl.createFramebuffer();bloomFbo=gl.createFramebuffer();if(!depth||!sceneFbo||!bloomFbo)throw Error('compositor target allocation failed');gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,sceneFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,scene,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);check();gl.bindFramebuffer(gl.FRAMEBUFFER,bloomFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,glow,0);check();}catch(e){deleteTargets();throw e;}finally{gl.bindFramebuffer(gl.FRAMEBUFFER,null);}}
 function begin(w,h){resize(w,h);passes=0;drawnParticles=0;gl.bindFramebuffer(gl.FRAMEBUFFER,sceneFbo);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);passes++;}
 function particles(p){if(p<=.38)return;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.useProgram(dust);gl.bindVertexArray(quad);gl.uniform1f(du.flight,p);gl.uniform1f(du.aspect,width/height);gl.uniform1f(du.sizeScale,Math.min(2,height/1080));drawnParticles=mobile?400:1200;gl.drawArrays(gl.POINTS,0,drawnParticles);gl.disable(gl.BLEND);}
 function finish(p){gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(quad);gl.bindFramebuffer(gl.FRAMEBUFFER,bloomFbo);gl.viewport(0,0,bw,bh);gl.useProgram(bright);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,scene);gl.uniform1i(bu.scene,0);gl.uniform2f(bu.texel,1/width,1/height);gl.drawArrays(gl.TRIANGLES,0,3);passes++;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,width,height);gl.useProgram(final);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,scene);gl.uniform1i(fu.scene,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,glow);gl.uniform1i(fu.glow,1);gl.uniform2f(fu.glowTexel,1/bw,1/bh);gl.uniform1f(fu.flight,p);gl.drawArrays(gl.TRIANGLES,0,3);passes++;}
 return {begin,particles,finish,dispose:deleteTargets,snapshot:()=>({passes,drawnParticles,bloomWidth:bw,bloomHeight:bh,bytes:width*height*6+bw*bh*4})};
}

