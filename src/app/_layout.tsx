import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PremiumProvider } from '@/lib/premium';
import { isOnboarded } from '@/lib/storage';
import { colors } from '@/theme';

export default function RootLayout() {
  const [onboarded, setOnboardedState] = useState<boolean | null>(null);
  const redirected = useRef(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    isOnboarded().then(setOnboardedState);
  }, []);

  useEffect(() => {
    if (onboarded === false && !redirected.current && segments[0] !== 'onboarding') {
      redirected.current = true;
      router.replace('/onboarding');
    }
  }, [onboarded, segments, router]);

  return (
    <SafeAreaProvider>
      <PremiumProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTintColor: colors.accent,
            headerTitleStyle: { color: colors.ink, fontWeight: '700' },
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.bg },
            headerBackButtonDisplayMode: 'minimal',
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="product/[code]" options={{ title: 'Producto' }} />
          <Stack.Screen name="manual" options={{ title: 'Escribir código', presentation: 'modal' }} />
          <Stack.Screen name="paywall" options={{ title: '', presentation: 'modal' }} />
          <Stack.Screen name="preferences" options={{ title: 'Mis alertas' }} />
          <Stack.Screen name="legal/[doc]" options={{ title: '' }} />
        </Stack>
      </PremiumProvider>
    </SafeAreaProvider>
  );
}
