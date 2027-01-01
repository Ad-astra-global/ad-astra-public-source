/* One shared creative control field. 36 abstract creative channels in six groups.
   These are NOT live command operations, external provider calls or GTX admission. */
export const CHANNELS = 36;
export const GROUPS = 6;
const clamp=(x)=>Math.max(0,Math.min(1,x));
const smooth=(x)=>{x=clamp(x);return x*x*(3-2*x)};
export function sampleUniversalField(progress, enabled=Array(CHANNELS).fill(true)){
  if(typeof progress!=='number'||!Number.isFinite(progress)||!Array.isArray(enabled)||enabled.length!==CHANNELS||enabled.some(x=>typeof x!=='boolean'))throw Error('INVALID_UNIVERSAL_FIELD');
  const p=clamp(progress), values=Array(GROUPS).fill(0);
  const stages=[.11,.25,.40,.56,.72,.87];
  const envelope=smooth(p/.075)*(1-.38*smooth((p-.92)/.08));
  for(let n=0;n<CHANNELS;n++){
    const g=Math.floor(n/6), j=n%6;
    // Each channel has a distinct temporal offset and positive contribution.
    const center=stages[g]+(j-2.5)*.017;
    const focus=Math.exp(-Math.pow((p-center)/.26,2));
    const harmonic=.62+.38*Math.cos((p*(1.35+j*.07)+j*.31+g*.17)*Math.PI);
    if(enabled[n]) values[g]+=(.16+.84*focus)*(.66+.34*harmonic)/6;
  }
  return Object.freeze({groups:Object.freeze(values.map(v=>v*envelope)),channels:CHANNELS,creativeOnly:true,productionAdmitted:false});
}

// One continuous warm human spark. Absolute normalized progress, never a user identifier.
const SPARK_POINTS=Object.freeze([[0,.767,.363],[.17,.69,.41],[.33,.66,.38],[.46,.75,.33],[.67,.70,.29],[.83,.68,.35],[1,.74,.40]].map(Object.freeze));
export function sampleHumanSpark(progress,mobile=false){
 if(typeof progress!=='number'||!Number.isFinite(progress)||typeof mobile!=='boolean')throw Error('INVALID_SPARK');
 const p=clamp(progress),i=Math.min(SPARK_POINTS.length-2,Math.max(0,SPARK_POINTS.findIndex((v,index)=>index>0&&p<=v[0])-1));
 const a=SPARK_POINTS[i],b=SPARK_POINTS[i+1],t=smooth((p-a[0])/(b[0]-a[0]));
 const x=a[1]+(b[1]-a[1])*t,y=a[2]+(b[2]-a[2])*t;
 return Object.freeze({x:mobile?.5+(x-.5)*.37-.23*(1-smooth(p/.16)):x,y:mobile?y:y,strength:smooth(p/.025)*(.68+.32*smooth(p/.85))});
}
