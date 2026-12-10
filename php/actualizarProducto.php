<?php
require_once("config.php");

verificarAdmin();

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder(["error" => true, "mensaje" => "Método no permitido."], 405);
}

$datos = json_decode(file_get_contents("php://input"), true);

if (!is_array($datos)) {
    responder(["error" => true, "mensaje" => "Datos inválidos."], 400);
}

$id = filter_var($datos["id_producto"] ?? null, FILTER_VALIDATE_INT);
$codigo = trim($datos["codigo"] ?? "");
$nombre = trim($datos["nombre"] ?? "");
$categoria = filter_var($datos["id_categoria"] ?? null, FILTER_VALIDATE_INT);
$precio = filter_var($datos["precio"] ?? null, FILTER_VALIDATE_FLOAT);
$existencia = filter_var($datos["existencia"] ?? null, FILTER_VALIDATE_INT);
$descripcion = trim($datos["descripcion"] ?? "");
$tallas = trim($datos["tallas"] ?? "");
$colores = trim($datos["colores"] ?? "");

if (
    !$id ||
    $codigo === "" ||
    $nombre === "" ||
    !$categoria ||
    $precio === false ||
    $precio <= 0 ||
    $existencia === false ||
    $existencia < 0
) {
    responder([
        "error" => true,
        "mensaje" => "Verifica los datos del producto."
    ], 400);
}

$sql = "UPDATE productos SET
            codigo = ?,
            nombre = ?,
            id_categoria = ?,
            precio = ?,
            existencia = ?,
            descripcion = ?,
            tallas = ?,
            colores = ?
        WHERE id_producto = ?";

$stmt = mysqli_prepare($conexion, $sql);

mysqli_stmt_bind_param(
    $stmt,
    "ssidisssi",
    $codigo,
    $nombre,
    $categoria,
    $precio,
    $existencia,
    $descripcion,
    $tallas,
    $colores,
    $id
);

if (!mysqli_stmt_execute($stmt)) {
    responder([
        "error" => true,
        "mensaje" => "No se pudo actualizar el producto. Comprueba el código."
    ], 400);
}

if (mysqli_stmt_affected_rows($stmt) === 0) {

    $consulta = mysqli_prepare(
        $conexion,
        "SELECT id_producto FROM productos WHERE id_producto = ?"
    );

    mysqli_stmt_bind_param($consulta, "i", $id);
    mysqli_stmt_execute($consulta);
    mysqli_stmt_store_result($consulta);

    if (mysqli_stmt_num_rows($consulta) === 0) {
        responder([
            "error" => true,
            "mensaje" => "El producto no existe."
        ], 404);
    }
}

responder([
    "error" => false,
    "mensaje" => "Producto actualizado correctamente."
]);
?>
