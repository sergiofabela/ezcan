/** Subconjunto de campos de Open Food Facts que usa la app. */
export type Nutriments = {
  'energy-kcal_100g'?: number | string;
  sugars_100g?: number | string;
  'saturated-fat_100g'?: number | string;
  'trans-fat_100g'?: number | string;
  sodium_100g?: number | string;
  proteins_100g?: number | string;
  fiber_100g?: number | string;
};

export type Product = {
  code: string;
  product_name?: string;
  product_name_es?: string;
  brands?: string;
  quantity?: string;
  image_front_small_url?: string;
  image_front_url?: string;
  nutriscore_grade?: string;
  nova_group?: number;
  nutriments?: Nutriments;
  additives_tags?: string[];
  categories_tags?: string[];
  ingredients_tags?: string[];
  allergens_tags?: string[];
  traces_tags?: string[];
  ingredients_analysis_tags?: string[];
  labels_tags?: string[];
};

export type Level = 'good' | 'moderate' | 'bad' | 'neutral';

export type NutrientRow = {
  key: 'kcal' | 'sat' | 'sugar' | 'sodium' | 'protein' | 'fiber';
  label: string;
  value: string;
  level: Level;
  levelLabel: string;
  /** 0–1, para la barra. */
  ratio: number;
};

export type ScoreBlock = {
  key: 'nutrition' | 'seals' | 'nova' | 'additives';
  label: string;
  max: number;
  value: number | null;
  detail: string;
};

export type ScoreResult = {
  total: number | null;
  blocks: ScoreBlock[];
  seals: { list: string[]; ingredientsKnown: boolean } | null;
  highRiskAdditives: string[];
  moderateAdditives: string[];
  capped: boolean;
  capReason: string | null;
  partial: boolean;
};

export type Band = {
  label: 'Excelente' | 'Bueno' | 'Mediocre' | 'Deficiente' | 'Sin datos';
  color: string;
  ink: string;
};

export type Preferences = {
  gluten: boolean;
  lactose: boolean;
  sweeteners: boolean;
  caffeine: boolean;
  palmOil: boolean;
};

export const DEFAULT_PREFERENCES: Preferences = {
  gluten: false,
  lactose: false,
  sweeteners: false,
  caffeine: false,
  palmOil: false,
};

export type HistoryEntry = {
  product: Product;
  score: number | null;
  scannedAt: number;
};
