import { logo } from '~/config/logo';

/** The logo for the interactive parts. The pages have components/Logo.astro. */
export const Mark = ({ class: name = 'dk-mark' }: { class?: string }) => (
  <svg class={name} viewBox={logo.viewBox} role="img" aria-label="iPhone World">
    <path fill="currentColor" fill-rule="evenodd" d={logo.letters} /><path fill="currentColor" d={logo.body} /><path fill="var(--lime)" d={logo.crescent} /><path fill="var(--lime)" d={logo.leaf} />
    <path fill="none" stroke="currentColor" stroke-width="8.600" stroke-linejoin="round" d={logo.world} />
  </svg>
);
