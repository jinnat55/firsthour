import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RECOVERY_SIGNALS, assessRecoveryOffer, ALWAYS_ADVICE } from '../src/engine/recoveryScam.js';
import { SAMPLE_RECOVERY_MESSAGE } from '../src/engine/sample.js';

const REQUIRED = ['upfront_fee', 'guaranteed_recovery', 'claims_government', 'claims_law_firm', 'crypto_tracing', 'remote_access_request', 'gift_card_or_crypto_payment', 'unsolicited_contact', 'urgency_pressure', 'secrecy_request'];

describe('RECOVERY_SIGNALS', () => {
  it('contains all required signal ids with weight 1-5 and a label', () => {
    const ids = RECOVERY_SIGNALS.map((s) => s.id);
    for (const id of REQUIRED) assert.ok(ids.includes(id), id);
    for (const s of RECOVERY_SIGNALS) {
      assert.ok(s.weight >= 1 && s.weight <= 5, s.id);
      assert.ok(s.label.length > 10, s.id);
      assert.ok(s.pattern instanceof RegExp && !s.pattern.global && s.pattern.ignoreCase, s.id);
    }
  });
});

describe('assessRecoveryOffer', () => {
  it('SAMPLE_RECOVERY_MESSAGE is high and matches upfront_fee, guaranteed_recovery, claims_government, gift_card_or_crypto_payment, secrecy_request', () => {
    const r = assessRecoveryOffer(SAMPLE_RECOVERY_MESSAGE);
    assert.equal(r.level, 'high');
    const ids = r.matched.map((m) => m.id);
    for (const id of ['upfront_fee', 'guaranteed_recovery', 'claims_government', 'gift_card_or_crypto_payment', 'secrecy_request']) assert.ok(ids.includes(id), id);
  });
  it('a neutral message is "unclear", never "safe"', () => {
    const r = assessRecoveryOffer('Hi, your dentist appointment is on Tuesday at 3pm. Reply to confirm.');
    assert.equal(r.level, 'unclear');
    assert.equal(r.score, 0);
    assert.doesNotMatch(JSON.stringify(r), /\bsafe\b(?! to)/i.source ? /\"level\":\"safe\"/ : /x/);
  });
  it('level is only ever high | medium | unclear', () => {
    for (const t of ['', '   ', 'fee', 'We traced your funds', 'pay a fee in bitcoin, guaranteed, FBI', 'hello', 'x'.repeat(30000)]) {
      assert.ok(['high', 'medium', 'unclear'].includes(assessRecoveryOffer(t).level), t.slice(0, 20));
    }
  });
  it('advice always starts with ALWAYS_ADVICE', () => {
    for (const t of ['', 'hello', SAMPLE_RECOVERY_MESSAGE]) assert.ok(assessRecoveryOffer(t).advice.startsWith(ALWAYS_ADVICE));
  });
  it('matched[].match quotes the text that triggered it', () => {
    for (const m of assessRecoveryOffer(SAMPLE_RECOVERY_MESSAGE).matched) {
      assert.ok(SAMPLE_RECOVERY_MESSAGE.toLowerCase().includes(m.match.toLowerCase()), m.id);
    }
  });
  it('caps input at 20 000 chars and handles empty input', () => {
    assert.equal(assessRecoveryOffer('').score, 0);
    assert.equal(assessRecoveryOffer(undefined).level, 'unclear');
    const late = `${'x'.repeat(20000)} guaranteed recovery pay a processing fee`;
    assert.equal(assessRecoveryOffer(late).level, 'unclear');
    const t = performance.now();
    assessRecoveryOffer('pay '.repeat(5000));
    assert.ok(performance.now() - t < 200);
  });
});
