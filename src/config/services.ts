/** Repairs a customer can book. `slug` is what the database stores in repair_prices.service. */
export const repairs = [
  { slug: 'screen', name: 'Screen', what: 'Cracks, dead pixels, lines, or touch that stops responding.' },
  { slug: 'battery', name: 'Battery', what: 'Runs down fast, shuts off early, or says Service.' },
  { slug: 'camera', name: 'Camera', what: 'Blurry photos, a shaking picture, or cracked lens glass.' },
  { slug: 'port', name: 'Charging port', what: 'Loose cable, slow charging, or no charging at all.' },
  { slug: 'speaker', name: 'Speaker and microphone', what: 'Quiet, crackling, or callers cannot hear you.' },
  { slug: 'back', name: 'Back glass', what: 'Cracked or shattered glass on the back.' },
  { slug: 'water', name: 'Water damage', what: 'Turn it off, do not charge it, and bring it in soon.' },
  { slug: 'software', name: 'Software and data', what: 'Stuck updates, full storage, or moving to a new iPhone.' },
] as const;

export type RepairSlug = (typeof repairs)[number]['slug'];

export const repairName = (slug: string) => repairs.find((r) => r.slug === slug)?.name ?? slug;

export const repairModels = [
  'iPhone 18 Pro Max', 'iPhone 18 Pro', 'iPhone Duo',
  'iPhone 17 Pro Max', 'iPhone 17 Pro', 'iPhone Air', 'iPhone 17', 'iPhone 17e',
  'iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16 Plus', 'iPhone 16', 'iPhone 16e',
  'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15 Plus', 'iPhone 15',
  'iPhone 14 Pro Max', 'iPhone 14 Pro', 'iPhone 14 Plus', 'iPhone 14',
  'iPhone 13 Pro Max', 'iPhone 13 Pro', 'iPhone 13', 'iPhone 13 mini',
  'iPhone 12 Pro Max', 'iPhone 12 Pro', 'iPhone 12', 'iPhone 12 mini',
  'iPhone 11 Pro Max', 'iPhone 11 Pro', 'iPhone 11', 'iPhone SE',
  'Another device',
];

export const visitTimes = ['Morning', 'Afternoon', 'Evening'] as const;
/** A visit further away than this is a slip of the finger, like 2062 for 2026. */
export const lastVisitDay = () => new Date(Date.now() + 366 * 86_400_000).toISOString().slice(0, 10);

export const orderSteps = ['pending', 'confirmed', 'out_for_delivery', 'delivered'];
export const repairSteps = ['booked', 'visit_confirmed', 'received', 'diagnosing', 'waiting_approval', 'repairing', 'ready', 'collected'];
export const tradeInSteps = ['requested', 'offered', 'accepted', 'completed'];

/** What stands in the history without being a step on the way. */
export const asides = ['price_yes', 'price_no', 'changed', 'not_home', 'returned'];

export const statusText: Record<string, string> = {
  pending: 'Order received',
  confirmed: 'Confirmed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  // These stand in the history only, never as the status itself. First what a customer answered.
  price_yes: 'You said yes to the price',
  price_no: 'You said no to the price',
  changed: 'Order changed',
  not_home: 'Nobody was there',
  returned: 'Something came back',
  booked: 'Visit requested',
  visit_confirmed: 'Visit confirmed',
  received: 'Phone received',
  diagnosing: 'Being checked',
  waiting_approval: 'Waiting for your approval',
  repairing: 'Being repaired',
  ready: 'Ready to collect',
  collected: 'Collected',
  requested: 'Request received',
  offered: 'Offer sent',
  accepted: 'Offer accepted',
  declined: 'Offer declined',
  completed: 'Completed',
};

/** What a question on the contact page can be about. The desk and the alert say it in the same words: "New question about a repair". */
export const topicsOfMessages = ['a phone or an accessory', 'an order or a repair', 'a trade-in', 'many pieces for a company or a school'] as const;
