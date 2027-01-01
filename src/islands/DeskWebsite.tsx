import { useMemo } from 'preact/hooks';
import { shopDay } from '~/lib/day';
import { arrange, type Row } from '~/lib/home';
import { Boxes, Rooms, type Room } from './desk-parts';
import type { Part, Screen } from './desk-types';
import { GiftCards } from './DeskGifts';
import { About, Answers } from './DeskAnswers';
import { Banner, nameOfRow, Parts, RowOf, seenBy } from './DeskHome';
import { Promos, SaleTime } from './DeskPrices';
import { Reviews } from './DeskReviews';
import { Field, niceDate } from './ui';

/** What customers see on the home page, in the order it stands there, and what brings them back. */
export default function Website({ data, save, place }: Screen) {
  const { settings: s, promos, gifts, products } = data, part = { data, save };
  const goods = useMemo(() => seenBy(products), [products]), now = useMemo(() => arrange(goods, s.home), [goods, s.home]);
  const chosen = (own: number, shown: number) => (own ? `${own} chosen by you` : shown ? 'The shop chooses' : 'Not on the page now');
  const row = (key: Row, icon: Room['icon']): Room => ({ key, icon, name: nameOfRow(key), now: chosen(s.home[key].length, now[key].length), body: () => <RowOf {...part} key={key} row={key} goods={goods} /> });
  const hidden = s.home.parts.filter((p) => !p.on).length;
  const working = promos.filter((p) => p.active && !(p.expires_at && new Date(p.expires_at) < new Date())).length;
  const groups: { name: string; rooms: Room[] }[] = [
    { name: 'On the home page', rooms: [
      { key: 'banner', icon: 'screen', name: 'New arrivals', now: chosen(s.home.banner.length, now.banner.length), body: () => <Banner {...part} goods={goods} /> },
      row('deals', 'tag'), row('today', 'box'), row('phones', 'shop'),
      { key: 'news', icon: 'chat', name: 'Line at the top', now: !s.announcementEnabled || !s.announcementEn ? 'Off' : s.announcementUntil && s.announcementUntil < shopDay() ? 'Over, so nobody sees it' : s.announcementFrom > shopDay() ? `From ${niceDate(s.announcementFrom)}` : s.announcementEn, body: () => <News {...part} /> },
      { key: 'brands', icon: 'list', name: 'Brands', now: s.brands.split('\n').filter(Boolean).join(', ') || 'None, so the strip is gone', body: () => <Brands {...part} /> },
      { key: 'reviews', icon: 'people', name: 'Reviews', now: s.reviews.length ? `${s.reviews.length} on the site` : 'None yet', missing: !s.reviews.length, body: () => <Reviews list={s.reviews} data={data} save={save} /> },
      { key: 'order', icon: 'screen', name: 'Order of the page', now: hidden ? `${hidden} hidden` : 'Every part shows', body: () => <Parts {...part} /> },
    ] },
    { name: 'In your words', rooms: [
      { key: 'answers', icon: 'help', name: 'Questions and answers', now: s.answers.length ? `${s.answers.length} answered` : 'None yet', missing: !s.answers.length, body: () => <Answers list={s.answers} save={save} /> },
      { key: 'words', icon: 'search', name: 'Words of the search', now: s.searchWords ? `${s.searchWords.split('\n').filter((l) => l.trim()).length} taught by you` : 'Only the ones it knows', body: () => <SearchWords {...part} /> },
      { key: 'about', icon: 'pin', name: 'About the shop', now: s.aboutEn ? 'On the site' : 'No text yet, so there is no page', missing: !s.aboutEn, body: () => <About {...part} /> },
    ] },
    { name: 'Offers', rooms: [
      { key: 'sale', icon: 'clock', name: 'Sale', now: s.saleEnds ? `Until ${niceDate(s.saleEnds)}` : now.deals.length ? 'Running, without a last day' : 'None now', body: () => <SaleTime {...part} /> },
      { key: 'codes', icon: 'cash', name: 'Promo codes', now: working ? `${working} work${working === 1 ? 's' : ''} now` : 'None now', body: () => <Promos {...part} /> },
      { key: 'gifts', icon: 'gift', name: 'Gift card', now: gifts.due.length ? `${gifts.due.length} to give` : s.giftCard.on ? 'Customers collect' : 'Off', missing: gifts.due.length > 0, body: () => <GiftCards {...part} /> },
    ] },
  ];
  return <Rooms area="Website" at={place.show} groups={groups} foot={<p class="dk-links dk-foot-links"><a class="btn small quiet" href="/" target="_blank" rel="noopener">See the home page</a></p>} />;
}

const News = ({ data: { settings: s }, save }: Part) => (
  <section><h2>Line at the top</h2><p>One line above the menu of every page, for a holiday or an offer.</p>
    <Boxes save={save} button="Save the line" read={(v) => ({ announcementEn: v.announcementEn, announcementEnabled: v.announcementEnabled === 'on', announcementFrom: v.announcementFrom, announcementUntil: v.announcementUntil })}>{(fields) => (
      <div class="dk-wide"><Field label="Line at the top of every page" name="announcementEn" maxLength={140} placeholder="Cash on delivery all over Lebanon" defaultValue={s.announcementEn} error={fields.announcementEn} />
        <div class="dk-pair"><Field label="First day (optional)" name="announcementFrom" type="date" defaultValue={s.announcementFrom} error={fields.announcementFrom} /><Field label="Last day (optional)" name="announcementUntil" type="date" hint="It goes away by itself after that day." defaultValue={s.announcementUntil} error={fields.announcementUntil} /></div>
        <label class="dk-check"><input type="checkbox" name="announcementEnabled" defaultChecked={s.announcementEnabled} />Show this line</label></div>
    )}</Boxes>
  </section>
);

/** What people type and the search does not know: the dashboard says which words found nothing. */
const SearchWords = ({ data: { settings: s }, save }: Part) => (
  <section><h2>Words of the search</h2><p>The search knows many words for a thing, also in Arabic. When people type one it does not know, teach it here. <a class="link" href="/admin#Dashboard/numbers">What they did not find</a> stands in your numbers.</p>
    <Boxes save={save} button="Save the words">{(fields) => <div class="dk-wide"><Field area label="What they type = what you call it" name="searchWords" maxLength={3000} placeholder={'جراب, kafar = case\nblack pearl = black'} hint="One on each line. On the right a word that stands in the name of the product." defaultValue={s.searchWords} error={fields.searchWords} /></div>}</Boxes>
  </section>
);

const Brands = ({ data: { settings: s }, save }: Part) => (
  <section><h2>Brands</h2><p>Their names pass by on the home page, below the first screen.</p>
    <Boxes save={save} button="Save the brands">{(fields) => <div class="dk-wide"><Field area label="Brands you deal with" name="brands" hint="One on each line. Leave it empty and the strip goes away." defaultValue={s.brands} error={fields.brands} /></div>}</Boxes>
  </section>
);
