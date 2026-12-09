// Guardrails for privacy and offline claims. These must stay green.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CSP = "default-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'";

/** @param {string} dir @returns {string[]} */
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const rel = (p) => relative(ROOT, p).split('\\').join('/');
const shipped = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'styles')), ...walk(join(ROOT, 'assets'))];
const read = (p) => readFileSync(p, 'utf8');

describe('privacy guardrails', () => {
  it('index.html carries the exact CSP meta', () => {
    assert.ok(read(join(ROOT, 'index.html')).includes(`content="${CSP}"`));
  });

  it('no network APIs anywhere in shipped JS', () => {
    const banned = /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*\(|new\s+(XMLHttpRequest|WebSocket|EventSource)\b/;
    for (const f of shipped.filter((p) => p.endsWith('.js'))) assert.doesNotMatch(read(f), banned, rel(f));
  });

  it('no innerHTML/outerHTML/insertAdjacentHTML/document.write/eval/new Function in shipped JS', () => {
    const banned = /\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML|document\.write|\beval\s*\(|new\s+Function\s*\(/;
    for (const f of shipped.filter((p) => p.endsWith('.js'))) assert.doesNotMatch(read(f), banned, rel(f));
  });

  it('no external asset URLs in html/css (no CDN, no webfonts)', () => {
    const files = [join(ROOT, 'index.html'), ...shipped.filter((p) => p.endsWith('.css'))];
    for (const f of files) {
      assert.doesNotMatch(read(f), /(src|href)\s*=\s*["']https?:|url\(\s*["']?https?:|@import|@font-face/i, rel(f));
    }
  });

  it('no inline style or on* handler attributes in index.html', () => {
    assert.doesNotMatch(read(join(ROOT, 'index.html')), /\sstyle=|\son[a-z]+=/i);
  });

  it('engine is pure: no DOM, storage or clock reads', () => {
    for (const f of walk(join(ROOT, 'src/engine'))) {
      assert.doesNotMatch(read(f), /\b(window|document|localStorage|sessionStorage|navigator)\b|Date\.now\(/, rel(f));
    }
  });
});

describe('offline', () => {
  it('sw.js ASSETS lists every shipped file', () => {
    const sw = read(join(ROOT, 'sw.js'));
    for (const f of shipped) assert.ok(sw.includes(`'./${rel(f)}'`), `sw.js missing ./${rel(f)}`);
  });
});
