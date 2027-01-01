import type { APIRoute } from 'astro';
import { logo } from '~/config/logo';
import { phoneLink } from '~/config/shop';
import { getShop } from '~/lib/shop';

const safe = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * What somebody sees when they open a page and have no internet. `public/sw.js` keeps it on their device, so everything it needs is in it: no other file, no script.
 * Only what the owner typed is on it. "Try again" is a link to the page they wanted, because this one shows under its address.
 */
export const GET: APIRoute = async () => {
  const shop = await getShop();
  const facts = [
    shop.phone && ['Call us', `<a href="${safe(phoneLink(shop.phone))}">${safe(shop.phone)}</a>`],
    shop.address && ['Where we are', shop.address.map(safe).join('<br>')],
    shop.hours && ['Opening hours', shop.hours.map(safe).join('<br>')],
  ].filter(Boolean) as [string, string][];
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#ffffff"><title>No internet | ${safe(shop.name)}</title>
<style>*{margin:0;box-sizing:border-box}body{min-height:100svh;display:grid;place-items:center;padding:32px 24px;background:#f5f6f1;color:#4b4f45;font:400 1.0625rem/1.6 system-ui,sans-serif}main{width:min(100%,440px);display:grid;gap:24px;padding:40px 32px;border-radius:28px;background:#fff;box-shadow:0 1px 2px #14151214,0 8px 24px #1415120d}svg{height:44px;justify-self:start}h1{color:#141512;font-size:2rem;line-height:1.1;letter-spacing:-.03em}dl{display:grid;gap:16px}dt{font-size:.9375rem}dd{color:#141512;font-weight:600}a{color:inherit}.go{display:grid;place-items:center;min-height:52px;border-radius:14px;background:#141512;color:#fff;font-weight:600;text-decoration:none}:focus-visible{outline:3px solid #a7ca28;outline-offset:3px}</style></head>
<body><main><svg viewBox="${logo.viewBox}" role="img" aria-label="${safe(shop.name)}"><path fill="#141512" fill-rule="evenodd" d="${logo.letters}"/><path fill="#141512" d="${logo.body}"/><path fill="#a7ca28" d="${logo.crescent}${logo.leaf}"/><path fill="none" stroke="#141512" stroke-width="8.6" stroke-linejoin="round" d="${logo.world}"/></svg>
<h1>No internet just now</h1><p>This page needs a connection. What is in your bag stays there.</p><a class="go" href="">Try again</a>${facts.length ? `<dl>${facts.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>` : ''}</main></body></html>`;
  return new Response(page, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'X-At': String(Date.now()),
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    },
  });
};
