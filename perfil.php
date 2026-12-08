<?php
/* Archivo: perfil.php - Manejo de perfil de usuario */
require_once 'database.php';
header('Content-Type: application/json');
$pdo = new PDO("sqlite:" . __DIR__ . '/database.sqlite');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $accion = $_POST['accion'] ?? '';
    switch ($accion) {
        case 'listar': listarProductos(); break;
        case 'agregar': agregarProducto(); break;
        case 'eliminar': eliminarProducto(); break;
        case 'editar': editarProducto(); break;
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $accion = $_GET['accion'] ?? 'listar';
    switch ($accion) {
        case 'listar': listarProductos(); break;
        case 'obtener': obtenerProducto(); break;
    }
}

function listarProductos() {
    global $pdo;
    $stmt = $pdo->query("SELECT p.id, p.nombre, p.precio, p.estado, p.categoria, p.imagen_url, p.fecha_publicacion, u.nombre as vendedor FROM productos p LEFT JOIN usuarios u ON p.usuario_id = u.id WHERE p.vendido = FALSE");
    $productos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'productos' => $productos]);
}

function obtenerProducto() {
    global $pdo;
    $id = intval($_GET['id'] ?? 0);
    if ($id > 0) {
        $stmt = $pdo->prepare("SELECT p.*, u.nombre as vendedor FROM productos p LEFT JOIN usuarios u ON p.usuario_id = u.id WHERE p.id = ?");
        $stmt->execute([$id]);
        $producto = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode($producto ? ['success' => true, 'producto' => $producto] : ['success' => false, 'message' => 'No encontrado']);
    }
}

function agregarProducto() {
    global $pdo;
    $nombre = trim($_POST['nombre'] ?? '');
    $descripcion = trim($_POST['descripcion'] ?? '');
    $precio = floatval($_POST['precio'] ?? 0);
    $estado = $_POST['estado'] ?? '';
    $categoria = $_POST['categoria'] ?? '';
    $ubicacion = trim($_POST['ubicacion'] ?? '');
    $imagen = $_FILES['imagen'] ?? null;
    
    if (strlen($nombre) < 5 || $precio <= 0 || empty($estado) || empty($categoria) || empty($ubicacion)) {
        echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
        return;
    }
    
    $imagenUrl = '';
    if ($imagen && $imagen['error'] === UPLOAD_ERR_OK) {
        $ext = strtolower(pathinfo($imagen['name'], PATHINFO_EXTENSION));
        if (in_array($ext, ['jpg','jpeg','png','gif','svg']) && $imagen['size'] <= 5 * 1024 * 1024) {
            $nombreImg = uniqid('prod_', true) . '.' . $ext;
            move_uploaded_file($imagen['tmp_name'], __DIR__ . '/imagenes/' . $nombreImg);
            $imagenUrl = 'imagenes/' . $nombreImg;
        }
    }
    
    $usuarioId = 1; // En producción usar sesión
    $stmt = $pdo->prepare("INSERT INTO productos (nombre, descripcion, precio, estado, categoria, ubicacion, imagen_url, usuario_id, fecha_publicacion, vendido) VALUES (?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP,FALSE)");
    $stmt->execute([$nombre, $descripcion, $precio, $estado, $categoria, $ubicacion, $imagenUrl]);
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
}

function eliminarProducto() {
    global $pdo;
    $id = intval($_POST['id'] ?? 0);
    if ($id > 0) {
        $pdo->prepare("DELETE FROM productos WHERE id = ?")->execute([$id]);
        echo json_encode(['success' => true]);
    }
}

function editarProducto() {
    global $pdo;
    $id = intval($_POST['id'] ?? 0);
    $nombre = trim($_POST['nombre'] ?? '');
    $descripcion = trim($_POST['descripcion'] ?? '');
    $precio = floatval($_POST['precio'] ?? 0);
    $estado = $_POST['estado'] ?? '';
    $categoria = $_POST['categoria'] ?? '';
    $ubicacion = trim($_POST['ubicacion'] ?? '');
    $imagenActual = $_POST['imagen_actual'] ?? '';
    
    if ($id <= 0 || empty($nombre) || empty($estado) || empty($categoria)) {
        echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
        return;
    }
    
    $imagenUrl = $imagenActual;
    if ($_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $ext = strtolower(pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION));
        if (in_array($ext, ['jpg','jpeg','png','gif','svg']) && $_FILES['imagen']['size'] <= 5 * 1024 * 1024) {
            if ($imagenActual && file_exists(__DIR__ . '/' . $imagenActual)) unlink(__DIR__ . '/' . $imagenActual);
            $nombreImg = uniqid('prod_editar_', true) . '.' . $ext;
            move_uploaded_file($_FILES['imagen']['tmp_name'], __DIR__ . '/imagenes/' . $nombreImg);
            $imagenUrl = 'imagenes/' . $nombreImg;
        }
    }
    
    $pdo->prepare("UPDATE productos SET nombre=?, descripcion=?, precio=?, estado=?, categoria=?, ubicacion=?, imagen_url=? WHERE id=?")->execute([$nombre, $descripcion, $precio, $estado, $categoria, $ubicacion, $imagenUrl, $id]);
    echo json_encode(['success' => true]);
}