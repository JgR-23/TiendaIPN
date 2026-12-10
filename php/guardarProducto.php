<?php
header("Content-Type: application/json; charset=utf-8");
require_once("config.php");
require_once("imagenes.php");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode(["ok" => false, "mensaje" => "Método no permitido."]);
    exit;
}

$rolSesion = strtolower(trim($_SESSION["rol"] ?? ""));
if (!in_array($rolSesion, ["admin", "administrador", "empleado", "almacen"], true)) {
    echo json_encode(["ok" => false, "mensaje" => "Inicia sesión como personal para registrar productos."]);
    exit;
}

$codigo = trim($_POST["codigo"] ?? "");
$nombre = trim($_POST["nombre"] ?? "");
$categoria = trim($_POST["categoria"] ?? "");
$precio = trim($_POST["precio"] ?? "");
$existencias = trim($_POST["existencias"] ?? "");
$descripcion = trim($_POST["descripcion"] ?? "");

if (
    !preg_match('/^[A-Za-z0-9-]{3,12}$/', $codigo) ||
    !preg_match('/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,()\-"\'#&%]{2,59}$/u', $nombre) ||
    !in_array($categoria, ["Ropa", "Papelería", "Accesorios"], true) ||
    !preg_match('/^(?!0+(\.0+)?$)\d{1,6}(\.\d{1,2})?$/', $precio) ||
    !preg_match('/^\d{1,6}$/', $existencias) ||
    !preg_match('/^[^<>]{10,300}$/u', $descripcion)
) {
    echo json_encode(["ok" => false, "mensaje" => "Verifica que todos los campos del producto cumplan el formato requerido."]);
    exit;
}

$stmtCat = mysqli_prepare($conexion, "SELECT id_categoria FROM categorias WHERE nombre = ? LIMIT 1");
mysqli_stmt_bind_param($stmtCat, "s", $categoria);
mysqli_stmt_execute($stmtCat);
$filaCat = mysqli_fetch_assoc(mysqli_stmt_get_result($stmtCat));

if (!$filaCat) {
    echo json_encode(["ok" => false, "mensaje" => "La categoría seleccionada no existe."]);
    exit;
}
$idCategoria = (int) $filaCat["id_categoria"];

// Revisar el código antes de guardar la imagen, para no dejar archivos sueltos
$stmtCodigo = mysqli_prepare($conexion, "SELECT id_producto FROM productos WHERE codigo = ? LIMIT 1");
mysqli_stmt_bind_param($stmtCodigo, "s", $codigo);
mysqli_stmt_execute($stmtCodigo);
if (mysqli_fetch_assoc(mysqli_stmt_get_result($stmtCodigo))) {
    echo json_encode(["ok" => false, "mensaje" => "Ya existe un producto con ese código."]);
    exit;
}

// Guarda el archivo en img/ y obtiene la ruta "img/<archivo>" para la BD
try {
    $rutaImagen = guardarImagenProducto($_FILES["imagen"] ?? [], $codigo, 2 * 1024 * 1024);
} catch (RuntimeException $e) {
    echo json_encode(["ok" => false, "mensaje" => $e->getMessage()]);
    exit;
}

$precioNum = (float) $precio;
$existenciasNum = (int) $existencias;

try {
    $stmt = mysqli_prepare(
        $conexion,
        "INSERT INTO productos (codigo, nombre, id_categoria, precio, existencia, descripcion, imagen) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    mysqli_stmt_bind_param($stmt, "ssidiss", $codigo, $nombre, $idCategoria, $precioNum, $existenciasNum, $descripcion, $rutaImagen);
    mysqli_stmt_execute($stmt);
    echo json_encode(["ok" => true, "imagen" => $rutaImagen]);
} catch (mysqli_sql_exception $e) {
    borrarImagenProducto($rutaImagen);
    echo json_encode(["ok" => false, "mensaje" => "Error al guardar el producto (revisa si el código ya existe)."]);
}
