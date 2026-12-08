<?php
/* Archivo: publicar.php */
/* Descripción: Maneja la publicación de nuevos artículos */
require_once 'database.php';
header('Content-Type: application/json');

// Manejar petición AJAX o envío de formulario
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Validar campos requeridos
        $nombre = trim($_POST['nombreProducto'] ?? '');
        $descripcion = trim($_POST['descripcion'] ?? '');
        $precio = floatval($_POST['precio'] ?? '0');
        $estado = $_POST['estado'] ?? '';
        $categoria = $_POST['categoria'] ?? '';
        $ubicacion = trim($_POST['ubicacion'] ?? '');
        $imagenFile = $_FILES['imagen'] ?? null;
        
        // Validaciones
        if (strlen($nombre) < 5) {
            echo json_encode(['success' => false, 'message' => 'El nombre debe tener al menos 5 caracteres']);
            exit;
        }
        
        if (strlen($descripcion) < 20) {
            echo json_encode(['success' => false, 'message' => 'La descripción debe tener al menos 20 caracteres']);
            exit;
        }
        
        if ($precio <= 0) {
            echo json_encode(['success' => false, 'message' => 'Por favor ingresa un precio válido mayor a $0.00']);
            exit;
        }
        
        if (empty($estado) || $estado === '') {
            echo json_encode(['success' => false, 'message' => 'Por favor selecciona el estado del producto']);
            exit;
        }
        
        if (empty($categoria) || $categoria === '') {
            echo json_encode(['success' => false, 'message' => 'Por favor selecciona una categoría']);
            exit;
        }
        
        if (empty($ubicacion)) {
            echo json_encode(['success' => false, 'message' => 'Por favor ingresa tu ubicación']);
            exit;
        }
        
        // Manejo de imagen
        $imagenUrl = '';
        if ($imagenFile && $imagenFile['error'] === UPLOAD_ERR_OK) {
            $extensionesValidas = ['jpg', 'jpeg', 'png', 'gif', 'svg'];
            $extencion = strtolower(pathinfo($imagenFile['name'], PATHINFO_EXTENSION));
            
            if (in_array($extencion, $extensionesValidas)) {
                if ($imagenFile['size'] <= 5 * 1024 * 1024) { // 5MB máximo
                    // Generar nombre único para la imagen
                    $nombreImagen = uniqid('prod_', true) . '.' . $extencion;
                    $directorioImagen = __DIR__ . '/imagenes/';
                    
                    // Mover archivo
                    if (move_uploaded_file($imagenFile['tmp_name'], $directorioImagen . $nombreImagen)) {
                        $imagenUrl = 'imagenes/' . $nombreImagen;
                    }
                } else {
                    echo json_encode(['success' => false, 'message' => 'La imagen es demasiado grande. Máximo 5MB']);
                    exit;
                }
            } else {
                echo json_encode(['success' => false, 'message' => 'Formato de imagen no válido. Use JPG, PNG, GIF, SVG']);
                exit;
            }
        }
        
        // Insertar producto en la base de datos
        global $pdo;
        $stmt = $pdo->prepare("
            INSERT INTO productos (nombre, descripcion, precio, estado, categoria, ubicacion, imagen_url, usuario_id, fecha_publicacion, vendido) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, FALSE)
        ");
        
        $resultado = $stmt->execute([$nombre, $descripcion, $precio, $estado, $categoria, $ubicacion, $imagenUrl]);
        
        if ($resultado) {
            // Obtener el ID del producto insertado
            $productoId = $pdo->lastInsertId();
            
            echo json_encode([
                'success' => true, 
                'message' => 'Artículo publicado exitosamente',
                'productoId' => $productoId,
                'imagenUrl' => $imagenUrl
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al guardar el producto']);
        }
        
    } catch (PDOException $e) {
        error_log("Error en publicar.php: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Error en el servidor: ' . $e->getMessage()]);
    }
} else {
    // Si se accede directamente, redirigir de vuelta
    header('Location: publicar.html');
    exit;
}