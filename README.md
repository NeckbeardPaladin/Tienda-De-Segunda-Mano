# Tienda de Segunda Mano

## 📋 Descripción del Proyecto

Este proyecto es un sitio web completo de una tienda en línea de segunda mano, desarrollado como parte del curso de desarrollo web. La plataforma permite a los usuarios explorar categorías de productos, publicar artículos para la venta, gestionar su perfil y contactar con soporte.

**Autor:** Eian D. Pérez Vázquez  
**Tipo de Proyecto:** Tienda en línea (simulación de proceso de compra/venta)  
**Asistente de desarrollo:** Cursor (IA) — usado para commits de Git, pushes, despliegue, documentación y correcciones de integración

## 🎯 Propósito

El objetivo de este proyecto es diseñar, desarrollar e implementar un sitio web completo que demuestre habilidades en HTML, CSS y JavaScript. El sitio simula una plataforma de compra y venta de productos de segunda mano, ofreciendo una experiencia de usuario completa con múltiples páginas interconectadas y funcionalidades interactivas.

## 🏗️ Estructura del Sitio

El sitio web consta de **5 páginas principales**:

1. **Index.html** - Página de inicio con productos destacados y bienvenida
2. **categorias.html** - Catálogo de categorías disponibles con búsqueda y filtros
3. **publicar.html** - Formulario para publicar nuevos artículos a la venta
4. **perfil.html** - Perfil de usuario con estadísticas y gestión de artículos
5. **ayuda.html** - Centro de ayuda con FAQ interactivo y formulario de contacto

## 🛠️ Tecnologías Utilizadas

Documentación completa de lenguajes, librerías y servicios: [DOCUMENTACION-TECNOLOGIAS.md](DOCUMENTACION-TECNOLOGIAS.md)

### Frontend
- **HTML5** - Estructura semántica y accesible
- **CSS3** - Diseño responsivo, animaciones y efectos visuales
- **JavaScript (Vanilla)** - Interactividad sin dependencias externas

### Características Técnicas
- Diseño responsivo (mobile-first approach)
- Validación de formularios en cliente
- Animaciones CSS y efectos de transición
- Búsqueda y filtrado en tiempo real
- FAQ interactivo con acordeón
- Preview de imágenes en formularios

## 📁 Estructura de Archivos

```
Proyecto_Tienda_Segunda_Mano_Fixed/
│
├── Index.html              # Página principal
├── categorias.html         # Página de categorías
├── publicar.html           # Formulario de publicación
├── perfil.html             # Perfil de usuario
├── ayuda.html              # Centro de ayuda
│
├── estilos.css             # Estilos principales
├── script.js               # Funcionalidades JavaScript
│
├── imagenes/               # Recursos de imágenes
│   ├── favicon.png
│   ├── logo.png
│   ├── producto1.jpg
│   ├── producto2.jpg
│   ├── producto3.jpg
│   └── producto4.jpg
│
└── README.md               # Este archivo
```

## 🚀 Cómo Instalar y Ejecutar

El sitio usa **Node.js + Express**, **Neon** (PostgreSQL) y se publica en **Render**.

