/**
 * Productos de ejemplo (marca "Ejemplo"). Sirven para probar la app sin
 * conexión y para que los revisores de Apple y Google la evalúen sin
 * tener un producto a la mano (ver docs/PUBLICAR.md, notas para revisión).
 */
import type { Product } from './types';

export const DEMO_PRODUCTS: Product[] = [
  {
    code: '7500000000017',
    product_name: 'Galletas de avena con chocolate',
    brands: 'Ejemplo',
    quantity: '300 g',
    nutriscore_grade: 'd',
    nova_group: 4,
    nutriments: { 'energy-kcal_100g': 470, sugars_100g: 24, 'saturated-fat_100g': 9, 'trans-fat_100g': 0.1, sodium_100g: 0.32, proteins_100g: 6.5, fiber_100g: 4 },
    additives_tags: ['en:e322', 'en:e500', 'en:e471'],
    categories_tags: ['en:snacks', 'en:sweet-snacks', 'en:biscuits'],
    ingredients_tags: ['en:oat', 'en:wheat-flour', 'en:sugar', 'en:palm-oil', 'en:chocolate', 'en:salt'],
    allergens_tags: ['en:gluten', 'en:milk'],
    ingredients_analysis_tags: ['en:palm-oil'],
  },
  {
    code: '7500000000024',
    product_name: 'Yogur natural sin azúcar',
    brands: 'Ejemplo',
    quantity: '1 kg',
    nutriscore_grade: 'a',
    nova_group: 1,
    nutriments: { 'energy-kcal_100g': 62, sugars_100g: 4.7, 'saturated-fat_100g': 2.1, sodium_100g: 0.05, proteins_100g: 3.5, fiber_100g: 0 },
    additives_tags: [],
    categories_tags: ['en:dairies', 'en:yogurts', 'en:plain-yogurts'],
    ingredients_tags: ['en:milk', 'en:lactic-ferments'],
    allergens_tags: ['en:milk'],
  },
  {
    code: '7500000000031',
    product_name: 'Refresco de cola 600 mL',
    brands: 'Ejemplo',
    quantity: '600 mL',
    nutriscore_grade: 'e',
    nova_group: 4,
    nutriments: { 'energy-kcal_100g': 42, sugars_100g: 10.6, 'saturated-fat_100g': 0, sodium_100g: 0.01, proteins_100g: 0, fiber_100g: 0 },
    additives_tags: ['en:e150d', 'en:e338'],
    categories_tags: ['en:beverages', 'en:sodas', 'en:colas'],
    ingredients_tags: ['en:water', 'en:sugar', 'en:carbon-dioxide', 'en:caffeine'],
  },
  {
    code: '7500000000048',
    product_name: 'Avena en hojuelas',
    brands: 'Ejemplo',
    quantity: '800 g',
    nutriscore_grade: 'a',
    nova_group: 1,
    nutriments: { 'energy-kcal_100g': 379, sugars_100g: 1, 'saturated-fat_100g': 1.2, sodium_100g: 0.006, proteins_100g: 13, fiber_100g: 10 },
    additives_tags: [],
    categories_tags: ['en:cereals', 'en:rolled-oats'],
    ingredients_tags: ['en:oat'],
    traces_tags: ['en:gluten'],
  },
  {
    code: '7500000000055',
    product_name: 'Galletas integrales sin azúcar añadida',
    brands: 'Ejemplo',
    quantity: '250 g',
    nutriscore_grade: 'c',
    nova_group: 3,
    nutriments: { 'energy-kcal_100g': 430, sugars_100g: 3, 'saturated-fat_100g': 3.5, sodium_100g: 0.25, proteins_100g: 9, fiber_100g: 8 },
    additives_tags: ['en:e500'],
    categories_tags: ['en:snacks', 'en:sweet-snacks', 'en:biscuits'],
    ingredients_tags: ['en:whole-wheat-flour', 'en:vegetable-oil', 'en:salt'],
    allergens_tags: ['en:gluten'],
  },
];

/** Alternativas sin conexión: productos de ejemplo de la misma familia. */
export function demoAlternatives(p: Product): Product[] {
  const cats = (p.categories_tags ?? []).slice(1);
  return DEMO_PRODUCTS.filter((d) => d.code !== p.code && (d.categories_tags ?? []).some((c) => cats.includes(c)));
}
