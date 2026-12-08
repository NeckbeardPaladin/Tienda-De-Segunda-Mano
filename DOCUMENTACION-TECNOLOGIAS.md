# Documentación de Tecnologías

Guía de los **lenguajes**, **librerías** y **servicios** usados en Tienda de Segunda Mano.

---

## Resumen del stack

| Capa | Tecnología | Rol |
|------|------------|-----|
| Interfaz | HTML5, CSS3, JavaScript | Páginas, estilos e interactividad en el navegador |
| Servidor | Node.js + Express | API REST y servir archivos estáticos |
| Base de datos | PostgreSQL (Neon) | Productos, usuarios y mensajes |
| Hosting | Render | Sitio público en la nube |
| Control de versiones | Git + GitHub | Código y despliegues automáticos |
| Asistente de desarrollo | Cursor (IA) | Commits, push, despliegue, documentación y correcciones |

**Sitio en producción:** https://tienda-segunda-mano.onrender.com

---

## 1. Lenguajes

### HTML5
- **Qué es:** lenguaje de marcado para la estructura de las páginas.
- **Dónde se usa:** `index.html`, `categorias.html`, `publicar.html`, `perfil.html`, `ayuda.html`.
- **Para qué:** secciones, formularios, navegación, accesibilidad básica (`lang`, labels, alt).

### CSS3
- **Qué es:** lenguaje de estilos.
- **Dónde se usa:** `estilos.css` (un único archivo compartido por todas las páginas).
- **Para qué:** layout responsivo, tarjetas de productos, formularios, FAQ, modal, imagen con `object-fit: contain`.

### JavaScript (ECMAScript / Vanilla)
- **Qué es:** lenguaje de programación del navegador y, con Node, del servidor.
- **Frontend (`script.js`):** búsqueda, carga de productos desde la API, perfil, modal de detalles, categorías.
- **Backend (`server.js`):** Express, rutas `/api/*`, conexión a Neon, subida de imágenes.
- **Sin frameworks de UI** (sin React/Vue); JS del cliente es vanilla.

### SQL (PostgreSQL)
- **Qué es:** lenguaje de consultas a bases de datos relacionales.
- **Dónde se usa:** consultas en `server.js` vía el cliente Neon (tablas `usuarios`, `productos`, `mensajes`).
- **Para qué:** crear tablas, insertar/listar/eliminar productos y mensajes.

### TypeScript (configuración Neon)
- **Qué es:** JavaScript tipado.
- **Dónde se usa:** `neon.ts` (config del CLI de Neon: ramas, servicios).
- **Nota:** no forma parte del runtime de la web; es configuración de infraestructura.

### YAML
- **Dónde se usa:** `render.yaml`.
- **Para qué:** describir el servicio web en Render (build, start, variables, health check).

### JSON
- **Dónde se usa:** `package.json`, `package-lock.json`, respuestas de la API.
- **Para qué:** dependencias npm y contrato de datos cliente ↔ servidor.

### PHP (legado, no activo en producción)
- Archivos: `database.php`, `publicar.php`, `perfil.php`, `contacto.php`.
- Pensados para SQLite local; el sitio desplegado **no** los usa. La app en vivo es Node + Neon.

---

## 2. Runtime y librerías Node.js

Requisito: **Node.js ≥ 18** (en Render se fija `NODE_VERSION=20`).

| Paquete | Versión aprox. | Uso |
|---------|----------------|-----|
| `express` | ^4.21 | Servidor HTTP, estáticos y rutas API |
| `@neondatabase/serverless` | ^1.0 | Cliente PostgreSQL serverless (Neon) |
| `dotenv` | ^16.6 | Carga `.env` / `.env.local` |
| `multer` | ^2.0 | Subida de imágenes en memoria (luego base64 en DB) |
| `@neon/config` | ^1.14 | Config declarativa (`neon.ts`) |
| `@neon/env` | ^2.1 | Soporte de variables de entorno Neon |

**Scripts npm**
- `npm start` / `npm run dev` → `node server.js`

---

## 3. Base de datos: Neon (PostgreSQL)

| Concepto | Detalle |
|----------|---------|
| Producto | Neon — PostgreSQL gestionado en la nube |
| Proyecto | `aged-water-01076437` |
| Tablas | `usuarios`, `productos`, `mensajes` |
| Conexión | `DATABASE_URL` (pooled) en `.env.local` / Render |
| CLI | Neon CLI (`neon init`, login, pull de env) |

Al arrancar, `server.js` crea tablas si faltan y siembra 4 productos de ejemplo si la tabla está vacía.

