/**
 * Suscripción premium con RevenueCat.
 * - En Expo Go o en web no hay compras nativas: se usa el modo gratis.
 * - Si no hay llaves en src/config.ts, la compra se oculta y todo sigue funcionando.
 */
import Constants from 'expo-constants';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { PREMIUM_ENTITLEMENT, REVENUECAT_ANDROID_KEY, REVENUECAT_IOS_KEY } from '@/config';

type Purchases = typeof import('react-native-purchases').default;
type PurchasesPackage = import('react-native-purchases').PurchasesPackage;
type CustomerInfo = import('react-native-purchases').CustomerInfo;

export type PremiumState = {
  /** true cuando hay llaves y SDK nativo: se pueden mostrar precios y comprar. */
  available: boolean;
  isPremium: boolean;
  loading: boolean;
  packages: PurchasesPackage[];
  purchase: (pkg: PurchasesPackage) => Promise<'purchased' | 'cancelled' | 'error'>;
  restore: () => Promise<boolean>;
  managementUrl: string | null;
};

const PremiumContext = createContext<PremiumState | null>(null);

function apiKey(): string {
  if (Platform.OS === 'ios') return REVENUECAT_IOS_KEY;
  if (Platform.OS === 'android') return REVENUECAT_ANDROID_KEY;
  return '';
}

function loadSdk(): Purchases | null {
  if (Platform.OS === 'web' || Constants.executionEnvironment === 'storeClient') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('react-native-purchases').default as Purchases;
  } catch {
    return null;
  }
}

export function PremiumProvider({ children }: { children: ReactNode }) {
  const [sdk] = useState<Purchases | null>(() => (apiKey() ? loadSdk() : null));
  const [info, setInfo] = useState<CustomerInfo | null>(null);
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [loading, setLoading] = useState(!!sdk);

  useEffect(() => {
    if (!sdk) return;
    let alive = true;
    const listener = (ci: CustomerInfo) => alive && setInfo(ci);
    (async () => {
      try {
        sdk.configure({ apiKey: apiKey() });
        sdk.addCustomerInfoUpdateListener(listener);
        const [ci, offerings] = await Promise.all([sdk.getCustomerInfo(), sdk.getOfferings()]);
        if (!alive) return;
        setInfo(ci);
        setPackages(offerings.current?.availablePackages ?? []);
      } catch {
        // Sin conexión o sin productos configurados: la app sigue en modo gratis.
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
      sdk.removeCustomerInfoUpdateListener(listener);
    };
  }, [sdk]);

  const purchase = useCallback(
    async (pkg: PurchasesPackage) => {
      if (!sdk) return 'error' as const;
      try {
        const { customerInfo } = await sdk.purchasePackage(pkg);
        setInfo(customerInfo);
        return customerInfo.entitlements.active[PREMIUM_ENTITLEMENT] ? ('purchased' as const) : ('error' as const);
      } catch (e: any) {
        return e?.userCancelled ? ('cancelled' as const) : ('error' as const);
      }
    },
    [sdk],
  );

  const restore = useCallback(async () => {
    if (!sdk) return false;
    try {
      const ci = await sdk.restorePurchases();
      setInfo(ci);
      return !!ci.entitlements.active[PREMIUM_ENTITLEMENT];
    } catch {
      return false;
    }
  }, [sdk]);

  const value = useMemo<PremiumState>(
    () => ({
      available: !!sdk && packages.length > 0,
      isPremium: !!info?.entitlements.active[PREMIUM_ENTITLEMENT],
      loading,
      packages,
      purchase,
      restore,
      managementUrl: info?.managementURL ?? null,
    }),
    [sdk, info, loading, packages, purchase, restore],
  );

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export function usePremium(): PremiumState {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium debe usarse dentro de PremiumProvider');
  return ctx;
}
