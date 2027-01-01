export interface Color {
  name: string;
  hex: string;
}

/** How many there are of one size in one colour. An empty text means the product has no size or no colour. */
export interface Piece {
  storage: string;
  color: string;
  stock: number;
}

export interface ProductImage {
  url: string;
  color: string | null;
  model?: string | null;
  /** Shown next to the photo when its licence asks for it. */
  credit?: string | null;
  /** True for a licensed photo of the model, shown until the shop adds its own. */
  library?: boolean;
  /** The photo with its wall, when `url` is the copy without one: for a link that is shared, where nobody knows what lies behind it. src/data/cuts.ts */
  wall?: string;
  /** How many of it stand behind each other on the large card of the home page. */
  row?: number;
  /** Its background was taken away in the desk. */
  cut?: boolean;
  /** Which side of a pre-owned phone it shows, or which page of its settings: src/lib/proof.ts. */
  shows?: string;
}

/** What the public site may see. Cost price and supplier fields are never selected. */
export interface Product {
  id: number;
  slug: string;
  name_en: string;
  description_en: string;
  brand: string;
  category_id: number | null;
  /** Added when the catalogue is read. */
  category?: Category | null;
  price: number;
  compare_at_price: number | null;
  /** All pieces together. The site counts only those it can sell: a size and colour on the product's list. */
  stock: number;
  pieces: Piece[];
  featured: boolean;
  best_seller: boolean;
  preorder: boolean;
  price_on_request: boolean;
  condition: string;
  storage_options: string[];
  storage_prices: Record<string, number>;
  colors: Color[];
  images: ProductImage[];
  /** A short film of it: /video/<name>.mp4. See src/lib/video.ts. */
  video_url?: string | null;
  specs: { label: string; value: string }[];
  /** Which iPhones an accessory fits. Empty means nobody has said, unless `fits_all` is true: see src/lib/fit.ts. */
  compatible_models: string[];
  fits_all: boolean;
  /** For a pre-order, and for what is still to come: when it is expected, in the words of the shop. */
  arrives: string;
  /** It was never here yet. People can ask to hear when it is. */
  coming?: boolean;
  /** What the owner puts next to it. Empty: the shop chooses by what fits. */
  goes_with?: number[];
  /** What somebody looked at on this one, out of the list of the shop. */
  checks?: string[];
  /** Since when it costs less, and what each size cost before an offer. */
  reduced_at?: string | null;
  sale_before?: { price: number; sizes: Record<string, number> } | null;
  /** Never sent to a browser: only its place among the others is. */
  sold_count?: number;
  sort_order: number;
  /** When anything about it changed last. */
  updated_at?: string;
}

export interface Category {
  id: number;
  slug: string;
  name_en: string;
  sort_order: number;
}

export interface Zone {
  id: number;
  name_en: string;
  fee: number;
  eta_en: string;
}

export interface RepairPrice {
  model: string;
  service: string;
  price: number;
  minutes: number | null;
}

export interface TradeInValue {
  model: string;
  storage: string;
  value: number;
}

export interface BagLine {
  slug: string;
  name: string;
  price: number;
  priceOnRequest: boolean;
  image: string | null;
  storage: string | null;
  color: string | null;
  hex: string | null;
  qty: number;
  /** How many there are of it, as far as this browser knows. A bag from before this was kept does not say it. */
  most?: number;
}

export interface Quote {
  lines: { slug: string; name: string; qty: number; storage: string | null; color: string | null; unit_price: number; left: number | null; available: boolean; price_on_request: boolean; preorder: boolean; arrives: string; condition: Product['condition'] }[];
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
  promo_code: string | null;
  /** Until when the code counts, from which amount on, and whether it is for a first order only. */
  promo_until?: string | null;
  promo_from?: number | null;
  promo_first?: boolean | null;
  /** The code took the bag below the amount for free delivery. */
  lost_free_delivery: boolean;
}

export interface Receipt {
  number: string;
  status: string;
  total: number;
  payment_method: string;
  has_price_on_request: boolean;
  /** cash, whish or omt, as they chose it. */
  pay_how?: string;
  eta: string | null;
  /** Opens this order without typing anything. */
  link_key?: string;
}
