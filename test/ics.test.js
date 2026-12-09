import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { escapeIcsText, foldLine, toIcsUtc, defaultReminders, buildIcs } from '../src/engine/ics.js';
import { buildPlan } from '../src/engine/plan.js';
import { SAMPLE_ANSWERS } from '../src/engine/sample.js';

const NOW = new Date('2026-12-09T09:30:00Z');
const plan = buildPlan(SAMPLE_ANSWERS, { now: NOW });

describe('ics helpers', () => {
  it('escapeIcsText escapes backslash, semicolon, comma and newline', () => {
    assert.equal(escapeIcsText('a\\b;c,d\ne'), 'a\\\\b\;c\\,d\\ne');
  });
  it('foldLine folds at 75 octets with CRLF + space and never splits a UTF-8 char', () => {
    const line = `SUMMARY:${'é€'.repeat(60)}`;
    const folded = foldLine(line);
    const enc = new TextEncoder();
    const parts = folded.split('\r\n');
    assert.ok(parts.length > 1);
    parts.forEach((p, i) => {
      assert.ok(enc.encode(p).length <= 75, `part ${i}`);
      if (i > 0) assert.ok(p.startsWith(' '));
    });
    assert.equal(parts.map((p, i) => (i ? p.slice(1) : p)).join(''), line);
    assert.equal(foldLine('short'), 'short');
  });
  it('toIcsUtc formats as YYYYMMDDTHHMMSSZ in UTC', () => assert.equal(toIcsUtc(NOW), '20261209T093000Z'));
});

describe('defaultReminders', () => {
  it('returns 4 reminders at +1, +3, +7, +30 days from now', () => {
    const r = defaultReminders(plan, NOW);
    assert.equal(r.length, 4);
    assert.deepEqual(r.map((x) => (x.start - NOW) / 86400000), [1, 3, 7, 30]);
    assert.deepEqual(r.map((x) => x.title), ['Call bank for an update', 'Check your report status', 'Review statements', 'Watch for recovery scams']);
  });
});

describe('buildIcs', () => {
  const ics = buildIcs(defaultReminders(plan, NOW), { now: NOW });
  it('wraps VEVENTs in VCALENDAR with VERSION:2.0 and PRODID', () => {
    assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//FirstHour//EN\r\n'));
    assert.ok(ics.trimEnd().endsWith('END:VCALENDAR'));
    assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 4);
  });
  it('uses CRLF line endings and ends with CRLF', () => {
    assert.ok(ics.endsWith('\r\n'));
    assert.ok(!/[^\r]\n/.test(ics));
  });
  it('each VEVENT has UID, DTSTAMP, DTSTART, DTEND, SUMMARY, VALARM', () => {
    for (const block of ics.split('BEGIN:VEVENT').slice(1)) {
      for (const k of ['UID:', 'DTSTAMP:', 'DTSTART:', 'DTEND:', 'SUMMARY:', 'BEGIN:VALARM', 'TRIGGER:-PT15M']) assert.ok(block.includes(k), k);
    }
  });
  it('is deterministic for a fixed now', () => {
    assert.equal(ics, buildIcs(defaultReminders(plan, NOW), { now: NOW }));
  });
});
