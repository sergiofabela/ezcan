# Cómo publicar EZCAN en App Store y Google Play

Esta guía va en orden. Para las compilaciones no necesitas Mac: EAS (el servicio en la nube de Expo) compila iOS y Android por ti.

---

## 0. Lo que necesitas antes de empezar

| Qué | Costo | Dónde |
|---|---|---|
| Computadora con Node.js 20 o superior | Gratis | nodejs.org |
| Cuenta de Expo | Gratis (el plan gratis alcanza para empezar) | expo.dev |
| Apple Developer Program | 99 USD al año | developer.apple.com/programs |
| Google Play Console | 25 USD, pago único | play.google.com/console |
| RevenueCat (cobro de Premium) | Gratis hasta cierto nivel de ingresos | app.revenuecat.com |
| Dominio y hosting para las páginas legales | Desde ~250 MXN al año | Cualquier proveedor, o Netlify/GitHub Pages gratis |
| Correo de soporte (ej. soporte@ezcan.mx) | — | Tu proveedor de dominio |

> **Persona física o moral.** Como persona física publicas con tu nombre. Si lo haces como empresa, Apple y Google te pedirán un número **D-U-N-S** (gratis, tarda de 1 a 2 semanas).

> **Nombre de desarrollador:** en Google Play pon **Fabeltech** como nombre de desarrollador, aunque seas persona física. En Apple, como persona física aparece tu nombre legal; para que diga "Fabeltech" hay que registrarse como empresa (con D-U-N-S).

> **Antes de gastar:** revisa que "EZCAN" esté libre en el buscador del IMPI (clases 9 y 42) y en ambas tiendas, y registra el dominio.

---

## 1. Prepara el proyecto en tu computadora

```bash
cd ezcan
npm install
npm install -g eas-cli
eas login
eas init          # crea el proyecto en Expo y llena "projectId" en app.json
```

Edita **`src/config.ts`**:
- `SUPPORT_EMAIL`, `PRIVACY_URL`, `TERMS_URL`: tus datos reales.
- `REVENUECAT_IOS_KEY` y `REVENUECAT_ANDROID_KEY`: se llenan en el paso 4.

Edita **`src/legal/texts.ts`** y **`docs/legal/*.html`**: reemplaza los datos entre [corchetes], como tu nombre y domicilio.

El identificador de la app es `com.fabeltech.ezcan`. Si lo cambias en `app.json`, hazlo **antes** de la primera publicación. Después ya no se puede cambiar.

## 2. Prueba la app en tu teléfono

EZCAN usa la cámara y compras dentro de la app, así que necesita una "development build" (Expo Go no basta):

```bash
eas build --profile development --platform android   # instala el APK que te da
npx expo start --dev-client
```

Para iPhone: `eas build --profile development --platform ios` (requiere la cuenta de Apple; registra tu iPhone cuando te lo pida).

Pruébala en un súper real: escanea al menos 20 productos y revisa que las notas tengan sentido.

## 3. Publica las páginas legales

Sube `docs/legal/privacidad.html` y `docs/legal/terminos.html` a tu dominio, en las mismas direcciones que pusiste en `config.ts`. Las dos tiendas exigen una URL pública de privacidad.

La forma más fácil y gratis es Netlify Drop: arrastra la carpeta `docs/legal` a app.netlify.com/drop y luego conecta tu dominio.

## 4. Configura Premium (suscripción)

**En App Store Connect** (appstoreconnect.apple.com):
1. Mis apps → "+" → Nueva app. Usa el Bundle ID `com.fabeltech.ezcan`, idioma principal Español (México) y nombre EZCAN.
2. Firma el **Contrato de apps de pago** y llena los datos bancarios y fiscales en "Acuerdos, impuestos y banca". Sin esto, las compras no funcionan.
3. Suscripciones → crea el grupo "EZCAN Premium" con dos productos:
   - `ezcan_premium_mensual`, por ejemplo $49 MXN al mes.
   - `ezcan_premium_anual`, por ejemplo $399 MXN al año, opcionalmente con 7 días de prueba gratis.

**En Google Play Console:**
1. Crea la app (EZCAN, español de México, App, Gratis).
2. Configura el perfil de pagos.
3. Monetizar → Suscripciones: crea los mismos dos productos con los mismos identificadores.
   Google solo deja crear suscripciones después de subir un primer build (paso 5). Puedes volver a este punto después.

