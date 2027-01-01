/** Chrome on Android says once, early, that the site can go on the Home Screen. That is kept until somebody may want it, which is after an order. An iPhone never says it. */
interface Offer extends Event { prompt(): Promise<void> }
let offer: Offer | null = null;
if (typeof window !== 'undefined') addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e as Offer; });
export const canInstall = () => offer !== null;
export async function install() { const o = offer; offer = null; await o?.prompt(); }