### 1. Base de datos Neon
1. Crea un proyecto en [Neon](https://console.neon.tech)
2. Copia el connection string **pooled** (incluye `sslmode=require`)
3. Crea un archivo `.env` en la raíz:

```
DATABASE_URL=postgresql://USER:PASSWORD@HOST/neondb?sslmode=require
PORT=3000
```

### 2. Correr en local
```bash
npm install
npm start
```
Abre `http://localhost:3000`. Al arrancar, el servidor crea las tablas y carga 4 productos de ejemplo.

### 3. Publicar en Render
1. Sube el repositorio a GitHub
2. En Render: **New → Blueprint** y selecciona el repo (usa `render.yaml`), o **New Web Service**
3. Build: `npm install` · Start: `node server.js`
4. En Environment agrega `DATABASE_URL` con el string de Neon

No abras los `.html` como archivo local: la API (`/api/productos`, `/api/mensajes`, `/api/perfil`) necesita el servidor Node.

## ✨ Funcionalidades Implementadas

### Interactividad JavaScript
- ✅ **Validación de formularios** - Validación en tiempo real con mensajes de error
- ✅ **Búsqueda interactiva** - Búsqueda de productos y categorías
- ✅ **FAQ Acordeón** - Preguntas frecuentes con animación de expansión/colapso
- ✅ **Preview de imágenes** - Vista previa de imágenes antes de subir
- ✅ **Filtrado de categorías** - Búsqueda en tiempo real de categorías
- ✅ **Animaciones al desplazar** - Efectos de aparición al hacer scroll
- ✅ **Prevención de doble envío** - Protección contra envíos múltiples de formularios

### Características de Diseño
- ✅ **Diseño responsivo** - Adaptable a móviles, tablets y escritorio
- ✅ **Navegación intuitiva** - Menú de navegación claro con estado activo
- ✅ **Paleta de colores armónica** - Esquema de colores consistente
- ✅ **Tipografía adecuada** - Fuentes legibles y jerarquía visual clara
- ✅ **Efectos hover** - Feedback visual en elementos interactivos

### SEO y Accesibilidad
- ✅ **Meta tags** - Descripciones y títulos únicos por página
- ✅ **Estructura semántica** - Uso correcto de `<header>`, `<main>`, `<footer>`, `<section>`, `<article>`
- ✅ **Etiquetas alt** - Descripciones alternativas para imágenes
- ✅ **Navegación por teclado** - Formularios accesibles con labels apropiados

## 🎨 Características de Diseño

### Paleta de Colores
- **Primario:** #2c3e50 (Azul oscuro)
- **Secundario:** #e67e22 (Naranja)
- **Éxito:** #27ae60 (Verde)
- **Info:** #3498db (Azul claro)
- **Fondo:** #f9f9f9 (Gris claro)

### Tipografía
- **Fuente principal:** 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif

## 📱 Compatibilidad de Navegadores

El sitio ha sido probado y funciona correctamente en:
- ✅ Google Chrome (últimas versiones)
- ✅ Mozilla Firefox (últimas versiones)
- ✅ Microsoft Edge (últimas versiones)
- ✅ Safari (últimas versiones)

## ✅ Validación

### HTML
Todas las páginas HTML deben ser validadas usando el [Validador HTML de W3C](https://validator.w3.org/):
- Index.html
- categorias.html
- publicar.html
- perfil.html
- ayuda.html

### CSS
El archivo CSS debe ser validado usando el [Validador CSS de W3C](https://jigsaw.w3.org/css-validator/):
- estilos.css

## 📝 Notas Importantes

### Limitaciones del Proyecto
- No hay autenticación de usuarios: las publicaciones se asocian al usuario de ejemplo
- Las imágenes nuevas se guardan en Neon (base64) para que persistan en Render
- El contacto al vendedor sigue siendo una simulación

### Para Producción
En un proyecto real, se necesitaría:
- Backend (Node.js, PHP, Python, etc.)
- Base de datos para almacenar productos y usuarios
- Sistema de autenticación de usuarios
- Procesamiento de pagos
- Sistema de mensajería entre usuarios
- Panel de administración
- API REST para comunicación frontend-backend

## 🔄 Mejoras Futuras

- [ ] Implementar backend con base de datos
- [ ] Sistema de autenticación de usuarios
- [ ] Búsqueda avanzada con filtros múltiples
- [ ] Sistema de mensajería entre compradores y vendedores
- [ ] Galería de imágenes múltiples por producto
- [ ] Sistema de calificaciones y reseñas
- [ ] Integración con pasarelas de pago
- [ ] Panel de administración
- [ ] Optimización de imágenes
- [ ] Implementar PWA (Progressive Web App)

## 📄 Licencia

Este proyecto fue desarrollado como parte de un curso académico. Todos los derechos reservados.

## 👤 Autor

**Eian D. Pérez Vázquez**

---

## 📞 Contacto

Para preguntas o comentarios sobre este proyecto, puedes usar el formulario de contacto en la página de Ayuda del sitio web.

---

**Última actualización:** 2025
