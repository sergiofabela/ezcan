# Publicar EZCAN en GitHub (código + versión web gratis)

Al subir el proyecto a GitHub obtienes dos cosas:
1. **El código guardado y versionado.**
2. **EZCAN funcionando en internet**, gratis con GitHub Pages, en `https://TU-USUARIO.github.io/ezcan/`.
   Se abre desde el navegador de cualquier celular (iPhone o Android), con la cámara para escanear.
   También se puede "Agregar a pantalla de inicio" para que parezca app.

> La versión web no incluye Premium, porque los pagos solo existen en las apps de tienda. Todo lo demás funciona igual.

## Pasos (una sola vez)

1. Crea una cuenta gratis en **github.com**.
2. Crea un repositorio nuevo llamado exactamente **`ezcan`**. Puede ser público o privado, pero Pages en repos privados requiere un plan de pago.
   Si usas otro nombre, cambia `"baseUrl": "/ezcan"` en `app.json` por `"/tu-nombre"`.
3. Sube el proyecto. En la carpeta `ezcan` de tu computadora (con Git instalado, git-scm.com), ejecuta:
   ```bash
   git remote add origin https://github.com/TU-USUARIO/ezcan.git
   git branch -M main
   git push -u origin main
   ```
4. En GitHub, ve a **Settings → Pages → Source** y elige **GitHub Actions**.
5. Ve a la pestaña **Actions**. En 3 o 4 minutos termina "Publicar en GitHub Pages" y tu app queda en `https://TU-USUARIO.github.io/ezcan/`.

Cada vez que subas cambios (`git push`), la página se actualiza sola.

## Páginas legales

Las páginas legales quedan en:
- `https://TU-USUARIO.github.io/ezcan/privacidad.html`
- `https://TU-USUARIO.github.io/ezcan/terminos.html`

Puedes usar esas direcciones en las tiendas mientras no tengas dominio propio. Pon las mismas en `src/config.ts`.

## Seguridad

No subas archivos de llaves (`.jks`, `.p8`, `.p12`, `.key`); el `.gitignore` ya los excluye. Las llaves de RevenueCat que van en `src/config.ts` son **públicas** por diseño, así que no hay problema en subirlas.
