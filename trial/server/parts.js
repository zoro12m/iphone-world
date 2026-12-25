/**
 * Where the database comes from. The page may only load files that anybody can read, never packed ones, so Postgres arrives as its program
 * (.wasm) and a list of its own small files (files.json), and is put together here.
 */
const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), utf8 = new TextEncoder();

/** The files Postgres opens with, each at the place where it looks for it. */
export function bundle({ size, files }, programs) {
  const all = new Uint8Array(size);
  for (const f of files) all.set(f.text !== undefined ? utf8.encode(f.text) : f.base64 !== undefined ? bytes(f.base64) : programs[f.program], f.at);
  return new Blob([all]);
}

/** An extension, in the only form Postgres takes one: a tar, packed here in the browser. */
export async function extension(files, programs) {
  const parts = [];
  for (const f of files) {
    const body = f.program ? programs[f.program] : utf8.encode(f.text), head = new Uint8Array(512);
    const put = (text, at) => head.set(utf8.encode(text), at), octal = (n, digits) => `${n.toString(8).padStart(digits, '0')}\0`;
    put(f.name, 0); put(octal(0o755, 7), 100); put(octal(0, 7), 108); put(octal(0, 7), 116); put(octal(body.length, 11), 124); put(octal(0, 11), 136); put('        0', 148); put('ustar\x0000', 257);
    put(`${head.reduce((a, b) => a + b, 0).toString(8).padStart(6, '0')}\0 `, 148);
    parts.push(head, body, new Uint8Array((512 - (body.length % 512)) % 512));
  }
  return new Response(new Blob([...parts, new Uint8Array(1024)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
}
