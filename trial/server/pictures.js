/** As it is before the trial puts its own in place: these files do come from beside the page. */
const web = globalThis.fetch.bind(globalThis);

/** Stands in for Cloudflare Images, which takes backgrounds away. It works with any photo: see cutter.js. */
export function pictures(base) {
  let ready;
  const file = async (name) => { const r = await web(new URL(`${base}cutter/${name}`, location.origin)); if (!r.ok) throw new Error(`${name}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); };
  /** 19 MB, so they come once the desk opens, not with the page. When that fails, the next photo tries again. */
  const load = () => (ready ??= Promise.all([import(new URL(`${base}cutter/cutter.js`, location.origin).href), file('ort-wasm-simd-threaded.wasm'), file('u2netp.onnx')])
    .then(([{ cutter }, engine, model]) => cutter({ engine, model })).catch((error) => { ready = null; throw error; }));
  const it = {
    load,
    /** What stopped the last photo, for the desk to say: nobody can look into the device of somebody else. */
    trouble: '',
    input: (photo) => ({ transform: () => ({ output: async () => {
      try { const cut = await (await load())(await new Response(photo).blob()); return { image: () => cut.stream() }; } catch (error) { it.trouble = error.message; throw error; }
    } }) }),
  };
  return it;
}
