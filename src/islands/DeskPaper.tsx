import type { ComponentChildren } from 'preact';
import type { ShopSettings } from '~/lib/shop';
import { Mark } from './Logo';
import type { Booking, DeskProduct, Order, Person } from './desk-types';
import { niceDate } from './ui';

/** A customer keeps the paper for a warranty, so a day on it has its year. */
const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const reached = (row: Person, status: string) => (row.status === status ? [...(row.history ?? [])].reverse().find((h) => h.status === status)?.at ?? row.updated_at : null);
const ended = (paid: boolean, how: string, at: string) => `${paid ? `Paid and ${how}` : how[0].toUpperCase() + how.slice(1)} ${day(at)}`;
const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);
/** The numbers of the shop, one below the other. What the owner did not type yet is left out. */
const reach = (s: ShopSettings) => [...lines(s.addressEn), s.phoneDisplay, s.email].filter(Boolean);

/** Only on paper, never on the screen: who the shop is, and which order or repair this is, since when. */
function Head({ settings, title, dates }: { settings: ShopSettings; title: string; dates: (string | null | undefined | false)[] }) {
  return (
    <div class="dk-paper dk-paper-head">
      <Mark /><address>{reach(settings).map((l) => <span key={l}>{l}</span>)}</address>
      <h1>{title}</h1><p>{dates.filter(Boolean).map((d) => <span key={String(d)}>{d}</span>)}</p>
    </div>
  );
}

/** What the shop promises, in the owner's own words from Settings. Nothing typed there means nothing here. */
function Foot({ terms, follow }: { terms: [string, string][]; follow: string | null }) {
  const said = terms.filter(([, text]) => text.trim());
  if (!said.length && !follow) return null;
  return (
    <div class="dk-paper dk-paper-foot">
      {said.map(([title, text]) => <section key={title}><h2>{title}</h2>{lines(text).map((l) => <p key={l}>{l}</p>)}</section>)}
      {follow && <p>See how it is going at {location.host}/track, with {follow} and your phone number.</p>}
    </div>
  );
}

export interface Paper { head: ComponentChildren; foot: ComponentChildren }

export function orderPaper(o: Order, settings: ShopSettings, products: DeskProduct[]): Paper {
  const paid = reached(o, 'delivered');
  const sold = o.order_items.map((i) => products.find((p) => p.id === i.product_id)?.condition);
  const both = sold.includes('new') && sold.some((c) => c && c !== 'new');
  return {
    head: <Head settings={settings} title={`Order ${o.number}`} dates={[`Ordered ${day(o.created_at)}`, !paid && o.paid_on && `Paid ${day(o.paid_on)}`, paid && ended(!o.has_price_on_request, o.payment_method === 'pickup' ? 'picked up' : 'delivered', paid), o.status === 'cancelled' && 'Cancelled']} />,
    foot: <Foot follow={paid || o.status === 'cancelled' ? null : o.number} terms={o.status === 'cancelled' ? [] : [
      [both ? 'Warranty on new products' : 'Warranty', sold.includes('new') ? settings.warrantyNew : ''],
      [both ? 'Warranty on pre-owned phones' : 'Warranty', sold.some((c) => c && c !== 'new') ? settings.warrantyUsed : ''],
      ['Returns', settings.returns],
    ]} />,
  };
}

export function repairPaper(r: Booking, settings: ShopSettings): Paper {
  const paid = reached(r, 'collected'), here = (r.history ?? []).find((h) => h.status === 'received')?.at;
  return {
    head: <Head settings={settings} title={`Repair ${r.number}`} dates={[`Booked ${day(r.created_at)}`, here && `We got the phone ${day(here)}`,
      !here && !paid && r.status === 'visit_confirmed' && r.preferred_date && `Visit ${niceDate(r.preferred_date)}${r.preferred_time ? `, ${r.preferred_time.toLowerCase()}` : ''}`,
      paid && ended(Number(r.quote) > 0, 'picked up', paid), r.status === 'cancelled' && 'Cancelled']} />,
    foot: <Foot follow={paid || r.status === 'cancelled' ? null : r.number} terms={r.status === 'cancelled' ? [] : [['Warranty on repairs', settings.warrantyRepair]]} />,
  };
}
