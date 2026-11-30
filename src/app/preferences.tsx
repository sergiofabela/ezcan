import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Card } from '@/components/ui';
import { usePremium } from '@/lib/premium';
import { getPreferences, savePreferences } from '@/lib/storage';
import type { Preferences } from '@/lib/types';
import { colors } from '@/theme';

const OPTIONS: { key: keyof Preferences; label: string; hint: string }[] = [
  { key: 'gluten', label: 'Gluten', hint: 'Incluye productos con trazas.' },
  { key: 'lactose', label: 'Leche y lactosa', hint: 'Avisa si contiene leche o lactosa.' },
  { key: 'sweeteners', label: 'Edulcorantes', hint: 'Sucralosa, aspartame, acesulfame, stevia y otros.' },
  { key: 'caffeine', label: 'Cafeína', hint: 'Bebidas y alimentos con cafeína añadida.' },
  { key: 'palmOil', label: 'Aceite de palma', hint: 'Avisa si lo contiene.' },
];

export default function PreferencesScreen() {
  const router = useRouter();
  const premium = usePremium();
  const [prefs, setPrefs] = useState<Preferences | null>(null);

  useEffect(() => {
    getPreferences().then(setPrefs);
  }, []);

  if (!prefs) return null;

  const toggle = (k: keyof Preferences, v: boolean) => {
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    savePreferences(next);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Text style={{ color: colors.soft, lineHeight: 21 }}>
        Te avisaremos en la ficha del producto cuando contenga algo que quieres evitar. Se basa en los datos de Open Food Facts: revisa siempre la etiqueta si
        tienes una alergia.
      </Text>
      {!premium.isPremium && (
        <Card style={{ gap: 10 }}>
          <Text style={{ fontWeight: '700', color: colors.ink }}>Las alertas son una función Premium</Text>
          <Button title="Conocer Premium" onPress={() => router.push('/paywall')} />
        </Card>
      )}
      <Card style={{ paddingVertical: 4 }}>
        {OPTIONS.map((o, i) => (
          <View key={o.key} style={[styles.row, i > 0 && styles.sep]}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600', color: colors.ink }}>{o.label}</Text>
              <Text style={{ color: colors.muted, fontSize: 13 }}>{o.hint}</Text>
            </View>
            <Switch
              value={prefs[o.key]}
              disabled={!premium.isPremium}
              onValueChange={(v) => toggle(o.key, v)}
              trackColor={{ true: colors.accent }}
              accessibilityLabel={o.label}
            />
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  sep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
});
