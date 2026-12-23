/**
 * Facts about the shop, in one place.
 *
 * Anything still `null` is not known yet, and the site leaves it out instead of showing a
 * made-up value. Fill these in before launch.
 */
export const shop = {
  name: 'iPhone World',
  tagline: 'iPhones, repairs and trade-ins',
  /** International format without + or spaces, e.g. "96170123456". Turns on every WhatsApp button. */
  whatsapp: null as string | null,
  /** As you want it shown, e.g. "+961 70 123 456". */
  phone: null as string | null,
  email: null as string | null,
  /** One entry per line. */
  address: null as string[] | null,
  /** Link to the shop on Google Maps. */
  mapUrl: null as string | null,
  /** e.g. [["Monday to Saturday", "9:00 to 20:00"], ["Sunday", "Closed"]] */
  hours: null as [string, string][] | null,
  instagram: null as string | null,
  facebook: null as string | null,
  tiktok: null as string | null,
  currency: 'USD',
  locale: 'en',
};

export function whatsappLink(message: string): string | null {
  return shop.whatsapp ? `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}` : null;
}
