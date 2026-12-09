// Small browser helpers shared by views. No network, no innerHTML.
import { SAMPLE_ANSWERS } from '../engine/sample.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Create an SVG element (attributes only; no style attribute).
 * @param {string} tag
 * @param {Record<string, string|number|null|undefined>} [attrs]
 * @param {...(Node|null|undefined|false)} children
 * @returns {SVGElement}
 */
export function svg(tag, attrs = {}, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || k.toLowerCase() === 'style' || k.toLowerCase().startsWith('on')) continue;
    el.setAttribute(k, String(v));
  }
  for (const c of children) if (c) el.append(c);
  return el;
}

/** @returns {boolean} */
export function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Copy text to the clipboard; falls back to selecting a hidden textarea.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.className = 'u-visually-hidden';
  document.body.append(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

/**
 * Download text as a file using a Blob and a temporary link (stays on this device).
 * @param {string} filename
 * @param {string} text
 * @param {string} [mime]
 */
export function downloadText(filename, text, mime = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.className = 'u-visually-hidden';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Briefly change a button's label (e.g. "Copied"). */
export function flashLabel(btn, label, ms = 1800) {
  const original = btn.dataset.label || btn.textContent;
  btn.dataset.label = original;
  btn.textContent = label;
  setTimeout(() => { btn.textContent = original; }, ms);
}

/** @returns {boolean} true when stored answers look usable (validated again by the engine). */
export function hasAnswers(store) {
  const a = store.load('answers', null);
  return !!(a && a.country && a.elapsed && Array.isArray(a.what) && a.what.length);
}

export { SAMPLE_ANSWERS };

/** Reflect saved prefs on <html> (CSS keys off data-helper / data-contrast). */
export function applyPrefs(store) {
  const prefs = store.load('prefs', { helper: false, contrast: 'normal' });
  document.documentElement.dataset.helper = prefs.helper ? 'on' : 'off';
  document.documentElement.dataset.contrast = prefs.contrast === 'high' ? 'high' : 'normal';
}
