import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui';
import { APP_NAME } from '@/config';
import { usePremium } from '@/lib/premium';
import { colors, radius } from '@/theme';

const BENEFITS = [
  ['search-outline', 'Búsqueda por nombre', 'Encuentra y compara alimentos sin tenerlos enfrente.'],
  ['notifications-outline', 'Alertas personales', 'Gluten, lactosa, edulcorantes, cafeína y aceite de palma.'],
  ['heart-outline', 'Apoyas el proyecto', `Mantienes ${APP_NAME} sin anuncios y sin vender datos.`],
] as const;

function periodLabel(packageType: string): string {
  switch (packageType) {
    case 'ANNUAL':
      return 'al año';
    case 'MONTHLY':
      return 'al mes';
    case 'WEEKLY':
      return 'a la semana';
    case 'LIFETIME':
      return 'pago único';
    default:
      return '';
  }
}

export default function Paywall() {
  const router = useRouter();
  const premium = usePremium();
  const [selected, setSelected] = useState(0);
  const [busy, setBusy] = useState(false);

  if (premium.isPremium) {
    return (
      <View style={styles.center}>
        <Ionicons name="checkmark-circle" size={64} color={colors.good} />
        <Text style={styles.title}>Ya eres Premium</Text>
        <Text style={styles.body}>Gracias por apoyar {APP_NAME}.</Text>
        <View style={{ alignSelf: 'stretch', marginTop: 16 }}>
          <Button title="Listo" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  const pkg = premium.packages[selected];

  const buy = async () => {
    if (!pkg) return;
    setBusy(true);
    const r = await premium.purchase(pkg);
    setBusy(false);
    if (r === 'purchased') router.back();
    else if (r === 'error') Alert.alert('No se completó la compra', 'Inténtalo de nuevo más tarde.');
  };

  const restore = async () => {
    setBusy(true);
    const ok = await premium.restore();
    setBusy(false);
    Alert.alert(ok ? 'Compra restaurada' : 'Sin compras previas', ok ? 'Premium está activo de nuevo.' : 'No encontramos una suscripción activa en esta cuenta.');
    if (ok) router.back();
  };

  const store = Platform.OS === 'ios' ? 'tu cuenta de Apple' : 'tu cuenta de Google Play';

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 40 }}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Text style={styles.kicker}>{APP_NAME.toUpperCase()} PREMIUM</Text>
        <Text style={styles.title}>Compra aún mejor</Text>
      </View>

      <View style={{ gap: 14 }}>
        {BENEFITS.map(([icon, t, d]) => (
          <View key={t} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={styles.icon}>
              <Ionicons name={icon} size={20} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: colors.ink }}>{t}</Text>
              <Text style={{ color: colors.soft }}>{d}</Text>
            </View>
          </View>
        ))}
      </View>

      {premium.loading ? null : !premium.available ? (
        <View style={styles.notice}>
          <Text style={{ color: colors.soft, textAlign: 'center' }}>
            Las suscripciones no están disponibles en este momento. Revisa tu conexión e inténtalo más tarde.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {premium.packages.map((p, i) => (
            <Pressable
              key={p.identifier}
              accessibilityRole="radio"
              accessibilityState={{ selected: i === selected }}
              onPress={() => setSelected(i)}
              style={[styles.plan, i === selected && styles.planOn]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: colors.ink }}>{p.product.title || p.identifier}</Text>
                {p.product.introPrice ? (
                  <Text style={{ color: colors.good, fontWeight: '600' }}>Incluye periodo de prueba</Text>
                ) : null}
              </View>
              <Text style={{ fontWeight: '800', color: colors.ink }}>
                {p.product.priceString} <Text style={{ fontWeight: '400', color: colors.soft }}>{periodLabel(p.packageType)}</Text>
              </Text>
            </Pressable>
          ))}
          <Button title="Continuar" onPress={buy} loading={busy} />
          <Text style={styles.legal}>
            La suscripción se renueva automáticamente al mismo precio y periodo, salvo que la canceles al menos 24 horas antes del fin del periodo actual. El cobro
            se hace a {store} al confirmar la compra. Puedes administrarla o cancelarla en los ajustes de {store}.
          </Text>
        </View>
      )}

      <Button title="Restaurar compras" variant="ghost" onPress={restore} disabled={busy} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20 }}>
        <Text style={styles.link} onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terminos' } })}>
          Términos de uso
        </Text>
        <Text style={styles.link} onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacidad' } })}>
          Privacidad
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  kicker: { color: colors.accent, fontWeight: '800', letterSpacing: 1.2, fontSize: 12 },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  body: { color: colors.soft, textAlign: 'center' },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.card },
  planOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  legal: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  link: { color: colors.accent, fontWeight: '600' },
  notice: { backgroundColor: '#EEF1EC', padding: 16, borderRadius: radius.md },
});
