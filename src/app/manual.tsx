import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, SectionTitle } from '@/components/ui';
import { normalizeBarcode } from '@/lib/api';
import { DEMO_PRODUCTS } from '@/lib/demo';
import { colors, radius } from '@/theme';

export default function ManualEntry() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const go = (raw: string) => {
    const code = normalizeBarcode(raw);
    if (!code) {
      setError('El código debe tener entre 8 y 14 dígitos.');
      return;
    }
    router.replace({ pathname: '/product/[code]', params: { code } });
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.label}>Código de barras</Text>
      <TextInput
        value={value}
        onChangeText={(t) => {
          setValue(t.replace(/\D/g, ''));
          setError(null);
        }}
        placeholder="Ej. 7501234567890"
        placeholderTextColor={colors.muted}
        keyboardType="number-pad"
        maxLength={14}
        autoFocus
        returnKeyType="search"
        onSubmitEditing={() => go(value)}
        style={styles.input}
        accessibilityLabel="Código de barras"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Buscar producto" onPress={() => go(value)} disabled={value.length < 8} />

      <View style={{ marginTop: 28 }}>
        <SectionTitle>Prueba con un ejemplo</SectionTitle>
        {DEMO_PRODUCTS.map((p) => (
          <Pressable key={p.code} onPress={() => go(p.code)} style={styles.demo} accessibilityRole="button">
            <Text style={{ color: colors.ink, fontWeight: '600' }}>{p.product_name}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{p.code}</Text>
          </Pressable>
        ))}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: 20, gap: 10 },
  label: { fontSize: 15, fontWeight: '700', color: colors.ink },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    height: 56,
    fontSize: 22,
    letterSpacing: 2,
    color: colors.ink,
  },
  error: { color: colors.danger },
  demo: { paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
});
