// Pruebas del motor de calificación: `npm test`
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreProduct, computeSeals, nutrients, band, preferenceAlerts } from '../score.ts';
import { DEMO_PRODUCTS } from '../demo.ts';

const byCode = (c) => DEMO_PRODUCTS.find((p) => p.code === c);

test('las notas de los productos de ejemplo coinciden con el prototipo', () => {
  const expected = { '7500000000017': 28, '7500000000024': 100, '7500000000031': 19, '7500000000048': 100, '7500000000055': 63 };
  for (const [code, score] of Object.entries(expected)) {
    assert.equal(scoreProduct(byCode(code)).total, score, code);
  }
});

test('sellos NOM-051 de galletas con chocolate', () => {
  assert.deepEqual(computeSeals(byCode('7500000000017')).list, ['CALORÍAS', 'AZÚCARES', 'GRASAS SATURADAS']);
});

test('el refresco lleva sello de azúcares y calorías de líquido', () => {
  const s = computeSeals(byCode('7500000000031')).list;
  assert.ok(s.includes('AZÚCARES'));
  assert.ok(s.includes('CALORÍAS'));
});

test('alimento sin ingredientes añadidos no lleva sellos', () => {
  assert.deepEqual(computeSeals(byCode('7500000000048')).list, []);
});

test('tope de 49 con aditivo de riesgo alto', () => {
  const p = { ...byCode('7500000000048'), additives_tags: ['en:e171'] };
  const r = scoreProduct(p);
  assert.equal(r.total, 49);
  assert.equal(r.capped, true);
});

test('sin datos suficientes la nota es null', () => {
  const r = scoreProduct({ code: '1', additives_tags: [] });
  assert.equal(r.total, null);
  assert.equal(band(r.total).label, 'Sin datos');
});

test('valores numéricos en texto se interpretan', () => {
  const p = { code: '2', nutriscore_grade: 'b', nutriments: { 'energy-kcal_100g': '100', sugars_100g: '2' }, ingredients_tags: ['en:oat'] };
  assert.notEqual(scoreProduct(p).total, null);
});

test('franjas de color', () => {
  assert.equal(band(80).label, 'Excelente');
  assert.equal(band(60).label, 'Bueno');
  assert.equal(band(30).label, 'Mediocre');
  assert.equal(band(10).label, 'Deficiente');
});

test('nutrientes: proteína y fibra de la avena', () => {
  const rows = nutrients(byCode('7500000000048'));
  assert.equal(rows.find((r) => r.key === 'protein').levelLabel, 'Buena fuente');
  assert.equal(rows.find((r) => r.key === 'fiber').levelLabel, 'Alta');
});

test('alertas personales', () => {
  const prefs = { gluten: true, lactose: true, sweeteners: false, caffeine: true, palmOil: true };
  assert.deepEqual(preferenceAlerts(byCode('7500000000017'), prefs), [
    'Contiene gluten o puede tener trazas',
    'Contiene leche o lactosa',
    'Contiene aceite de palma',
  ]);
  assert.deepEqual(preferenceAlerts(byCode('7500000000031'), prefs), ['Contiene cafeína']);
});
