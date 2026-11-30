import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ScoreBadge, Seal } from '@/components/ui';
import { APP_NAME } from '@/config';
import { setOnboarded } from '@/lib/storage';
import { colors } from '@/theme';

const STEPS = [
  {
    title: `Bienvenido a ${APP_NAME}`,
    body: 'Escanea el código de barras de un alimento y descubre en segundos qué tan saludable es.',
    art: 'score',
  },
  {
    title: 'Una nota de 0 a 100',
    body: 'Combina la calidad nutricional, los sellos de advertencia mexicanos, el nivel de procesamiento y los aditivos.',
    art: 'seals',
  },
  {
    title: 'Elige mejor',
    body: 'Te sugerimos alternativas más sanas de la misma categoría. La información es orientativa y no sustituye la consulta con un profesional de la salud.',
    art: 'bands',
  },
] as const;

export default function Onboarding() {
  const [i, setI] = useState(0);
  const router = useRouter();
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  const finish = async () => {
    await setOnboarded();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.art}>
        {step.art === 'score' && <ScoreBadge score={82} size={140} />}
        {step.art === 'seals' && (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Seal label="AZÚCARES" />
            <Seal label="SODIO" />
          </View>
        )}
        {step.art === 'bands' && (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {[90, 62, 35, 12].map((s) => (
              <ScoreBadge key={s} score={s} size={64} />
            ))}
          </View>
        )}
      </View>
      <View style={{ gap: 12 }}>
        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.body}>{step.body}</Text>
      </View>
      <View style={styles.dots}>
        {STEPS.map((_, k) => (
          <View key={k} style={[styles.dot, k === i && styles.dotOn]} />
        ))}
      </View>
      <View style={{ gap: 8 }}>
        <Button title={last ? 'Empezar' : 'Siguiente'} onPress={() => (last ? finish() : setI(i + 1))} />
        {!last && <Button title="Saltar" variant="ghost" onPress={finish} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: 'space-between' },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink },
  body: { fontSize: 17, color: colors.soft, lineHeight: 25 },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginVertical: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.accent, width: 22 },
});
