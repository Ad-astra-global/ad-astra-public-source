// Physically-inspired shading: key and fill, roughness, metallic specular and atmosphere rim.
// These are illustrative material studies, not certified physically accurate optical simulation.
export const vertexGL=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec4 material;
uniform float phase;
uniform float ratio;
out vec3 world;out vec3 localPos;out vec3 nrm;out vec3 rgb;out vec4 mat;
vec3 rotate(vec3 p){float a=phase*.13+.64,c=cos(a),s=sin(a);vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);float b=-.38;return vec3(q.x,cos(b)*q.y-sin(b)*q.z,sin(b)*q.y+cos(b)*q.z);}
void main(){float wave=material.w>3.5?.0035*sin(8.*pos.x+6.*pos.z-phase*1.35):0.;vec3 p=rotate(pos+normal*wave);world=p;localPos=pos;nrm=rotate(normal);rgb=color;mat=material;float dist=3.8+p.z;gl_Position=vec4(p.x*2.60/ratio,p.y*2.60,p.z*.7,dist);}
`;
export const fragmentGL=`#version 300 es
precision highp float;
uniform float phase;in vec3 world;in vec3 localPos;in vec3 nrm;in vec3 rgb;in vec4 mat;out vec4 outColor;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),f.z),mix(mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.z),f.y);}
float fbm(vec3 p){return .53*noise3(p)+.27*noise3(p*2.07)+.13*noise3(p*4.15)+.07*noise3(p*8.37);}
void main(){
 vec3 n=normalize(nrm),v=normalize(vec3(0,0,-3.8)-world);vec3 l=normalize(vec3(-.72,.86,-.71)),fill=normalize(vec3(.92,.2,-.42)),rim=normalize(vec3(.45,.7,.85)),h=normalize(l+v);
 vec3 base=rgb;float metal=mat.x,rough=mat.y,emit=mat.z,style=mat.w;float nv=max(dot(n,v),0.),nd=max(dot(n,l),0.);
 if(style>.5&&style<1.5){vec3 q=normalize(localPos);float land=fbm(q*3.5+vec3(3.1,1.7,.4));float coast=smoothstep(.48,.52,land);vec3 ocean=mix(vec3(.018,.055,.12),vec3(.025,.19,.28),smoothstep(.36,.49,land));vec3 earth=mix(vec3(.055,.14,.07),vec3(.36,.25,.105),smoothstep(.53,.70,land));float polar=smoothstep(.78,.96,abs(q.y));base=mix(mix(ocean,earth,coast),vec3(.78,.84,.87),polar);float cloud=smoothstep(.53,.73,fbm(q*15.+vec3(8,4,2)));base=mix(base,vec3(.68,.74,.82),cloud*.87);rough=mix(.29,.79,coast);emit=.012;
 }else if(style>1.5&&style<2.5){float side=1.-smoothstep(.6,.9,abs(nrm.y));float u=abs(nrm.x)>.65?localPos.z:localPos.x;vec2 w=fract(vec2(u*29.,localPos.y*23.));float window=step(.18,w.x)*step(w.x,.80)*step(.2,w.y)*step(w.y,.72)*side;float lit=step(.66,hash(vec3(floor(u*29.),floor(localPos.y*23.),floor(localPos.z*4.))));base=mix(base,vec3(.048,.073,.11),window);base=mix(base,vec3(.91,.55,.22),window*lit*.75);emit+=window*lit*.35;
 }else if(style>2.5&&style<3.5){float grain=fbm(localPos*19.);base*=.56+.7*grain;}
 float power=mix(90.,5.,rough);float spec=pow(max(dot(n,h),0.),power)*(1.15-rough*.6);vec3 f0=mix(vec3(.04),base,metal);
 vec3 lighting=base*(.075+nd*.91+max(dot(n,fill),0.)*.12)*(1.-metal*.28)+spec*(f0*2.1+vec3(.08))+base*emit;
 float edge=pow(1.-nv,3.);lighting+=vec3(.045,.11,.20)*edge*(.18+max(dot(n,rim),0.));lighting+=base*max(dot(n,rim),0.)*.12;
 if(style>.5&&style<1.5){lighting*=.22+.78*smoothstep(-.09,.28,dot(n,l));lighting+=vec3(.025,.12,.38)*pow(1.-nv,5.)*(nd*.8+.2);}
 if(style>3.5){vec3 reflection=reflect(-v,n);float fresnel=.04+.96*pow(1.-nv,5.);float softBox=pow(max(dot(reflection,normalize(vec3(-.8,.9,-.6))),0.),12.);float flow=pow(max(0.,sin(localPos.x*13.+localPos.z*7.-phase*1.6+fbm(localPos*4.)*4.)),8.);vec3 environment=mix(vec3(.018,.04,.07),vec3(.20,.45,.52),smoothstep(-.5,.75,reflection.y));lighting=lighting*.32+environment*(.4+fresnel*.8)+vec3(.95,.84,.66)*softBox*.77+vec3(.22,.74,.58)*flow*.13+base*fresnel*.47;lighting+=vec3(.75,.63,.48)*pow(max(dot(n,h),0.),80.)*.75;}
 vec3 c=pow(vec3(1.)-exp(-max(lighting,vec3(0.))*1.27),vec3(.4545));outColor=vec4(c,1.);
}
`;
export const shaderWGSL=`
struct Uniforms { phase: f32, ratio: f32, pad: vec2f }
@group(0) @binding(0) var<uniform> u: Uniforms;
struct Output { @builtin(position) position: vec4f, @location(0) world: vec3f, @location(1) local_position: vec3f, @location(2) nrm: vec3f, @location(3) rgb: vec3f, @location(4) material: vec4f }
fn rotate(p:vec3f)->vec3f{let a=u.phase*.13+.64;let c=cos(a);let s=sin(a);let q=vec3f(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);let b=-.38;return vec3f(q.x,cos(b)*q.y-sin(b)*q.z,sin(b)*q.y+cos(b)*q.z);}
@vertex fn vertex(@location(0) pos:vec3f,@location(1) normal_vector:vec3f,@location(2) color:vec3f,@location(3) material:vec4f)->Output{
 var o:Output;let wave=select(0.,.0035*sin(8.*pos.x+6.*pos.z-u.phase*1.35),material.w>3.5);let p=rotate(pos+normal_vector*wave);o.world=p;o.local_position=pos;o.nrm=rotate(normal_vector);o.rgb=color;o.material=material;o.position=vec4f(p.x*2.60/u.ratio,p.y*2.60,(p.z+2.)*.55,3.8+p.z);return o;
}
fn hash(p:vec3f)->f32{return fract(sin(dot(p,vec3f(127.1,311.7,74.7)))*43758.5453);}
fn noise3(p:vec3f)->f32{let i=floor(p);var f=fract(p);f=f*f*(vec3f(3.)-2.*f);return mix(mix(mix(hash(i),hash(i+vec3f(1,0,0)),f.x),mix(hash(i+vec3f(0,0,1)),hash(i+vec3f(1,0,1)),f.x),f.z),mix(mix(hash(i+vec3f(0,1,0)),hash(i+vec3f(1,1,0)),f.x),mix(hash(i+vec3f(0,1,1)),hash(i+vec3f(1,1,1)),f.x),f.z),f.y);}
fn fbm(p:vec3f)->f32{return .53*noise3(p)+.27*noise3(p*2.07)+.13*noise3(p*4.15)+.07*noise3(p*8.37);}
@fragment fn fragment(i:Output)->@location(0) vec4f{
 let n=normalize(i.nrm);let v=normalize(vec3f(0,0,-3.8)-i.world);let l=normalize(vec3f(-.72,.86,-.71));let fill=normalize(vec3f(.92,.2,-.42));let rim=normalize(vec3f(.45,.7,.85));let h=normalize(l+v);
 var base=i.rgb;let metal=i.material.x;var rough=i.material.y;var emit=i.material.z;let style=i.material.w;let nv=max(dot(n,v),0.);let nd=max(dot(n,l),0.);
 if(style>.5&&style<1.5){let q=normalize(i.local_position);let land=fbm(q*3.5+vec3f(3.1,1.7,.4));let coast=smoothstep(.48,.52,land);let ocean=mix(vec3f(.018,.055,.12),vec3f(.025,.19,.28),smoothstep(.36,.49,land));let earth=mix(vec3f(.055,.14,.07),vec3f(.36,.25,.105),smoothstep(.53,.70,land));let polar=smoothstep(.78,.96,abs(q.y));base=mix(mix(ocean,earth,coast),vec3f(.78,.84,.87),polar);let cloud=smoothstep(.53,.73,fbm(q*15.+vec3f(8,4,2)));base=mix(base,vec3f(.68,.74,.82),cloud*.87);rough=mix(.29,.79,coast);emit=.012;
 }else if(style>1.5&&style<2.5){let side=1.-smoothstep(.6,.9,abs(i.nrm.y));let coord=select(i.local_position.x,i.local_position.z,abs(i.nrm.x)>.65);let w=fract(vec2f(coord*29.,i.local_position.y*23.));let window=step(.18,w.x)*step(w.x,.80)*step(.2,w.y)*step(w.y,.72)*side;let lit=step(.66,hash(vec3f(floor(coord*29.),floor(i.local_position.y*23.),floor(i.local_position.z*4.))));base=mix(base,vec3f(.048,.073,.11),window);base=mix(base,vec3f(.91,.55,.22),window*lit*.75);emit+=window*lit*.35;
 }else if(style>2.5&&style<3.5){base*=.56+.7*fbm(i.local_position*19.);}
 let power=mix(90.,5.,rough);let spec=pow(max(dot(n,h),0.),power)*(1.15-rough*.6);let f0=mix(vec3f(.04),base,metal);
 var lighting=base*(.075+nd*.91+max(dot(n,fill),0.)*.12)*(1.-metal*.28)+spec*(f0*2.1+vec3f(.08))+base*emit;
 let edge=pow(1.-nv,3.);lighting+=vec3f(.045,.11,.20)*edge*(.18+max(dot(n,rim),0.));lighting+=base*max(dot(n,rim),0.)*.12;
 if(style>.5&&style<1.5){lighting*=.22+.78*smoothstep(-.09,.28,dot(n,l));lighting+=vec3f(.025,.12,.38)*pow(1.-nv,5.)*(nd*.8+.2);}
 if(style>3.5){let reflection=reflect(-v,n);let fresnel=.04+.96*pow(1.-nv,5.);let softBox=pow(max(dot(reflection,normalize(vec3f(-.8,.9,-.6))),0.),12.);let flow=pow(max(0.,sin(i.local_position.x*13.+i.local_position.z*7.-u.phase*1.6+fbm(i.local_position*4.)*4.)),8.);let environment=mix(vec3f(.018,.04,.07),vec3f(.20,.45,.52),smoothstep(-.5,.75,reflection.y));lighting=lighting*.32+environment*(.4+fresnel*.8)+vec3f(.95,.84,.66)*softBox*.77+vec3f(.22,.74,.58)*flow*.13+base*fresnel*.47;lighting+=vec3f(.75,.63,.48)*pow(max(dot(n,h),0.),80.)*.75;}
 let c=pow(vec3f(1.)-exp(-max(lighting,vec3f(0.))*1.27),vec3f(.4545));return vec4f(c,1.);
}
`;
