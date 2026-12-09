import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseHash, href } from '../src/ui/router.js';

describe('parseHash', () => {
  it('maps known routes and params', () => {
    assert.deepEqual(parseHash('#/'), { name: 'home', params: {} });
    assert.deepEqual(parseHash('#/plan'), { name: 'plan', params: {} });
    assert.deepEqual(parseHash('#/start/3'), { name: 'wizard', params: { step: '3' } });
    assert.deepEqual(parseHash('#/trust/'), { name: 'trust', params: {} });
  });
  it('unknown route -> home; non-route hash -> null', () => {
    assert.deepEqual(parseHash('#/nope'), { name: 'home', params: {} });
    assert.equal(parseHash('#main'), null);
    assert.equal(parseHash(''), null);
  });
  it('href round-trips', () => {
    assert.equal(href('wizard', { step: 2 }), '#/start/2');
    assert.deepEqual(parseHash(href('shield')), { name: 'shield', params: {} });
  });
});
