require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

const path = require('path');
const express = require('express');
const multer = require('multer');
const { neon } = require('@neondatabase/serverless');

const app = express();
const PORT = process.env.PORT || 3000;
const CATEGORIA_LABELS = {
    electronica: 'Electrónica',
    ropa: 'Ropa y Accesorios',
    hogar: 'Hogar y Cocina',
    libros: 'Libros y Música',
    juguetes: 'Juguetes y Videojuegos',
    deportes: 'Deportes',
    automotriz: 'Automotriz',
    arte: 'Arte y Antigüedades'
};
const ESTADO_LABELS = {
    excelente: 'Excelente',
    'muy-bueno': 'Muy Bueno',
    bueno: 'Bueno',
    aceptable: 'Aceptable'
};

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const ok = /image\/(jpeg|png|gif|webp|svg\+xml)/.test(file.mimetype);
        cb(ok ? null : new Error('Formato de imagen no válido'), ok);
    }
});

let sql = null;

function db() {
    if (!sql) {
        throw new Error('DATABASE_URL no está configurada');
    }
    return sql;
}

function etiquetaCategoria(valor) {
    if (!valor) return '';
    return CATEGORIA_LABELS[valor] || valor;
}

function etiquetaEstado(valor) {
    if (!valor) return '';
    return ESTADO_LABELS[valor] || valor;
}

function imagenDesdeArchivo(file) {
    if (!file) return '';
    return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
}

async function initDb() {
    const url = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;
    if (!url) {
        console.warn('DATABASE_URL no está definida. El sitio estático funciona, pero la API no.');
        return;
    }

    sql = neon(url);

    await db()`
        CREATE TABLE IF NOT EXISTS usuarios (
            id SERIAL PRIMARY KEY,
            nombre VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255),
            fecha_registro TIMESTAMPTZ DEFAULT NOW()
        )
    `;

    await db()`
        CREATE TABLE IF NOT EXISTS productos (
            id SERIAL PRIMARY KEY,
            nombre VARCHAR(150) NOT NULL,
            descripcion TEXT NOT NULL,
            precio NUMERIC(10, 2) NOT NULL,
            estado VARCHAR(50) NOT NULL,
            categoria VARCHAR(50) NOT NULL,
            ubicacion VARCHAR(100),
            imagen_url TEXT,
            usuario_id INTEGER REFERENCES usuarios(id),
            fecha_publicacion TIMESTAMPTZ DEFAULT NOW(),
            vendido BOOLEAN DEFAULT FALSE
        )
    `;

    await db()`
        CREATE TABLE IF NOT EXISTS mensajes (
            id SERIAL PRIMARY KEY,
            nombre VARCHAR(100) NOT NULL,
            email VARCHAR(100) NOT NULL,
            asunto VARCHAR(100),
            mensaje TEXT NOT NULL,
            fecha_envio TIMESTAMPTZ DEFAULT NOW()
        )
    `;

    const users = await db()`SELECT id FROM usuarios WHERE email = 'juanperez@example.com' LIMIT 1`;
    let userId = users[0]?.id;
    if (!userId) {
        const created = await db()`
            INSERT INTO usuarios (nombre, email)
            VALUES ('Juan Pérez', 'juanperez@example.com')
            RETURNING id
        `;
        userId = created[0].id;
    }

    const count = await db()`SELECT COUNT(*)::int AS total FROM productos`;
    if (count[0].total === 0) {
        const seed = [
            ['Auriculares Bluetooth', 'Auriculares inalámbricos en excelente estado, con estuche de carga y batería de larga duración.', 25, 'Excelente', 'Electrónica', 'San Juan, PR', 'imagenes/producto1.jpg', userId],
            ['Reloj Inteligente', 'Smartwatch con monitor de ritmo cardíaco, notificaciones y correa intercambiable.', 40, 'Muy Bueno', 'Electrónica', 'San Juan, PR', 'imagenes/producto2.jpg', userId],
            ['Consola Retro', 'Consola clásica restaurada, lista para jugar, con dos controles y cables originales.', 60, 'Excelente', 'Juguetes y Videojuegos', 'Bayamón, PR', 'imagenes/producto3.jpg', userId],
            ['Chaqueta de Cuero', 'Chaqueta de cuero talla M, con forro interior y desgaste ligero en los puños.', 35, 'Bueno', 'Ropa y Accesorios', 'Caguas, PR', 'imagenes/producto4.jpg', userId]
        ];

        for (const item of seed) {
            await db()`
                INSERT INTO productos (nombre, descripcion, precio, estado, categoria, ubicacion, imagen_url, usuario_id, vendido)
                VALUES (${item[0]}, ${item[1]}, ${item[2]}, ${item[3]}, ${item[4]}, ${item[5]}, ${item[6]}, ${item[7]}, FALSE)
            `;
        }
        console.log('Productos de ejemplo insertados en Neon');
    }
}

function requireDb(_req, res, next) {
    if (!sql) {
        return res.status(503).json({
            success: false,
            message: 'La base de datos Neon no está configurada. Agrega DATABASE_URL.'
        });
    }
    next();
}

app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true, limit: '8mb' }));
app.use(express.static(__dirname));

app.get('/health', (_req, res) => {
    res.json({ ok: true, db: Boolean(sql) });
});

