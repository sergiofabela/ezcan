# EZCAN

App móvil (iOS y Android) para escanear alimentos empaquetados y ver:
- una nota de 0 a 100,
- los sellos de advertencia NOM-051,
- los nutrientes,
- los aditivos,
- alternativas más sanas.

Hecha con **Expo SDK 58** (React Native, TypeScript, Expo Router). Usa datos de **Open Food Facts** y cobra la versión Premium con **RevenueCat**.

## Empezar

```bash
npm install
npm test               # pruebas del motor de calificación
npm run typecheck      # revisión de tipos
npx expo lint          # estilo de código
npx expo start --web   # vista rápida en el navegador (sin cámara real ni compras)
```

Para usarla en un teléfono con cámara y compras se necesita una *development build*. Consulta **docs/PUBLICAR.md**.

## Publicar en GitHub

Con GitHub tienes el código guardado y una versión web gratis en GitHub Pages, que se usa desde el celular con la cámara. La guía está en **docs/GITHUB.md**.

## Dónde está cada cosa

| Archivo | Qué contiene |
|---|---|
| `src/config.ts` | Nombre, correo de soporte, URLs legales y llaves de RevenueCat. **Empieza aquí.** |
| `app.json` | Nombre visible, identificador `com.fabeltech.ezcan`, permisos, ícono y splash |
| `src/lib/score.ts` | Motor de calificación: Nutri-Score, sellos NOM-051, NOVA, aditivos y nutrientes |
| `src/lib/api.ts` | Cliente de Open Food Facts (producto, búsqueda, alternativas) |
| `src/lib/storage.ts` | Historial, preferencias y caché locales |
| `src/lib/premium.tsx` | Suscripción con RevenueCat |
| `src/lib/demo.ts` | 5 productos de ejemplo, para probar sin conexión y para la revisión de Apple |
| `src/app/` | Pantallas: onboarding, escáner, producto, historial, búsqueda, ajustes, paywall, alertas y textos legales |
| `src/legal/texts.ts` | Aviso de privacidad, términos y método de calificación |
| `docs/` | Guía de publicación, textos de tienda, cuestionarios de privacidad y páginas legales en HTML |

## Antes de lanzar

- **Calificación:** los pesos y las listas de aditivos son una propuesta inicial. Conviene que los revise un nutriólogo.
- **Sellos:** se calculan con la tabla nutrimental por 100 g/mL, según la NOM-051 fase 2. Pueden diferir del empaque, y la app lo aclara.
- **Datos de productos:** Open Food Facts publica bajo la licencia ODbL. Se da crédito en cada ficha y en Ajustes, y hay que mantenerlo.
