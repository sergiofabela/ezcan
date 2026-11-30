/**
 * Cliente de Open Food Facts (API v2).
 * Límites públicos: ~15 consultas de producto y ~10 búsquedas por minuto.
 * Los datos están bajo licencia ODbL: la app da el crédito en Ajustes y en cada ficha.
 */
import { OFF_BASE, OFF_USER_AGENT } from '@/config';
import { DEMO_PRODUCTS } from './demo';
import { scoreProduct } from './score';
import type { Product } from './types';

export const FIELDS = [
  'code', 'product_name', 'product_name_es', 'brands', 'quantity', 'image_front_small_url', 'image_front_url',
  'nutriscore_grade', 'nova_group', 'nutriments', 'additives_tags', 'categories_tags', 'ingredients_tags',
  'allergens_tags', 'traces_tags', 'ingredients_analysis_tags', 'labels_tags',
].join(',');

export class OffError extends Error {
  constructor(public kind: 'network' | 'not_found' | 'rate_limited' | 'server', message: string) {
    super(message);
  }
}

async function get(url: string, timeoutMs = 10000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': OFF_USER_AGENT, Accept: 'application/json' },
    });
    if (res.status === 404) throw new OffError('not_found', 'Producto no encontrado');
    if (res.status === 429) throw new OffError('rate_limited', 'Demasiadas consultas, espera un momento');
    if (!res.ok) throw new OffError('server', `Error del servidor (${res.status})`);
    return await res.json();
  } catch (e) {
    if (e instanceof OffError) throw e;
    throw new OffError('network', 'Sin conexión con la base de datos');
  } finally {
    clearTimeout(timer);
  }
}

export function normalizeBarcode(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 14) return null;
  return digits;
}

/** Busca un producto por código de barras. Devuelve null si no existe en la base. */
export async function fetchProduct(code: string): Promise<Product | null> {
  const demo = DEMO_PRODUCTS.find((p) => p.code === code);
  if (demo) return demo;
  try {
    const data = await get(`${OFF_BASE}/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`);
    if (!data || data.status !== 1 || !data.product) return null;
    return { ...data.product, code: data.product.code || code } as Product;
  } catch (e) {
    if (e instanceof OffError && e.kind === 'not_found') return null;
    throw e;
  }
}

/** Busca productos por texto (función premium). */
export async function searchProducts(query: string, page = 1): Promise<Product[]> {
  const q = encodeURIComponent(query.trim());
  const data = await get(
    `${OFF_BASE}/cgi/search.pl?search_terms=${q}&search_simple=1&action=process&json=1&page_size=24&page=${page}` +
      `&countries_tags_en=mexico&fields=${FIELDS}`,
    15000,
  );
  return ((data?.products ?? []) as Product[]).filter((p) => p.code);
}

/**
 * Alternativas mejores: misma categoría más específica, vendidas en México,
 * con nota al menos 10 puntos más alta. Devuelve las 5 mejores.
 */
export async function fetchAlternatives(p: Product, myScore: number | null): Promise<Product[]> {
  const cats = (p.categories_tags ?? []).filter((c) => c.startsWith('en:'));
  if (!cats.length) return [];
  const category = cats[cats.length - 1];
  const data = await get(
    `${OFF_BASE}/api/v2/search?categories_tags=${encodeURIComponent(category)}&countries_tags=en:mexico` +
      `&page_size=40&sort_by=nutriscore_score&fields=${FIELDS}`,
    15000,
  );
  const list = ((data?.products ?? []) as Product[]).filter((x) => x.code && x.code !== p.code);
  return rankAlternatives(list, myScore);
}

export function rankAlternatives(list: Product[], myScore: number | null): Product[] {
  const minimum = (myScore ?? 0) + 10;
  return list
    .map((x) => ({ x, s: scoreProduct(x).total }))
    .filter((r): r is { x: Product; s: number } => r.s !== null && r.s >= minimum)
    .sort((a, b) => b.s - a.s)
    .slice(0, 5)
    .map((r) => r.x);
}

export function offProductUrl(code: string): string {
  return `${OFF_BASE}/product/${code}`;
}

export function offAddProductUrl(code: string): string {
  return `https://world.openfoodfacts.org/cgi/product.pl?type=add&code=${code}`;
}