app.get('/api/productos', requireDb, async (req, res) => {
    try {
        const q = String(req.query.q || '').trim();
        const categoria = etiquetaCategoria(String(req.query.categoria || '').trim());
        const rows = await db()`
            SELECT p.id, p.nombre, p.descripcion, p.precio, p.estado, p.categoria,
                   p.ubicacion, p.imagen_url, p.fecha_publicacion, p.vendido,
                   u.nombre AS vendedor
            FROM productos p
            LEFT JOIN usuarios u ON p.usuario_id = u.id
            WHERE (${q} = '' OR p.nombre ILIKE ${'%' + q + '%'} OR p.descripcion ILIKE ${'%' + q + '%'} OR p.categoria ILIKE ${'%' + q + '%'})
              AND (${categoria} = '' OR p.categoria ILIKE ${'%' + categoria + '%'})
            ORDER BY p.fecha_publicacion DESC
        `;
        res.json({ success: true, productos: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error al listar productos' });
    }
});

app.get('/api/productos/:id', requireDb, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const rows = await db()`
            SELECT p.*, u.nombre AS vendedor
            FROM productos p
            LEFT JOIN usuarios u ON p.usuario_id = u.id
            WHERE p.id = ${id}
            LIMIT 1
        `;
        if (!rows[0]) {
            return res.status(404).json({ success: false, message: 'No encontrado' });
        }
        res.json({ success: true, producto: rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error al obtener el producto' });
    }
});

app.post('/api/productos', requireDb, upload.single('imagen'), async (req, res) => {
    try {
        const nombre = String(req.body.nombreProducto || req.body.nombre || '').trim();
        const descripcion = String(req.body.descripcion || '').trim();
        const precio = Number(req.body.precio || 0);
        const estado = etiquetaEstado(String(req.body.estado || '').trim());
        const categoria = etiquetaCategoria(String(req.body.categoria || '').trim());
        const ubicacion = String(req.body.ubicacion || '').trim();

        if (nombre.length < 5) {
            return res.status(400).json({ success: false, message: 'El nombre debe tener al menos 5 caracteres' });
        }
        if (descripcion.length < 20) {
            return res.status(400).json({ success: false, message: 'La descripción debe tener al menos 20 caracteres' });
        }
        if (!(precio > 0)) {
            return res.status(400).json({ success: false, message: 'Por favor ingresa un precio válido mayor a $0.00' });
        }
        if (!estado) {
            return res.status(400).json({ success: false, message: 'Por favor selecciona el estado del producto' });
        }
        if (!categoria) {
            return res.status(400).json({ success: false, message: 'Por favor selecciona una categoría' });
        }
        if (!ubicacion) {
            return res.status(400).json({ success: false, message: 'Por favor ingresa tu ubicación' });
        }

        const usuario = await db()`SELECT id FROM usuarios ORDER BY id ASC LIMIT 1`;
        const usuarioId = usuario[0]?.id || null;
        const imagenUrl = imagenDesdeArchivo(req.file);

        const inserted = await db()`
            INSERT INTO productos (nombre, descripcion, precio, estado, categoria, ubicacion, imagen_url, usuario_id, vendido)
            VALUES (${nombre}, ${descripcion}, ${precio}, ${estado}, ${categoria}, ${ubicacion}, ${imagenUrl}, ${usuarioId}, FALSE)
            RETURNING id, imagen_url
        `;

        res.json({
            success: true,
            message: 'Artículo publicado exitosamente',
            productoId: inserted[0].id,
            imagenUrl: inserted[0].imagen_url
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message || 'Error al guardar el producto' });
    }
});

app.delete('/api/productos/:id', requireDb, async (req, res) => {
    try {
        const id = Number(req.params.id);
        await db()`DELETE FROM productos WHERE id = ${id}`;
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error al eliminar el producto' });
    }
});

app.get('/api/perfil', requireDb, async (_req, res) => {
    try {
        const usuarios = await db()`SELECT id, nombre, email, fecha_registro FROM usuarios ORDER BY id ASC LIMIT 1`;
        const usuario = usuarios[0];
        if (!usuario) {
            return res.status(404).json({ success: false, message: 'No hay usuarios' });
        }

        const productos = await db()`
            SELECT id, nombre, descripcion, precio, estado, categoria, ubicacion, imagen_url, vendido, fecha_publicacion
            FROM productos
            WHERE usuario_id = ${usuario.id}
            ORDER BY fecha_publicacion DESC
        `;

        res.json({
            success: true,
            usuario,
            productos,
            estadisticas: {
                publicados: productos.length,
                vendidos: productos.filter((p) => p.vendido).length,
                calificacion: 4.8
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error al cargar el perfil' });
    }
});

app.post('/api/mensajes', requireDb, async (req, res) => {
    try {
        const nombre = String(req.body.nombreContacto || req.body.nombre || '').trim();
        const email = String(req.body.emailContacto || req.body.email || '').trim();
        const asunto = String(req.body.asunto || '').trim();
        const mensaje = String(req.body.mensajeContacto || req.body.mensaje || '').trim();

        if (mensaje.length < 10) {
            return res.status(400).json({ success: false, message: 'Por favor escribe un mensaje más detallado (mínimo 10 caracteres)' });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ success: false, message: 'Por favor ingresa un correo electrónico válido' });
        }
        if (!asunto) {
            return res.status(400).json({ success: false, message: 'Por favor selecciona un asunto' });
        }
        if (!nombre) {
            return res.status(400).json({ success: false, message: 'Por favor ingresa tu nombre' });
        }

        await db()`
            INSERT INTO mensajes (nombre, email, asunto, mensaje)
            VALUES (${nombre}, ${email}, ${asunto}, ${mensaje})
        `;

        res.json({
            success: true,
            message: '¡Mensaje enviado exitosamente! Te responderemos pronto.'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error al guardar el mensaje' });
    }
});

app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((error, _req, res, _next) => {
    if (error instanceof multer.MulterError) {
        return res.status(400).json({ success: false, message: 'La imagen es demasiado grande. Máximo 5MB' });
    }
    if (error) {
        return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error inesperado' });
});

initDb()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Servidor en http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('No se pudo iniciar Neon:', error);
        process.exit(1);
    });
