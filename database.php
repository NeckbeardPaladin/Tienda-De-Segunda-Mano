<?php
/* Archivo: database.php */
/* Descripción: Configuración de conexión a base de datos SQLite */
 
// Ruta de la base de datos (se creará automáticamente si no existe)
$dbPath = __DIR__ . '/database.sqlite';
 
// Crear conexión PDO con SQLite
try {
    $pdo = new PDO("sqlite:$dbPath");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Crear tablas si no existen
    createTables($pdo);
    
} catch (PDOException $e) {
    die("Error de conexión: " . $e->getMessage());
}

function createTables($pdo) {
    // Tabla de usuarios
    $pdo->exec("CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255),
        fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    
    // Tabla de productos
    $pdo->exec("CREATE TABLE IF NOT EXISTS productos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre VARCHAR(150) NOT NULL,
        descripcion TEXT NOT NULL,
        precio DECIMAL(10, 2) NOT NULL,
        estado VARCHAR(50) NOT NULL,
        categoria VARCHAR(50) NOT NULL,
        ubicacion VARCHAR(100),
        imagen_url VARCHAR(255),
        usuario_id INTEGER,
        fecha_publicacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        vendido BOOLEAN DEFAULT FALSE,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )");
    
    // Tabla de contactos/mensajes
    $pdo->exec("CREATE TABLE IF NOT EXISTS mensajes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        asunto VARCHAR(100),
        mensaje TEXT NOT NULL,
        fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    
    // Tabla de sesiones/tokens
    $pdo->exec("CREATE TABLE IF NOT EXISTS tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token VARCHAR(255) UNIQUE NOT NULL,
        usuario_id INTEGER,
        creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expira_en TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )");
    
    echo "Tablas creadas exitosamente";
}