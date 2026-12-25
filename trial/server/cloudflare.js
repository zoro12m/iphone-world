/** What the shop's Worker imports from Cloudflare. */
export const env = new Proxy({}, { get: (_, key) => globalThis.trialEnv?.[key], has: (_, key) => key in (globalThis.trialEnv ?? {}) });
/** Every page is made anew here, so there is nothing to clear. */
export const cache = { purge: async () => ({ success: true, errors: [] }) };
