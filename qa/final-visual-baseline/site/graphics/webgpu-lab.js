import {buildRealismMesh} from './realism-geometry.js';
import {shaderWGSL as shader} from './realism-shaders.js';
import {getScene} from './scene-atlas.js';
// Independent experimental backend, never selected by the retained production-facing runtime.
// No provider, dataset or customer fields. Explicit activation only.
export async function startWebGPULab({canvas,systemId,event,onFallback=()=>{},signal}){
 if(!getScene(systemId)||!event?.isTrusted||!navigator.userActivation?.isActive||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData||!isSecureContext)throw Error('explicit isolated QA consent required');
 if(!navigator.gpu)throw Error('WEBGPU_UNAVAILABLE');
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'low-power'});if(!adapter)throw Error('WEBGPU_ADAPTER_UNAVAILABLE');
 const device=await adapter.requestDevice();if(signal?.aborted){device.destroy();throw Error('aborted');}
 const context=canvas.getContext('webgpu');if(!context){device.destroy();throw Error('WEBGPU_CONTEXT_UNAVAILABLE');}
 const format=navigator.gpu.getPreferredCanvasFormat();context.configure({device,format,alphaMode:'opaque'});
 const module=device.createShaderModule({code:shader});const info=await module.getCompilationInfo();if(info.messages.some(x=>x.type==='error')){device.destroy();throw Error('WGSL_COMPILE_ERROR');}
 const uniform=device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
 const layout=device.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:'uniform'}}]});
 const pipelineLayout=device.createPipelineLayout({bindGroupLayouts:[layout]});
 const group=device.createBindGroup({layout,entries:[{binding:0,resource:{buffer:uniform}}]});
 const mesh=buildRealismMesh(systemId,'mobile'),buffer=device.createBuffer({size:mesh.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});device.queue.writeBuffer(buffer,0,mesh);
 const pipeline=await device.createRenderPipelineAsync({layout:pipelineLayout,vertex:{module,entryPoint:'vertex',buffers:[{arrayStride:52,attributes:[{shaderLocation:0,offset:0,format:'float32x3'},{shaderLocation:1,offset:12,format:'float32x3'},{shaderLocation:2,offset:24,format:'float32x3'},{shaderLocation:3,offset:36,format:'float32x4'}]}]},fragment:{module,entryPoint:'fragment',targets:[{format}]},primitive:{topology:'triangle-list'},depthStencil:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'}});
 let depth=null,depthWidth=0,depthHeight=0;
 let disposed=false,raf=0,frames=0,start=performance.now(),last=0;
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),connection=navigator.connection;
 function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);context.unconfigure();buffer.destroy();depth?.destroy();uniform.destroy();device.destroy();document.removeEventListener('visibilitychange',policy);motion.removeEventListener?.('change',policy);connection?.removeEventListener?.('change',policy);signal?.removeEventListener('abort',dispose);}
 function policy(){if(document.hidden||motion.matches||connection?.saveData){dispose();onFallback('device-policy');}}
 device.lost.then(()=>{if(!disposed){dispose();onFallback('webgpu-device-lost');}});
 document.addEventListener('visibilitychange',policy);motion.addEventListener?.('change',policy);connection?.addEventListener?.('change',policy);signal?.addEventListener('abort',dispose,{once:true});if(signal?.aborted||document.hidden||motion.matches||connection?.saveData){dispose();throw Error('policy interrupted');}
 function frame(now){if(disposed)return;if(!last||now-last>=31){try{const rect=canvas.getBoundingClientRect();const w=Math.max(1,Math.floor(rect.width)),h=Math.max(1,Math.floor(rect.height)),s=Math.min(1,device.limits.maxTextureDimension2D/w,device.limits.maxTextureDimension2D/h,Math.sqrt(2073600/w/h));const pw=Math.max(1,Math.floor(w*s)),ph=Math.max(1,Math.floor(h*s));if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
 device.queue.writeBuffer(uniform,0,new Float32Array([(now-start)/1000,pw/ph,0,0]));if(!depth||depthWidth!==pw||depthHeight!==ph){depth?.destroy();depth=device.createTexture({size:[pw,ph],format:'depth24plus',usage:GPUTextureUsage.RENDER_ATTACHMENT});depthWidth=pw;depthHeight=ph;}
 const encoder=device.createCommandEncoder(),pass=encoder.beginRenderPass({colorAttachments:[{view:context.getCurrentTexture().createView(),clearValue:{r:.021,g:.032,b:.048,a:1},loadOp:'clear',storeOp:'store'}],depthStencilAttachment:{view:depth.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'discard'}});
 pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.setVertexBuffer(0,buffer);pass.draw(mesh.length/13);canvas.dataset.triangles=String(mesh.length/39);canvas.dataset.material='physically-inspired';
 pass.end();device.queue.submit([encoder.finish()]);frames++;canvas.dataset.frames=String(frames);canvas.dataset.scene=systemId;canvas.dataset.bufferPixels=String(pw*ph);if(frames===1)device.queue.onSubmittedWorkDone().then(()=>{if(!disposed)canvas.dataset.firstFrame='submitted-and-completed';}).catch(()=>{dispose();onFallback('webgpu-submit-failed');});last=now;
 }catch(e){dispose();onFallback('webgpu-frame-failed');return;}}raf=requestAnimationFrame(frame);}
 raf=requestAnimationFrame(frame);return{dispose,renderer:'webgpu-experimental'};
}
