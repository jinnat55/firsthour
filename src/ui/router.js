// Hash router. Only hashes starting with '#/' are routes; other hashes (e.g. '#main' skip link) are ignored.

/** Route table: name -> pattern. ':step' is the only param. Order matters. */
export const ROUTES = Object.freeze([
  ['home', '/'],
  ['wizard', '/start/:step'],   // step 1..4
  ['plan', '/plan'],
  ['evidence', '/evidence'],
  ['report', '/report'],
  ['shield', '/shield'],
  ['helper', '/helper'],
  ['trust', '/trust'],
]);

/**
 * Parse a location hash. PURE (testable in Node).
 * @param {string} hash e.g. '#/start/2'
 * @returns {{ name: string, params: Record<string,string> } | null} null if not a route hash; unknown route -> { name: 'home' }.
 */
export function parseHash(hash) {
  if (!hash || !hash.startsWith('#/')) return null;
  const path = hash.slice(1).replace(/\/+$/, '') || '/';
  for (const [name, pattern] of ROUTES) {
    const p = pattern.split('/');
    const s = path.split('/');
    if (p.length !== s.length) continue;
    /** @type {Record<string,string>} */
    const params = {};
    const ok = p.every((seg, i) => {
      if (seg.startsWith(':')) { params[seg.slice(1)] = decodeURIComponent(s[i]); return s[i] !== ''; }
      return seg === s[i];
    });
    if (ok) return { name, params };
  }
  return { name: 'home', params: {} };
}

/**
 * @param {string} name
 * @param {Record<string,string|number>} [params]
 * @returns {string} hash, e.g. href('wizard', {step: 2}) -> '#/start/2'
 */
export function href(name, params = {}) {
  const entry = ROUTES.find(([n]) => n === name);
  if (!entry) throw new Error(`router: unknown route ${name}`);
  return '#' + entry[1].replace(/:(\w+)/g, (_, k) => encodeURIComponent(String(params[k] ?? '')));
}

/**
 * Start listening. Calls onRoute immediately for the current hash (defaults to home).
 * @param {(route: { name: string, params: Record<string,string> }) => void} onRoute
 * @returns {() => void} stop function
 */
export function startRouter(onRoute) {
  const handle = () => {
    const route = parseHash(location.hash);
    if (route) onRoute(route);
  };
  window.addEventListener('hashchange', handle);
  // First load: a non-route hash (e.g. '#main' after reload) still renders home.
  onRoute(parseHash(location.hash) ?? { name: 'home', params: {} });
  return () => window.removeEventListener('hashchange', handle);
}
