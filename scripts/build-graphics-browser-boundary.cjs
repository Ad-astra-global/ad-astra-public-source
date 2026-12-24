'use strict';
const fs=require('node:fs');const path=require('node:path');
const {buildGraphicsAtlas}=require('../lib/graphics-intelligence-core.cjs');
const {PROFILES}=require('../lib/graphics-capability-contract.cjs');
const root=path.resolve(__dirname,'..');
const serialize=v=>JSON.stringify(v,null,2);
const freeze=`const deepFreeze = value => { if(value && typeof value === 'object'){Object.values(value).forEach(deepFreeze);Object.freeze(value);}return value; };\n`;
const atlas=buildGraphicsAtlas();
const outputs={
 'public/graphics/scene-atlas.js':`/* Generated from the canonical core. Run scripts/build-graphics-browser-boundary.cjs; do not hand-edit. */\n${freeze}export const GRAPHICS_ATLAS = deepFreeze(${serialize(atlas)});\nexport const GRAPHICS_CORE_VERSION = GRAPHICS_ATLAS.version;\nexport const SYSTEMS = GRAPHICS_ATLAS.systems;\nexport const SCENE_ATLAS = deepFreeze(Object.fromEntries(GRAPHICS_ATLAS.scenes.map(scene=>[scene.system,scene])));\nexport function getScene(id){return Object.hasOwn(SCENE_ATLAS,id)?SCENE_ATLAS[id]:null;}\n`,
 'public/graphics/profile-budgets.js':`/* Generated from the canonical capability contract. */\n${freeze}export const PROFILES = deepFreeze(${serialize(PROFILES)});\n`
};
for(const [name,body] of Object.entries(outputs)){const p=path.join(root,name);if(process.argv.includes('--check')){if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!==body)throw Error('graphics-browser-boundary-drift:'+name);}else{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,body);}}
