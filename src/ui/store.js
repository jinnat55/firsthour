// Browser-only persistence. Namespace 'fh1:'. Falls back to memory if localStorage is unavailable.
// Raw pasted messages are NEVER stored; only redacted text, and only after the user presses Save.

export const NS = 'fh1:';

/** All keys the app may write. Trust panel lists these; eraseAll removes every 'fh1:' key. */
export const KEYS = Object.freeze({
  answers: 'answers',     // IncidentAnswers
  progress: 'progress',   // Record<stepId, boolean>
  refs: 'refs',           // Record<bodyName, referenceNumber string <= 64 chars>
  evidence: 'evidence',   // string[] redacted messages (max 10, each <= 20 000 chars)
  prefs: 'prefs',         // { helper: boolean, contrast: 'normal'|'high' }
});

/** @type {Map<string,string>} */
const memory = new Map();
let backend = detect();

function detect() {
  try {
    const k = `${NS}__probe`;
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    return null;
  }
}

/** @returns {boolean} true if data survives a reload. */
export function isPersistent() {
  return backend !== null;
}

/**
 * @template T
 * @param {keyof typeof KEYS} key
 * @param {T} fallback
 * @returns {T}
 */
export function load(key, fallback) {
  const raw = backend ? backend.getItem(NS + KEYS[key]) : memory.get(NS + KEYS[key]);
  if (raw === null || raw === undefined) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * @param {keyof typeof KEYS} key
 * @param {unknown} value
 */
export function save(key, value) {
  if (!(key in KEYS)) throw new Error(`store: unknown key ${String(key)}`);
  const raw = JSON.stringify(value);
  if (backend) {
    try {
      backend.setItem(NS + KEYS[key], raw);
      return;
    } catch {
      backend = null; // quota or privacy mode: degrade to memory
    }
  }
  memory.set(NS + KEYS[key], raw);
}

/** @returns {{ key: string, bytes: number }[]} every 'fh1:' entry currently stored. */
export function describeStored() {
  const out = [];
  if (backend) {
    for (let i = 0; i < backend.length; i++) {
      const k = backend.key(i);
      if (k && k.startsWith(NS)) out.push({ key: k, bytes: (backend.getItem(k) || '').length });
    }
  } else {
    for (const [k, v] of memory) out.push({ key: k, bytes: v.length });
  }
  return out.sort((a, b) => a.key.localeCompare(b.key));
}

/** Remove every 'fh1:' key (memory and localStorage). Does not touch the offline asset cache. */
export function eraseAll() {
  memory.clear();
  if (!backend) return;
  const doomed = [];
  for (let i = 0; i < backend.length; i++) {
    const k = backend.key(i);
    if (k && k.startsWith(NS)) doomed.push(k);
  }
  doomed.forEach((k) => backend.removeItem(k));
}
