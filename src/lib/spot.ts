/** A place on the map inside the note of an order: what the bag adds when a customer taps for it, and what the desk makes a link of again. */
export const mapLink = (spot: string) => `Map: https://maps.google.com/?q=${spot}`;
const link = /^Map: (https:\/\/maps\.google\.com\/\?q=-?\d{1,2}\.\d{1,7},-?\d{1,3}\.\d{1,7})$/;

/** What they wrote, and the place. Anything that is not exactly our own link stays text: nobody puts another address into the desk this way. */
export function noteParts(note: string): { text: string; map: string | null } {
  const lines = note.split('\n'), map = link.exec(lines.at(-1) ?? '')?.[1] ?? null;
  return { text: (map ? lines.slice(0, -1) : lines).join('\n').trim(), map };
}
