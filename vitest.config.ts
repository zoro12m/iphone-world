import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Endpoints name their parts with `~`, as in tsconfig.json. */
export default defineConfig({ resolve: { alias: { '~': fileURLToPath(new URL('./src', import.meta.url)) } } });
