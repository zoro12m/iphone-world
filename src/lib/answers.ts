/**
 * Questions customers ask again and again, with the answer of the shop. Only the owner writes an answer, in the desk under Website, and only what has one is on the
 * site. The questions below are suggestions: they say what people ask, and never what the shop does.
 */
export const topics = [
  { slug: 'order', name: 'Ordering' }, { slug: 'payment', name: 'Payment' }, { slug: 'delivery', name: 'Delivery' }, { slug: 'returns', name: 'After you buy' },
  { slug: 'used', name: 'Pre-owned phones' }, { slug: 'repairs', name: 'Repairs' }, { slug: 'trade-in', name: 'Trading in' },
] as const;
export type Topic = (typeof topics)[number]['slug'];
export interface Answer { id: string; topic: Topic; q: string; a: string; /** It also stands on the home page. */ home: boolean }

/** So many photos of the shop stand on the page about it. */
export const MOST_ABOUT = 6;
export const MOST_ANSWERS = 60, MOST_HOME = 5, QUESTION = 120, ANSWER = 700;

export interface Suggested { id: string; topic: Topic; q: string; /** For the owner: what a customer wants to hear in the answer. */ hint: string; /** Other words people search with. */ words?: string }
export const suggested: Suggested[] = [
  { id: 'when-call', topic: 'order', q: 'When do you call me?', hint: 'The same day until which hour, and the next morning after that.', words: 'confirm confirmation' },
  { id: 'hold', topic: 'order', q: 'Can you keep a phone for me until I come?', hint: 'For how long, and whether they have to pay something.', words: 'reserve hold' },
  { id: 'whish', topic: 'payment', q: 'Can I pay with Whish or OMT?', hint: 'Yes or no. When yes, before or after delivery.', words: 'whish omt transfer money' },
  { id: 'card', topic: 'payment', q: 'Can I pay by card?', hint: 'Only what you really take, at the shop or at the door.', words: 'visa mastercard credit card' },
  { id: 'installments', topic: 'payment', q: 'Can I pay in installments?', hint: 'If not, say so. People stop asking.', words: 'installment installments monthly taqsit' },
  { id: 'lira', topic: 'payment', q: 'Can I pay in Lebanese pounds?', hint: 'And at which rate.', words: 'lira lbp pounds currency exchange' },
  { id: 'same-day', topic: 'delivery', q: 'Can I get it today?', hint: 'Until which hour, and in which areas.', words: 'same day today fast express' },
  { id: 'outside', topic: 'delivery', q: 'Do you deliver outside Tripoli?', hint: 'Which areas, how many days, and who brings it.', words: 'beirut akkar koura zgharta mina lebanon areas' },
  { id: 'not-home', topic: 'delivery', q: 'What if I am not at home?', hint: 'How often the driver comes back, and whether that costs something.', words: 'home absent again' },
  { id: 'open-first', topic: 'delivery', q: 'Can I open it and check before I pay?', hint: 'The strongest sentence for somebody who never bought from you.', words: 'inspect check open box before paying' },
  { id: 'on-the-way', topic: 'delivery', q: 'What if it breaks or gets lost on the way?', hint: 'Who is responsible until it is in their hand.', words: 'damaged lost broken insurance' },
  { id: 'who-warranty', topic: 'returns', q: 'Who gives the warranty?', hint: 'Apple, the importer or the shop, and where they bring it.', words: 'warranty guarantee apple international local' },
  { id: 'claim', topic: 'returns', q: 'How do I use the warranty?', hint: 'What they bring, and how long it takes.', words: 'warranty claim problem defect' },
  { id: 'exchange', topic: 'returns', q: 'Can I swap it for another colour or size?', hint: 'Until when, and in what state.', words: 'exchange swap change return' },
  { id: 'move-data', topic: 'returns', q: 'Do you move my photos and contacts to the new phone?', hint: 'Whether you do it, what it costs and how long it takes.', words: 'transfer data photos contacts whatsapp' },
  { id: 'how-checked', topic: 'used', q: 'How do you check a pre-owned phone?', hint: 'The steps you really do before you sell one.', words: 'inspect test quality tested' },
  { id: 'battery', topic: 'used', q: 'What battery health do your pre-owned phones have?', hint: 'The lowest you sell, like 80%.', words: 'battery health percent' },
  { id: 'find-my', topic: 'used', q: 'Is the phone free of the account of its last owner?', hint: 'Whether you check that Find My is off on every phone.', words: 'icloud find my locked activation lock' },
  { id: 'networks', topic: 'used', q: 'Does it work with touch and Alfa?', hint: 'Whether you tried it with both.', words: 'touch alfa network sim unlocked carrier' },
  { id: 'customs', topic: 'used', q: 'Is customs paid for the phone?', hint: 'Mjamrak or not. Your decision what you tell, but people do ask.', words: 'mjamrak mjamrk customs registered jomrok imei' },
  { id: 'not-as-said', topic: 'used', q: 'What if it is not as you described it?', hint: 'What you do then, in one sentence.', words: 'different description wrong return' },
  { id: 'how-long', topic: 'repairs', q: 'How long does a repair take?', hint: 'A screen and a battery are asked for most.', words: 'time hours minutes wait' },
  { id: 'check-cost', topic: 'repairs', q: 'What does it cost to find the problem?', hint: 'Free, or how much.', words: 'check diagnosis free cost' },
  { id: 'no-fix', topic: 'repairs', q: 'Do I pay if you cannot fix it?', hint: 'Yes or no.', words: 'no fix no pay' },
  { id: 'parts', topic: 'repairs', q: 'Which parts do you use?', hint: 'Original, or others, and how they differ.', words: 'original genuine copy oem parts' },
  { id: 'waterproof', topic: 'repairs', q: 'Is my phone still safe from water after a repair?', hint: 'Be honest here: customers like it.', words: 'water resistant waterproof' },
  { id: 'keep', topic: 'repairs', q: 'How long do you keep my phone when it is ready?', hint: 'And what happens after that.', words: 'collect storage late' },
  { id: 'not-repaired', topic: 'repairs', q: 'What do you not repair?', hint: 'A short list saves both of you time.', words: 'cannot refuse' },
  { id: 'unlock', topic: 'repairs', q: 'Can you unlock a phone or remove an iCloud account?', hint: 'If not, say so.', words: 'unlock icloud bypass locked passcode forgot' },
  { id: 'spare', topic: 'repairs', q: 'Can I borrow a phone while you repair mine?', hint: 'Only if you have one to lend.', words: 'loan replacement spare' },
  { id: 'bring', topic: 'trade-in', q: 'What do I have to bring?', hint: 'The phone, the box, an ID?', words: 'id box receipt papers' },
  { id: 'my-data', topic: 'trade-in', q: 'What happens to my photos and messages?', hint: 'Whether you erase the phone in front of them.', words: 'erase wipe data private privacy photos' },
  { id: 'paid', topic: 'trade-in', q: 'Do I get cash, or money off another phone?', hint: 'Both, or one of them, and whether the amount differs.', words: 'cash credit store paid' },
  { id: 'others', topic: 'trade-in', q: 'Do you also buy Samsung, iPads and watches?', hint: 'What else you take.', words: 'samsung ipad watch macbook sell other' },
];
const byId = new Map(suggested.map((s) => [s.id, s]));
export const wordsOf = (id: string) => byId.get(id)?.words ?? '';

const text = (x: unknown, most: number) => (typeof x === 'string' ? x.trim().slice(0, most) : '');
const isTopic = (x: unknown): x is Topic => topics.some((t) => t.slug === x);
/** What the settings hold, without anything that makes no sense. A question without an answer is nobody's business yet. */
export function readAnswers(saved: unknown): Answer[] {
  const seen = new Set<string>();
  return (Array.isArray(saved) ? saved : []).flatMap((x): Answer[] => {
    const { id, topic, q, a, home } = (x ?? {}) as Record<string, unknown>, one = { id: text(id, 40), q: text(q, QUESTION) || byId.get(String(id))?.q || '', a: text(a, ANSWER) };
    if (!/^[a-z0-9-]+$/.test(one.id) || seen.has(one.id) || !one.q || !one.a || !isTopic(topic)) return [];
    seen.add(one.id);
    return [{ ...one, topic, home: home === true }];
  }).slice(0, MOST_ANSWERS);
}
/** The address of an answer on the help page. */
export const answerLink = (id: string) => `/help#a-${id}`;
export const aboutTopic = (answers: Answer[], topic: Topic) => answers.filter((x) => x.topic === topic);
