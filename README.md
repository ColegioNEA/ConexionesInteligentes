# CI NEA · Conexiones Inteligentes

Sitio institucional de la Nueva Escuela Argentina (La Plata) sobre CI NEA, el programa de bolsillero en el aula. Hecho con HTML, CSS y JavaScript nativos: sin frameworks, dependencias ni paso de compilación.

```
.
├── index.html             Contenido del sitio
├── css/styles.css         Diseño, animaciones y versión para imprimir
├── js/main.js             Menú, diálogos, filtros de cápsulas y animaciones
├── assets/                Logos, fotografías e ilustraciones
│   └── docs/AIC_NEA_2026.pdf   Acuerdo Institucional de Convivencia
└── .nojekyll              Evita el procesamiento de Jekyll en GitHub Pages
```

## Publicar en GitHub Pages

1. Subir estos archivos a la raíz de la rama `main`.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. En uno o dos minutos el sitio queda en `https://<usuario>.github.io/<repositorio>/`.

Todas las rutas son relativas, así que funciona igual en un subdirectorio o con dominio propio.

## Ver en local

```
python3 -m http.server 8080
```

y abrir `http://localhost:8080`.

## Pendientes de contenido

- Cápsula 5: usa el mismo video que la Cápsula 4.
- Guía para conversar en familia: el botón muestra el aviso "disponible próximamente".
