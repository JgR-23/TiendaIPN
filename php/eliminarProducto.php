<?php
require_once("config.php");

verificarAdmin();

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder(["error" => true, "mensaje" => "Método no permitido."], 405);
}

$datos = json_decode(file_get_contents("php://input"), true);

$id = filter_var(
    $datos["id_producto"] ?? null,
    FILTER_VALIDATE_INT
);

if (!$id || $id <= 0) {
    responder([
        "error" => true,
        "mensaje" => "Identificador de producto inválido."
    ], 400);
}

$sql = "DELETE FROM productos WHERE id_producto = ?";

$stmt = mysqli_prepare($conexion, $sql);

mysqli_stmt_bind_param($stmt, "i", $id);

if (!mysqli_stmt_execute($stmt)) {
    responder([
        "error" => true,
        "mensaje" => "No se pudo eliminar el producto. Puede estar relacionado con otros registros."
    ], 409);
}

if (mysqli_stmt_affected_rows($stmt) === 0) {
    responder([
        "error" => true,
        "mensaje" => "El producto no existe."
    ], 404);
}

responder([
    "error" => false,
    "mensaje" => "Producto eliminado correctamente."
]);
?>
