#!/usr/bin/env node
/**
 * Every screen of the desk with more than 500 products, on a phone and on a computer, the way the owner sees it. Run tests/big/shop.mjs first.
 *   node tests/big/desk.mjs <folder for the pictures>
 */
import { chromium } from 'playwright';
import { base, ok, report, say } from './shop.mjs';

const folder = process.argv[2];
export const sizes = [['phone', { width: 390, height: 844 }], ['computer', { width: 1440, height: 900 }]];
export const screens = ['Dashboard', 'Dashboard/numbers', 'Orders', 'Orders//add', 'Repairs', 'Trade-ins', 'Messages', 'Messages/answered', 'Customers', 'Products', 'Products//add', 'Products/low', 'Products/part', 'Products/waiting', 'Products/finish', 'Products/hidden', 'Products/ledger', 'Products/categories', 'Products/book', 'Buying', 'Buying//add', 'Buying/buy', 'Buying/still', 'Buying/suppliers', 'Ledger', 'Ledger/sent',
  'Website', 'Website/banner', 'Website/deals', 'Website/today', 'Website/phones', 'Website/news', 'Website/brands', 'Website/reviews', 'Website/sale', 'Website/codes', 'Website/gifts', 'Settings', 'Settings/contact', 'Settings/promises', 'Settings/accounts', 'Settings/repair-prices', 'Settings/trade-in', 'Settings/delivery', 'Settings/alerts', 'Settings/password', 'Settings/team', 'Settings/ledger', 'Settings/backups'];
export const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
export async function open(viewport, slow = 1) {
  const context = await browser.newContext({ viewport, hasTouch: viewport.width < 500, isMobile: viewport.width < 500, extraHTTPHeaders: { 'CF-Connecting-IP': `2001:db8::${Math.floor(Math.random() * 60000).toString(16)}` } }), page = await context.newPage(), problems = [];
  page.on('pageerror', (e) => problems.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('401')) problems.push(m.text()); });
  await page.goto(`${base}/admin`); await page.getByLabel('Email').fill('owner@example.test'); await page.getByLabel('Password', { exact: true }).fill('local-password'); await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('heading', { name: 'Dashboard' }).waitFor();
  if (slow > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
  return { page, problems };
}
/** What is wrong with a screen at first sight: something wider than the screen, a word that is cut off, a button too small for a finger, a field without a name. */
export const look = (page, part = '.dk-main') => page.evaluate((part) => {
  const out = [], seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0'; };
  const word = (e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} "${(e.innerText || e.getAttribute('aria-label') || e.getAttribute('placeholder') || '').trim().slice(0, 40).replace(/\n/g, ' ')}"`;
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`the page is ${document.documentElement.scrollWidth - innerWidth} px wider than the screen`);
  const root = document.querySelector(part); if (!root) return ['nothing is there'];
  for (const e of root.querySelectorAll('*')) { if (e.children.length || !e.textContent.trim() || !seen(e)) continue; const r = e.getBoundingClientRect(), size = parseFloat(getComputedStyle(e).fontSize); if (size > 34 && !e.closest('.dk-grand')) out.push(`letters of ${Math.round(size)} px: ${word(e)}`); if (e.textContent.trim().length > 4 && r.width < size * 1.6 && r.height > size * 3) out.push(`one letter under the other: ${word(e)}`); }
  for (const e of [...root.querySelectorAll('button, a, input, select, textarea')].slice(0, 900)) {
    if (!seen(e) || e.closest('details:not([open])') && !e.closest('summary')) continue; const r = e.getBoundingClientRect(), hit = e.closest('label')?.getBoundingClientRect() ?? r;
    if (innerWidth < 500 && Math.max(r.height, hit.height) < (e.matches('.link') ? 24 : 32) && getComputedStyle(e).display !== 'inline') out.push(`only ${Math.round(r.height)} px high: ${word(e)}`);
    if (e.matches('input:not([type=hidden]), select, textarea') && !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')) out.push(`nobody can hear what this is: ${word(e)} ${e.name}`);
    if (e.matches('button, a') && !(e.innerText || '').trim() && !e.getAttribute('aria-label') && !e.title && !e.querySelector('.sr, img[alt]')) out.push(`no name: ${word(e)}`);
  }
  for (const e of [...root.querySelectorAll('*')].slice(0, 9000)) { if (e.children.length || !e.textContent.trim() || !seen(e)) continue; const s = getComputedStyle(e); if (/undefined|NaN|\[object|Infinity/.test(e.textContent) && !/^(.*, )?(\d+ × )?undefined(, .*)?$/.test(e.textContent)) out.push(`says ${e.textContent.slice(0, 60)}`); if (e.scrollWidth > e.clientWidth + 2 && s.overflowX === 'hidden' && s.textOverflow !== 'ellipsis' && !e.closest('.sr') && !e.matches('.sr')) out.push(`cut off: ${word(e)}`); }
  return [...new Set(out)];
}, part);
if (process.argv[1]?.endsWith('desk.mjs')) {
  say('the first look at every screen');
  await Promise.all(sizes.map(async ([name, viewport]) => {
    const { page, problems } = await open(viewport);
    for (const s of screens) {
      const t = Date.now();
      await page.evaluate((h) => { location.hash = h; }, `#${s}`); await page.waitForTimeout(60); await page.waitForLoadState('networkidle'); await page.waitForTimeout(320); const took = Date.now() - t - 880;
      const found = await look(page), n = await page.evaluate(() => document.querySelectorAll('.dk-main *').length);
      ok(!found.length, `${name} ${s}: ${found.length} things: ${found.slice(0, 8).join(' | ')}`); ok(!problems.length, `${name} ${s}, errors: ${problems.splice(0).join(' | ').slice(0, 300)}`); ok(n < 6000, `${name} ${s}: ${n} elements on one screen`);
      if (await page.locator('.dk dialog[open]').count() && !s.endsWith('//add')) ok(false, `${name} ${s}: a form is still open`);
      if (folder) { await page.screenshot({ path: `${folder}/${name}-${s.replace(/\W+/g, '-')}.png` }); }
      if (took > 700) console.log(`${name} ${s}: ${took} ms, ${n} elements`);
    }
  }));
  await browser.close();
  if (report('The desk')) process.exitCode = 1;
}
