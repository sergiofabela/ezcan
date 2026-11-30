import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Empty, ProductRow, ScoreBadge, Seal, SectionTitle, Thumb } from '@/components/ui';
import { APP_NAME } from '@/config';
import { fetchAlternatives, fetchProduct, OffError, offAddProductUrl, offProductUrl } from '@/lib/api';
import { DEMO_PRODUCTS, demoAlternatives } from '@/lib/demo';
import { usePremium } from '@/lib/premium';
import { ADDITIVE_NAMES, additiveCodes, band, HIGH_RISK_ADDITIVES, MODERATE_RISK_ADDITIVES, nutrients, preferenceAlerts, productName, scoreProduct } from '@/lib/score';
import { addToHistory, cacheProduct, getCachedProduct, getPreferences } from '@/lib/storage';
import type { Product } from '@/lib/types';
import { colors, levelColor, radius } from '@/theme';

type State =
  | { status: 'loading' }
  | { status: 'found'; product: Product; offline: boolean }
  | { status: 'missing' }
  | { status: 'error'; message: string };

async function resolveProduct(code: string): Promise<State> {
  try {
    const product = await fetchProduct(code);
    if (!product) return { status: 'missing' };
    cacheProduct(product);
    addToHistory(product).catch(() => {});
    return { status: 'found', product, offline: false };
  } catch (e) {
    const cached = await getCachedProduct(code);
    if (cached) return { status: 'found', product: cached, offline: true };
    return { status: 'error', message: e instanceof OffError ? e.message : 'Algo salió mal' };
  }
}

export default function ProductScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const [state, setState] = useState<State>({ status: 'loading' });

  const load = useCallback(() => resolveProduct(code), [code]);

  useEffect(() => {
    let alive = true;
    load().then((next) => alive && setState(next));
    return () => {
      alive = false;
    };
  }, [load]);

  if (state.status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={{ color: colors.soft, marginTop: 12 }}>Buscando {code}…</Text>
      </View>
    );
  }
  if (state.status === 'missing') {
    return (
      <View style={styles.center}>
        <Empty
          title="Aún no conocemos este producto"
          body={`El código ${code} no está en Open Food Facts, la base de datos abierta que usa ${APP_NAME}. Puedes agregarlo en un par de minutos con fotos del empaque y ayudar a toda la comunidad.`}>
          <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 12 }}>
            <Button title="Agregar producto" onPress={() => WebBrowser.openBrowserAsync(offAddProductUrl(code))} />
          </View>
        </Empty>
      </View>
    );
  }
  if (state.status === 'error') {
    return (
      <View style={styles.center}>
        <Empty title="No pudimos cargar el producto" body={state.message}>
          <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
            <Button
              title="Reintentar"
              onPress={() => {
                setState({ status: 'loading' });
                load().then(setState);
              }}
            />
          </View>
        </Empty>
      </View>
    );
  }
  return <ProductDetail product={state.product} offline={state.offline} />;
}

