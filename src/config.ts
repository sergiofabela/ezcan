/**
 * Configuración central de la app.
 * Cambia aquí el nombre, los enlaces legales y las llaves de RevenueCat.
 * El nombre y el identificador de tienda también se cambian en app.json.
 */
export const APP_NAME = 'EZCAN';
export const APP_VERSION = '1.0.0';

/** Correo de soporte que aparece en Ajustes y en las fichas de tienda. */
export const SUPPORT_EMAIL = 'soporte@ezcan.mx';

/** Páginas públicas obligatorias para App Store y Google Play (ver docs/). */
export const PRIVACY_URL = 'https://ezcan.mx/privacidad';
export const TERMS_URL = 'https://ezcan.mx/terminos';

/**
 * Open Food Facts pide identificar la app en cada consulta:
 * NombreApp/Versión (correo de contacto).
 */
export const OFF_BASE = 'https://world.openfoodfacts.org';
export const OFF_USER_AGENT = `${APP_NAME}/${APP_VERSION} (${SUPPORT_EMAIL})`;

/**
 * RevenueCat (suscripción premium).
 * Pega aquí las llaves públicas de tu proyecto en app.revenuecat.com.
 * Si quedan vacías, la app funciona completa en modo gratis y oculta la compra.
 */
export const REVENUECAT_IOS_KEY = '';
export const REVENUECAT_ANDROID_KEY = '';
/** Identificador del "entitlement" que crees en RevenueCat. */
export const PREMIUM_ENTITLEMENT = 'premium';

/** Cuántos productos guarda el historial. */
export const HISTORY_LIMIT = 200;
