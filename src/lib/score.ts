/**
 * Motor de calificación de EZCAN.
 *
 * Nota de 0 a 100 en cuatro bloques:
 *   - Calidad nutricional (Nutri-Score): 50
 *   - Sellos de advertencia NOM-051 calculados por 100 g/mL: 20
 *   - Nivel de procesamiento (NOVA): 20
 *   - Aditivos de riesgo: 10
 * Tope de 49 con Nutri-Score E, 3 o más sellos, o un aditivo de riesgo alto.
 *
 * Pesos, listas y umbrales son una propuesta inicial: deben validarse
 * con un profesional de la nutrición antes del lanzamiento.
 */
import type { Band, Level, NutrientRow, Preferences, Product, ScoreBlock, ScoreResult } from './types';

export const HIGH_RISK_ADDITIVES = ['e171', 'e249', 'e250', 'e251', 'e252', 'e320', 'e321', 'e150d'];
export const MODERATE_RISK_ADDITIVES = [
  'e102', 'e110', 'e122', 'e124', 'e129', 'e211', 'e338', 'e407', 'e466', 'e471', 'e621', 'e950', 'e951', 'e954', 'e955',
];
export const SWEETENER_ADDITIVES = ['e950', 'e951', 'e952', 'e954', 'e955', 'e960', 'e961', 'e962', 'e965', 'e967'];

const ADDED_SUGAR = [
  'en:added-sugar', 'en:sugar', 'en:glucose-syrup', 'en:glucose', 'en:fructose', 'en:dextrose', 'en:honey',
  'en:corn-syrup', 'en:invert-sugar', 'en:sugar-syrup', 'en:high-fructose-corn-syrup', 'en:cane-sugar', 'en:brown-sugar',
];
const ADDED_FAT = [
  'en:oil-and-fat', 'en:vegetable-oil', 'en:vegetable-fat', 'en:palm-oil', 'en:butter', 'en:lard', 'en:shortening',
  'en:sunflower-oil', 'en:canola-oil', 'en:soybean-oil', 'en:coconut-oil',
];
const ADDED_SALT = ['en:salt', 'en:sodium-chloride', 'en:sea-salt'];

const NUTRISCORE_POINTS: Record<string, number> = { a: 50, b: 40, c: 28, d: 14, e: 4 };
const NOVA_POINTS: Record<number, number> = { 1: 20, 2: 15, 3: 10, 4: 0 };

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

export function isBeverage(p: Product): boolean {
  return (p.categories_tags ?? []).includes('en:beverages');
}

export function productName(p: Product): string {
  return (p.product_name_es || p.product_name || '').trim() || 'Producto sin nombre';
}

/** Sellos NOM-051 (segunda fase) calculados desde la tabla nutrimental. */
export function computeSeals(p: Product): { list: string[]; ingredientsKnown: boolean } | null {
  const n = p.nutriments ?? {};
  const kcal = num(n['energy-kcal_100g']);
  if (kcal === null) return null;
  const sugar = num(n.sugars_100g);
  const sat = num(n['saturated-fat_100g']);
  const trans = num(n['trans-fat_100g']);
  const sodiumG = num(n.sodium_100g);
  const sodium = sodiumG === null ? null : sodiumG * 1000;

  const ingredients = p.ingredients_tags ?? [];
  const known = ingredients.length > 0;
  // Sin lista de ingredientes se evalúan todos los sellos (criterio conservador).
  const has = (list: string[]) => !known || list.some((t) => ingredients.includes(t));
  const addedSugar = has(ADDED_SUGAR);
  const addedFat = has(ADDED_FAT);
  const addedSalt = has(ADDED_SALT);
  const liquid = isBeverage(p);

  const out: string[] = [];
  if (addedSugar || addedFat) {
    const excess = liquid ? kcal >= 70 || (sugar !== null && sugar * 4 >= 8) : kcal >= 275;
    if (excess) out.push('CALORÍAS');
  }
  if (addedSugar && sugar !== null && kcal > 0 && (sugar * 4) / kcal >= 0.1 && !(liquid && sugar * 4 < 10)) {
    out.push('AZÚCARES');
  }
  if (addedFat && sat !== null && kcal > 0 && (sat * 9) / kcal >= 0.1) out.push('GRASAS SATURADAS');
  if (addedFat && trans !== null && kcal > 0 && (trans * 9) / kcal >= 0.01) out.push('GRASAS TRANS');
  if (addedSalt && sodium !== null && ((kcal > 0 && sodium / kcal >= 1) || sodium >= (liquid ? 300 : 350))) {
    out.push('SODIO');
  }
  return { list: out, ingredientsKnown: known };
}

