# Respuestas para los cuestionarios de privacidad

Estas respuestas corresponden al código tal como está. Si agregas analítica, anuncios o cuentas de usuario, cámbialas.

## Apple: "Privacidad de la app" (App Store Connect)

**¿Recopilas datos de esta app?** Sí, pero solo uno:

| Tipo de dato | ¿Vinculado a la identidad? | ¿Rastreo? | Propósito |
|---|---|---|---|
| Compras → Historial de compras | No | No | Funcionalidad de la app |

Lo maneja RevenueCat, con un identificador anónimo, para validar la suscripción.

Todo lo demás se marca como **no recopilado**:
- El historial, las preferencias y la caché se guardan solo en el dispositivo.
- La cámara no envía imágenes.

**Rastreo (ATT):** No. La app no muestra el aviso de App Tracking Transparency.

**Manifiesto de privacidad:** ya está declarado en `app.json → ios.privacyManifests`. Las librerías de Expo y RevenueCat traen el suyo.

## Google Play: "Seguridad de los datos"

- **¿La app recopila o comparte alguno de los tipos de datos de usuario requeridos?** Sí.
- **¿Todos los datos se encriptan en tránsito?** Sí (HTTPS).
- **¿Ofreces una forma de solicitar que se borren los datos?** Sí. Se hace en la app (Ajustes → Borrar mis datos) o por correo a soporte.

| Categoría | Tipo | ¿Recopilado? | ¿Compartido? | Opcional | Propósito |
|---|---|---|---|---|---|
| Información financiera | Historial de compras | Sí | No* | No | Funcionalidad de la app |
| Identificadores de dispositivo u otros | ID de usuario anónimo (RevenueCat) | Sí | No* | No | Funcionalidad de la app |

\* Los proveedores de servicio que procesan datos en tu nombre (RevenueCat) no cuentan como "compartir" según la definición de Google.

**Permisos:** solo `CAMERA` (más `BILLING`, que agrega RevenueCat). El micrófono está bloqueado en `app.json`.

**Público objetivo:** mayores de 13 años. No elijas "niños" para no entrar al programa de Familias.

**Declaración de salud (Play Console → Contenido de la app → Apps de salud):** marca "Nutrición y alimentación". No es dispositivo médico.

**Anuncios:** No.
