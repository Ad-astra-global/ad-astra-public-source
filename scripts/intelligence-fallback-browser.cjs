'use strict';
// The active Public root is the continuous journey, not the historical intelligence-tab demo.
// Test the actual active root and /journey/, with test-only WebGL2 failures. No backend or production access.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const publicRoot=path.resolve(process.env.AD_ASTRA_PUBLIC_ROOT||path.join(__dirname,'../public'));
const outputRoot=path.resolve(process.env.AD_ASTRA_BROWSER_EVIDENCE||path.join(process.cwd(),'intelligence-fallback-evidence'));
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.vtt':'text/vtt','.woff2':'font/woff2','.ttf':'font/ttf','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);res.end();return}
  const filename=path.resolve(publicRoot,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
  if(!filename.startsWith(publicRoot+path.sep)||req.method!=='GET'||pathname.startsWith('/api/')){res.writeHead(403);res.end();return}
  fs.readFile(filename,(error,b)=>{if(error){res.writeHead(404);res.end();return}res.writeHead(200,{'content-type':types[path.extname(filename)]||'application/octet-stream'});res.end(b)})
});
function fallbackFixture({failure,saveData}){
  const trace={attempts:0,compiled:0,linked:0,textures:0,deletedTextures:0,programs:0,deletedPrograms:0,shaders:0,deletedShaders:0,draws:0};
  Object.defineProperty(window,'__adAstraQaFaultTrace',{value:trace});
  Object.defineProperty(navigator,'connection',{value:{saveData,addEventListener(){},removeEventListener(){}}});
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
    if(!this.classList.contains('flight-canvas')||type!=='webgl2')return original.call(this,type,...args);
    trace.attempts++;if(failure==='webgl-unavailable')return null;
    if(!['shader-compile-failed','shader-link-failed'].includes(failure))throw Error('Unexpected graphics attempt during static-policy QA');
    return {RENDERER:7937,MAX_VIEWPORT_DIMS:3386,VERTEX_SHADER:35633,FRAGMENT_SHADER:35632,COMPILE_STATUS:35713,LINK_STATUS:35714,TEXTURE_2D:3553,TEXTURE_WRAP_S:10242,TEXTURE_WRAP_T:10243,REPEAT:10497,CLAMP_TO_EDGE:33071,TEXTURE_MIN_FILTER:10241,LINEAR_MIPMAP_LINEAR:9987,TEXTURE_MAG_FILTER:10240,LINEAR:9729,RGBA:6408,UNSIGNED_BYTE:5121,
      getExtension:()=>null,getParameter(p){return p===3386?[8192,8192]:'PRIVATE_SYNTHETIC_FAULT_NOT_HARDWARE'},
      createTexture(){trace.textures++;return{}},bindTexture(){},texParameteri(){},texImage2D(){},generateMipmap(){},deleteTexture(){trace.deletedTextures++},
      createProgram(){trace.programs++;return{}},deleteProgram(){trace.deletedPrograms++},
      createShader(){trace.shaders++;return{}},deleteShader(){trace.deletedShaders++},shaderSource(){},compileShader(){trace.compiled++},getShaderParameter(){return failure!=='shader-compile-failed'},getShaderInfoLog(){return 'QA_INJECTED_SHADER_COMPILE_FAILURE'},
      attachShader(){},linkProgram(){trace.linked++},getProgramParameter(){return false},getProgramInfoLog(){return 'QA_INJECTED_SHADER_LINK_FAILURE'},drawArrays(){trace.draws++;throw Error('Unexpected synthetic render')},
      deleteBuffer(){},deleteVertexArray(){}
    }
  }
}
async function main(){
 fs.mkdirSync(outputRoot,{recursive:true});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const executablePath=process.env.AD_ASTRA_QA_CHROMIUM; // optional explicit local executable; never a production or GPU claim
 const browser=await chromium.launch({headless:true,...(executablePath?{executablePath,chromiumSandbox:true}:{})});
 const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(publicRoot,f))).digest('hex');
 const receipt={schema:'ad-astra-public-continuous-journey-fallback-browser/v2',startedAt:new Date().toISOString(),browser:'Chromium '+browser.version(),playwrightVersion:require('playwright/package.json').version,sourceCommit:process.env.GITHUB_SHA||null,workflowRunId:process.env.GITHUB_RUN_ID||null,workflowRunAttempt:process.env.GITHUB_RUN_ATTEMPT||null,rootSha256:digest('index.html'),journeyIndexSha256:digest('journey/index.html'),journeySha256:digest('journey/journey.js'),rendererSha256:digest('journey/graphics/one-flight.js'),scope:'Isolated real browser, synthetic fault injection, no trusted hardware/displayed FPS, hosted, identity, model, billing or release acceptance.',cases:[]};
 try{
  assert.equal(receipt.rootSha256,receipt.journeyIndexSha256,'Root and journey source parity');
  for(const routePath of ['/','/journey/'])for(const width of [1440,390])for(const failure of ['webgl-unavailable','shader-compile-failed','shader-link-failed','save-data']){
   const ctx=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'}),page=await ctx.newPage();
   const errors=[],backend=[],external=[],documents=[];const result={route:routePath,width,failure,status:'FAIL'};
   await ctx.route('**/*',route=>{const req=route.request(),url=new URL(req.url());if(req.resourceType()==='document')documents.push(url.pathname);if(url.pathname.startsWith('/api/')||req.method()!=='GET'||['fetch','xhr','websocket'].includes(req.resourceType())){backend.push({method:req.method(),path:url.pathname,type:req.resourceType()});return route.abort()}if(url.origin!==origin){external.push({origin:url.origin,path:url.pathname,type:req.resourceType()});return route.fulfill({status:204,body:''})}return route.continue()});
   page.on('pageerror',error=>errors.push(error.message));await page.addInitScript(fallbackFixture,{failure,saveData:failure==='save-data'});
   try{
    await page.goto(origin+routePath,{waitUntil:'load',timeout:30000});const startUrl=page.url();
    const start=page.locator('#start'),allow=page.locator('#allow-motion'),film=page.locator('#film-fallback'),note=page.locator('#experience-note'),slot=page.locator('#gpu-slot');
    await page.waitForFunction(()=>document.documentElement.classList.contains('has-js'));
    assert.equal(await page.locator('#main').getAttribute('data-mode'),'static');
    assert.equal(await slot.locator('canvas').count(),0);assert.equal(await start.isEnabled(),false);assert.equal(await film.isVisible(),false);
    if(failure==='save-data'){assert.equal(await allow.isVisible(),false);assert.match(await note.textContent(),/Data-saving mode/);}
    else{
      assert.equal(await allow.isVisible(),true);
      // An untrusted programmatic activation may not enable motion.
      await allow.evaluate(el=>el.click());assert.equal(await start.isEnabled(),false);assert.equal(await allow.isVisible(),true);
      await allow.click({timeout:10000});
      await page.waitForFunction(()=>!document.getElementById('start').disabled,{},{timeout:25000});
      assert.equal(await allow.isVisible(),false);assert.equal(await start.isEnabled(),true);
      await start.click({timeout:10000});
      await page.waitForFunction(()=>document.getElementById('experience-note').textContent.includes('Live graphics unavailable'),{},{timeout:8000});
      const expected={'webgl-unavailable':'WebGL2 unavailable','shader-compile-failed':'QA_INJECTED_SHADER_COMPILE_FAILURE','shader-link-failed':'QA_INJECTED_SHADER_LINK_FAILURE'}[failure];
      assert.ok((await note.textContent()).includes(expected),'Expected actual renderer failure stage');
      assert.equal(await film.isVisible(),true);assert.equal(await page.locator('#main').getAttribute('data-mode'),'static');assert.equal(await slot.locator('canvas').count(),0);
      assert.equal(await page.locator('#flight').evaluate(v=>v.paused),true);
      assert.equal(await page.locator('#score').evaluate(v=>v.paused),true);
    }
    const trace=await page.evaluate(()=>({...window.__adAstraQaFaultTrace}));
    assert.equal(trace.attempts,failure==='save-data'?0:1);assert.equal(trace.draws,0);
    if(failure.startsWith('shader-')){assert.equal(trace.textures,6);assert.equal(trace.deletedTextures,6);assert.equal(trace.programs,1);assert.equal(trace.deletedPrograms,1);assert.equal(trace.compiled,failure==='shader-compile-failed'?1:2);assert.equal(trace.linked,failure==='shader-link-failed'?1:0);assert.equal(trace.shaders,trace.deletedShaders)}
    await page.locator('#transcript summary').click({timeout:10000});assert.equal(await page.locator('#transcript').evaluate(e=>e.open),true);
    assert.equal(await page.locator('#intelligence-prompt').count(),0);assert.equal(await page.locator('form').count(),0);
    assert.equal(page.url(),startUrl);assert.deepEqual(documents,[routePath]);assert.deepEqual(backend,[]);assert.deepEqual(errors,[]);
    const file=failure+'-'+width+(routePath==='/'?'-root':'-journey')+'.png';await page.screenshot({path:path.join(outputRoot,file),animations:'disabled'});
    Object.assign(result,{status:'PASS',trace,backendRequests:backend,blockedExternalAssets:external,pageErrors:errors,mode:'static',message:await note.textContent(),displayedFps:null});
   }catch(e){result.error=e.message;result.trace=await page.evaluate(()=>({...window.__adAstraQaFaultTrace})).catch(()=>null);result.pageErrors=errors;result.backendRequests=backend}
   finally{receipt.cases.push(result);await ctx.close()}
  }
 }finally{
  await browser.close();await new Promise(resolve=>server.close(resolve));receipt.completedAt=new Date().toISOString();receipt.passed=receipt.cases.filter(x=>x.status==='PASS').length;receipt.failed=receipt.cases.length-receipt.passed;fs.writeFileSync(path.join(outputRoot,'receipt.json'),JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify({passed:receipt.passed,failed:receipt.failed,receipt:path.join(outputRoot,'receipt.json')}));if(receipt.cases.length!==16||receipt.failed)process.exitCode=1;
 }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1});
