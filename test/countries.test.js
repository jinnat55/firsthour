// Real data checks: these fail until every route is verified (by design).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES, TARGET_CODES, getCountry, listCountries } from '../src/engine/countries.js';
import { BODY_ROLES } from '../src/engine/types.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

describe('country routes', () => {
  it('has the XX fallback, last in listCountries()', () => {
    const list = listCountries();
    assert.equal(list.at(-1)?.code, 'XX');
  });

  it('covers at least the first 12 TARGET_CODES', () => {
    const codes = new Set(COUNTRIES.map((c) => c.code));
    for (const code of TARGET_CODES.slice(0, 12)) assert.ok(codes.has(code), `missing ${code}`);
  });

  it('every route has unique code, name, bank-first ordering, https urls and lastChecked date', () => {
    const seen = new Set();
    for (const c of COUNTRIES) {
      assert.ok(!seen.has(c.code), `duplicate ${c.code}`);
      seen.add(c.code);
      assert.match(c.code, /^[A-Z]{2}$/);
      assert.ok(c.name && c.bankFirstNote, c.code);
      assert.match(c.source, /^https:\/\//, c.code);
      assert.match(c.lastChecked, DATE, `${c.code} lastChecked`);
      assert.ok(c.bodies.length >= 2, `${c.code} needs >= 2 bodies`);
      assert.equal(c.bodies[0].role, 'bank', `${c.code} bank first`);
      for (const b of c.bodies) {
        assert.match(b.url, /^https:\/\//, `${c.code} ${b.name}`);
        assert.ok(BODY_ROLES.includes(b.role), `${c.code} ${b.role}`);
      }
    }
  });

  it('getCountry is case-insensitive and falls back to XX', () => {
    assert.equal(getCountry('us')?.code, 'US');
    assert.equal(getCountry('ZZ')?.code, 'XX');
    assert.equal(getCountry('')?.code, 'XX');
  });
});
