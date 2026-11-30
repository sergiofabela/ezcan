/** Persistencia local (todo se queda en el teléfono; no hay servidor propio). */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HISTORY_LIMIT } from '@/config';
import { scoreProduct } from './score';
import { DEFAULT_PREFERENCES, type HistoryEntry, type Preferences, type Product } from './types';

const KEYS = {
  history: 'ezcan:history:v1',
  prefs: 'ezcan:prefs:v1',
  onboarded: 'ezcan:onboarded:v1',
  cache: (code: string) => `ezcan:product:${code}`,
};

const CACHE_TTL = 7 * 24 * 3600 * 1000;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function getHistory(): Promise<HistoryEntry[]> {
  return readJson<HistoryEntry[]>(KEYS.history, []);
}

export async function addToHistory(product: Product): Promise<HistoryEntry[]> {
  const list = (await getHistory()).filter((e) => e.product.code !== product.code);
  list.unshift({ product, score: scoreProduct(product).total, scannedAt: Date.now() });
  const trimmed = list.slice(0, HISTORY_LIMIT);
  await AsyncStorage.setItem(KEYS.history, JSON.stringify(trimmed));
  return trimmed;
}

export async function removeFromHistory(code: string): Promise<HistoryEntry[]> {
  const list = (await getHistory()).filter((e) => e.product.code !== code);
  await AsyncStorage.setItem(KEYS.history, JSON.stringify(list));
  return list;
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.history);
}

export async function getPreferences(): Promise<Preferences> {
  return { ...DEFAULT_PREFERENCES, ...(await readJson<Partial<Preferences>>(KEYS.prefs, {})) };
}

export async function savePreferences(p: Preferences): Promise<void> {
  await AsyncStorage.setItem(KEYS.prefs, JSON.stringify(p));
}

export async function isOnboarded(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEYS.onboarded)) === '1';
}

export async function setOnboarded(): Promise<void> {
  await AsyncStorage.setItem(KEYS.onboarded, '1');
}

export async function getCachedProduct(code: string): Promise<Product | null> {
  const entry = await readJson<{ at: number; product: Product } | null>(KEYS.cache(code), null);
  if (!entry || Date.now() - entry.at > CACHE_TTL) return null;
  return entry.product;
}

export async function cacheProduct(product: Product): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.cache(product.code), JSON.stringify({ at: Date.now(), product }));
  } catch {
    // La caché es opcional.
  }
}

/** Borra todos los datos locales (Ajustes → Borrar mis datos). */
export async function wipeAll(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith('ezcan:')));
}
