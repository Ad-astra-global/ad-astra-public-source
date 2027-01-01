import json,re,threading,sys
from pathlib import Path
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from urllib.parse import urlsplit
site=Path('site');cfg=json.loads((site/'vercel.json').read_text());routes=cfg['routes']
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*args): pass
 def do_GET(self): self.serve()
 def do_HEAD(self): self.serve()
 def do_POST(self): self.serve()
 def do_OPTIONS(self): self.serve()
 def serve(self):
  url=urlsplit(self.path).path
  for rule in routes:
   m=re.fullmatch(rule['src'],url)
   if m and (not rule.get('methods') or self.command in rule['methods']): break
  dest=rule.get('dest','/404.html').replace('$1',m.group(1) if m and m.lastindex else '')
  p=site/dest.lstrip('/');assert p.is_file(),dest
  self.send_response(rule.get('status',200))
  ct={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf','.txt':'text/plain'}.get(p.suffix,'application/octet-stream')
  self.send_header('Content-Type',ct)
  for k,v in rule.get('headers',{}).items():self.send_header(k,v)
  b=p.read_bytes();self.send_header('Content-Length',str(len(b)));self.end_headers()
  if self.command!='HEAD':self.wfile.write(b)
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler); threading.Thread(target=srv.serve_forever,daemon=True).start();url='http://127.0.0.1:%s'%srv.server_port
if '--http-only' in sys.argv:
 from urllib.request import Request,urlopen
 from urllib.error import HTTPError
 def status(path,method='GET'):
  try:
   with urlopen(Request(url+path,method=method)) as f:
    f.read();return f.status,dict(f.headers)
  except HTTPError as e:return e.code,dict(e.headers)
 for path in ['/','/style.css','/coming-soon.js','/graphics/one-flight.js','/assets/journey/scene-3-wide.webp']+[f'/assets/journey/{n}-{v}.webp' for n in ['arrival-hero']+[f'scene-{i}' for i in range(1,8)] for v in ['wide','portrait']]:
  for method in ['GET','HEAD']:assert status(path,method)[0]==200,(path,method)
 for path in ['/api/ask','/checkout','/workspace/','/sign-in','/vercel.json','/index.html','/STYLE.CSS','/assets/score.wav','/assets/arrival.png','/assets/cinematic/ai-cloud.jpg','/assets/journey/scene-8-wide.webp','/evidence/journey-artwork.json']:
  for method in ['GET','HEAD']:assert status(path,method)[0]==404,(path,method)
 assert status('/','POST')[0]==404
 assert status('/','OPTIONS')[0]==404
 assert "connect-src 'none'" in status('/')[1]['Content-Security-Policy']
 print('PASS local loopback route simulation: all responsive artwork allowed, held routes denied, POST/OPTIONS denied, strict CSP.')
 srv.shutdown();sys.exit(0)
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 try:
  c=browser.new_context(viewport={'width':1366,'height':900});p=c.new_page();errors=[];outside=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:outside.append(r.url) if not r.url.startswith(url+'/') else None)
  p.add_init_script("window.__contexts=0;window.__draws=0;const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){if(t==='webgl2')window.__contexts++;return gc.call(this,t,...args)};const da=WebGL2RenderingContext.prototype.drawArrays;WebGL2RenderingContext.prototype.drawArrays=function(...a){window.__draws++;return da.apply(this,a)};")
  a=p.goto(url+'/');assert a.status==200;assert "connect-src 'none'" in a.headers['content-security-policy'];assert p.locator('h1').count()==1;assert p.evaluate('window.__contexts')==0;assert p.locator('#prepare').is_enabled();assert p.locator('#journey-poster').get_attribute('src')=='/assets/journey/arrival-hero-wide.webp';assert p.locator('main').count()==1;assert p.locator('section').count()==0;assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');p.screenshot(path='evidence/desktop-1366.png')
  for path in ['/api/ask','/checkout','/workspace/','/sign-in','/vercel.json','/index.html']:assert p.request.get(url+path).status==404,path
  assert p.request.head(url+'/').status==200 and p.request.post(url+'/').status==404
  p.locator('#prepare').evaluate('el=>el.click()');assert p.locator('#start').is_hidden();assert p.evaluate('window.__contexts')==0
  p.locator('#prepare').click();p.locator('#start').wait_for(state='visible');assert p.locator('#start').is_enabled()
  assert p.evaluate('window.__contexts')==0
  p.locator('#start').evaluate('el=>el.click()');assert p.evaluate('window.__contexts')==0
  p.locator('#start').click();assert p.locator('#status').inner_text().startswith('Graphics unavailable'),p.locator('#status').inner_text()
  assert p.evaluate('window.__draws')==0;assert p.locator('#gpu-slot canvas').count()==0;assert p.locator('#start').is_disabled()
  assert not errors,errors;assert not outside,outside
  print('PASS Chromium desktop: zero context before trusted start, synthetic prepare/start denied, real software path denied, zero shader draws, no network egress, six held routes return 404, CSP enforced.')
  c.close()
  for width in (390,320):
   c=browser.new_context(viewport={'width':width,'height':844},reduced_motion='reduce');p=c.new_page();p.goto(url+'/');assert p.locator('#prepare').is_disabled();assert p.locator('h1').is_visible();assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');assert p.locator('#transcript').count()==1;p.screenshot(path=f'evidence/mobile-{width}.png');p.locator('#explore-still').click();assert p.locator('#chapter-counter').inner_text()=='01 / 07';
   for chapter in range(2,8):
    p.locator('#next-chapter').click();assert p.locator('#chapter-counter').inner_text()==f'{chapter:02} / 07';assert p.locator('#gpu-slot canvas').count()==0
   p.locator('#return-earth').click();p.locator('#read-fallback').click();assert p.locator('#transcript').get_attribute('open') is not None;assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');c.close()
  print('PASS mobile 390/320: no overflow, static content accessible, reduced-motion prevents preparation.')
  c=browser.new_context(java_script_enabled=False,viewport={'width':390,'height':844});p=c.new_page();p.goto(url+'/');assert p.locator('h1').is_visible();assert p.locator('#prepare').is_hidden();assert p.locator('#transcript').is_visible();assert p.locator('noscript').is_visible();c.close()
  print('PASS no JavaScript: written journey and brand/status accessible; graphics controls hidden.')
 finally:browser.close();srv.shutdown()


