'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public/cinematic-refresh.css'), 'utf8');

test('responsive original still precedes one explicitly activated continuous journey',()=>{assert.match(html,/id="gpu-slot"/);assert.match(html,/film-poster-960\.jpg 960w/);assert.match(html,/film-poster-1920\.jpg 1920w/);assert.match(html,/film-poster\.jpg 3840w/);assert.match(html,/fetchpriority="high"/);assert.match(html,/<video id="flight"[^>]*preload="none"/);assert.match(html,/<audio id="score" preload="none"/);assert.doesNotMatch(html,/\bautoplay\b|data-aa-cgi|<section\b/);assert.match(html,/id="start"[^>]*type="button" hidden/)});
test('responsive still assets fit the budget and retain exact UHD original',()=>{for(const [n,max] of [['film-poster-960.jpg',200000],['film-poster-1920.jpg',500000],['film-poster.jpg',1200000]]){const bytes=fs.statSync(path.join(root,'public/journey/assets',n)).size;assert.ok(bytes>20000&&bytes<=max,n+' '+bytes)}});
test('original film fallback is captioned; explicit motion and save-data guards remain',()=>{assert.match(html,/earth-to-stars-mobile\.mp4/);assert.match(html,/earth-to-stars\.mp4/);assert.match(html,/<track kind="captions"[^>]*film\.vtt/);assert.match(html,/Read the journey/);const s=fs.readFileSync(path.join(root,'public/journey/style.css'),'utf8'),j=fs.readFileSync(path.join(root,'public/journey/journey.js'),'utf8');assert.match(s,/prefers-reduced-motion:reduce/);assert.match(s,/max-width:720px/);assert.match(j,/conn\?\.saveData/);assert.match(j,/!e\.isTrusted/);assert.match(j,/visibilitychange/);assert.match(j,/pagehide/)});
