import { IdbFs } from '@electric-sql/pglite';

/**
 * Keeps the database on this device. Postgres asks for that after every question; here one round follows the other, and a round that saw a
 * file go away while it was looking starts again. While the trial is being made nothing is written, and then everything at once.
 */
export class Device extends IdbFs {
  waits = true;
  #round = null;
  #next = null;
  syncToFs() {
    if (this.waits) return Promise.resolve();
    if (!this.#round) return (this.#round = this.#write().finally(() => { this.#round = null; }));
    return (this.#next ??= this.#round.catch(() => {}).then(() => { this.#next = null; return this.syncToFs(); }));
  }
  async #write(times = 0) {
    try { await super.syncToFs(); } catch (error) {
      if (times === 5) throw error;
      await new Promise((ok) => setTimeout(ok, 40));
      return this.#write(times + 1);
    }
  }
}
