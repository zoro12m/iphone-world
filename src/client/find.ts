import type { Answer } from '~/pages/api/find';

// Words that carry no meaning in a question such as "I need the best iPhone".
const filler = new Set('a an the my is are it in on of or and to for with i we me you your do does can could how much what which where need want best good new get buy have please ask world time'.split(' '));

const split = (question: string) => question.toLowerCase().replace(/[^\p{L}\p{N}. ]+/gu, ' ').split(/\s+/).filter(Boolean);

/** The words of a question that are worth searching for. */
export const meaning = (question: string) => split(question).filter((w) => !filler.has(w)).join(' ');

/**
 * Answers to a question, best first. If nothing has every word, the closest ones still show.
 * `mine` is the visitor's own iPhone: "broken screen" then starts with the price for that one, unless they name another.
 */
export function find(all: Answer[], question: string, mine = '', limit = 7): Answer[] {
  const typed = split(question);
  const words = typed.filter((w) => !filler.has(w));
  if (!words.length) return typed.length ? all.filter((a) => a.t === 'Products').slice(0, limit) : [];
  const own = mine && !words.some((w) => /\d/.test(w)) ? new URLSearchParams({ model: mine }).toString() : null;
  const scored = all.map((a, order) => {
    const name = ` ${a.n.toLowerCase()}`, more = ` ${a.k.toLowerCase()} ${a.d.toLowerCase()}`;
    let score = 0, hits = 0;
    for (const w of words) {
      // "14" must not find "140", but "charg" should find "charger".
      const whole = /^\d+$/.test(w) ? new RegExp(`[ ]${w}(?!\\d)`) : null;
      const inName = whole ? whole.test(name) : name.includes(` ${w}`), inMore = whole ? whole.test(more) : more.includes(` ${w}`);
      if (inName || inMore) hits++;
      score += inName ? 3 : inMore ? 2 : 0;
    }
    if (own && hits && a.t !== 'Products' && a.h.split(/[?&]/).includes(own)) score += 5;
    return { a, hits, score: score - name.length / 100, order };
  });
  const most = Math.max(...scored.map((s) => s.hits));
  if (!most) return [];
  return scored.filter((s) => s.hits === most).sort((x, y) => y.score - x.score || x.order - y.order).slice(0, limit).map((s) => s.a);
}
