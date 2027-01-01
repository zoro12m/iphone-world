/** What people call the thing in their hand, from what its browser says about itself. An iPad says that it is a Mac, and a Mac has no touch screen. */
export function deviceOf(agent: string, touch = false): string {
  if (/iPad/.test(agent) || (/Mac/.test(agent) && touch)) return 'iPad';
  if (/iPhone|iPod/.test(agent)) return 'iPhone';
  if (/Android/.test(agent)) return /Mobile/.test(agent) ? 'Android phone' : 'Android tablet';
  return /Windows/.test(agent) ? 'Windows computer' : /Mac/.test(agent) ? 'Mac' : 'Computer';
}
