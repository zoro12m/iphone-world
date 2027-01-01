import { SendError } from './send';

/**
 * Reads the first sheet of an Excel file in the browser, so nobody has to save it as something else first. An .xlsx is a zip with a few XML files in it, and every
 * browser can open both: this needs no library, and the file never leaves the device.
 */
const utf8 = new TextDecoder();

async function unzip(file: ArrayBuffer, wanted: (name: string) => boolean): Promise<Map<string, string>> {
  const view = new DataView(file), found = new Map<string, string>();
  // The list of what is inside stands at the end, behind a comment of 64 KB at most.
  let end = file.byteLength - 22;
  while (end >= 0 && end > file.byteLength - 65_558 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0 || view.getUint32(end, true) !== 0x06054b50) throw new Error('no zip');
  let at = view.getUint32(end + 16, true);
  for (let n = view.getUint16(end + 10, true); n > 0 && view.getUint32(at, true) === 0x02014b50; n--) {
    const way = view.getUint16(at + 10, true), size = view.getUint32(at + 20, true), full = view.getUint32(at + 24, true), long = view.getUint16(at + 28, true), from = view.getUint32(at + 42, true);
    const name = utf8.decode(new Uint8Array(file, at + 46, long));
    if (wanted(name)) {
      // A file that is made to become huge stays closed.
      if (full > 40_000_000) throw new Error('too large');
      const start = from + 30 + view.getUint16(from + 26, true) + view.getUint16(from + 28, true), bytes = new Uint8Array(file, start, size);
      found.set(name, way ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : utf8.decode(bytes));
    }
    at += 46 + long + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return found;
}

const xml = (text: string) => new DOMParser().parseFromString(text, 'application/xml');
const words = (el: Element) => [...el.getElementsByTagName('t')].filter((t) => t.parentElement?.tagName !== 'rPh').map((t) => t.textContent ?? '').join('');
/** "C7" is the third column. */
const column = (ref: string) => [...ref.replace(/\d+$/, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

async function excel(file: File): Promise<string[][]> {
  const parts = await unzip(await file.arrayBuffer(), (n) => n === 'xl/sharedStrings.xml' || /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
  const first = [...parts.keys()].filter((n) => n.includes('/sheet')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))[0];
  if (!first) throw new Error('no sheet');
  const shared = parts.has('xl/sharedStrings.xml') ? [...xml(parts.get('xl/sharedStrings.xml')!).getElementsByTagName('si')].map(words) : [];
  return [...xml(parts.get(first)!).getElementsByTagName('row')].slice(0, 2001).map((row) => {
    const cells: string[] = [];
    for (const [i, c] of [...row.getElementsByTagName('c')].entries()) {
      const kind = c.getAttribute('t'), value = c.getElementsByTagName('v')[0]?.textContent ?? '';
      // A price somebody worked out is 19.900000000000002 in the file, and 19.9 on their screen.
      cells[c.getAttribute('r') ? column(c.getAttribute('r')!) : i] = kind === 's' ? shared[Number(value)] ?? '' : kind === 'inlineStr' ? words(c) : kind === 'str' || !value ? value : String(Number(Number(value).toPrecision(12)));
    }
    return Array.from(cells, (x) => x ?? '');
  });
}

/** What a file holds: cells of an Excel file, or the text of any other one. */
export async function openSheet(file: File): Promise<{ cells: string[][] } | { text: string }> {
  if (file.size > 8_000_000) throw new SendError('That file is too large. Copy the rows and paste them here.', 'form');
  const bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf) throw new SendError('That is an Excel file of the old kind. Open it, copy the rows and paste them here.', 'form');
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return { text: await file.text() };
  try {
    return { cells: await excel(file) };
  } catch {
    throw new SendError('This file could not be read. Open it, copy the rows and paste them here.', 'form');
  }
}
