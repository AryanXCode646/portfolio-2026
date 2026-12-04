/**
 * Client-side input escaping, URL validation, and safe DOM rendering helpers.
 *
 * Note: Static sites hosted on GitHub Pages do not have a server-side security
 * layer; these utilities enforce safe DOM construction and URL protocol checks
 * in the browser and are not a substitute for server-side validation.
 */

(function (global) {
  'use strict';

  const SAFE_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);
  const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

  /**
   * Strip ASCII control characters (preserving \t, \n, \r) and escape HTML entities.
   * @param {unknown} input
   * @returns {string}
   */
  function escapeHtml(input) {
    if (input === null || input === undefined) return '';
    const str = String(input).replace(CONTROL_CHARS_RE, '');
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .replace(/`/g, '&#x60;')
      .replace(/=/g, '&#x3D;');
  }

  /**
   * Validate a URL string and reject dangerous or obfuscated protocols.
   * Allows https:, http:, mailto:, and same-page #fragments.
   * @param {unknown} rawUrl
   * @param {{ allowRelative?: boolean }} [options]
   * @returns {{ valid: boolean, url: string, reason?: string }}
   */
  function validateUrl(rawUrl, options = {}) {
    if (rawUrl === null || rawUrl === undefined) {
      return { valid: false, url: '#', reason: 'empty' };
    }

    const stripped = String(rawUrl).replace(CONTROL_CHARS_RE, '').trim();
    if (!stripped) {
      return { valid: false, url: '#', reason: 'empty' };
    }

    // Reject protocol-relative URLs (//evil.example)
    if (stripped.startsWith('//')) {
      return { valid: false, url: '#', reason: 'protocol-relative' };
    }

    // Allow safe same-page fragment anchors
    if (stripped.startsWith('#')) {
      if (/^#[a-zA-Z0-9_-]*$/.test(stripped)) {
        return { valid: true, url: stripped };
      }
      return { valid: false, url: '#', reason: 'invalid-fragment' };
    }

    // Reject whitespace/control-char obfuscation inside scheme (e.g. "java\tscript:")
    const normalizedForScheme = stripped.replace(/[\s\u0000-\u001F]+/g, '');
    const schemeMatch = normalizedForScheme.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
    if (schemeMatch) {
      const scheme = schemeMatch[1].toLowerCase() + ':';
      if (!SAFE_PROTOCOLS.has(scheme)) {
        return { valid: false, url: '#', reason: `blocked-protocol:${scheme}` };
      }
      try {
        const parsed = new URL(stripped);
        if (!SAFE_PROTOCOLS.has(parsed.protocol)) {
          return { valid: false, url: '#', reason: `blocked-protocol:${parsed.protocol}` };
        }
        return { valid: true, url: parsed.href };
      } catch (_err) {
        return { valid: false, url: '#', reason: 'malformed-url' };
      }
    }

    if (options.allowRelative && !stripped.includes(':')) {
      return { valid: true, url: stripped };
    }

    return { valid: false, url: '#', reason: 'missing-safe-scheme' };
  }

  /**
   * Convenience wrapper returning a safe URL string or '#'.
   * @param {unknown} rawUrl
   * @param {{ allowRelative?: boolean }} [options]
   * @returns {string}
   */
  function sanitizeUrl(rawUrl, options = {}) {
    return validateUrl(rawUrl, options).url;
  }

  /**
   * Render a limited Markdown subset (**bold**, *italic*, `code`, [text](url), newlines)
   * into a DocumentFragment using only safe DOM APIs (createElement + createTextNode).
   * Untrusted HTML tags, SVG payloads, and event handlers are rendered strictly as text.
   * @param {Document} doc
   * @param {unknown} input
   * @returns {DocumentFragment}
   */
  function renderSafeMarkdownFragment(doc, input) {
    const fragment = doc.createDocumentFragment();
    if (input === null || input === undefined) return fragment;

    const text = String(input).replace(CONTROL_CHARS_RE, '');
    const lines = text.split('\n');

    // Matches [label](url), **bold**, *italic*, or `code`
    const tokenRe = /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;

    lines.forEach((line, lineIdx) => {
      if (lineIdx > 0) {
        fragment.appendChild(doc.createElement('br'));
      }

      let lastIndex = 0;
      let match;
      tokenRe.lastIndex = 0;

      while ((match = tokenRe.exec(line)) !== null) {
        if (match.index > lastIndex) {
          fragment.appendChild(doc.createTextNode(line.slice(lastIndex, match.index)));
        }

        if (match[2] !== undefined && match[3] !== undefined) {
          const checked = validateUrl(match[3]);
          if (checked.valid && !checked.url.startsWith('#')) {
            const link = doc.createElement('a');
            link.href = checked.url;
            link.textContent = match[2];
            link.className = 'ai-link';
            if (checked.url.startsWith('http://') || checked.url.startsWith('https://')) {
              link.target = '_blank';
              link.rel = 'noopener noreferrer';
            }
            fragment.appendChild(link);
          } else {
            fragment.appendChild(doc.createTextNode(match[2]));
          }
        } else if (match[4] !== undefined) {
          const strong = doc.createElement('strong');
          strong.textContent = match[4];
          fragment.appendChild(strong);
        } else if (match[5] !== undefined) {
          const em = doc.createElement('em');
          em.textContent = match[5];
          fragment.appendChild(em);
        } else if (match[6] !== undefined) {
          const code = doc.createElement('code');
          code.className = 'ai-code';
          code.textContent = match[6];
          fragment.appendChild(code);
        }

        lastIndex = tokenRe.lastIndex;
      }

      if (lastIndex < line.length) {
        fragment.appendChild(doc.createTextNode(line.slice(lastIndex)));
      }
    });

    return fragment;
  }

  /**
   * Recursively freeze an object graph to prevent accidental runtime mutation.
   * @template T
   * @param {T} obj
   * @returns {T}
   */
  function deepFreeze(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    Object.freeze(obj);
    Object.keys(obj).forEach((prop) => {
      if (obj[prop] && typeof obj[prop] === 'object' && !Object.isFrozen(obj[prop])) {
        deepFreeze(obj[prop]);
      }
    });
    return obj;
  }

  /**
   * Create a client-side UI submission throttle (not a server-side rate limit).
   * @param {number} maxRequests
   * @param {number} windowMs
   * @returns {() => boolean}
   */
  function createRateLimiter(maxRequests = 3, windowMs = 10000) {
    const timestamps = [];
    return function checkRateLimit() {
      const now = Date.now();
      while (timestamps.length && timestamps[0] <= now - windowMs) {
        timestamps.shift();
      }
      if (timestamps.length >= maxRequests) {
        return false;
      }
      timestamps.push(now);
      return true;
    };
  }

  const SecurityUtils = Object.freeze({
    escapeHtml,
    sanitize: escapeHtml,
    validateUrl,
    sanitizeUrl,
    renderSafeMarkdownFragment,
    deepFreeze,
    createRateLimiter
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SecurityUtils;
  } else {
    global.SecurityUtils = SecurityUtils;
  }
})(typeof window !== 'undefined' ? window : globalThis);
