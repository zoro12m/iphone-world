import { place, type Shop } from '~/config/shop';
import { clock, dayNames, readHours } from './hours';

/** What the site tells search engines, in their own words. Only what the shop typed or what the database knows. */
type Data = Record<string, unknown>;

/** The place on the map, when the link of the shop says it in numbers. */
const spot = (url: string | null) => { const m = url && (/[@=](-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/.exec(url) ?? /!3d(-?\d{1,2}\.\d{3,})!4d(-?\d{1,3}\.\d{3,})/.exec(url)); return m ? { '@type': 'GeoCoordinates', latitude: Number(m[1]), longitude: Number(m[2]) } : null; };

export const storeId = (base: string) => new URL('/#shop', base).href;
export function storeSchema(shop: Shop, base: string): Data {
  const hours = readHours(shop.hours), geo = spot(shop.mapUrl), pages = [shop.instagram, shop.facebook, shop.tiktok].filter(Boolean);
  // The city has a line of its own, so it is not said twice.
  const street = shop.address?.join(', ').replace(new RegExp(`(^|, )(${place.city}|${place.country})(?=,|$)`, 'gi'), '').replace(/^, /, '');
  return {
    '@type': 'MobilePhoneStore', '@id': storeId(base), name: shop.name, url: new URL('/', base).href, logo: new URL('/icon-512.png', base).href, image: new URL('/share.png', base).href,
    address: { '@type': 'PostalAddress', ...(street && { streetAddress: street }), addressLocality: place.city, addressCountry: place.code },
    ...(geo && { geo }), ...(shop.mapUrl && { hasMap: shop.mapUrl }), ...(shop.phone && { telephone: shop.phone }), ...(shop.email && { email: shop.email }), ...(pages.length && { sameAs: pages }),
    ...(hours && { openingHoursSpecification: hours.map((d) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${dayNames[d.day]}`, opens: clock(d.opens), closes: clock(d.closes) })) }),
    currenciesAccepted: 'USD', paymentAccepted: 'Cash',
  };
}

export const siteSchema = (shop: Shop, base: string): Data => ({ '@type': 'WebSite', '@id': new URL('/#site', base).href, name: shop.name, url: new URL('/', base).href, inLanguage: 'en', publisher: { '@id': storeId(base) } });

/** Where a page stands: Home, then the shop, then its part. */
export const trailSchema = (trail: [string, string][], base: string): Data => ({
  '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(path, base).href })),
});
