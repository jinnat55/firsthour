// Tiny DOM builder. The ONLY way views create elements. Text goes through textContent; no HTML strings.

const FORBIDDEN_ATTRS = new Set(['style', 'innerhtml', 'outerhtml', 'srcdoc']);

/**
 * Create an element.
 * @param {string} tag
 * @param {Record<string, any>|null} [attrs]  class, id, aria-*, data-*, type, href, for, etc.
 *   `on: { click: fn }` attaches listeners. Boolean true sets an empty attribute; false/null/undefined skips.
 *   'style' and on* string attributes are rejected (CSP: no inline styles or handlers).
 * @param {...(Node|string|number|null|undefined|false|Array<any>)} children  strings become text nodes.
 * @returns {HTMLElement}
 */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (key === 'on') {
      for (const [evt, fn] of Object.entries(value || {})) el.addEventListener(evt, fn);
      continue;
    }
    const lower = key.toLowerCase();
    if (FORBIDDEN_ATTRS.has(lower) || lower.startsWith('on')) throw new Error(`h(): attribute "${key}" not allowed`);
    if (value === false || value === null || value === undefined) continue;
    el.setAttribute(key, value === true ? '' : String(value));
  }
  append(el, children);
  return el;
}

/**
 * @param {Node} parent
 * @param {Array<any>} children
 */
function append(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) append(parent, child);
    else parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/**
 * Replace all children of `root`.
 * @param {Element} root
 * @param {...Node} nodes
 */
export function mount(root, ...nodes) {
  root.replaceChildren(...nodes);
}

/**
 * Polite screen-reader announcement via #announcer.
 * @param {string} message
 */
export function announce(message) {
  const live = document.getElementById('announcer');
  if (!live) return;
  live.textContent = '';
  // Next frame so repeated identical messages are still announced.
  requestAnimationFrame(() => { live.textContent = message; });
}
