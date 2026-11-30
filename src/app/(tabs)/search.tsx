import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Empty, ProductRow } from '@/components/ui';
import { OffError, searchProducts } from '@/lib/api';
import { usePremium } from '@/lib/premium';
import type { Product } from '@/lib/types';
import { colors, radius } from '@/theme';

export default function SearchScreen() {
  const router = useRouter();
  const premium = usePremium();
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Product[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!premium.isPremium) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Empty
          title="Busca sin escanear"
          body="Con Premium puedes buscar cualquier alimento por nombre o marca, comparar opciones desde casa y activar alertas personales.">
          <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
            <Button title="Conocer Premium" onPress={() => router.push('/paywall')} />
          </View>
        </Empty>
      </View>
    );
  }

  const run = async () => {
    if (q.trim().length < 2) return;
    setLoading(true);
    setError(null);
    try {
      setResults(await searchProducts(q));
    } catch (e) {
      setError(e instanceof OffError ? e.message : 'No se pudo buscar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.bar}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Ej. yogur griego, avena, galletas"
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          onSubmitEditing={run}
          style={{ flex: 1, fontSize: 16, color: colors.ink }}
          accessibilityLabel="Buscar alimentos"
        />
      </View>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color={colors.accent} />
      ) : error ? (
        <Empty title="Error" body={error} />
      ) : results && results.length === 0 ? (
        <Empty title="Sin resultados" body="Prueba con otra palabra o escanea el código del producto." />
      ) : (
        <FlatList
          data={results ?? []}
          keyExtractor={(p) => p.code}
          ItemSeparatorComponent={() => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginLeft: 84 }} />}
          renderItem={({ item }) => <ProductRow product={item} onPress={() => router.push({ pathname: '/product/[code]', params: { code: item.code } })} />}
          ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center', marginTop: 24 }}>Escribe y presiona buscar.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 16,
    paddingHorizontal: 14,
    height: 48,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