---

## 4. Hosting y despliegue: Render

| Concepto | Detalle |
|----------|---------|
| Tipo | Web Service (plan free) |
| Runtime | Node |
| Build | `npm install` |
| Start | `npm start` |
| Health | `GET /health` |
| Repo | GitHub `NeckbeardPaladin/Tienda-De-Segunda-Mano` |
| URL | https://tienda-segunda-mano.onrender.com |
| Blueprint | `render.yaml` |

Variables importantes en Render: `DATABASE_URL`, `NODE_ENV=production`, `NODE_VERSION=20`.

En el plan gratuito el servicio puede “dormir”; la primera visita tras inactividad tarda unos segundos.

---

## 5. Control de versiones y herramientas de desarrollo

| Herramienta | Uso en el proyecto |
|-------------|--------------------|
| **Git** | Historial local y commits |
| **GitHub** | Remoto; Render despliega desde `main` |
| **npm** | Instalar dependencias y arrancar el servidor |
| **Neon CLI** | Vincular proyecto, escribir `.env.local` |
| **Render CLI** | Crear servicio, desplegar, ver deploys |
| **dotenv / `.env.local`** | Secretos locales (no se suben a Git) |
| **Cursor (IA)** | Asistencia en desarrollo y flujo de trabajo |

Archivos sensibles ignorados por `.gitignore`: `.env`, `.env.local`, `.neon`, `node_modules/`.

### Cursor (asistente de IA)

Se usó **Cursor** como herramienta de apoyo durante el desarrollo, sobre todo para tareas de flujo de trabajo y automatización, por ejemplo:

- Redactar y ejecutar **commits de Git** y **pushes** a GitHub
- Preparar el despliegue en **Render** y la conexión con **Neon**
- Escribir y actualizar **documentación** (como este archivo)
- Corregir detalles de CSS/imágenes y cablear la API Node con el frontend

Cursor no sustituye el stack de la aplicación (HTML, CSS, JavaScript, Node, PostgreSQL); se usó como **asistente** para acelerar integración, despliegue y mantenimiento del repositorio.

---

## 6. API del servidor

Base URL local: `http://localhost:3000`  
Base URL producción: `https://tienda-segunda-mano.onrender.com`

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/` | Página de inicio |
| GET | `/health` | Estado del servicio y si hay DB |
| GET | `/api/productos` | Listar (filtros `q`, `categoria`) |
| GET | `/api/productos/:id` | Detalle de un producto |
| POST | `/api/productos` | Publicar (multipart + imagen) |
| DELETE | `/api/productos/:id` | Eliminar |
| GET | `/api/perfil` | Usuario demo + sus productos |
| POST | `/api/mensajes` | Formulario de contacto |

El frontend llama estas rutas con `fetch` desde `script.js` y los formularios en `publicar.html` / `ayuda.html`.

---

## 7. Mapa de archivos relevantes

```
Tienda-De-Segunda-Mano/
├── index.html, categorias.html, publicar.html, perfil.html, ayuda.html
├── estilos.css              # CSS del sitio
├── script.js                # JS del cliente
├── server.js                # Backend Express + Neon
├── package.json             # Dependencias Node
├── neon.ts                  # Config Neon (TypeScript)
├── render.yaml              # Blueprint Render
├── .env.example             # Plantilla de variables
├── .env.local               # Secretos locales (no en Git)
├── imagenes/                # Logo, favicon y fotos de productos
├── DOCUMENTACION-TECNOLOGIAS.md  # Este documento
└── README.md                # Descripción general del proyecto
```

---

## 8. Cómo encaja todo (flujo)

1. El usuario abre una página HTML servida por Express.
2. CSS y `script.js` cargan en el navegador.
3. `script.js` pide datos a `/api/productos` o `/api/perfil`.
4. Express consulta PostgreSQL en Neon y responde JSON.
5. El navegador pinta tarjetas, modal, perfil, etc.
6. En Render, cada push a `main` puede redesplegar el mismo proceso con la `DATABASE_URL` de Neon.

---

## 9. Referencias oficiales

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)
- [Neon Docs](https://neon.tech/docs)
- [Render Docs](https://render.com/docs)
- [Cursor](https://cursor.com/)
- [MDN HTML](https://developer.mozilla.org/es/docs/Web/HTML)
- [MDN CSS](https://developer.mozilla.org/es/docs/Web/CSS)
- [MDN JavaScript](https://developer.mozilla.org/es/docs/Web/JavaScript)
- [PostgreSQL](https://www.postgresql.org/docs/)
