'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {verifyVisualCandidate}=require('./stage-final-visual-qa.cjs');
const root=path.resolve(__dirname,'../public'),candidate=verifyVisualCandidate();
const prefix='/_visual-qa/',port=Number(process.env.PORT)||4175;
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.mp4':'video/mp4','.vtt':'text/vtt','.xml':'application/xml','.txt':'text/plain'};
http.createServer((req,res)=>{
 let p;try{p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);return res.end();}
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
 if(p.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({available:false,customerExecution:false,error:'Local QA only; no provider or customer service'}));}
 if(p==='/_visual-qa'){res.writeHead(302,{Location:prefix});return res.end();}
 if(!p.startsWith(prefix)&&(/^\/platform(?:\/|$)/.test(p)||/^\/knowledge(?:\/|$)/.test(p))){res.writeHead(302,{Location:'/workspace/'});return res.end();}
 const qa=p.startsWith(prefix),base=qa?candidate.root:root,rel=qa?p.slice(prefix.length):p.slice(1);
 let file;try{file=path.resolve(base,rel);if(file!==base&&!file.startsWith(base+path.sep)){res.writeHead(403);return res.end();}if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');}catch{res.writeHead(400);return res.end();}
 fs.stat(file,(e,stat)=>{if(e||!stat.isFile()){res.writeHead(404);return res.end('Not found');}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');if(qa){res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'");}
 res.setHeader('Accept-Ranges','bytes');const rg=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');if(rg){let a=Number(rg[1]),b=Math.min(rg[2]?Number(rg[2]):stat.size-1,stat.size-1);if(a>b||a>=stat.size){res.writeHead(416);return res.end();}res.writeHead(206,{'Content-Range':`bytes ${a}-${b}/${stat.size}`,'Content-Length':b-a+1});if(req.method==='HEAD')return res.end();return fs.createReadStream(file,{start:a,end:b}).pipe(res);}
 res.setHeader('Content-Length',stat.size);if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);});
}).listen(port,'127.0.0.1',()=>console.log('Ad Astra final visual QA: http://127.0.0.1:'+port+prefix));
