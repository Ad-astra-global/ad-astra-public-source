'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('homepage recovery creates a fresh canvas without inheriting old telemetry',()=>{
 const code=fs.readFileSync(path.resolve(__dirname,'../public/graphics/homepage-qa-binding.js'),'utf8');
 const line=code.match(/const old=\$\('canvas'\),canvas=d\.createElement\('canvas'\);canvas\.id=old\.id;canvas\.setAttribute\('aria-hidden','true'\);old\.replaceWith\(canvas\);let fallback=null;/)?.[0];
 assert.ok(line,'the actual replacement block must allocate a new canvas');
 let replaced; const old={id:'aa-graphics-canvas',dataset:{firstFrame:'submitted',frames:'999',bufferPixels:'9999'},replaceWith(value){replaced=value}};
 const d={createElement(tag){assert.equal(tag,'canvas');return {dataset:{},setAttribute(k,v){this[k]=v;}}}};
 new Function('$','d',line)(id=>{assert.equal(id,'canvas');return old},d);
 assert.notEqual(old,replaced);assert.equal(replaced.id,old.id);assert.equal(replaced['aria-hidden'],'true');assert.deepEqual(replaced.dataset,{});
 assert.equal(old.dataset.frames,'999');
});