import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildEvidenceSummary } from '../src/engine/evidence.js';
import { buildPlan } from '../src/engine/plan.js';
import { LIMITATION_LINE } from '../src/engine/labels.js';
import { SAMPLE_ANSWERS } from '../src/engine/sample.js';

const NOW = new Date('2026-12-09T09:30:00Z');
const plan = buildPlan(SAMPLE_ANSWERS, { now: NOW });
const input = { answers: SAMPLE_ANSWERS, plan, redactedMessages: ['Your code is [CODE]'], refs: { 'My bank': 'CASE-77', Police: '  ' }, done: { call_bank_now: true }, now: NOW };
const text = buildEvidenceSummary(input);

describe('buildEvidenceSummary', () => {
  it('includes sections in the documented order', () => {
    const order = ['FIRSTHOUR INCIDENT SUMMARY', 'WHAT HAPPENED', 'WHEN', 'AMOUNT', 'SCAMMER IDENTIFIERS', 'MESSAGES', 'REPORTS MADE', 'STEPS', LIMITATION_LINE];
    const pos = order.map((s) => text.indexOf(s));
    assert.ok(pos.every((p) => p >= 0), String(pos));
    assert.deepEqual(pos, [...pos].sort((a, b) => a - b));
  });
  it('includes scammer identifiers, amount, refs and done steps', () => {
    assert.ok(text.includes('+1 555 0100'));
    assert.ok(text.includes('USD 1800'));
    assert.ok(text.includes('My bank: CASE-77'));
    assert.ok(!text.includes('Police:'));
    assert.ok(text.includes('[x] Right now: Call your bank now'));
    assert.ok(text.includes('[ ] Right now: Ask for an urgent recall'));
  });
  it('contains only the redacted messages passed in', () => {
    assert.ok(text.includes('1. Your code is [CODE]'));
    const withCode = buildEvidenceSummary({ ...input, answers: { ...SAMPLE_ANSWERS, details: { notes: 'they said code 998877' } } });
    assert.ok(!withCode.includes('998877'));
  });
  it('ends with the limitation line', () => assert.ok(text.trimEnd().endsWith(LIMITATION_LINE)));
  it('is deterministic for a fixed now', () => assert.equal(text, buildEvidenceSummary(input)));
});
