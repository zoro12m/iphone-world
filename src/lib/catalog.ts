import { cache } from 'cloudflare:workers';
import sample from '~/data/sample.json';
import { isAccessory } from './kind';
import type { APIContext } from 'astro';
import { photosFor } from './photos';
import { count, listed } from './pieces';
import { forgetShop } from './shop';
import { isConfigured, select, selectAll } from './supabase';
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
  'id,slug,name_en,description_en,brand,category_id,price,compare_at_price,stock,featured,best_seller,preorder,price_on_request,condition,storage_options,storage_prices,colors,images,video_url,specs,compatible_models,fits_all,arrives,sort_order,pieces:product_stock(storage,color,stock)';

const FRESH_FOR = 30_000;
let cached: { at: number; data: Catalog } | null = null;
let reading: Promise<Catalog> | null = null;

/** Every page that shows the catalogue is kept by Cloudflare for a minute, under one name, so staff changes can clear them all. */
export const pageCache = { maxAge: 60, swr: 600, tags: ['shop'] };

/** Gives each product its photos, its category and what can be sold of it, so a page never has to look them up. Apple's own word has its capital in the right place, however somebody typed it. */
const complete = (products: Product[], categories: Category[]) => {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return products.map((p): Product => {
    const pieces = listed(p);
    return { ...p, name_en: p.name_en.replace(/\biphone\b/gi, 'iPhone'), pieces, stock: count(pieces), images: photosFor(p), category: byId.get(p.category_id!) ?? null };
  });
};
const example: Catalog = { ...(sample as unknown as Omit<Catalog, 'isSample'>), products: complete(sample.products as unknown as Product[], sample.categories), isSample: true };

async function load(): Promise<Catalog> {
  // Five small reads in parallel, and one more for every 500 products. No query runs once per product.
  const [products, categories, zones, repairPrices, tradeInValues] = await Promise.all([
    selectAll<Product>(`products?select=${COLUMNS}&active=is.true&order=sort_order,id`),
    select<Category>('categories?select=id,slug,name_en,sort_order&active=is.true&order=sort_order,id'),
    select<Zone>('delivery_zones?select=id,name_en,fee,eta_en&active=is.true&order=sort_order,id'),
    select<RepairPrice>('repair_prices?select=model,service,price,minutes'),
    select<TradeInValue>('trade_in_values?select=model,storage,value&order=id'),
  ]);
  return { products: complete(products, categories), categories, zones, repairPrices, tradeInValues, isSample: false };
}

/**
 * The catalogue behind every page. Without Supabase it is the sample data, clearly marked.
 * With Supabase, an outage serves the last good copy, never sample prices.
 */
export async function getCatalog(): Promise<Catalog> {
  if (!isConfigured()) return example;
  if (cached && Date.now() - cached.at < FRESH_FOR) return cached.data;
  // Two parts of a page that ask at the same moment share one read.
  const mine = (reading ??= load());
  try {
    const data = await mine;
    // Staff may have changed something meanwhile. Then the next page reads again.
    if (reading === mine) cached = { at: Date.now(), data };
    return data;
  } catch (error) {
    console.error(JSON.stringify({ event: 'catalog_load_failed', error: String(error), stale: Boolean(cached) }));
    if (cached) return cached.data;
    throw error;
  } finally {
    if (reading === mine) reading = null;
  }
}

export const forgetCatalog = () => {
  cached = null;
  reading = null;
};

/** After a change by staff: pages kept by Cloudflare are thrown away, so customers see it on their next visit. */
export async function clearPages(ctx: APIContext) {
  forgetCatalog();
  forgetShop();
  await ctx.cache.invalidate({ tags: pageCache.tags }).catch((error) => console.error(JSON.stringify({ event: 'cache_clear_failed', error: String(error) })));
}

/** The same after a change that no request made, but the job that runs every 15 minutes. */
export async function clearPagesNow() {
  forgetCatalog();
  forgetShop();
  try {
    const { success, errors } = await cache.purge({ tags: pageCache.tags });
    if (!success) throw new Error(JSON.stringify(errors));
  } catch (error) {
    // The pages are renewed by themselves soon after.
    console.error(JSON.stringify({ event: 'cache_clear_failed', error: String(error) }));
  }
}

export const isPreOwned = (p: Pick<Product, 'condition'>) => p.condition !== 'new';

export const conditionLabel = (condition: string) =>
  ({ new: 'New', used: 'Pre-owned', refurbished: 'Refurbished' })[condition] ?? condition;

export const isAvailable = (p: Pick<Product, 'stock' | 'preorder'>) => p.preorder || p.stock > 0;
/** A pre-owned phone, tablet or watch that is sold does not come back, so nobody should wait for it. */
export const isGone = (p: Pick<Product, 'stock' | 'preorder' | 'condition' | 'name_en' | 'fits_all' | 'compatible_models'>) => isPreOwned(p) && !isAccessory(p) && !isAvailable(p);
