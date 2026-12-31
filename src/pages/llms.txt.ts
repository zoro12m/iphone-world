import type { APIContext } from 'astro';
import { place } from '~/config/shop';
import { getCatalog, pageCache } from '~/lib/catalog';
import { goodsOf } from '~/lib/goods';
import { getShop } from '~/lib/shop';

/** What the shop is, in plain text, for assistants that answer questions about it. The same facts as on the pages, and nothing that is not there. */
export async function GET({ url, site, cache }: APIContext) {
  cache.set(pageCache);
  const [{ products }, shop] = await Promise.all([getCatalog(), getShop()]), { items, parts } = goodsOf(products);
  const at = (path: string) => new URL(path, site ?? url.origin).href;
  const facts = [
    shop.address && `Address: ${shop.address.join(', ')}`, shop.hours && `Opening hours: ${shop.hours.join('; ')}`, shop.phone && `Phone: ${shop.phone}`, shop.whatsapp && `WhatsApp: https://wa.me/${shop.whatsapp}`,
    'Payment: cash, when the customer gets it. No card and no account needed.',
  ].filter(Boolean);
  return new Response(
    `# iPhone World\n\n> A phone shop in ${place.city}, ${place.country}: new and pre-owned iPhones, accessories, repairs and trade-ins. An independent shop, not affiliated with Apple.\n\n${facts.map((f) => `- ${f}`).join('\n')}\n\n## Pages\n\n${[
      ['Shop', '/shop', 'every product with its price and whether it is in stock'], ...parts.filter((p) => !['all', 'accessories'].includes(p.slug) && items.some((i) => i.parts.includes(p.slug))).map((p) => [p.name, `/shop?show=${p.slug}`, 'a part of the shop']),
      ['Repairs', '/repair', 'send one message and get a price'], ['Trade in', '/trade-in', 'what an old iPhone is worth'], ['Track', '/track', 'where an order or a repair is'], ['Delivery and payment', '/help', 'how ordering works, delivery, warranty and returns'], ['Contact', '/contact', 'how to reach the shop'],
    ].map(([name, path, what]) => `- [${name}](${at(path)}): ${what}`).join('\n')}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } },
  );
}
