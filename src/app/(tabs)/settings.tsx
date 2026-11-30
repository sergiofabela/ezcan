import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter, type Href } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import type { ComponentProps } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SectionTitle } from '@/components/ui';
import { APP_NAME, APP_VERSION, SUPPORT_EMAIL } from '@/config';
import { usePremium } from '@/lib/premium';
import { wipeAll } from '@/lib/storage';
import { colors, radius } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function Row({ icon, label, value, onPress, danger }: { icon: IconName; label: string; value?: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && { backgroundColor: '#EEF1EC' }]}>
      <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.accent} />
      <Text style={[styles.label, danger && { color: colors.danger }]}>{label}</Text>
      {value ? <Text style={{ color: colors.muted }}>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <SectionTitle>{title}</SectionTitle>
      <View style={styles.group}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const premium = usePremium();
  const go = (href: Href) => router.push(href);

  const manage = () => {
    const url =
      premium.managementUrl ??
      (Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions');
    Linking.openURL(url);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 22, paddingBottom: 40 }}>
      <Group title="Premium">
        {premium.isPremium ? (
          <>
            <Row icon="star" label="Premium activo" onPress={() => {}} />
            <Row icon="card-outline" label="Administrar suscripción" onPress={manage} />
          </>
        ) : (
          <Row icon="star-outline" label="Obtener Premium" onPress={() => go('/paywall')} />
        )}
        <Row
          icon="refresh-outline"
          label="Restaurar compras"
          onPress={async () => {
            const ok = await premium.restore();
            Alert.alert(ok ? 'Compra restaurada' : 'Sin compras previas', ok ? 'Premium está activo.' : 'No encontramos una suscripción activa en esta cuenta.');
          }}
        />
      </Group>

      <Group title="Personalizar">
        <Row icon="notifications-outline" label="Mis alertas" onPress={() => go('/preferences')} />
      </Group>

      <Group title="Información">
        <Row icon="calculator-outline" label="Cómo calificamos" onPress={() => go({ pathname: '/legal/[doc]', params: { doc: 'metodo' } })} />
        <Row icon="shield-checkmark-outline" label="Aviso de privacidad" onPress={() => go({ pathname: '/legal/[doc]', params: { doc: 'privacidad' } })} />
        <Row icon="document-text-outline" label="Términos de uso" onPress={() => go({ pathname: '/legal/[doc]', params: { doc: 'terminos' } })} />
        <Row icon="globe-outline" label="Open Food Facts" onPress={() => WebBrowser.openBrowserAsync('https://world.openfoodfacts.org')} />
        <Row icon="mail-outline" label="Contacto y soporte" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(APP_NAME)}`)} />
      </Group>

      <Group title="Tus datos">
        <Row
          icon="trash-outline"
          label="Borrar mis datos"
          danger
          onPress={() =>
            Alert.alert('¿Borrar todos tus datos?', 'Se eliminarán el historial, tus alertas y la caché de este teléfono. Tu suscripción no se cancela.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Borrar', style: 'destructive', onPress: () => wipeAll().then(() => Alert.alert('Listo', 'Tus datos se borraron.')) },
            ])
          }
        />
      </Group>

      <Text style={styles.footer}>
        {APP_NAME} {APP_VERSION}
        {'\n'}Datos de productos: Open Food Facts, licencia ODbL.{'\n'}La información es orientativa y no sustituye el consejo médico o nutricional.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  group: { backgroundColor: colors.card, borderRadius: radius.md, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  label: { flex: 1, fontSize: 16, color: colors.ink },
  footer: { color: colors.muted, fontSize: 12, textAlign: 'center', lineHeight: 18 },
});
