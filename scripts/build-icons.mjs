#!/usr/bin/env node
// Draws the app icons and the link-sharing image from the logo in src/config/logo.ts.
// Run it again only if the logo changes: node scripts/build-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { logo } from '../src/config/logo.ts';

const mark = `<path fill="#fff" d="${logo.body}"/><path fill="#a7ca28" d="${logo.crescent}${logo.leaf}"/>`;
const icon = (pad, radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="${radius}" fill="#1c1c1c"/><svg x="${pad}" y="${pad - 1}" width="${100 - pad * 2}" height="${100 - pad * 2}" viewBox="376 8 172 206">${mark}</svg></svg>`;
writeFileSync('public/icon.svg', icon(13, 24));

const font = readFileSync('node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2').toString('base64');
const share = `<style>@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900;font-stretch:75% 125%}*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#a7ca28;font-family:M;overflow:hidden;position:relative}
.ink{position:absolute;inset:0;background:#1c1c1c;clip-path:polygon(690px 0,100% 0,100% 100%,570px 100%)}
p{position:absolute;bottom:58px;font-weight:800;font-stretch:118%;font-size:96px;line-height:.95;letter-spacing:-.045em;color:#1c1c1c}
.need{left:60px}.ask{left:676px;color:#fff}svg{position:absolute;right:60px;top:56px;height:96px}</style>
<p class="need">NEED<br>THE BEST<br>IPHONE?</p><div class="ink"></div><p class="ask">ASK<br>IPHONE<br>WORLD.</p>
<svg viewBox="${logo.viewBox}"><path fill="#fff" fill-rule="evenodd" d="${logo.letters}"/>${mark}<path fill="none" stroke="#fff" stroke-width="8.6" stroke-linejoin="round" d="${logo.world}"/></svg>`;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const shot = async (file, html, width, height) => {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>body{margin:0}</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file });
  await page.close();
};
const square = (size, pad) => shot(`public/icon-${size}.png`, icon(pad, 0), size, size);
await Promise.all([square(192, 18), square(512, 18), shot('public/icon-maskable-512.png', icon(24, 0), 512, 512), shot('public/apple-touch-icon.png', icon(15, 0), 180, 180), shot('public/share.png', share, 1200, 630)]);
await browser.close();
