'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('GTX homepage keeps Earth-to-stars primary CTA with the corporate mandate', () => {
  const html = read('public/index.html');
  assert.match(html, /class="mobile-primary" href="\/journey\/">Earth to the stars/);
  assert.match(html, /class="button light" href="\/journey\/">Begin the Earth-to-stars journey/);
  assert.match(html, /class="hero-secondary" href="\/life\/">Explore Life Intelligence/);
  assert.match(html, /class="hero-secondary" href="\/workspace\/">Open workspace/);
  assert.match(html, /Intelligence for everyday life — one place for the next step/);
  assert.match(html, /<p class="brand-mandate">Advancing Intelligence\. Serving Humanity\.<\/p>/);
});

test('seven branding routes carry exact launch language without removing held disclosures', () => {
  const expected = new Map([
    ['public/about/index.html', 'Advancing Intelligence. Serving Humanity.'],
    ['public/company/index.html', 'Advancing Intelligence. Serving Humanity.'],
    ['public/index.html', 'Advancing Intelligence. Serving Humanity.'],
    ['public/life/index.html', 'Intelligence for Everyday Life.'],
    ['public/platform/index.html', 'Advancing Intelligence. Serving Humanity.'],
    ['public/products/index.html', 'Advancing Intelligence. Serving Humanity.'],
    ['public/workspace/index.html', 'Intelligence for Everyday Life.']
  ]);
  for (const [file, phrase] of expected) {
    const html = read(file);
    assert.ok(html.includes(phrase), `${file} missing ${phrase}`);
    assert.match(html, /class="brand-mandate"/);
  }
  assert.match(read('public/life/index.html'), /PUBLIC LAUNCH CANDIDATE/);
  assert.match(read('public/life/index.html'), /Preview candidate\. Features, availability and subscriptions/);
  assert.match(read('public/platform/index.html'), /Engine paused — release checks pending/);
  assert.match(read('public/workspace/index.html'), /Results here do not establish a production release/);
});

test('brand mandate has a visible route-local style on every affected stylesheet', () => {
  for (const file of [
    'public/style.css',
    'public/markets/style.css',
    'public/life/style.css',
    'public/products/style.css',
    'public/workspace/style.css'
  ]) {
    assert.match(read(file), /\.brand-mandate\{[^}]*color:var\(--gold\)/, `${file} lacks mandate styling`);
  }
});

test('verification workflow uses permitted protected events', () => {
  const workflow = read('.github/workflows/verify.yml');
  assert.match(workflow, /on: \[pull_request, workflow_dispatch\]/);
  assert.doesNotMatch(workflow, /on: \[push,/);
});
