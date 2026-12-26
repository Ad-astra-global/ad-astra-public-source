// Original physically inspired concept meshes. No geographic, customer, market or provider data.
const pi=Math.PI,tau=2*pi;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const M={metal:[.8,.25,.02,0],glass:[.48,.12,.05,4],ceramic:[.1,.46,0,0],light:[.1,.22,.40,4],ground:[.25,.6,0,0],planet:[.05,.55,0,1],window:[.52,.32,.03,2],moon:[.05,.9,0,3]};
const mint=[.07,.45,.32],violet=[.20,.11,.42],ice=[.47,.60,.72],steel=[.12,.20,.28],gold=[.72,.47,.19],dark=[.08,.12,.16];
export function buildRealismMesh(system,quality='balanced'){
 const v=[]; const low=quality==='mobile';
 const put=(p,n,c,m)=>v.push(...p,...n,...c,...m);
 const tri=(a,b,c,col,mat,ns)=>{const n=norm(cross(sub(b,a),sub(c,a)));put(a,ns?ns[0]:n,col,mat);put(b,ns?ns[1]:n,col,mat);put(c,ns?ns[2]:n,col,mat);};
 const quad=(a,b,c,d,col,mat)=>{tri(a,b,c,col,mat);tri(a,c,d,col,mat);};
 const ball=(center,r,col,mat,seg=low?14:22,lat=low?8:14)=>{
  const f=(i,j)=>{const t=i*pi/lat,a=j*tau/seg;return [Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)];};
  for(let i=0;i<lat;i++)for(let j=0;j<seg;j++){const n=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)],p=n.map(x=>add(center,mul(x,r)));tri(p[0],p[2],p[1],col,mat,[n[0],n[2],n[1]]);tri(p[0],p[3],p[2],col,mat,[n[0],n[3],n[2]]);}
 };
 const rod=(a,b,r,col,mat,sides=low?5:8)=>{
 const d=norm(sub(b,a)); if(Math.hypot(...sub(b,a))<1e-6)return;const u=norm(cross(d,Math.abs(d[1])>.93?[1,0,0]:[0,1,0])),w=cross(d,u);for(let i=0;i<sides;i++){const t=i*tau/sides,t2=(i+1)*tau/sides,n=add(mul(u,Math.cos(t)),mul(w,Math.sin(t))),n2=add(mul(u,Math.cos(t2)),mul(w,Math.sin(t2))),p=add(a,mul(n,r)),q=add(b,mul(n,r)),s=add(b,mul(n2,r)),h=add(a,mul(n2,r));tri(p,q,s,col,mat,[n,n,n2]);tri(p,s,h,col,mat,[n,n2,n2]);}
 };
 const curve=(f,n,r,col,mat)=>{let a=f(0);for(let i=1;i<=n;i++){const b=f(i/n);rod(a,b,r,col,mat);a=b;}};
 const box=(center,size,col,mat)=>{const [x,y,z]=size.map(x=>x/2),q=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]].map(p=>add(center,p));for(const [a,b,c,d] of [[3,2,1,0],[4,5,6,7],[0,1,5,4],[7,6,2,3],[0,4,7,3],[1,2,6,5]])quad(q[a],q[b],q[c],q[d],col,mat);};
 const ring=(r,y,col,mat,radius=.013,tilt=0)=>curve(t=>[r*Math.cos(t*tau),y+tilt*Math.sin(t*tau)+.025*Math.cos(3*t*tau),r*Math.sin(t*tau)],low?64:100,radius,col,mat);
 const filament=(a,b,r,col,mat,bend=.12)=>curve(t=>{let q=add(mul(a,1-t),mul(b,t));q[1]+=bend*Math.sin(pi*t);q[2]+=.035*Math.sin(tau*t);return q;},low?7:12,r,col,mat);
 const liquidBand=(r,y,tilt,col,mat)=>curve(t=>[r*Math.cos(t*tau),y+tilt*Math.sin(t*tau),r*Math.sin(t*tau)],low?64:96,.024,col,mat);
 const plinth=(r=1.35)=>{box([0,-.72,0],[r*2,.10,r*2],dark,M.ground);box([0,-.78,0],[r*1.9,.04,r*1.9],steel,M.metal);};
 switch(system){
 case 'cosmic-atlas': {
  ball([0,0,0],.91,[.05,.19,.38],M.planet,low?38:60,low?22:36);
  // Thin model rings are conceptual navigation geometry, not measured orbit data.
  liquidBand(1.12,0,.16,mint,M.glass);ring(1.28,0,ice,M.light,.012,.27);
  ball([1.10,.43,.14],.18,[.49,.50,.55],M.moon,low?16:24,12);break;}
 case 'neural-field': {
  ball([0,0,0],.31,mint,M.glass);liquidBand(.46,0,.21,mint,M.glass);ring(.57,0,violet,M.light,.016,-.24);
  const n=low?22:38,q=Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,a=i*2.399963,r=Math.sqrt(1-y*y)*(.86+.12*Math.sin(i));return[r*Math.cos(a),y*.87,r*Math.sin(a)];});
  q.forEach((a,i)=>{ball(a,.044+.017*(i%4),i%4?violet:mint,i%5?M.glass:M.light,low?8:12,7);for(let k of [1,5,8])if(i+k<n&&Math.hypot(...sub(a,q[i+k]))<.83)filament(a,q[i+k],.012,i%3?violet:mint,M.glass,.10*Math.sin(i));});break;}
 case 'scientific-field':{
  plinth(1.23);const N=low?20:30;
  function f(i,j){let x=2.2*i/N-1.1,z=2.2*j/N-1.1;return[x,.06+.34*Math.sin(4.7*x+2*z)*Math.cos(3.2*z),z];}
  const normal=(i,j)=>norm(cross(sub(f(i,j+1),f(i,j-1)),sub(f(i+1,j),f(i-1,j))));
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=[f(i,j),f(i,j+1),f(i+1,j+1),f(i+1,j)],n=[normal(i,j),normal(i,j+1),normal(i+1,j+1),normal(i+1,j)];let a=(p[0][1]+.3)/.7,col=mint.map((x,k)=>x*a+violet[k]*(1-a)*.7);tri(p[0],p[1],p[2],col,M.glass,[n[0],n[1],n[2]]);tri(p[0],p[2],p[3],col,M.glass,[n[0],n[2],n[3]]);}
  for(let i=0;i<=N;i+=5)curve(t=>add(f(i,t*N),[0,.025,0]),40,.01,ice,M.light);break;}
 case 'industrial-twin': {
  plinth(1.23);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const h=.22+.85*(.5+.5*Math.sin(i*1.47+j*2.33));let x=i*.44,z=j*.44;box([x,-.65+h/2,z],[.30,h,.31],i%2?steel:[.16,.19,.22],M.window);box([x,-.65+h+.024,z],[.26,.047,.27],ice,M.metal);if(h>.7)ball([x,-.65+h+.048,z],.025,mint,M.light,8,5);}
  liquidBand(1.25,-.13,.14,mint,M.glass);for(let i=-2;i<=2;i++){rod([-1.14,-.655,i*.44+.21],[1.14,-.655,i*.44+.21],.012,mint,M.light,5);rod([i*.44+.21,-.655,-1.14],[i*.44+.21,-.655,1.14],.009,ice,M.metal,5);}break;}
 case 'knowledge-graph': {
  plinth(1.12);ball([0,.08,0],.23,[.37,.55,.73],M.glass);
  for(let i=0;i<6;i++){const a=i*tau/6,c=[.73*Math.cos(a),.12+.17*Math.cos(i),.73*Math.sin(a)];ball(c,.105,i%2?violet:mint,M.glass,16,10);filament([0,.08,0],c,.023,mint,M.glass,.18);for(let j=0;j<4;j++){let t=j*tau/4+a,q=[c[0]+.30*Math.cos(t),c[1]+.25*Math.sin(t),c[2]+.18*Math.cos(t*2)];ball(q,.05,ice,M.glass,10,7);filament(c,q,.014,mint,M.glass,.06);}}break;}
 case 'temporal-flow': {
  plinth(1.23);
  for(let j=0;j<3;j++)curve(t=>[2.3*t-1.15,.08+.26*Math.cos(3*t*tau+j*tau/3),.31*Math.sin(3*t*tau+j*tau/3)],low?75:120,j===0?.055:.027,j===0?mint:j===1?violet:ice,M.glass);
  for(let i=0;i<11;i++){let x=2.3*i/10-1.15;box([x,-.61,0],[.10,.09,.55],steel,M.metal);if(i%2===0)ball([x,-.52,0],.022,mint,M.light,8,5);}
  break;}
 case 'data-landscape': {
  plinth(1.24);
  for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){const h=.10+.88*(.5+.5*Math.sin(i*.81+j*.77)*Math.cos(j*.91));const c=i%2?mint:violet;box([i*.25,-.65+h/2,j*.31],[.17,h,.19],c,M.glass);box([i*.25,-.65+h+.014,j*.31],[.17,.028,.19],ice,M.glass);}
  liquidBand(1.15,-.48,.08,mint,M.glass);break;}
 default:throw Error('UNKNOWN_SCENE');
 }
 if(v.length%39||v.length>13*250000||!v.every(Number.isFinite))throw Error('MESH_BUDGET');
 return new Float32Array(v);
}
