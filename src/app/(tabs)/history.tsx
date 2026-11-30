import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Empty, ProductRow } from '@/components/ui';
import { band } from '@/lib/score';
import { clearHistory, getHistory, removeFromHistory } from '@/lib/storage';
import type { HistoryEntry } from '@/lib/types';
import { colors } from '@/theme';

function when(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  return sameDay
    ? `Hoy, ${d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`
    : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

export default function HistoryScreen() {
  const router = useRouter();
  const [items, setItems] = useState<HistoryEntry[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      getHistory().then(setItems);
    }, []),
  );

  const summary = useMemo(() => {
    const scored = (items ?? []).filter((i) => i.score !== null);
    if (!scored.length) return null;
    const avg = Math.round(scored.reduce((a, i) => a + (i.score ?? 0), 0) / scored.length);
    return { avg, count: scored.length };
  }, [items]);

  if (items === null) return null;

  if (!items.length) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Empty title="Todavía no has escaneado nada" body="Los productos que revises aparecerán aquí, guardados solo en tu teléfono.">
          <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
            <Button title="Escanear un producto" onPress={() => router.navigate('/')} />
          </View>
        </Empty>
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(i) => i.product.code}
      ItemSeparatorComponent={() => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginLeft: 84 }} />}
      ListHeaderComponent={
        <View style={styles.header}>
          {summary && (
            <Text style={styles.summary}>
              Promedio de {summary.count} producto{summary.count > 1 ? 's' : ''}:{' '}
              <Text style={{ fontWeight: '800', color: colors.ink }}>
                {summary.avg} · {band(summary.avg).label}
              </Text>
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              Alert.alert('¿Borrar historial?', 'Se eliminarán todos los productos guardados en este teléfono.', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Borrar', style: 'destructive', onPress: () => clearHistory().then(() => setItems([])) },
              ])
            }>
            <Text style={{ color: colors.danger, fontWeight: '600' }}>Borrar todo</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <View>
          <ProductRow
            product={item.product}
            score={item.score}
            onPress={() => router.push({ pathname: '/product/[code]', params: { code: item.product.code } })}
            right={
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <ScoreMini score={item.score} />
                <Text style={{ fontSize: 11, color: colors.muted }}>{when(item.scannedAt)}</Text>
              </View>
            }
          />
          <Pressable
            accessibilityLabel="Quitar del historial"
            hitSlop={10}
            onPress={() => removeFromHistory(item.product.code).then(setItems)}
            style={{ position: 'absolute', top: 8, right: 8 }}>
            <Ionicons name="close" size={16} color={colors.muted} />
          </Pressable>
        </View>
      )}
    />
  );
}

function ScoreMini({ score }: { score: number | null }) {
  const b = band(score);
  return (
    <View style={{ backgroundColor: b.color, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginRight: 16 }}>
      <Text style={{ color: b.ink, fontWeight: '800' }}>{score ?? '–'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, gap: 12 },
  summary: { color: colors.soft, flex: 1 },
});
