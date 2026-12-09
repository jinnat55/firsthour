import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateAnswers, matchesWhen, fillScript, computeUrgency, buildPlan } from '../src/engine/plan.js';
import { STEPS, SOURCES, REQUIRED_STEP_IDS } from '../src/engine/steps.js';
import { TIERS, CERTAINTIES, EVENTS } from '../src/engine/types.js';
import { SAMPLE_ANSWERS } from '../src/engine/sample.js';

const NOW = new Date('2026-12-09T09:30:00Z');
const base = (over = {}) => ({ country: 'US', elapsed: 'under_1h', what: ['paid_bank_transfer'], details: {}, createdAt: NOW.toISOString(), ...over });

describe('validateAnswers', () => {
  it('accepts SAMPLE_ANSWERS', () => {
    assert.deepEqual(validateAnswers(SAMPLE_ANSWERS), { ok: true, errors: [] });
  });
  it('rejects missing/invalid country, elapsed, empty what, unknown event', () => {
    const r = validateAnswers({ country: 'usa', elapsed: 'later', what: ['paid_card', 'nope'] });
    assert.equal(r.ok, false);
    assert.deepEqual(r.errors.sort(), ['country', 'elapsed', 'what[1]'].sort());
    assert.ok(validateAnswers(base({ what: [] })).errors.includes('what'));
    assert.deepEqual(validateAnswers(null).errors, ['answers']);
  });
  it('rejects negative or non-finite amount and notes over 2000 chars', () => {
    assert.ok(validateAnswers(base({ details: { amount: -1 } })).errors.includes('details.amount'));
    assert.ok(validateAnswers(base({ details: { amount: Infinity } })).errors.includes('details.amount'));
    assert.ok(validateAnswers(base({ details: { notes: 'x'.repeat(2001) } })).errors.includes('details.notes'));
    assert.equal(validateAnswers(base({ details: { amount: 0, notes: 'x'.repeat(2000) } })).ok, true);
  });
});

describe('matchesWhen', () => {
  it('empty object always matches', () => assert.equal(matchesWhen({}, base()), true));
  it('anyOf is OR within the key', () => {
    assert.equal(matchesWhen({ anyOf: ['paid_crypto', 'paid_bank_transfer'] }, base()), true);
    assert.equal(matchesWhen({ anyOf: ['paid_crypto'] }, base()), false);
  });
  it('elapsed and countries combine with AND', () => {
    assert.equal(matchesWhen({ elapsed: ['under_1h'], countries: ['US'] }, base()), true);
    assert.equal(matchesWhen({ elapsed: ['under_1h'], countries: ['GB'] }, base()), false);
    assert.equal(matchesWhen({ elapsed: ['over_7d'], countries: ['US'] }, base()), false);
  });
});

describe('fillScript', () => {
  it('fills {amount} with currency formatting, {method}, {timeAgo}', () => {
    const out = fillScript('{amount} | {method} | {timeAgo}', base({ details: { amount: 1800, currency: 'USD' } }));
    assert.equal(out, '$1,800 | a bank transfer | less than an hour ago');
  });
  it('uses neutral words when values are missing', () => {
    const out = fillScript('{amount} | {method} | {timeAgo}', base({ what: ['clicked_link'] }));
    assert.equal(out, 'money | a payment | less than an hour ago');
  });
  it('leaves unknown {tokens} and null scripts untouched', () => {
    assert.equal(fillScript(null, base()), null);
    assert.equal(fillScript('keep {other}', base()), 'keep {other}');
  });
});

describe('computeUrgency', () => {
  it('critical: under_1h bank transfer (Maria)', () => assert.equal(computeUrgency(SAMPLE_ANSWERS), 'critical'));
  it('high: over_7d with any paid_* or shared_*', () => assert.equal(computeUrgency(base({ elapsed: 'over_7d' })), 'high'));
  it('normal: only clicked_link', () => assert.equal(computeUrgency(base({ what: ['clicked_link'] })), 'normal'));
});

