# Sobremesa

PWA con cuatro juegos de grupo para un solo celular. HTML, CSS y JavaScript sin dependencias ni compilación.

## Publicarla en GitHub Pages

1. Crea un repositorio y sube el contenido de esta carpeta (que `index.html` quede en la raíz).
2. En Settings > Pages elige la rama `main` y la carpeta `/ (root)`.
3. Abre la dirección que te da GitHub desde el celular y toca Instalar.

Necesita HTTPS (o `localhost`). Abrir `index.html` con doble clic no funciona: para probar en la PC usa Live Server en VS Code o `npx serve`.

## Al hacer cambios

Sube el número de `VERSION` en `sw.js`. Los celulares que ya la tienen verán el aviso "Hay una versión nueva".

## Dónde está cada cosa

- `js/preguntas.js`: banco de Noche de concurso. Lee la nota del inicio antes de agregar preguntas.
- `js/palabras.js`: temas de El impostor y retos del árbol, de Navidad y de todo el año.
- `js/arbol.js`, `js/duende.js`, `js/infiltrados.js` y `js/concurso.js`: la lógica de cada juego.
- `js/app.js`: portada, navegación, instalación y actualizaciones.
- `app.css`: colores y componentes. `img/`: renders.
