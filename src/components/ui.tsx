import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { band, productName, scoreProduct } from '@/lib/score';
import type { Product } from '@/lib/types';
import { colors, radius } from '@/theme';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  accessibilityHint,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
}) {
  const v = variant === 'primary' ? styles.btnPrimary : variant === 'secondary' ? styles.btnSecondary : styles.btnGhost;
  const t = variant === 'primary' ? styles.btnTextPrimary : styles.btnTextSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [styles.btn, v, (pressed || disabled) && { opacity: 0.6 }]}>
      {loading ? <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.accent} /> : <Text style={t}>{title}</Text>}
    </Pressable>
  );
}

/** Círculo con la nota de 0 a 100. */
export function ScoreBadge({ score, size = 48 }: { score: number | null; size?: number }) {
  const b = band(score);
  return (
    <View
      accessibilityLabel={score === null ? 'Sin calificación' : `Calificación ${score} de 100, ${b.label}`}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: b.color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: b.ink, fontWeight: '800', fontSize: size * 0.36 }}>{score ?? '–'}</Text>
    </View>
  );
}

/** Sello octagonal negro estilo NOM-051. */
export function Seal({ label }: { label: string }) {
  return (
    <View style={styles.seal} accessibilityLabel={`Sello: exceso de ${label.toLowerCase()}`}>
      <Text style={styles.sealSmall}>EXCESO</Text>
      <Text style={styles.sealText} numberOfLines={2}>
        {label.replace(' ', '\n')}
      </Text>
    </View>
  );
}

export function ProductRow({ product, score, onPress, right }: { product: Product; score?: number | null; onPress: () => void; right?: ReactNode }) {
  const s = score === undefined ? scoreProduct(product).total : score;
  const b = band(s);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { backgroundColor: '#EEF1EC' }]}>
      <Thumb uri={product.image_front_small_url} />
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={2}>
          {productName(product)}
        </Text>
        <Text style={styles.rowSub} numberOfLines={1}>
          {[product.brands, product.quantity].filter(Boolean).join(' · ') || product.code}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: b.color }} />
          <Text style={styles.rowBand}>{b.label}</Text>
        </View>
      </View>
      {right ?? <ScoreBadge score={s} size={44} />}
    </Pressable>
  );
}

export function Thumb({ uri, size = 56 }: { uri?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: radius.sm, backgroundColor: '#EEF1EC', overflow: 'hidden' }}>
      {uri ? <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="contain" transition={150} /> : null}
    </View>
  );
}

export function Empty({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', padding: 32, gap: 8 }}>
      <Text style={{ fontSize: 18, fontWeight: '700', color: colors.ink, textAlign: 'center' }}>{title}</Text>
      {body ? <Text style={{ color: colors.soft, textAlign: 'center', lineHeight: 21 }}>{body}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  section: { fontSize: 13, fontWeight: '700', color: colors.soft, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  btn: { minHeight: 50, borderRadius: radius.md, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  btnPrimary: { backgroundColor: colors.accent },
  btnSecondary: { backgroundColor: colors.accentSoft },
  btnGhost: { backgroundColor: 'transparent' },
  btnTextPrimary: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnTextSecondary: { color: colors.accent, fontWeight: '700', fontSize: 16 },
  seal: {
    width: 86,
    height: 86,
    backgroundColor: colors.seal,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: '#fff',
        alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  sealSmall: { color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  sealText: { color: '#fff', fontSize: 10.5, lineHeight: 13, fontWeight: '900', textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: colors.card },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.ink },
  rowSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  rowBand: { fontSize: 12, color: colors.soft, fontWeight: '600' },
});
