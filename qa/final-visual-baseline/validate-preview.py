"""Read-only loopback integration checks; no hosted or external customer execution."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import subprocess,os,time,json,io,hashlib,urllib.request,urllib.parse,urllib.error,socket
p=Path(__file__).resolve().parent;repo=p.parents[1];out=Path(os.environ.get('QA_EVIDENCE_DIR',str(repo.parent/'evidence'))).resolve();out.mkdir(parents=True,exist_ok=True)
route_manifest=json.loads((p/'routes.json').read_text());portfolio=json.loads((p/'portfolio.json').read_text());site=p/'site'
sock=socket.socket();sock.bind(('127.0.0.1',0));port=sock.getsockname()[1];sock.close()
server=subprocess.Popen(['node',str(repo/'scripts/preview-final-visual-qa.cjs')],cwd=repo,env={**os.environ,'PORT':str(port)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
origin=f'http://127.0.0.1:{port}';base=origin+'/_visual-qa/'
r={'classification':'Local, loopback, source-integrated QA. Not hosted, physical RTX or production acceptance.','routes':[],'webgl':[],'webgpu':[],'canonical':[],'externalRequests':[],'pageErrors':[]}
def route(req):
 if req.request.url.startswith(base):req.continue_()
 else:r['externalRequests'].append(req.request.url);req.abort()
def wait_until(predicate, seconds=18):
 end=time.monotonic()+seconds
 while time.monotonic()<end:
  if predicate():return
  time.sleep(.1)
 raise RuntimeError("local preview condition timed out")
def shot(c):
 raw=c.screenshot();im=Image.open(io.BytesIO(raw)).convert('RGB');colors=im.getcolors(im.width*im.height);bg=max(colors)[1];n=sum(k for k,v in colors if max(abs(v[j]-bg[j]) for j in range(3))>=40);assert n>30;return hashlib.sha256(raw).hexdigest(),n
try:
 for _ in range(100):
  try:
   with urllib.request.urlopen(base,timeout=1) as q:assert q.status==200;break
  except Exception:time.sleep(.05)
 else:raise RuntimeError('preview did not start')
 with sync_playwright() as sp:
  b=sp.chromium.launch(executable_path=os.environ['QA_CHROMIUM'],headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan,UseSkiaRenderer'])
  for w,h in [(1440,900),(768,1024),(390,844),(320,740)]:
   ctx=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce');ctx.route('**/*',route);pg=ctx.new_page();pg.on('pageerror',lambda e:r['pageErrors'].append(str(e)))
   for item in route_manifest:
    rel=item['path'].lstrip('/');res=pg.goto(base+rel,wait_until='domcontentloaded');assert res is not None and res.status==200
    assert res.headers.get('x-robots-tag')=='noindex, nofollow' and "connect-src 'none'" in res.headers.get('content-security-policy','')
    pg.evaluate('document.fonts.ready');pg.evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))")
    a=pg.evaluate("""()=>({overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(i=>!i.naturalWidth).length,forms:document.forms.length,hrefs:[...document.querySelectorAll('a[href]')].map(a=>a.href),anchors:[...document.querySelectorAll('a[href]')].filter(a=>a.pathname===location.pathname&&a.hash).every(a=>!!document.querySelector(a.hash)),noindex:document.querySelector('meta[name=robots]')?.content.includes('noindex')})""")
    assert a['overflow']<=1 and a['broken']==0 and a['forms']==0 and a['anchors'] and a['noindex'],(rel,w,a)
    for href in a['hrefs']:
     assert href.startswith(base),href
     uri=urllib.parse.urlsplit(href);local=site/urllib.parse.unquote(uri.path[len('/_visual-qa/'):]);local=local/'index.html' if local.is_dir() else local;assert local.is_file(),href
    if not rel:
     assert pg.locator('[data-product-id]').count()==37 and pg.locator('[data-solution-id]').count()==32
     pg.locator('#design-b').click();assert pg.locator('#scene-surface').get_attribute('data-mode')=='static'
    r['routes'].append({'path':'/'+rel,'viewport':[w,h],'links':len(a['hrefs']),'HTTP':200,'CSP':True,'noOverflow':True,'imagesDecoded':True,'noForms':True})
   ctx.close()
  ctx=b.new_context(viewport={'width':1280,'height':900},reduced_motion='no-preference');ctx.route('**/*',route);pg=ctx.new_page();pg.on('pageerror',lambda e:r['pageErrors'].append(str(e)));pg.goto(base,wait_until='networkidle')
  ids=pg.locator('#scene-select option').evaluate_all('(xs)=>xs.map(x=>x.value)')
  for backend in ('design-b','gtx','webgpu'):
   for system in ids:
    pg.locator('#scene-select').select_option(system);pg.locator('#'+backend).click()
    expected='submitted-and-completed' if backend=='webgpu' else 'submitted'
    wait_until(lambda:pg.locator("#scene-surface canvas").count()==1 and pg.locator("#scene-surface canvas").get_attribute("data-first-frame")==expected)
    c=pg.locator('#scene-surface canvas');raw,n=shot(c);stats=c.evaluate('(x)=>({...x.dataset})');assert stats['scene']==system and stats['material']=='physically-inspired' and int(stats['triangles'])>100
    d={'backend':backend,'system':system,'firstFrame':expected,'triangles':int(stats['triangles']),'nonBackgroundPixels':n,'screenshotHash':raw}
    if backend!='webgpu':
     d['renderer']=c.evaluate("""c=>{const g=c.getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}""")
    r['webgpu' if backend=='webgpu' else 'webgl'].append(d)
    pg.locator('#graphics-stop').click();assert pg.locator('#scene-surface').get_attribute('data-mode')=='static'
  pg.locator('#design-b').click();wait_until(lambda:pg.locator("#scene-surface canvas").count()==1 and pg.locator("#scene-surface canvas").get_attribute("data-first-frame")=="submitted")
  lost=pg.locator('#scene-surface canvas').evaluate("(c)=>{let e=c.getContext('webgl2').getExtension('WEBGL_lose_context');if(!e)return false;e.loseContext();return true;}")
  assert lost;wait_until(lambda:pg.locator("#scene-surface").get_attribute("data-mode")=="static");r['contextLossFallback']=True
  video=pg.locator('video');video.scroll_into_view_if_needed();video.evaluate("v=>{v.preload='metadata';v.load()}");wait_until(lambda:video.evaluate("v=>v.readyState")>=1)
  r['film']=video.evaluate("v=>({duration:v.duration,width:v.videoWidth,height:v.videoHeight,captions:v.textTracks.length})");assert 17.9<=r['film']['duration']<=18.1 and r['film']['captions']==1
  ctx.close();b.close()
 # Actual canonical bytes served by same loopback process, not simulated QA copies.
 for rel in ['','workspace/','sign-in/','account/billing/','status/','privacy/','pricing/','platform-preview/']:
  with urllib.request.urlopen(origin+'/'+rel) as response:
   data=response.read();path=repo/'public'/rel/'index.html';assert response.status==200 and data==path.read_bytes();r['canonical'].append({'path':'/'+rel,'HTTP':200,'exactCanonicalBytes':True})
 for rel in ['platform/','knowledge/']:
  with urllib.request.urlopen(origin+'/'+rel) as response:assert response.geturl().endswith('/workspace/');r['canonical'].append({'path':'/'+rel,'redirect':'/workspace/'})
 for rel in ['api/status','api/workspace','api/ask','api/subscriptions']:
  try:urllib.request.urlopen(origin+'/'+rel);raise AssertionError(rel)
  except urllib.error.HTTPError as e:assert e.code==503;r['canonical'].append({'path':'/'+rel,'HTTP':503,'noRuntimeExecution':True})
 assert len(r['routes'])==156 and len(r['webgl'])==14 and len(r['webgpu'])==7 and not r['externalRequests'] and not r['pageErrors']
finally:
 server.terminate();server.wait(timeout=5);(out/'integrated-preview-receipt.json').write_text(json.dumps(r,indent=2)+'\n')
print('PASS: 156/156 routed viewports, 14 WebGL2 and 7 experimental WebGPU software draws, real canonical static byte checks, route redirects, API denied, film and context recovery.')
