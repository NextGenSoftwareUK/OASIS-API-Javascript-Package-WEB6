// Deep audit SDK-13: every client call shown in the README exists.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const WEB6Client = require('../src/index').default;

test('README examples call methods the client has', () => {
  const client = new WEB6Client({ persistSession: false });
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  const missing = [...readme.matchAll(/\bweb6\.(\w+)(?:\.(\w+))?\(/g)]
    .filter(([, a, b]) => typeof (b ? client[a]?.[b] : client[a]) !== 'function')
    .map(([call]) => call);
  assert.deepStrictEqual(missing, []);
});
