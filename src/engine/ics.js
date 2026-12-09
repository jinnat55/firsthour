// RFC 5545 calendar export for follow-up reminders. PURE (inject `now`).
/** @typedef {import('./types.js').Reminder} Reminder */
/** @typedef {import('./types.js').Plan} Plan */

const DAY_MS = 24 * 60 * 60 * 1000;
const encoder = new TextEncoder();

/**
 * Escape TEXT values: backslash, semicolon, comma, newline.
 * @param {string} s
 * @returns {string}
 */
export function escapeIcsText(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n');
}

/**
 * Fold a content line at 75 octets (UTF-8 aware), continuation = CRLF + space.
 * @param {string} line
 * @returns {string}
 */
export function foldLine(line) {
  if (encoder.encode(line).length <= 75) return line;
  const parts = [];
  let current = '';
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const n = encoder.encode(ch).length;
    if (bytes + n > limit) {
      parts.push(current);
      current = '';
      bytes = 0;
      limit = 74; // the leading space of a continuation line counts as one octet
    }
    current += ch;
    bytes += n;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

/**
 * @param {Date} d
 * @returns {string} 'YYYYMMDDTHHMMSSZ'
 */
export function toIcsUtc(d) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

/**
 * Default follow-ups at now + 1, 3, 7 and 30 days.
 * @param {Plan} plan
 * @param {Date} now
 * @returns {Reminder[]}
 */
export function defaultReminders(plan, now) {
  const hasMoney = plan.steps.some((s) => s.id === 'follow_up_bank');
  const at = (days) => new Date(now.getTime() + days * DAY_MS);
  return [
    {
      title: 'Call bank for an update',
      description: hasMoney
        ? 'Ask your bank about the recall or dispute. Quote your case number and write down who you spoke to.'
        : 'Check in with your bank or provider about anything unfamiliar on your accounts.',
      start: at(1),
      durationMin: 15,
    },
    {
      title: 'Check your report status',
      description: 'Look at the reports you made (bank, police, national fraud service) and note any updates or reference numbers.',
      start: at(3),
      durationMin: 15,
    },
    {
      title: 'Review statements',
      description: 'Go through bank, card and payment-app activity. Report anything unfamiliar the same day.',
      start: at(7),
      durationMin: 15,
    },
    {
      title: 'Watch for recovery scams',
      description: 'Anyone who contacts you offering to get money back for a fee is a scammer. Official agencies never charge to recover money.',
      start: at(30),
      durationMin: 15,
    },
  ];
}

/**
 * Build a VCALENDAR with one VEVENT (and a 15-minute VALARM) per reminder.
 * @param {Reminder[]} reminders
 * @param {{ now: Date }} opts
 * @returns {string}
 */
export function buildIcs(reminders, { now }) {
  const stamp = toIcsUtc(now);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FirstHour//EN', 'CALSCALE:GREGORIAN'];
  reminders.forEach((r, i) => {
    const end = new Date(r.start.getTime() + r.durationMin * 60 * 1000);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${i}-${stamp}@firsthour.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${toIcsUtc(r.start)}`,
      `DTEND:${toIcsUtc(end)}`,
      `SUMMARY:${escapeIcsText(r.title)}`,
      `DESCRIPTION:${escapeIcsText(r.description)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(r.title)}`,
      'TRIGGER:-PT15M',
      'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}