function ProductDetail({ product, offline }: { product: Product; offline: boolean }) {
  const router = useRouter();
  const premium = usePremium();
  const result = scoreProduct(product);
  const b = band(result.total);
  const rows = nutrients(product);
  const adds = additiveCodes(product);
  const [alerts, setAlerts] = useState<string[]>([]);

  useEffect(() => {
    if (!premium.isPremium) return;
    getPreferences().then((prefs) => setAlerts(preferenceAlerts(product, prefs)));
  }, [premium.isPremium, product]);

  const share = () => {
    const text =
      result.total === null
        ? `${productName(product)}: sin datos suficientes para calificar. Visto en ${APP_NAME}.`
        : `${productName(product)}: ${result.total}/100 (${b.label}) según ${APP_NAME}.`;
    Share.share({ message: text }).catch(() => {});
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => <Ionicons name="share-outline" size={24} color={colors.accent} onPress={share} accessibilityLabel="Compartir" />,
        }}
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48 }}>
        {offline && (
          <View style={styles.banner}>
            <Ionicons name="cloud-offline-outline" size={18} color={colors.soft} />
            <Text style={{ color: colors.soft, flex: 1 }}>Sin conexión: mostramos la última versión guardada.</Text>
          </View>
        )}

        <Card style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <Thumb uri={product.image_front_url || product.image_front_small_url} size={88} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.name}>{productName(product)}</Text>
            <Text style={styles.sub}>{[product.brands, product.quantity].filter(Boolean).join(' · ')}</Text>
          </View>
        </Card>

        <Card style={{ alignItems: 'center', gap: 10, borderColor: b.color, borderWidth: 2 }}>
          <ScoreBadge score={result.total} size={112} />
          <Text style={[styles.bandText, { color: result.total === null ? colors.soft : b.color === '#8BCB78' ? '#3E7F2E' : b.color }]}>{b.label}</Text>
          {result.total === null && (
            <Text style={styles.note}>Faltan datos del producto para darle una calificación confiable.</Text>
          )}
          {result.capped && result.capReason && (
            <Text style={styles.note}>La nota se limita a 49 por {result.capReason}.</Text>
          )}
          {result.partial && result.total !== null && (
            <Text style={styles.note}>Calificación con datos incompletos.</Text>
          )}
        </Card>

        {alerts.length > 0 && (
          <Card style={{ backgroundColor: '#FFF4E5', borderColor: '#F2C48D', gap: 6 }}>
            <Text style={{ fontWeight: '800', color: '#7A4510' }}>Tus alertas</Text>
            {alerts.map((a) => (
              <Text key={a} style={{ color: '#7A4510' }}>
                • {a}
              </Text>
            ))}
          </Card>
        )}

        {result.seals && (
          <View>
            <SectionTitle>Sellos de advertencia (NOM-051)</SectionTitle>
            {result.seals.list.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {result.seals.list.map((s) => (
                  <Seal key={s} label={s} />
                ))}
              </View>
            ) : (
              <Text style={styles.body}>Según su tabla nutrimental, no le corresponden sellos.</Text>
            )}
            <Text style={styles.fine}>
              Calculados por {APP_NAME} con la tabla por 100 g/mL{result.seals.ingredientsKnown ? '' : ' (sin lista de ingredientes: se evalúan todos)'}. Pueden diferir del empaque.
            </Text>
          </View>
        )}

        {rows.length > 0 && (
          <View>
            <SectionTitle>Nutrientes por 100 {product.categories_tags?.includes('en:beverages') ? 'mL' : 'g'}</SectionTitle>
            <Card style={{ gap: 14 }}>
              {rows.map((r) => (
                <View key={r.key} accessibilityLabel={`${r.label}: ${r.value}, ${r.levelLabel}`}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text style={{ color: colors.ink, fontWeight: '600' }}>{r.label}</Text>
                    <Text style={{ color: colors.ink }}>
                      {r.value} · <Text style={{ color: levelColor[r.level], fontWeight: '700' }}>{r.levelLabel}</Text>
                    </Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.max(4, r.ratio * 100)}%`, backgroundColor: levelColor[r.level] }]} />
                  </View>
                </View>
              ))}
            </Card>
          </View>
        )}

        <View>
          <SectionTitle>Cómo se calcula</SectionTitle>
          <Card style={{ gap: 12 }}>
            {result.blocks.map((bl) => (
              <View key={bl.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', color: colors.ink }}>{bl.label}</Text>
                  <Text style={{ color: colors.muted, fontSize: 13 }}>{bl.detail}</Text>
                </View>
                <Text style={{ fontWeight: '800', color: bl.value === null ? colors.muted : colors.ink }}>
                  {bl.value === null ? '—' : `${bl.value}/${bl.max}`}
                </Text>
              </View>
            ))}
          </Card>
        </View>

        {adds.length > 0 && (
          <View>
            <SectionTitle>Aditivos ({adds.length})</SectionTitle>
            <Card style={{ gap: 10 }}>
              {adds.map((a) => {
                const risk = HIGH_RISK_ADDITIVES.includes(a) ? 'bad' : MODERATE_RISK_ADDITIVES.includes(a) ? 'moderate' : 'good';
                const label = risk === 'bad' ? 'Riesgo alto' : risk === 'moderate' ? 'Riesgo moderado' : 'Sin riesgo conocido';
                return (
                  <View key={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: levelColor[risk] }} />
                    <Text style={{ flex: 1, color: colors.ink }}>
                      <Text style={{ fontWeight: '700' }}>{a.toUpperCase()}</Text>
                      {ADDITIVE_NAMES[a] ? ` · ${ADDITIVE_NAMES[a]}` : ''}
                    </Text>
                    <Text style={{ color: levelColor[risk], fontSize: 12, fontWeight: '700' }}>{label}</Text>
                  </View>
                );
              })}
            </Card>
          </View>
        )}

        <Alternatives product={product} score={result.total} onOpen={(c) => router.push({ pathname: '/product/[code]', params: { code: c } })} />

        <Text style={styles.fine}>
          Datos de Open Food Facts (licencia ODbL), aportados por su comunidad; pueden contener errores. Esta información es orientativa y no sustituye el consejo de un profesional de la salud.
        </Text>
        <Button title="Ver o corregir en Open Food Facts" variant="ghost" onPress={() => WebBrowser.openBrowserAsync(offProductUrl(product.code))} />
      </ScrollView>
    </>
  );
}

function Alternatives({ product, score, onOpen }: { product: Product; score: number | null; onOpen: (code: string) => void }) {
  const [list, setList] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);
  const isDemo = DEMO_PRODUCTS.some((d) => d.code === product.code);

  const skip = score !== null && score >= 75;

  useEffect(() => {
    if (skip) return;
    let alive = true;
    const run = isDemo
      ? Promise.resolve(demoAlternatives(product).filter((p) => (scoreProduct(p).total ?? 0) >= (score ?? 0) + 10))
      : fetchAlternatives(product, score);
    run
      .then((r) => alive && setList(r))
      .catch(() => {
        if (!alive) return;
        setFailed(true);
        setList([]);
      });
    return () => {
      alive = false;
    };
  }, [product, score, isDemo, skip]);

  if (skip) return null;

  return (
    <View>
      <SectionTitle>Alternativas mejores</SectionTitle>
      {list === null ? (
        <ActivityIndicator color={colors.accent} />
      ) : list.length === 0 ? (
        <Text style={styles.body}>{failed ? 'No pudimos cargar alternativas ahora.' : 'No encontramos alternativas mejor calificadas en esta categoría.'}</Text>
      ) : (
        <View style={{ borderRadius: radius.md, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line }}>
          {list.map((p) => (
            <ProductRow key={p.code} product={p} onPress={() => onOpen(p.code)} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  name: { fontSize: 19, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 14, color: colors.muted },
  bandText: { fontSize: 22, fontWeight: '800' },
  note: { color: colors.soft, textAlign: 'center' },
  body: { color: colors.soft, lineHeight: 21 },
  fine: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 8 },
  track: { height: 8, borderRadius: 4, backgroundColor: '#EEF1EC', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  banner: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#EEF1EC', padding: 12, borderRadius: radius.md },
});
