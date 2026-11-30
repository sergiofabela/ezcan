import Ionicons from '@expo/vector-icons/Ionicons';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui';
import { APP_NAME } from '@/config';
import { normalizeBarcode } from '@/lib/api';
import { colors, radius } from '@/theme';

export default function ScanScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [active, setActive] = useState(true);
  const [torch, setTorch] = useState(false);
  const lock = useRef(false);

  // La cámara solo está activa mientras la pestaña está visible.
  useFocusEffect(
    useCallback(() => {
      lock.current = false;
      setActive(true);
      return () => {
        setActive(false);
        setTorch(false);
      };
    }, []),
  );

  const onScan = useCallback(
    (r: BarcodeScanningResult) => {
      if (lock.current) return;
      const code = normalizeBarcode(r.data);
      if (!code) return;
      lock.current = true;
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.push({ pathname: '/product/[code]', params: { code } });
    },
    [router],
  );

  if (!permission) return <View style={styles.dark} />;

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.center}>
        <Ionicons name="camera-outline" size={56} color={colors.accent} />
        <Text style={styles.title}>Permite el uso de la cámara</Text>
        <Text style={styles.body}>
          {APP_NAME} usa la cámara solo para leer códigos de barras. No toma ni guarda fotos.
        </Text>
        <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 8 }}>
          {permission.canAskAgain ? (
            <Button title="Permitir cámara" onPress={requestPermission} />
          ) : (
            <Button title="Abrir ajustes del teléfono" onPress={() => Linking.openSettings()} />
          )}
          <Button title="Escribir el código" variant="secondary" onPress={() => router.push('/manual')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.dark}>
      {active && (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={onScan}
        />
      )}
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <Text style={styles.brand}>{APP_NAME}</Text>
        <View style={styles.frame} accessibilityLabel="Área de escaneo">
          <View style={[styles.corner, { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 }]} />
          <View style={[styles.corner, { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 }]} />
          <View style={[styles.corner, { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 }]} />
          <View style={[styles.corner, { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 }]} />
        </View>
        <Text style={styles.hint}>Apunta al código de barras del producto</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={torch ? 'Apagar linterna' : 'Encender linterna'}
            onPress={() => setTorch((t) => !t)}
            style={styles.round}>
            <Ionicons name={torch ? 'flash' : 'flash-outline'} size={24} color="#fff" />
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/manual')} style={styles.pill}>
            <Ionicons name="keypad-outline" size={20} color="#fff" />
            <Text style={{ color: '#fff', fontWeight: '700' }}>Escribir código</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  dark: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  body: { fontSize: 16, color: colors.soft, textAlign: 'center', lineHeight: 23 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  brand: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: 0.5 },
  frame: { width: 280, height: 180 },
  corner: { position: 'absolute', width: 36, height: 36, borderColor: '#fff', borderRadius: 6 },
  hint: { color: '#fff', fontSize: 15, fontWeight: '600', backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill },
  actions: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', gap: 8, alignItems: 'center', height: 52, paddingHorizontal: 20, borderRadius: 26, backgroundColor: 'rgba(0,0,0,0.5)' },
});
