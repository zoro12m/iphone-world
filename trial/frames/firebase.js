/** The parts of Firebase that the ledger uses, on the made-up server of the trial. The ledger's own client.js is built with this in place of Google's. */
const { trial } = window;

// ------------------------------------------------------------------ firebase/app and firebase/auth
export const initializeApp = (settings) => settings;
export const indexedDBLocalPersistence = 'device', browserLocalPersistence = 'device', browserSessionPersistence = 'visit';
const KEY = 'trial-ledger-user';
const keep = { get: () => { try { return sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY); } catch { return null; } }, set: (id, where) => { try { sessionStorage.removeItem(KEY); localStorage.setItem(KEY, where === 'device' ? id : ''); if (where !== 'device') sessionStorage.setItem(KEY, id); } catch { /* This visit only. */ } } };
let auth;
const became = (user) => { auth.currentUser = user; for (const f of auth.heard) f(user); };
export const initializeAuth = () => (auth = { currentUser: null, heard: [], where: 'device' });
export async function setPersistence(a, where) { a.where = where; }
export function onAuthStateChanged(a, f) {
  a.heard.push(f);
  // The first time, the owner is signed in already.
  const id = keep.get() ?? 'trial-owner';
  (id ? trial.ask('who', { uid: id }) : Promise.resolve(null)).then((user) => { a.currentUser = user; f(user); });
}
const signedIn = (user) => { keep.set(user.uid, auth.where); became(user); return { user }; };
export const signInWithEmailAndPassword = async (a, email, password) => signedIn(await trial.ask('signIn', { email, password }));
export const createUserWithEmailAndPassword = async (a, email, password) => signedIn(await trial.ask('signUp', { email, password }));
export const signOut = async () => { keep.set('', 'device'); became(null); };
export const sendEmailVerification = ({ email }) => trial.ask('verifyMail', { email });
// Changing the email of the sign-in asks for the password again, and then for the mail at the new address. Nobody opens that one here, so the old address stays.
export const EmailAuthProvider = { credential: (email, password) => ({ email, password }) };
export const reauthenticateWithCredential = async (user, { email, password }) => { await trial.ask('signIn', { email, password }); };
export const verifyBeforeUpdateEmail = async () => {};
export const sendPasswordResetEmail = (a, email) => trial.ask('resetMail', { email });
/** The buttons of the trial. */
trial.comeIn = async (email, password) => { auth.where = 'device'; await signInWithEmailAndPassword(auth, email, password); };

// ------------------------------------------------------------------ firebase/firestore
export const getFirestore = () => ({});
export const serverTimestamp = () => ({ $now: true });
export const doc = (store, ...path) => ({ path: path.join('/'), id: path.at(-1) });
export const collection = (store, name) => ({ collection: name });
export const where = (...rule) => ({ where: rule }), orderBy = (field, way = 'asc') => ({ order: [field, way] }), limit = (n) => ({ limit: n }), startAfter = (d) => ({ after: d.id });
export const query = (ref, ...more) => more.reduce((q, m) => ({ ...q, ...m, where: [...(q.where ?? []), ...(m.where ? [m.where] : [])] }), ref);
const real = (v) => (Array.isArray(v) ? v.map(real) : v && typeof v === 'object' ? (v.$time !== undefined ? { toDate: () => new Date(v.$time), toMillis: () => v.$time, seconds: Math.floor(v.$time / 1000), nanoseconds: 0 } : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, real(x)]))) : v);
const snap = ({ id, path, v, data }) => ({ id, v, ref: { path, id }, exists: () => data !== null, data: () => (data === null ? undefined : real(data)), metadata: { fromCache: false, hasPendingWrites: false } });
const many = (list) => { const docs = list.map(snap); return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false } }; };
/** Like the real one, it refuses a value that is not there, and it never keeps an object that somebody changes later. */
const clean = (data) => { for (const [k, v] of Object.entries(data)) if (v === undefined) throw new Error(`Unsupported field value: undefined (found in field ${k})`); return structuredClone(data); };
export const getDocFromServer = async (ref) => snap(await trial.ask('get', { path: ref.path }));
export const getDocsFromServer = async (q) => many(await trial.ask('find', q));
export const setDoc = async (ref, data) => { await trial.ask('commit', { writes: [{ op: 'set', path: ref.path, data: clean(data) }] }); };
export async function runTransaction(store, change) {
  for (let left = 5; ; left--) {
    const reads = [], writes = [];
    const tx = {
      get: async (ref) => { if (writes.length) throw new Error('Firestore transactions require all reads to be executed before all writes.'); const d = await trial.ask('get', { path: ref.path }); reads.push({ path: d.path, v: d.v }); return snap(d); },
      set: (ref, data) => { writes.push({ op: 'set', path: ref.path, data: clean(data) }); return tx; },
      update: (ref, data) => { writes.push({ op: 'update', path: ref.path, data: clean(data) }); return tx; },
      delete: (ref) => { writes.push({ op: 'delete', path: ref.path }); return tx; },
    };
    const result = await change(tx);
    if (!writes.length) return result;
    try { await trial.ask('commit', { reads, writes }); return result; } catch (error) { if (error.code !== 'aborted' || !left) throw error; }
  }
}
export function onSnapshot(ref, ...rest) {
  const [next, fail] = rest.filter((x) => typeof x === 'function');
  let last = null, over = false;
  const look = async () => {
    try {
      const got = ref.path ? await trial.ask('get', { path: ref.path }) : await trial.ask('find', ref);
      const now = JSON.stringify(ref.path ? got.v : got.map((d) => [d.id, d.v]));
      if (over || now === last) return;
      last = now;
      next(ref.path ? snap(got) : many(got));
    } catch (error) { if (!over) fail?.(error); }
  };
  trial.on((event, paths) => { if (!over && event === 'docs' && paths.some((p) => (ref.path ? p === ref.path : p.startsWith(`${ref.collection}/`)))) void look(); });
  void look();
  return () => { over = true; };
}
