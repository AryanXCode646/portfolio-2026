'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const AxeBuilder = require('@axe-core/playwright').default;

const XSS_PAYLOADS = [
  '<script>window.__xss=1</script>',
  '<img src=x onerror="window.__xss=2">',
  '<svg onload="window.__xss=3">',
  '<svg/onload=window.__xss=4>',
  '[trap](javascript:window.__xss=5)',
  '<<img src=x onerror=window.__xss=6>>',
  '"><script>window.__xss=7</script>',
  '<math><mtext><table><mglyph><style><!--</style><img src=x onerror=window.__xss=8>'
];

test.describe('Portfolio 2026 — Functional, Security, Accessibility & Responsive Suite', () => {
  test('loads cleanly without page errors or CSP violations', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page).toHaveTitle(/Aryan Saxena/);
    await expect(page.locator('#projects-grid .project-card')).toHaveCount(6);
    expect(errors).toEqual([]);
  });

  test('neutralizes XSS payloads in FAQ Assistant, Terminal CLI, and Intent Simulator DOM', async ({ page }) => {
    await page.goto('/');

    // 1. Test Portfolio FAQ Assistant
    await page.click('#ai-companion-btn');
    await expect(page.locator('#ai-companion-panel')).toHaveClass(/active/);

    for (const payload of XSS_PAYLOADS) {
      await page.fill('#ai-user-query', payload);
      await page.click('#ai-input-form button[type="submit"]');
    }

    const faqDangerousTags = await page.locator('#ai-messages-box script, #ai-messages-box img, #ai-messages-box svg, #ai-messages-box iframe').count();
    expect(faqDangerousTags).toBe(0);

    // 2. Test Interactive Terminal
    for (const payload of XSS_PAYLOADS) {
      await page.fill('#terminal-input', payload);
      await page.press('#terminal-input', 'Enter');
    }

    const termDangerousTags = await page.locator('#terminal-output script, #terminal-output img, #terminal-output svg, #terminal-output iframe').count();
    expect(termDangerousTags).toBe(0);

    // 3. Test Intent Simulator
    for (const payload of XSS_PAYLOADS) {
      await page.fill('#monopoly-cmd-input', payload);
      await page.click('#monopoly-input-form button[type="submit"]');
    }

    const xssFlag = await page.evaluate(() => window.__xss);
    expect(xssFlag).toBeUndefined();
  });

  test('all interactive components function accurately', async ({ page }) => {
    await page.goto('/');

    // Theme toggle
    const initialTheme = await page.locator('html').getAttribute('data-theme');
    await page.click('#theme-toggle-btn');
    const nextTheme = await page.locator('html').getAttribute('data-theme');
    expect(nextTheme).not.toBe(initialTheme);

    // Skills search & reset
    await page.fill('#skill-search-input', 'Qiskit');
    await expect(page.locator('#skills-grid .skill-card')).toHaveCount(1);
    await page.fill('#skill-search-input', 'nonexistent_skill_xyz');
    await expect(page.locator('#reset-skill-search-btn')).toBeVisible();
    await page.click('#reset-skill-search-btn');
    await expect(page.locator('#skills-grid .skill-card')).toHaveCount(12);

    // Project filtering & Case Study Modal focus management
    await page.click('#project-filter-tabs button[data-filter="scientific"]');
    await expect(page.locator('#projects-grid .project-card')).toHaveCount(2);
    await page.click('#project-filter-tabs button[data-filter="all"]');
    await expect(page.locator('#projects-grid .project-card')).toHaveCount(6);

    const openBtn = page.locator('button[data-open-project="q-plastic"]');
    await openBtn.click();
    await expect(page.locator('#project-modal')).toHaveClass(/active/);
    await expect(page.locator('#modal-project-title')).toContainText('Q-Plastic');

    await page.click('.modal-tab-btn[data-tab-target="tab-verify"]');
    await expect(page.locator('#tab-verify')).toHaveClass(/active/);

    await page.keyboard.press('Escape');
    await expect(page.locator('#project-modal')).not.toHaveClass(/active/);
    await expect(openBtn).toBeFocused();

    // Neural Sandbox deterministic computation
    const readoutBefore = await page.locator('#neural-output-readout').textContent();
    await page.selectOption('#neural-act-select', 'gelu');
    const readoutAfter = await page.locator('#neural-output-readout').textContent();
    expect(readoutAfter).toContain('Activation: GELU');
    expect(readoutAfter).not.toBe(readoutBefore);

    // Intent Simulator
    await page.click('.voice-cmd-pill >> nth=0');
    await expect(page.locator('#monopoly-intent-display')).toHaveText('SIM_ROUTE_QPLASTIC');

    // Terminal CLI
    await page.click('.term-chip[data-cmd="project q-plastic"]');
    await expect(page.locator('#terminal-output')).toContainText('Q-Plastic');
    await page.fill('#terminal-input', 'clear');
    await page.press('#terminal-input', 'Enter');
    await expect(page.locator('#terminal-output')).toHaveText('');
  });

  test('passes WCAG 2.2 AA accessibility audit with zero critical or serious violations', async ({ page }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    const seriousOrCritical = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(seriousOrCritical, JSON.stringify(seriousOrCritical, null, 2)).toEqual([]);
  });

  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    test(`no horizontal overflow at ${width}px viewport`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    });
  }

  test('mobile navigation toggles aria-expanded accurately', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const menuBtn = page.locator('#mobile-menu-btn');
    await expect(menuBtn).toBeVisible();
    await expect(menuBtn).toHaveAttribute('aria-expanded', 'false');

    await menuBtn.click();
    await expect(menuBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#nav-links')).toHaveClass(/mobile-open/);

    await page.keyboard.press('Escape');
    await expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
  });

  test('respects prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#typing-text')).not.toHaveText('');
  });

  test('renders cleanly when Cloudflare _headers HTTP security headers are served', async ({ page }) => {
    const headersRaw = fs.readFileSync(path.join(__dirname, '..', '_headers'), 'utf8');
    const securityHeaders = {};
    for (const line of headersRaw.split('\n')) {
      const m = line.match(/^\s{2}([A-Za-z-]+):\s*(.+)$/);
      if (m) securityHeaders[m[1].toLowerCase()] = m[2].trim();
    }

    await page.route('http://127.0.0.1:4173/**', async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        headers: {
          ...response.headers(),
          ...securityHeaders
        }
      });
    });

    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const res = await page.goto('/');
    expect(res.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(res.headers()['x-content-type-options']).toBe('nosniff');
    expect(res.headers()['x-frame-options']).toBe('DENY');
    await expect(page.locator('#projects-grid .project-card')).toHaveCount(6);
    expect(errors).toEqual([]);
  });

  test('does not expose phone number and preserves email, social links, and contact form', async ({ page }) => {
    await page.goto('/');

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('9219191966');
    expect(bodyText).not.toContain('Phone / WhatsApp');

    await expect(page.locator('.secure-phone-target')).toHaveCount(0);
    await expect(page.locator('#copy-phone-btn')).toHaveCount(0);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);

    await expect(page.locator('#contact .secure-email-target')).toHaveText('aryansaxena407@gmail.com');
    await expect(page.locator('#copy-email-btn')).toBeVisible();

    await expect(page.locator('a[href="https://github.com/AryanXCode646"]').first()).toBeVisible();
    await expect(page.locator('a[href="https://www.linkedin.com/in/aryan-saxena-0213363ab"]').first()).toBeVisible();

    await page.fill('#contact-name', 'Test User');
    await page.fill('#contact-email', 'test@example.com');
    await page.fill('#contact-message', 'Checking contact form functionality.');
    await page.click('#contact-form button[type="submit"]');
    await expect(page.locator('#toast-container')).toContainText('mail client');
  });
});
