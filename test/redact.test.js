import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { luhnValid, findSensitive, applyRedactions, redact } from '../src/engine/redact.js';
import { SAMPLE_MESSAGE } from '../src/engine/sample.js';

describe('luhnValid', () => {
  it('true for 4111111111111111 and 5555555555554444', () => {
    assert.ok(luhnValid('4111111111111111'));
    assert.ok(luhnValid('5555555555554444'));
  });
  it('false for wrong checksum, non-digits, length < 12 or > 19', () => {
    assert.ok(!luhnValid('4111111111111112'));
    assert.ok(!luhnValid('4111-1111-1111-1111'));
    assert.ok(!luhnValid('411111111'));
    assert.ok(!luhnValid('4'.repeat(20)));
  });
});

describe('findSensitive', () => {
  it('finds a spaced/dashed Luhn-valid card and keeps last 4 in the replacement', () => {
    for (const t of ['pay 4111 1111 1111 1111 now', 'pay 4111-1111-1111-1111 now']) {
      const f = findSensitive(t);
      assert.equal(f.length, 1);
      assert.equal(f[0].type, 'card');
      assert.equal(f[0].replacement, '[CARD ****1111]');
    }
  });
  it('ignores 16-digit numbers that fail Luhn', () => {
    assert.deepEqual(findSensitive('ref 4111 1111 1111 1112').filter((f) => f.type === 'card'), []);
  });
  it('finds a valid IBAN (GB82 WEST 1234 5698 7654 32) and rejects a bad checksum', () => {
    const ok = findSensitive('send to GB82 WEST 1234 5698 7654 32 today');
    assert.equal(ok.length, 1);
    assert.equal(ok[0].type, 'iban');
    assert.deepEqual(findSensitive('send to GB83 WEST 1234 5698 7654 32 today').filter((f) => f.type === 'iban'), []);
  });
  it('finds OTP near a keyword ("code is 482913") but not a bare year or amount', () => {
    const f = findSensitive('Your code is 482913.');
    assert.equal(f[0].type, 'otp');
    assert.equal(findSensitive('Founded in 2019 for 1500 dollars').length, 0);
  });
  it('finds emails and international phone numbers', () => {
    const types = findSensitive('write to help.desk+x@bank-secure.example or call +44 20 7946 0958').map((f) => f.type);
    assert.deepEqual(types, ['email', 'phone']);
  });
  it('returns non-overlapping findings sorted by start, card winning over phone', () => {
    const f = findSensitive('card 4111 1111 1111 1111 and +1 555 0100');
    for (let i = 1; i < f.length; i++) assert.ok(f[i].start >= f[i - 1].end);
    assert.deepEqual(f.map((x) => x.type), ['card', 'phone']);
  });
  it('SAMPLE_MESSAGE yields otp, card and phone findings', () => {
    assert.deepEqual(findSensitive(SAMPLE_MESSAGE).map((f) => f.type), ['otp', 'card', 'phone']);
  });
  it('handles 50 kB of input in under 200 ms (no catastrophic backtracking)', () => {
    const inputs = ['a1 '.repeat(17000), '1 '.repeat(25000), 'a'.repeat(50000) + '@', '9'.repeat(50000), ' - '.repeat(17000), 'GB82 '.repeat(10000)];
    for (const text of inputs) {
      const t = performance.now();
      findSensitive(text);
      assert.ok(performance.now() - t < 200, `slow on input starting ${text.slice(0, 8)}`);
    }
  });
});

describe('applyRedactions', () => {
  it('replaces only findings with redact === true', () => {
    const text = 'mail a@b.co or code 123456';
    const f = findSensitive(text).map((x) => (x.type === 'email' ? { ...x, redact: false } : x));
    assert.equal(applyRedactions(text, f), 'mail a@b.co or code [CODE]');
  });
  it('is index-safe when several findings exist', () => {
    assert.equal(redact('x 4111 1111 1111 1111 y code 123456 z').text, 'x [CARD ****1111] y code [CODE] z');
  });
  it('output never contains the original card digits or OTP', () => {
    const { text } = redact(SAMPLE_MESSAGE);
    assert.ok(!text.includes('482913'));
    assert.ok(!text.includes('4111 1111 1111 1111'));
    assert.ok(!text.includes('555 0100'));
  });
});
