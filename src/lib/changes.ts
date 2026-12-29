import { iphoneFacts } from '../data/iphone-facts';

/** One thing that changes: what it is about, what somebody notices, and the two numbers behind it. */
export interface Change { about: string; what: string; how: string }

const count = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

/** What is different between the iPhone somebody has and the one they are looking at. `null` when one of the two is not known, or both are the same. */
export function changes(from: string, to: string): Change[] | null {
  const now = iphoneFacts[from], next = iphoneFacts[to];
  if (!now || !next || from === to) return null;
  const hours = next.hours - now.hours, inches = Math.round((next.inches - now.inches) * 10) / 10, grams = next.grams - now.grams;
  return [
    {
      about: 'Video on one charge',
      what: hours ? `${count(Math.abs(hours), 'hour', 'hours')} ${hours > 0 ? 'more' : 'less'}` : 'As long as yours',
      how: hours ? `Up to ${next.hours} hours, yours had ${now.hours} when it was new` : `Up to ${next.hours} hours on both, when new`,
    },
    {
      about: 'Screen',
      what: inches ? `${Math.abs(inches)} inches ${inches > 0 ? 'larger' : 'smaller'}` : 'The same size',
      how: inches ? `${next.inches} inches, yours has ${now.inches}` : `${next.inches} inches on both`,
    },
    {
      about: 'Weight',
      // Apple's own numbers for one phone are up to 2 g apart between two countries.
      what: Math.abs(grams) > 3 ? `${Math.abs(grams)} g ${grams > 0 ? 'heavier' : 'lighter'}` : 'About the same',
      how: `${next.grams}\u00a0g, yours has ${now.grams}\u00a0g`,
    },
    {
      about: 'Charging',
      what: next.port === now.port ? 'Your cables fit' : `${next.port} cable`,
      how: next.port === now.port ? `Both have ${next.port}` : `Your ${now.port} cable does not fit this one`,
    },
  ];
}
