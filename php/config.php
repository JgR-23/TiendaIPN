<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/conexion.php';

// Alias para compatibilidad: funciona tanto $conn como $conexion
$conexion = $conn;

function responder($datos, $codigo = 200) {
    http_response_code($codigo);
    header("Content-Type: application/json; charset=utf-8");

    echo json_encode(
        $datos,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

function verificarAdmin() {
    $rol = strtolower(trim($_SESSION["rol"] ?? ""));

    if (!in_array($rol, ["admin", "administrador"], true)) {
        responder([
            "error" => true,
            "mensaje" => "No tienes permisos para realizar esta acción."
        ], 403);
    }
}

function verificarPersonal() {
    $rol = strtolower(trim($_SESSION["rol"] ?? ""));

    if (!in_array($rol, ["admin", "administrador", "empleado", "almacen"], true)) {
        responder([
            "error" => true,
            "mensaje" => "No tienes permisos para realizar esta acción."
        ], 403);
    }
}