describe('buildPlan', () => {
  it('is deterministic for the same answers and now', () => {
    assert.deepEqual(buildPlan(SAMPLE_ANSWERS, { now: NOW }), buildPlan(SAMPLE_ANSWERS, { now: NOW }));
  });
  it('orders steps by TIERS, keeping catalogue order inside a tier', () => {
    const plan = buildPlan(SAMPLE_ANSWERS, { now: NOW });
    const idx = plan.steps.map((s) => TIERS.indexOf(s.tier));
    assert.deepEqual(idx, [...idx].sort((a, b) => a - b));
    const catalogueOrder = STEPS.map((s) => s.id);
    for (const tier of TIERS) {
      const ids = plan.steps.filter((s) => s.tier === tier).map((s) => catalogueOrder.indexOf(s.id));
      assert.deepEqual(ids, [...ids].sort((a, b) => a - b));
    }
  });
  it('Maria plan starts with call_bank_now then request_recall in tier now', () => {
    const plan = buildPlan(SAMPLE_ANSWERS, { now: NOW });
    assert.deepEqual(plan.steps.slice(0, 2).map((s) => s.id), ['call_bank_now', 'request_recall']);
    assert.equal(plan.steps[0].tier, 'now');
    assert.match(plan.steps[0].script, /\$1,800/);
  });
  it('always includes stop_contact, report_official, save_evidence, recovery_scam_warning', () => {
    for (const ev of EVENTS) {
      const ids = buildPlan(base({ what: [ev] }), { now: NOW }).steps.map((s) => s.id);
      for (const id of ['stop_contact', 'report_official', 'save_evidence', 'recovery_scam_warning']) assert.ok(ids.includes(id), `${ev} -> ${id}`);
    }
  });
  it('does not mutate the STEPS catalogue', () => {
    const before = JSON.stringify(STEPS);
    const plan = buildPlan(SAMPLE_ANSWERS, { now: NOW });
    plan.steps[0].how.push('x');
    plan.steps[0].title = 'changed';
    assert.equal(JSON.stringify(STEPS), before);
    assert.ok(Object.isFrozen(STEPS) && Object.isFrozen(STEPS[0]) && Object.isFrozen(STEPS[0].how));
  });
  it('throws TypeError on invalid answers', () => {
    assert.throws(() => buildPlan({ country: 'US' }, { now: NOW }), TypeError);
    assert.throws(() => buildPlan(SAMPLE_ANSWERS, {}), TypeError);
  });
  it('adds a US-only caveat note for non-US countries when a US source is cited', () => {
    assert.ok(buildPlan(base({ country: 'GB' }), { now: NOW }).notes.some((n) => /US guidance/.test(n)));
    assert.ok(!buildPlan(base({ country: 'US' }), { now: NOW }).notes.some((n) => /US guidance/.test(n)));
  });
});

describe('step catalogue', () => {
  it('contains every REQUIRED_STEP_IDS id exactly once and nothing duplicated', () => {
    const ids = STEPS.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of REQUIRED_STEP_IDS) assert.equal(ids.filter((x) => x === id).length, 1, id);
  });
  it('every step has a valid tier, certainty, 1-5 how items and title <= 70 chars', () => {
    for (const s of STEPS) {
      assert.ok(TIERS.includes(s.tier), s.id);
      assert.ok(CERTAINTIES.includes(s.certainty), s.id);
      assert.ok(s.how.length >= 1 && s.how.length <= 5, s.id);
      assert.ok(s.title.length <= 70, `${s.id} title ${s.title.length}`);
      assert.match(s.id, /^[a-z]+(_[a-z0-9]+)*$/);
    }
  });
  it('every sourceKey exists in SOURCES and every source url is https with a YYYY-MM-DD lastChecked', () => {
    for (const s of STEPS) assert.ok(SOURCES[s.sourceKey], `${s.id} -> ${s.sourceKey}`);
    for (const [k, src] of Object.entries(SOURCES)) {
      assert.match(src.url, /^https:\/\//, k);
      assert.match(src.lastChecked, /^\d{4}-\d{2}-\d{2}$/, k);
    }
  });
  it('every EVENTS value triggers at least one tier "now" step', () => {
    for (const ev of EVENTS) {
      const plan = buildPlan(base({ what: [ev] }), { now: NOW });
      assert.ok(plan.steps.some((s) => s.tier === 'now'), ev);
    }
  });
  it('no step text promises recovery (no "guarantee", "will get your money back")', () => {
    for (const s of STEPS) {
      const text = [s.title, s.why, ...s.how, s.script || ''].join(' ');
      assert.doesNotMatch(text, /guarantee|will get your money back|will be refunded|you will recover/i, s.id);
    }
  });
});
