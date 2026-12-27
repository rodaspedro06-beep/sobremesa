# Sobremesa

PWA con tres juegos de grupo para un solo celular. HTML, CSS y JavaScript sin dependencias ni compilación.

## Publicarla en GitHub Pages

1. Crea un repositorio y sube el contenido de esta carpeta (que `index.html` quede en la raíz).
2. En Settings > Pages elige la rama `main` y la carpeta `/ (root)`.
3. Abre la dirección que te da GitHub desde el celular y toca Instalar.

Necesita HTTPS (o `localhost`). Abrir `index.html` con doble clic no funciona: para probar en la PC usa Live Server en VS Code o `npx serve`.

## Al hacer cambios

Sube el número de `VERSION` en `sw.js`. Los celulares que ya la tienen verán el aviso "Hay una versión nueva".

## Dónde está cada cosa

- `js/preguntas.js`: banco de Noche de concurso. Lee la nota del inicio antes de agregar preguntas.
- `js/arbol.js` y `js/duende.js`: cada juego con sus palabras.
- `js/app.js`: portada, navegación, instalación y actualizaciones.
- `app.css`: colores y componentes. `img/`: renders.
