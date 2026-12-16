# Games2Play (versión web)

Listas de videojuegos para el móvil: categorías, grupos, horas, notas, plataforma y papelera de completados.
Es la versión web de la app Android Games2Play, pensada para **iPhone** (y cualquier móvil u ordenador).
Se instala en la pantalla de inicio como una app y funciona **sin conexión**.

## Qué hace

- **Categorías y grupos**: por ejemplo «Juegos por salir» › «General», «Terror»… Toca un grupo para abrirlo o cerrarlo.
- **Tachar** un juego (círculo de la izquierda): se va a la **papelera**, que guarda su categoría y grupo. Desde ahí se recupera o se borra.
- **Añadir rápido**: en «Añadir juego» escribe «Hades 25h». Si pegas varias líneas, se añade un juego por línea.
- **Ficha del juego**: horas, nota de la **crítica** y de **usuarios** (Metacritic), **% de Steam** y **plataforma**
  (Switch 2, PS5, Xbox Series… o «Otro…» con texto libre). Tiene enlaces para buscar el juego en HowLongToBeat, Metacritic y Steam.
- **Ordenar** (A-Z, horas, notas, Steam) y **filtrar por plataforma** en cada categoría.
- **Pegar una nota** de tu app de notas: las líneas sin guion son grupos y las que empiezan por «-», juegos.
- **Buscar** en todas las listas y **buscar repetidos** (tú decides qué copia borrar).
- **Copia de seguridad**: exportar e importar un archivo `.json`, **compatible con la app Android**.
- Tema claro, oscuro o automático. Todo con opción de **deshacer**.

## Subirla a GitHub Pages (gratis)

1. Entra en [github.com](https://github.com) con tu cuenta y pulsa **+ → New repository**.
   Ponle un nombre, por ejemplo `games2play-app`, márcalo como **Public** y pulsa **Create repository**.
2. Pulsa **uploading an existing file** y arrastra **todo el contenido de esta carpeta**
   (`index.html`, `app.js`, `styles.css`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `README.md` y la carpeta `icons`).
   Pulsa **Commit changes**.
   > Si al arrastrar no se sube la carpeta `icons`, entra en **Add file → Upload files** otra vez y súbela.
3. Ve a **Settings → Pages**. En «Branch» elige **main** y **/(root)**, y pulsa **Save**.
4. Espera uno o dos minutos. La web quedará en `https://TU-USUARIO.github.io/games2play-app/`.

> Usa un repositorio nuevo: si la subes al de la política de privacidad, se sustituiría su `index.html`.

## Instalarla en el iPhone

1. Abre la dirección en **Safari** (en iPhone tiene que ser Safari).
2. Pulsa el botón **Compartir** (el cuadrado con la flecha hacia arriba).
3. Elige **«Añadir a pantalla de inicio»** y pulsa **Añadir**.
4. Ábrela desde el icono del mando: se ve a pantalla completa, como una app, y funciona sin internet.

En Android, Chrome muestra «Instalar aplicación» o «Añadir a pantalla de inicio» en su menú ⋮.

## Dónde se guardan los datos

- Todo se guarda **solo en ese móvil**, dentro de la app. No se envía a ningún servidor.
- Si se borran los datos de Safari o se elimina el icono, **se pierden las listas**.
  Por eso conviene hacer de vez en cuando **⋮ → Exportar copia de seguridad** y guardarla en Archivos o iCloud Drive.
- Para pasar las listas a otro móvil: exporta la copia en uno e impórtala en el otro con **⋮ → Restaurar copia de seguridad**.
  También sirve para pasar datos entre la app Android y esta versión web.

## Diferencias con la app Android

Esta versión no tiene widgets, copia automática a Google Drive ni el navegador que copia los datos de
HowLongToBeat, Metacritic y Steam. Los enlaces abren esas webs para consultarlas y apuntar las notas a mano.

## Actualizar

Si cambias algún archivo, súbelo de nuevo al repositorio y, en `sw.js`, cambia `VERSION = 'g2p-v1'` por `'g2p-v2'`
(y así sucesivamente). Los móviles recogerán la versión nueva la siguiente vez que abran la app con internet.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página principal |
| `app.js` | Toda la lógica de la app |
| `styles.css` | Colores y diseño (claro y oscuro) |
| `manifest.webmanifest` | Nombre, icono y colores para instalarla |
| `sw.js` | Permite usarla sin conexión |
| `icons/` | Iconos de la app (incluido el de iPhone) |
| `.nojekyll` | Indica a GitHub Pages que publique los archivos tal cual |
