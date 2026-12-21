# Invitaciones IKI

Generador de invitaciones de IKI Sushi. El equipo elige un diseño, llena los datos, agrega una foto y obtiene un flyer vertical (1080 × 1920, JPG) listo para WhatsApp.

Es una página estática: no necesita servidor, instalación ni claves. Las fotos y los datos se procesan en el navegador de quien la usa y no se envían a ningún lado.

## Publicar en GitHub Pages

1. Crea un repositorio y sube todo el contenido de esta carpeta a la raíz (incluida la carpeta `fonts`).
2. Entra a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, luego la rama `main` y la carpeta `/ (root)`. Guarda.
4. En uno o dos minutos la página queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPOSITORIO/`.

Con el plan gratuito de GitHub, Pages funciona solo en repositorios públicos. Cualquiera que tenga el enlace podrá abrir el generador.

También se puede usar sin publicar: abre `index.html` con doble clic.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `index.html`, `estilos.css`, `app.js` | Formulario, vista previa, foto, descarga y compartir |
| `plantillas.js` | Los 6 diseños y sus colores (lista `colores` de cada plantilla) |
| `assets.js` | Logo oficial e ilustraciones de IKI incrustados |
| `fonts/` | Tipografías con licencia SIL Open Font License |

La dirección predeterminada está en los campos `lugar` y `ubicacion` de `index.html`.
