'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const http = require('node:http');
const path = require('node:path');

const root = path.join(__dirname, '..');

function request(port, requestPath) {
  return new Promise((resolve, reject) => {
    const req = http.get({hostname: '127.0.0.1', port, path: requestPath}, res => {
      res.resume();
      res.once('end', () => resolve(res.statusCode));
    });
    req.once('error', reject);
  });
}

test('local preview rejects NUL paths without terminating and remains available', async () => {
  const port = 41000 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.join(root, 'scripts/preview.cjs')], {
    cwd: root,
    env: {...process.env, PORT: String(port)},
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let output = '';
  const started = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`preview did not start: ${output}`)), 3000);
    child.stdout.on('data', chunk => {
      output += chunk;
      if (output.includes(`127.0.0.1:${port}`)) {clearTimeout(timer); resolve();}
    });
    child.once('error', error => {clearTimeout(timer); reject(error);});
    child.once('exit', code => {
      if (code !== null && code !== 0) {clearTimeout(timer); reject(new Error(`preview exited ${code}: ${output}`));}
    });
  });
  try {
    await started;
    assert.equal(await request(port, '/%00'), 400);
    assert.equal(await request(port, '/'), 200);
  } finally {
    child.kill();
  }
});
