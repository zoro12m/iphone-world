import { openFrom, type OpenFacts } from '~/lib/hours';

/** Says whether the shop is open, wherever `data-open` carries its hours. The page is kept for a while, so it is worked out here, in the time of Lebanon. */
document.querySelectorAll<HTMLElement>('[data-open]').forEach((el) => {
  const facts = JSON.parse(el.dataset.open!) as OpenFacts;
  const say = () => { const now = openFrom(facts); el.textContent = now.text; el.toggleAttribute('data-shut', !now.open); };
  say();
  setInterval(say, 60_000);
});
