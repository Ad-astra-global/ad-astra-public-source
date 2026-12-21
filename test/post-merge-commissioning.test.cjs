'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

test('commissioning remains blocked without deployment, GTX, and CRC evidence',()=>{
  const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../public/release-manifest.json'),'utf8'));
  assert.equal(manifest.publicLaunchEnabled,false);
  assert.equal(manifest.engineAvailable,false);
  assert.equal(manifest.revenueCatalog.productionAccepted,false);
  assert.equal(manifest.acceptance.gtx.productionRequired,true);
  assert.equal(manifest.acceptance.crcSeparation.productionRequired,true);
  assert.notEqual(manifest.acceptance.gtx.status,'verified');
  assert.notEqual(manifest.acceptance.crcSeparation.status,'verified');
});