**En RevenueCat:**
1. Crea un proyecto y agrega dos apps: iOS (bundle `com.fabeltech.ezcan`) y Android (package `com.fabeltech.ezcan`). Sigue sus instrucciones para conectar las credenciales de cada tienda: la llave de App Store Connect API y la cuenta de servicio de Google.
2. Importa los productos.
3. Crea el **Entitlement** con identificador `premium` y asígnale ambos productos.
4. Crea una **Offering** marcada como *Current*, con los paquetes *Monthly* y *Annual*.
5. Copia las llaves públicas de SDK (empiezan con `appl_` y `goog_`) a `src/config.ts`.

Si dejas las llaves vacías, la app funciona completa en modo gratis y solo muestra "Las suscripciones no están disponibles".

## 5. Compila para producción

```bash
eas build --profile production --platform all
```

- **iOS:** EAS te pide iniciar sesión con tu Apple ID y crea los certificados por ti.
- **Android:** EAS genera y guarda la llave de firma. No la pierdas: Play App Signing la protege.

## 6. Sube a las tiendas

```bash
eas submit --platform ios       # lo manda a App Store Connect / TestFlight
eas submit --platform android   # requiere la cuenta de servicio JSON de Google (EAS te guía)
```

La primera vez en Android tal vez debas subir el `.aab` a mano en Play Console → Pruebas → Prueba interna.

> **Cuentas personales nuevas de Google Play:** Google exige una **prueba cerrada con al menos 12 testers durante 14 días seguidos** antes de dejarte publicar en producción. Invita a familiares, amigos o compañeros desde el inicio.

## 7. Llena las fichas de tienda

Copia los textos de `docs/FICHA_TIENDAS.md`. También necesitas:
- **Capturas de pantalla:** iPhone 6.9" (1320×2868) y teléfono Android (mínimo 1080×1920). Tómalas en tu teléfono con productos reales.
- **Ícono:** `assets/icon.png` (1024×1024, ya incluido).
- **Gráfico destacado de Google:** 1024×500.
- **Privacidad:** respuestas en `docs/PRIVACIDAD_TIENDAS.md`.
- **Clasificación por edad:** cuestionario sin violencia ni contenido sensible, que da 4+ o "Todos".
- **Categoría:** Salud y forma física (o Comida y bebida).

## 8. Notas para la revisión de Apple

En "Información para la revisión de la app", pega esto:

> EZCAN no requiere cuenta. Para probar sin un producto físico: pestaña Escanear → "Escribir código" → elegir cualquier producto de "Prueba con un ejemplo" (por ejemplo 7500000000017). Las funciones Premium (Buscar y Mis alertas) se activan con la suscripción en Ajustes → Obtener Premium; usa una cuenta de Sandbox. Los datos de productos provienen de Open Food Facts (licencia ODbL).

Causas comunes de rechazo que ya están cubiertas:
- **Precio y renovación** visibles en el paywall, con enlaces a Términos y Privacidad (guía 3.1.2).
- **Botón de "Restaurar compras"** en el paywall y en Ajustes.
- **Texto del permiso de cámara** que explica el uso.
- **Aviso de que no es consejo médico** (guía 1.4.1).
- **No hay cuenta**, así que no aplica la regla de borrado de cuenta. Aun así, la app ofrece "Borrar mis datos".

## 9. Actualizaciones

1. Sube `version` en `app.json` (por ejemplo, de 1.0.0 a 1.0.1). EAS incrementa solo el número de compilación.
2. Ejecuta `eas build --profile production --platform all` y luego `eas submit`.

Para cambios solo de JavaScript (textos, colores, lógica) puedes usar **EAS Update** sin pasar otra vez por revisión: `npx expo install expo-updates`, después `eas update:configure`.

---

### Checklist final

- [ ] Nombre revisado en el IMPI y las tiendas
- [ ] Dominio y correo de soporte funcionando
- [ ] `src/config.ts` con datos reales y llaves de RevenueCat
- [ ] Textos legales con tus datos, publicados en tu dominio
- [ ] Tabla de calificación revisada por un nutriólogo (recomendado)
- [ ] Probada en Android y iPhone reales
- [ ] Contrato de apps de pago firmado (Apple) y perfil de pagos (Google)
- [ ] Prueba cerrada de 14 días en Google Play (cuentas personales)
- [ ] Capturas, descripción y cuestionarios de privacidad listos
