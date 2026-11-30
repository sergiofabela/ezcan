import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text } from 'react-native';
import { METHOD, PRIVACY, TERMS } from '@/legal/texts';
import { colors } from '@/theme';

const DOCS: Record<string, { title: string; body: string }> = {
  privacidad: { title: 'Privacidad', body: PRIVACY },
  terminos: { title: 'Términos', body: TERMS },
  metodo: { title: 'Cómo calificamos', body: METHOD },
};

export default function LegalScreen() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const d = DOCS[doc] ?? DOCS.terminos;
  return (
    <>
      <Stack.Screen options={{ title: d.title }} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
        {d.body.split('\n').map((line, i) => {
          if (i === 0 && line.startsWith('## ')) return null;
          if (line.startsWith('## ')) {
            return (
              <Text key={i} style={{ fontSize: 17, fontWeight: '800', color: colors.ink, marginTop: 18, marginBottom: 6 }}>
                {line.slice(3)}
              </Text>
            );
          }
          if (!line.trim()) return null;
          return (
            <Text key={i} style={{ fontSize: 15, color: colors.soft, lineHeight: 23, marginBottom: 8 }}>
              {line}
            </Text>
          );
        })}
      </ScrollView>
    </>
  );
}
