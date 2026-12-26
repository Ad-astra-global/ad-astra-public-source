// Original concept geometry. Does not represent measurements, telemetry or model inference.
const tau=Math.PI*2;
const bounded=(n,a,b)=>Math.max(a,Math.min(b,n));
const polar=(r,a,y=0)=>[r*Math.cos(a),y,r*Math.sin(a)];
export function buildGeometry(systemId,particleBudget=3500){
 const lines=[],points=[]; const vertex=(sink,p,c)=>sink.push(...p,...c);
 const mint=[.25,.95,.80],violet=[.68,.46,1],ice=[.87,.98,1],dim=[.13,.35,.43];
 const L=(a,b,c=mint)=>{vertex(lines,a,c);vertex(lines,b,c)};
 const P=(p,c=ice)=>vertex(points,p,c);
 const curve=(f,n,c)=>{let prev=f(0); for(let i=1;i<=n;i++){const next=f(i/n);L(prev,next,c);prev=next;}};
 const ring=(r,y,c)=>curve(t=>polar(r,t*tau,y),96,c);
 const cube=(x,y,z,w,h,d,c)=>{const q=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(p=>[x+p[0]*w/2,y+p[1]*h/2,z+p[2]*d/2]);for(const [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])L(q[a],q[b],c);};
 const sphere=(r,c)=>{for(let j=1;j<12;j++){let v=j*Math.PI/12;curve(t=>[r*Math.sin(v)*Math.cos(t*tau),r*Math.cos(v),r*Math.sin(v)*Math.sin(t*tau)],80,c);}for(let j=0;j<12;j++){let a=j*tau/12;curve(t=>[r*Math.sin(t*tau)*Math.cos(a),r*Math.cos(t*tau),r*Math.sin(t*tau)*Math.sin(a)],80,c);}};
 switch(systemId){
 case 'neural-field': {
 const n=96;const q=Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,a=i*2.399963,r=Math.sqrt(1-y*y);return [r*Math.cos(a)*(1+.16*Math.sin(i)),y,r*Math.sin(a)]});
 q.forEach((p,i)=>{P(p,i%5===0?violet:mint);for(const k of [1,8,13])if(i+k<n){const b=q[i+k];if(Math.hypot(...p.map((v,j)=>v-b[j]))<.95)L(p,b,i%3?dim:mint);}});ring(1.22,0,violet); break;}
 case 'cosmic-atlas': sphere(.63,dim); for(let i=0;i<5;i++){const r=.82+i*.19,tilt=.22+i*.12;curve(t=>[r*Math.cos(t*tau),Math.sin(t*tau)*tilt,r*Math.sin(t*tau)*.77],120,i%2?violet:mint);P([r*Math.cos(i*1.1),Math.sin(i*1.1)*tilt,r*Math.sin(i*1.1)*.77],ice);}break;
 case 'scientific-field':for(let a=0;a<=18;a++){let z=(a-9)/9;curve(t=>{let x=2*t-1;return[x,.24*Math.sin(6*x+2*z)*Math.cos(z*4),z]},70,a%4?violet:mint);curve(t=>{let x=2*t-1;return[z,.24*Math.sin(6*z+2*x)*Math.cos(x*4),x]},70,dim);}break;
 case 'industrial-twin':for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){let h=.18+.67*(.5+.5*Math.sin(i*1.65+j*2.42));cube(i*.45,-.52+h/2,j*.45,.32,h,.32,(i+j)%2?mint:violet);P([i*.45,-.52+h,j*.45],ice)}for(let i=-3;i<=3;i++){L([-1.2,-.53,i*.4],[1.2,-.53,i*.4],dim);L([i*.4,-.53,-1.2],[i*.4,-.53,1.2],dim);}break;
 case 'knowledge-graph':{P([0,0,0],ice); for(let i=0;i<6;i++){const center=polar(.72,i*tau/6,.12*Math.cos(i));P(center,mint);L([0,0,0],center,mint);for(let j=0;j<5;j++){const a=j*tau/5+i, q=[center[0]+.27*Math.cos(a),center[1]+.35*Math.sin(a),center[2]+.28*Math.cos(a*2)];P(q,violet); L(center,q,dim);}}break;}
 case 'temporal-flow':for(let k=0;k<3;k++)curve(t=>[2.4*t-1.2,.33*Math.cos(3*t*tau+k*tau/3),.33*Math.sin(3*t*tau+k*tau/3)],180,k===0?mint:k===1?violet:ice);for(let i=0;i<13;i++){const x=i/12*2.4-1.2;P([x,-.64,0],ice);L([x,-.62,-.38],[x,-.62,.38],dim);}L([-1.2,-.62,0],[1.2,-.62,0],mint);break;
 case 'data-landscape':for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){let h=.12+.65*(.5+.5*Math.sin(i*.9+j*.7)*Math.cos(j*.91));cube(i*.26,-.5+h/2,j*.29,.16,h,.17,j%2?violet:mint);}for(let i=-5;i<=5;i++)L([i*.25,-.5,-1.1],[i*.25,-.5,1.1],dim);break;
 default:throw Error('unknown-concept-scene');
 }
 // Fixed deterministic non-data particles, bounded to a modest local rendering budget.
 const count=bounded(Math.floor(particleBudget/30)||0,0,96);
 for(let i=0;i<count;i++){let a=i*2.399963,y=(i%17)/8-1,r=1.2+.12*Math.sin(i);P([r*Math.cos(a),y*.85,r*Math.sin(a)],dim);}
 return {lines:new Float32Array(lines),points:new Float32Array(points)};
}
