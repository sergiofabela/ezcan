/**
 * Textos legales mostrados dentro de la app. Deben coincidir con las páginas
 * publicadas en PRIVACY_URL y TERMS_URL (ver docs/legal/).
 * Reemplaza los datos entre [corchetes] antes de publicar y pide a un abogado que los revise.
 */
import { APP_NAME, SUPPORT_EMAIL } from '@/config';

export const LAST_UPDATED = '30 de noviembre de 2026';

export const PRIVACY = `## Aviso de privacidad integral
Última actualización: ${LAST_UPDATED}

[Nombre completo del responsable], con domicilio en [domicilio], Monterrey, Nuevo León, México ("el Responsable"), es responsable del tratamiento de los datos que se generan al usar ${APP_NAME}, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.

## Qué datos tratamos
${APP_NAME} no te pide crear una cuenta ni te solicita nombre, correo, teléfono o ubicación.
• Cámara: se usa solo para leer códigos de barras en el momento. No se toman, guardan ni envían fotos ni video.
• Historial, alertas y preferencias: se guardan únicamente en tu teléfono. No los recibimos.
• Consultas de productos: para mostrarte la información, la app envía el código de barras (o el texto que buscas) a Open Food Facts, que como cualquier servidor web recibe tu dirección IP. No enviamos ningún otro dato tuyo.
• Compras: si contratas Premium, el pago lo procesa Apple o Google. Usamos RevenueCat, Inc. para verificar tu suscripción con un identificador anónimo generado por la app; no recibimos tus datos de pago.

## Para qué los usamos
Solo para que la app funcione: mostrar la calificación de los productos, guardar tu historial en el dispositivo y activar las funciones Premium que pagaste. No usamos tus datos para publicidad, no te rastreamos entre apps y no vendemos ni rentamos información.

## Transferencias
Compartimos el código de barras consultado con Open Food Facts (Francia) y el identificador anónimo de compra con RevenueCat, Inc. (Estados Unidos) y la tienda de aplicaciones, exclusivamente para prestar el servicio.

## Tus derechos (ARCO)
Puedes borrar toda la información guardada en tu teléfono en Ajustes → Borrar mis datos, o desinstalando la app. Para ejercer tus derechos de acceso, rectificación, cancelación u oposición, o revocar tu consentimiento, escribe a ${SUPPORT_EMAIL} indicando tu solicitud; responderemos en un máximo de 20 días hábiles.

## Menores de edad
${APP_NAME} no está dirigida a menores de 13 años y no recopila datos de ellos a sabiendas.

## Cambios
Publicaremos cualquier cambio a este aviso en la app y en nuestro sitio web.`;

export const TERMS = `## Términos de uso
Última actualización: ${LAST_UPDATED}

Al usar ${APP_NAME} aceptas estos términos.

## Naturaleza del servicio
${APP_NAME} muestra una calificación orientativa de alimentos empaquetados calculada con datos públicos de Open Food Facts, aportados por una comunidad de voluntarios. Los datos pueden estar incompletos, desactualizados o contener errores. Los sellos que muestra la app los calcula ${APP_NAME} y pueden diferir de los impresos en el empaque.

## No es consejo médico
La información no sustituye el diagnóstico, tratamiento ni la orientación de un médico o nutriólogo. Si tienes alergias o una condición de salud, revisa siempre la etiqueta del producto.

## Suscripción Premium
Premium se contrata dentro de la app mediante Apple App Store o Google Play. El cargo se hace a tu cuenta de la tienda al confirmar la compra. La suscripción se renueva automáticamente salvo que la canceles al menos 24 horas antes de que termine el periodo vigente. Puedes administrarla y cancelarla en los ajustes de tu cuenta de la tienda. Los reembolsos se rigen por las políticas de Apple o Google. Si hay un periodo de prueba gratuito, la parte no usada se pierde al contratar.

## Uso permitido
No debes usar la app para fines ilícitos ni intentar copiar, descompilar o interferir con su funcionamiento. Las marcas de los productos mostrados pertenecen a sus titulares; su aparición no implica relación ni respaldo.

## Responsabilidad
La app se ofrece "tal cual". En la medida permitida por la ley, no somos responsables por decisiones tomadas con base en la información mostrada.

## Contacto y ley aplicable
Dudas: ${SUPPORT_EMAIL}. Estos términos se rigen por las leyes de México; cualquier controversia se resolverá ante los tribunales de Monterrey, Nuevo León, sin perjuicio de los derechos que te otorga la Ley Federal de Protección al Consumidor.`;

export const METHOD = `## Cómo calificamos
Cada alimento recibe una nota de 0 a 100 que suma cuatro bloques:

• Calidad nutricional (50 puntos): según su Nutri-Score. A = 50, B = 40, C = 28, D = 14, E = 4.
• Sellos de advertencia (20 puntos): calculamos los sellos de la NOM-051 con la tabla nutrimental por 100 g o 100 mL. Cada sello resta 5 puntos.
• Procesamiento (20 puntos): según la clasificación NOVA. Sin procesar = 20, ingrediente culinario = 15, procesado = 10, ultraprocesado = 0.
• Aditivos (10 puntos): cada aditivo de riesgo alto resta 4 y cada uno de riesgo moderado resta 1.

Si falta algún dato, la nota se calcula con los bloques disponibles y lo indicamos en la ficha.

## Topes
La nota no puede pasar de 49 si el producto tiene 3 o más sellos, un aditivo de riesgo alto o Nutri-Score E.

## Colores
• 75 a 100: Excelente
• 50 a 74: Bueno
• 25 a 49: Mediocre
• 0 a 24: Deficiente

## Nutrientes
Mostramos calorías, grasas saturadas, azúcares, sodio, proteína y fibra por 100 g o 100 mL, con una indicación de nivel bajo, moderado o alto. Esta indicación es informativa y no cambia la nota.

## Independencia
${APP_NAME} no recibe dinero de marcas ni de fabricantes. Ninguna calificación se puede comprar.`;
