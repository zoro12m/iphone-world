import type { Answer } from '~/pages/api/find';
import { goes, phoneIn, plain, stands, understand, wordsIn } from '~/lib/words';

interface Known { a: Answer; name: string; more: string; own: string[] }
/** The list as words, once for each time it arrives. */
const read = new WeakMap<Answer[], { list: Known[]; words: Set<string> }>();
function known(all: Answer[]) {
  const before = read.get(all);
  if (before) return before;
  const list = all.map((a): Known => ({ a, name: ` ${plain(a.n)} `, more: ` ${plain(`${a.k} ${a.d} ${[...(a.c ?? []), ...(a.z ?? [])].join(' ')}`)} `, own: a.h.split(/[?&]/) }));
  const now = { list, words: wordsIn(list.flatMap((x) => [x.name, x.more])) };
  read.set(all, now);
  return now;
}

export interface Results {
  list: Answer[];
  /** More products answer it than there is room for. */
  more: boolean;
  /** What was put right, for "Showing charger". */
  instead: string | null;
  /** The words that count, for the shop page and for the count of what nobody found. */
  words: string;
  /** Not everything they asked for is there. These come closest. */
  close: boolean;
}
const none: Results = { list: [], more: false, instead: null, words: '', close: false };

/** "iphone 15 pro 512 black" opens that size in that colour. Only when the words mean one of them, and not a word of the name. */
function opened({ a, name }: Known, words: string[]): Answer {
  const one = (list: string[] = []) => { const hit = list.filter((v) => words.some((w) => !stands(w)(name) && stands(w)(` ${plain(v)} `))); return hit.length === 1 ? hit[0] : null; };
  const storage = one(a.z), colour = one(a.c);
  return storage || colour ? { ...a, h: `${a.h}?${new URLSearchParams({ ...(storage && { storage }), ...(colour && { colour }) })}` } : a;
}

/**
 * Answers to a question, best first. If nothing has every word, the closest ones still show.
 * `mine` is the visitor's own iPhone: "broken screen" then starts with the price for that one, unless they name another.
 */
export function find(all: Answer[], question: string, mine = '', limit = 7): Results {
  if (!question.trim() || !all.length) return none;
  const { list, words: every } = known(all), { words, max, low, instead } = understand(question, every);
  const cheap = (a: Known, b: Known) => (a.a.p ?? Infinity) - (b.a.p ?? Infinity);
  const inside = max === null ? list : list.filter((x) => x.a.p !== undefined && x.a.p <= max);
  if (!words.length) {
    const goods = inside.filter((x) => x.a.t === 'Products' && (!low || x.a.p !== undefined));
    if (low || max !== null) goods.sort(low ? cheap : (a, b) => cheap(b, a));
    return { list: goods.slice(0, limit).map((x) => x.a), more: goods.length > limit, instead: null, words: '', close: false };
  }
  const own = mine && !words.some((w) => /\d/.test(w)) ? new URLSearchParams({ model: mine }).toString() : null, phrase = ` ${words.map((w) => w.split('|')[0]).join(' ')} `;
  // "iphone 13 case": an accessory has to fit that phone. Its own words for the phone say nothing.
  const theirs = phoneIn(words);
  const scored = inside.map((x, order) => {
    let score = 0, hits = 0, named = 0;
    if (theirs && x.a.f && goes(x.a.f, x.name, theirs.phone)) { hits = words.length - theirs.rest.length; score = hits * (x.a.f === '*' ? 2 : 3); }
    for (const w of theirs && x.a.f ? theirs.rest : words) {
      const at = stands(w), inName = at(x.name), inMore = !inName && at(x.more);
      if (inName || inMore) hits++;
      if (inName) named++;
      score += inName ? 3 : inMore ? 2 : 0;
    }
    if (hits && x.name.startsWith(phrase)) score += 4;
    if (own && hits && x.a.t !== 'Products' && x.own.includes(own)) score += 5;
    return { x, hits, named, score: score - x.name.length / 100, order };
  });
  const most = Math.max(0, ...scored.map((s) => s.hits)), text = words.map((w) => w.split('|')[0]).join(' ');
  // One word of three says nothing about what they want: "samsung s25 case" is not answered with every case.
  if (!most || most < words.length / 2) return { ...none, instead, words: text };
  const right = scored.filter((s) => s.hits === most).sort((p, q) => (low ? q.named - p.named || cheap(p.x, q.x) || 0 : 0) || q.score - p.score || p.order - q.order);
  return { list: right.slice(0, limit).map((s) => opened(s.x, words)), more: right.filter((s) => s.x.a.t === 'Products').length > limit, instead, words: text, close: most < words.length };
}
