/**
 * Short guides everybody with an iPhone can use. They say how a phone works, never what the shop does: that stands in the answers the owner writes. Every step was
 * checked against the support pages of Apple on 1 January 2027, and each guide names the page it follows.
 */
export interface Guide { slug: string; title: string; short: string; text: string; steps: [string, string][]; note?: string; source: [string, string][]; next: [string, string] }
const apple = (n: number) => `https://support.apple.com/en-us/${n}`;
export const guides: Guide[] = [
  {
    slug: 'sell-your-iphone', title: 'Before you sell or trade in your iPhone', short: 'Erase it so nothing of yours stays on it.', text: 'Ten minutes, and nothing of yours is on the phone any more.',
    steps: [
      ['Back it up', 'Settings, your name, iCloud, iCloud Backup, then Back Up Now. Do it on Wi-Fi.'],
      ['Unpair your watch', 'If an Apple Watch is paired with it, unpair the watch in the Watch app first.'],
      ['Erase everything', 'Settings, General, Transfer or Reset iPhone, then Erase All Content and Settings. This also turns off Find My, so keep the password of your Apple Account at hand.'],
      ['Say yes to erasing the eSIM', 'If the phone asks whether the eSIM should go too, choose yes. Your operator gives you a new one.'],
      ['Look for “Hello”', 'When the phone starts with “Hello”, it is empty and ready for somebody else.'],
    ],
    note: 'Your photos and messages in iCloud stay there. Do not delete them by hand on the old phone while it is still signed in, or they go everywhere.', source: [['What to do before you sell or trade in', apple(109511)], ['Erase an eSIM', apple(102421)]], next: ['/trade-in', 'See what your iPhone is worth'],
  },
  {
    slug: 'before-a-repair', title: 'Before you bring your iPhone for a repair', short: 'What to do at home, so it goes faster.', text: 'Do this at home and the repair goes faster.',
    steps: [
      ['Back it up', 'Settings, your name, iCloud, iCloud Backup, then Back Up Now. If the phone does not turn on, skip this.'],
      ['Turn off Stolen Device Protection', 'Settings, Face ID & Passcode, Stolen Device Protection. Do it at home: away from a place the phone knows, it makes you wait an hour.'],
      ['Turn off Find My', 'Settings, your name, Find My. An iPhone with iOS 27 can use “Ready for Repair or Trade In” instead, and Find My stays on.'],
      ['Take out the SIM and the case', 'Keep both with you.'],
      ['Turn everything back on', 'After the repair, switch Find My and Stolen Device Protection on again.'],
    ],
    source: [['Prepare your iPhone for service', apple(109519)], ['Stolen Device Protection', apple(120340)]], next: ['/repair', 'Tell us what is wrong'],
  },
  {
    slug: 'wet-iphone', title: 'Your iPhone got wet', short: 'What to do in the first minutes, and what not to do.', text: 'What you do in the first minutes counts the most.',
    steps: [
      ['Unplug it', 'Take out the cable at once, and do not charge the phone.'],
      ['Get the water out', 'Hold it with the connector facing down and tap it gently against your hand. Dry the outside with a soft cloth.'],
      ['Let it lie in moving air', 'A dry place with some wind is best. A fan with cool air helps.'],
      ['Wait', 'Wait at least 5 hours before you plug in a cable. It can take a whole day until it is dry.'],
      ['Sea or pool, or it does not turn on', 'Bring it to somebody who opens it. Salt goes on working inside even when the outside is dry.'],
    ],
    note: 'No rice, no hair dryer, no compressed air, and nothing pushed into the connector: each of them makes it worse.', source: [['If you see a liquid-detection alert', apple(102643)], ['Splash, water and dust resistance', apple(108039)]], next: ['/repair', 'Ask us about it'],
  },
  {
    slug: 'move-to-a-new-iphone', title: 'Move everything to a new iPhone', short: 'From the old phone to the new one, without losing a photo.', text: 'Both phones next to each other, and about an hour.',
    steps: [
      ['Charge both', 'Connect both to power and to Wi-Fi, and update the old one if it can be.'],
      ['Turn on the new one next to the old one', 'The old iPhone asks whether it should set up the new one. Follow the steps and scan the pattern.'],
      ['Choose “Transfer directly”', 'Apps, photos, messages and settings come along. Leave both phones alone until it says it is done.'],
      ['Move WhatsApp and the SIM', 'Open WhatsApp on the new phone with the same number and take the chats back from iCloud. Put the SIM in, or ask your operator for a new eSIM.'],
      ['Keep the old one for a week', 'Erase it only when nothing is missing on the new one.'],
    ],
    note: 'Coming from Android? Use the app “Move to iOS” while you set up the new iPhone.', source: [['Use Quick Start', apple(102659)], ['Move from Android to iPhone', apple(118670)]], next: ['/guides/sell-your-iphone', 'Before you sell the old one'],
  },
  {
    slug: 'buy-a-pre-owned-iphone', title: 'How to check a pre-owned iPhone', short: 'Six things to look at before you pay, wherever you buy it.', text: 'Look at these six things before you pay, wherever you buy it.',
    steps: [
      ['It starts with “Hello”', 'Then it is empty and belongs to nobody. If it says “iPhone Locked to Owner”, or asks for the password of somebody else, do not buy it.'],
      ['Battery', 'Settings, Battery, Battery Health. The percent says how much of its first strength is left.'],
      ['Parts', 'Settings, General, About. If a part was changed, “Parts and Service History” stands there. “Unknown” can mean that the part is not from Apple.'],
      ['The same IMEI everywhere', 'Dial *#06#. The number has to be the same under Settings, General, About, and on the box if there is one.'],
      ['Try it', 'Call somebody, take a photo with each camera, try Face ID or Touch ID, the speaker, and charge it for a minute.'],
      ['Your own SIM', 'Put it in and wait for the name of your operator.'],
    ],
    source: [['If you want to buy a preowned iPhone', apple(104999)], ['Parts and Service History', apple(102658)]], next: ['/shop?show=pre-owned', 'See our pre-owned iPhones'],
  },
];
export const guideAt = (slug: string) => guides.find((g) => g.slug === slug);
