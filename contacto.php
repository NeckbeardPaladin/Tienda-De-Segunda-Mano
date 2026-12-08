<?php
/* Archivo: contacto.php */
/* Descripción: Maneja el formulario de contacto */
require_once 'database.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $nombre = trim($_POST['nombreContacto'] ?? '');
        $email = trim($_POST['emailContacto'] ?? '');
        $asunto = $_POST['asunto'] ?? '';
        $mensaje = trim($_POST['mensajeContacto'] ?? '');
        
        // Validaciones
        if (strlen($mensaje) < 10) {
            echo json_encode(['success' => false, 'message' => 'Por favor escribe un mensaje más detallado (mínimo 10 caracteres)']);
            exit;
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['success' => false, 'message' => 'Por favor ingresa un correo electrónico válido']);
            exit;
        }
        
        if (empty($asunto) || $asunto === '') {
            echo json_encode(['success' => false, 'message' => 'Por favor selecciona un asunto']);
            exit;
        }
        
        // Insertar mensaje en la base de datos
        global $pdo;
        $stmt = $pdo->prepare("
            INSERT INTO mensajes (nombre, email, asunto, mensaje) 
            VALUES (?, ?, ?, ?)
        ");
        
        $resultado = $stmt->execute([$nombre, $email, $asunto, $mensaje]);
        
        if ($resultado) {
            echo json_encode([
                'success' => true, 
                'message' => '¡Mensaje enviado exitosamente! Te responderemos pronto.'
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al guardar el mensaje']);
        }
        
    } catch (PDOException $e) {
        error_log("Error en contacto.php: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Error en el servidor: ' . $e->getMessage()]);
    }
} else {
    header('Location: ayuda.html');
    exit;
}