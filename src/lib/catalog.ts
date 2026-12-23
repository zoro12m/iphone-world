import sample from '~/data/sample.json';
import { photosFor } from './photos';
import { isConfigured, select } from './supabase';
import type { Category, Product, RepairPrice, TradeInValue, Zone } from './types';

export interface Catalog {
  products: Product[];
  categories: Category[];
  zones: Zone[];
  repairPrices: RepairPrice[];
  tradeInValues: TradeInValue[];
  /** True when Supabase is not connected and the site is showing example data. */
  isSample: boolean;
}

const COLUMNS =
  'id,slug,name_en,description_en,brand,category_id,price,compare_at_price,stock,featured,best_seller,preorder,price_on_request,condition,storage_options,storage_prices,colors,images,specs,compatible_models,sort_order';

const FRESH_FOR = 30_000;
let cached: { at: number; data: Catalog } | null = null;

const withPhotos = (p: Product): Product => ({ ...p, images: photosFor(p) });
const example: Catalog = { ...(sample as unknown as Omit<Catalog, 'isSample'>), products: (sample.products as unknown as Product[]).map(withPhotos), isSample: true };

async function load(): Promise<Catalog> {
  // Five small reads in parallel. No query runs once per product.
  const [products, categories, zones, repairPrices, tradeInValues] = await Promise.all([
    select<Product>(`products?select=${COLUMNS}&active=is.true&order=sort_order,id&limit=500`),
    select<Category>('categories?select=id,slug,name_en,sort_order&active=is.true&order=sort_order,id'),
    select<Zone>('delivery_zones?select=id,name_en,fee,eta_en&active=is.true&order=sort_order,id'),
    select<RepairPrice>('repair_prices?select=model,service,price,minutes'),
    select<TradeInValue>('trade_in_values?select=model,storage,value&order=id'),
  ]);
  return { products: products.map(withPhotos), categories, zones, repairPrices, tradeInValues, isSample: false };
}

/**
 * The catalogue behind every page. Without Supabase it is the sample data, clearly marked.
 * With Supabase, an outage serves the last good copy, never sample prices.
 */
export async function getCatalog(): Promise<Catalog> {
  if (!isConfigured()) return example;
  if (cached && Date.now() - cached.at < FRESH_FOR) return cached.data;
  try {
    cached = { at: Date.now(), data: await load() };
    return cached.data;
  } catch (error) {
    console.error(JSON.stringify({ event: 'catalog_load_failed', error: String(error), stale: Boolean(cached) }));
    if (cached) return cached.data;
    throw error;
  }
}

export const forgetCatalog = () => {
  cached = null;
};

export const isPreOwned = (p: Pick<Product, 'condition'>) => p.condition !== 'new';

export const conditionLabel = (condition: string) =>
  ({ new: 'New', used: 'Pre-owned', refurbished: 'Refurbished' })[condition] ?? condition;

export const isAvailable = (p: Pick<Product, 'stock' | 'preorder'>) => p.preorder || p.stock > 0;
