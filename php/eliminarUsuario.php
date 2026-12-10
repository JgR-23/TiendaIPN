<?php
require_once("config.php");

verificarAdmin();

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder([
        "error" => true,
        "mensaje" => "Método no permitido."
    ], 405);
}

$datos = json_decode(file_get_contents("php://input"), true);

$id = filter_var(
    $datos["id_usuario"] ?? null,
    FILTER_VALIDATE_INT
);

if (!$id || $id <= 0) {
    responder([
        "error" => true,
        "mensaje" => "Identificador de usuario inválido."
    ], 400);
}


$idSesion = $_SESSION["id_usuario"]
    ?? $_SESSION["usuario"]["id_usuario"]
    ?? null;

if ($idSesion !== null && (int)$idSesion === $id) {
    responder([
        "error" => true,
        "mensaje" => "No puedes dar de baja tu propia cuenta."
    ], 403);
}

$sql = "UPDATE usuarios
        SET activo = 0
        WHERE id_usuario = ? AND activo = 1";

$stmt = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($stmt, "i", $id);

if (!mysqli_stmt_execute($stmt)) {
    responder([
        "error" => true,
        "mensaje" => "No se pudo dar de baja al usuario."
    ], 500);
}

if (mysqli_stmt_affected_rows($stmt) === 0) {
    responder([
        "error" => true,
        "mensaje" => "El usuario no existe o ya está dado de baja."
    ], 404);
}

responder([
    "error" => false,
    "mensaje" => "Usuario dado de baja correctamente."
]);
?>