export function additiveCodes(p: Product): string[] {
  return (p.additives_tags ?? []).map((t) => t.replace(/^en:/, '').toLowerCase());
}

export function scoreProduct(p: Product): ScoreResult {
  const grade = (p.nutriscore_grade ?? '').toLowerCase();
  const seals = computeSeals(p);
  const adds = additiveCodes(p);
  const high = adds.filter((a) => HIGH_RISK_ADDITIVES.includes(a));
  const moderate = adds.filter((a) => MODERATE_RISK_ADDITIVES.includes(a));
  const nova = typeof p.nova_group === 'number' ? p.nova_group : num(p.nova_group);

  const sealCount = seals?.list.length ?? 0;
  const blocks: ScoreBlock[] = [
    {
      key: 'nutrition',
      label: 'Calidad nutricional',
      max: 50,
      value: NUTRISCORE_POINTS[grade] ?? null,
      detail: NUTRISCORE_POINTS[grade] !== undefined ? `Nutri-Score ${grade.toUpperCase()}` : 'Sin Nutri-Score',
    },
    {
      key: 'seals',
      label: 'Sellos NOM-051',
      max: 20,
      value: seals ? Math.max(0, 20 - 5 * sealCount) : null,
      detail: seals
        ? sealCount
          ? `${sealCount} sello${sealCount > 1 ? 's' : ''} · −${5 * sealCount}`
          : 'Sin sellos'
        : 'Sin tabla nutrimental',
    },
    {
      key: 'nova',
      label: 'Procesamiento',
      max: 20,
      value: nova !== null && NOVA_POINTS[nova] !== undefined ? NOVA_POINTS[nova] : null,
      detail:
        nova !== null && NOVA_POINTS[nova] !== undefined
          ? `NOVA ${nova}${nova === 4 ? ' · ultraprocesado' : nova === 1 ? ' · sin procesar' : ''}`
          : 'Sin dato de NOVA',
    },
    {
      key: 'additives',
      label: 'Aditivos',
      max: 10,
      value: Math.max(0, 10 - 4 * high.length - moderate.length),
      detail:
        high.length + moderate.length === 0
          ? 'Ninguno de riesgo'
          : [high.length ? `${high.length} de riesgo alto` : '', moderate.length ? `${moderate.length} de riesgo moderado` : '']
              .filter(Boolean)
              .join(', '),
    },
  ];

  const available = blocks.filter((b) => b.value !== null);
  // Se necesita al menos la nutrición o los sellos además de los aditivos.
  const hasCore = blocks.some((b) => (b.key === 'nutrition' || b.key === 'seals') && b.value !== null);
  if (!hasCore || available.length < 2) {
    return { total: null, blocks, seals, highRiskAdditives: high, moderateAdditives: moderate, capped: false, capReason: null, partial: true };
  }
  const got = available.reduce((a, b) => a + (b.value ?? 0), 0);
  const max = available.reduce((a, b) => a + b.max, 0);
  let total = Math.round((got / max) * 100);

  let capReason: string | null = null;
  if (sealCount >= 3) capReason = 'tener 3 o más sellos de advertencia';
  else if (high.length > 0) capReason = 'contener un aditivo de riesgo alto';
  else if (grade === 'e') capReason = 'su Nutri-Score E';
  const capped = capReason !== null && total > 49;
  if (capReason) total = Math.min(total, 49);

  return {
    total,
    blocks,
    seals,
    highRiskAdditives: high,
    moderateAdditives: moderate,
    capped,
    capReason,
    partial: available.length < blocks.length,
  };
}

export function band(total: number | null): Band {
  if (total === null) return { label: 'Sin datos', color: '#C9CFCA', ink: '#17211A' };
  if (total >= 75) return { label: 'Excelente', color: '#1F7A44', ink: '#FFFFFF' };
  if (total >= 50) return { label: 'Bueno', color: '#8BCB78', ink: '#10301A' };
  if (total >= 25) return { label: 'Mediocre', color: '#F2A15C', ink: '#3B1D05' };
  return { label: 'Deficiente', color: '#D64545', ink: '#FFFFFF' };
}

