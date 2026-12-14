const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const elements = new Map();
const document = {
  getElementById(id) {
    if (!elements.has(id)) {
      elements.set(id, { addEventListener(event, callback) { this[event] = callback; } });
    }
    return elements.get(id);
  }
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/js/json-string-codec.js'), 'utf8'), { document });
const input = elements.get('string-input');
const output = elements.get('string-result');
const status = elements.get('string-status');
const escape = elements.get('escape-text').onclick;
const decode = elements.get('unescape-json').onclick;

input.value = 'a\n"\\\u00e7';
const original = input.value;
escape();
assert.equal(output.value, JSON.stringify(original));
input.value = output.value;
decode();
assert.equal(output.value, original);
input.value = '"unterminated';
decode();
assert.equal(output.value, '');
assert.match(status.textContent, /^Invalid JSON string/);
input.value = '{}';
decode();
assert.equal(output.value, '');
assert.match(status.textContent, /^Valid JSON, but not a string/);
input.value = '"recovered"';
decode();
assert.equal(output.value, 'recovered');
assert.match(status.textContent, /^Decoded one/);
input.input();
assert.equal(output.value, '');
assert.equal(status.textContent, '');
console.log('JSON string codec: round trip, error recovery and stale-output reset passed.');
