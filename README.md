# Rueda Libre: bicicletería online

Proyecto final de Front-End (e-commerce). **Rueda Libre** es una bicicletería de barrio en Buenos Aires que vende bicicletas, repuestos y accesorios, y organiza carreras, juntadas y talleres para su comunidad de ciclistas.

El sitio permite ver los productos, filtrarlos por categoría, agregarlos a un carrito, editar cantidades, eliminarlos y simular la compra. El carrito se guarda en `localStorage`, así que no se pierde al recargar ni al cerrar la página.

**Sitio publicado:** https://TU_USUARIO.github.io/rueda-libre/

## Tecnologías

- HTML5 semántico (`header`, `nav`, `main`, `section`, `footer`)
- CSS3 propio (`styles.css`) + Bootstrap 5.3 (navbar, offcanvas, modal, toast)
- Flexbox (cards de productos) y CSS Grid (reseñas)
- JavaScript (`script.js`): Fetch API, DOM, `localStorage`, validación de formularios
- Google Fonts: Barlow y Barlow Condensed
- Formspree para el formulario de contacto

## Estructura

```
rueda-libre/
├── index.html
├── styles.css
├── script.js
├── README.md
├── data/
│   └── productos.json      # API de productos (17 productos)
└── img/
    ├── favicon.svg
    └── productos/          # ilustraciones SVG de cada producto
```

## Cómo cumple cada punto de la consigna

| # | Requisito | Dónde está |
|---|-----------|------------|
| 1 | Estructura semántica + README | `index.html` usa `header`, `nav`, `main`, `section`, `footer`; este archivo |
| 2 | Formulario con Formspree | Sección `#contacto`, `action="https://formspree.io/f/..."` |
| 3 | `styles.css`, Google Fonts, background | Header, nav y footer con estilos propios; Barlow; degradado en el hero |
| 4 | Flexbox, Grid, Media Queries | `.product-list` (Flexbox), `.reviews-grid` (Grid), `.contact-layout` (media queries 768 px y 992 px) |
| 5 | Multimedia y navegación | Imágenes SVG de productos, perfil de altimetría SVG, `iframe` de Google Maps; `<ul class="nav-list">` con enlaces internos |
| 6 | Hosting | GitHub Pages |
| 7 | JavaScript, DOM, Fetch | `script.js`: `fetch("data/productos.json")`, cards con imagen, título y precio, validación de nombre, correo y mensaje |
| 8 | Carrito con `localStorage` y contador | Clave `ruedaLibre.carrito`; contador `#contador-carrito` en el header |
| 9 | Editar cantidades, eliminar, total | Botones − / +, campo numérico, botón Eliminar, total dinámico |
| 10 | SEO y accesibilidad | Meta description, keywords, Open Graph, datos estructurados; `alt` en imágenes, enlace "Saltar al contenido", foco visible, `aria-label` en botones |

## Ver el proyecto en tu computadora

`fetch` no funciona abriendo `index.html` con doble clic (protocolo `file://`). Usá un servidor local:

- **VS Code:** instalá la extensión *Live Server*, clic derecho sobre `index.html` > *Open with Live Server*.
- **Python:** en la carpeta del proyecto, `python -m http.server 5500` y abrí `http://localhost:5500`.

## Configurar Formspree

1. Creá una cuenta en https://formspree.io y hacé clic en **+ New Form**.
2. Copiá el ID que aparece en el endpoint (`https://formspree.io/f/abcdwxyz`, el ID es `abcdwxyz`).
3. En `index.html`, reemplazá `TU_ID_FORMSPREE` por ese ID.
4. El primer envío llega como confirmación a tu correo: aceptalo para activar el formulario.

## Autor

Leonardo Gabriel Troncoso. Tecnicatura Universitaria en Programación a Distancia, UTN.

> Los productos, precios, reseñas y eventos son de ejemplo, creados para este proyecto.