/** Nutrientes por 100 g/mL con un nivel tipo semáforo (informativo, no cambia la nota). */
export function nutrients(p: Product): NutrientRow[] {
  const n = p.nutriments ?? {};
  const liquid = isBeverage(p);
  const f = liquid ? 0.5 : 1;
  const neg = (v: number, lo: number, hi: number): [Level, string] =>
    v <= lo ? ['good', 'Bajo'] : v <= hi ? ['moderate', 'Moderado'] : ['bad', 'Alto'];
  const out: NutrientRow[] = [];

  const kcal = num(n['energy-kcal_100g']);
  if (kcal !== null) {
    const [level, levelLabel] = liquid ? neg(kcal, 20, 50) : neg(kcal, 160, 360);
    out.push({ key: 'kcal', label: 'Calorías', value: `${Math.round(kcal)} kcal`, level, levelLabel, ratio: Math.min(1, kcal / (liquid ? 100 : 600)) });
  }
  const sat = num(n['saturated-fat_100g']);
  if (sat !== null) {
    const [level, levelLabel] = neg(sat, 1.5 * f, 5 * f);
    out.push({ key: 'sat', label: 'Grasas saturadas', value: `${sat.toFixed(1)} g`, level, levelLabel, ratio: Math.min(1, sat / (10 * f)) });
  }
  const sugar = num(n.sugars_100g);
  if (sugar !== null) {
    const [level, levelLabel] = neg(sugar, 5 * f, 22.5 * f);
    out.push({ key: 'sugar', label: 'Azúcares', value: `${sugar.toFixed(1)} g`, level, levelLabel, ratio: Math.min(1, sugar / (45 * f)) });
  }
  const sodiumG = num(n.sodium_100g);
  if (sodiumG !== null) {
    const mg = sodiumG * 1000;
    const [level, levelLabel] = neg(mg, 120 * f, 600 * f);
    out.push({ key: 'sodium', label: 'Sodio', value: `${Math.round(mg)} mg`, level, levelLabel, ratio: Math.min(1, mg / (1200 * f)) });
  }
  const protein = num(n.proteins_100g);
  if (protein !== null) {
    const [level, levelLabel]: [Level, string] = protein >= 8 ? ['good', 'Buena fuente'] : protein >= 4 ? ['neutral', 'Moderada'] : ['neutral', 'Baja'];
    out.push({ key: 'protein', label: 'Proteína', value: `${protein.toFixed(1)} g`, level, levelLabel, ratio: Math.min(1, protein / 16) });
  }
  const fiber = num(n.fiber_100g);
  if (fiber !== null) {
    const [level, levelLabel]: [Level, string] = fiber >= 6 ? ['good', 'Alta'] : fiber >= 3 ? ['good', 'Buena fuente'] : ['neutral', 'Baja'];
    out.push({ key: 'fiber', label: 'Fibra', value: `${fiber.toFixed(1)} g`, level, levelLabel, ratio: Math.min(1, fiber / 12) });
  }
  return out;
}

/** Alertas personales (función premium). Devuelve los textos que aplican. */
export function preferenceAlerts(p: Product, prefs: Preferences): string[] {
  const allergens = [...(p.allergens_tags ?? []), ...(p.traces_tags ?? [])];
  const ingredients = p.ingredients_tags ?? [];
  const analysis = p.ingredients_analysis_tags ?? [];
  const adds = additiveCodes(p);
  const out: string[] = [];
  if (prefs.gluten && allergens.includes('en:gluten')) out.push('Contiene gluten o puede tener trazas');
  if (prefs.lactose && (allergens.includes('en:milk') || ingredients.includes('en:lactose'))) out.push('Contiene leche o lactosa');
  if (prefs.sweeteners && adds.some((a) => SWEETENER_ADDITIVES.includes(a))) out.push('Contiene edulcorantes');
  if (prefs.caffeine && ingredients.includes('en:caffeine')) out.push('Contiene cafeína');
  if (prefs.palmOil && (analysis.includes('en:palm-oil') || ingredients.includes('en:palm-oil'))) out.push('Contiene aceite de palma');
  return out;
}

/** Nombre legible de un aditivo (lista corta; el resto se muestra por su código). */
export const ADDITIVE_NAMES: Record<string, string> = {
  e171: 'Dióxido de titanio',
  e249: 'Nitrito de potasio',
  e250: 'Nitrito de sodio',
  e251: 'Nitrato de sodio',
  e252: 'Nitrato de potasio',
  e320: 'BHA',
  e321: 'BHT',
  e150d: 'Caramelo IV (sulfito amónico)',
  e102: 'Tartrazina',
  e110: 'Amarillo ocaso',
  e122: 'Azorrubina',
  e124: 'Rojo cochinilla A',
  e129: 'Rojo allura',
  e211: 'Benzoato de sodio',
  e338: 'Ácido fosfórico',
  e407: 'Carragenina',
  e466: 'Carboximetilcelulosa',
  e471: 'Mono y diglicéridos',
  e621: 'Glutamato monosódico',
  e950: 'Acesulfame K',
  e951: 'Aspartame',
  e954: 'Sacarina',
  e955: 'Sucralosa',
};
