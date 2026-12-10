<?php
header("Content-Type: application/json; charset=utf-8");
require_once("config.php");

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

if (!isset($_FILES["imagen"]) || $_FILES["imagen"]["error"] !== UPLOAD_ERR_OK) {
    echo json_encode(["ok" => false, "mensaje" => "Debes seleccionar una imagen válida del producto."]);
    exit;
}

$archivo = $_FILES["imagen"];
$nombreOriginal = basename($archivo["name"]);

if (!preg_match('/^[\w\-. ]{1,80}\.(jpe?g|jfif|png|webp)$/i', $nombreOriginal)) {
    echo json_encode(["ok" => false, "mensaje" => "Nombre o extensión de imagen no permitida."]);
    exit;
}

if ($archivo["size"] > 2 * 1024 * 1024) {
    echo json_encode(["ok" => false, "mensaje" => "La imagen no debe superar los 2 MB."]);
    exit;
}

$carpetaImg = realpath(__DIR__ . "/../img");
if ($carpetaImg === false) {
    echo json_encode(["ok" => false, "mensaje" => "No se encontró la carpeta de imágenes."]);
    exit;
}

$destino = $carpetaImg . DIRECTORY_SEPARATOR . $nombreOriginal;
if (!move_uploaded_file($archivo["tmp_name"], $destino)) {
    echo json_encode(["ok" => false, "mensaje" => "Error al guardar el archivo de imagen."]);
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

$precioNum = (float) $precio;
$existenciasNum = (int) $existencias;

$stmt = mysqli_prepare(
    $conexion,
    "INSERT INTO productos (codigo, nombre, id_categoria, precio, existencia, descripcion, imagen) VALUES (?, ?, ?, ?, ?, ?, ?)"
);
mysqli_stmt_bind_param($stmt, "ssidiss", $codigo, $nombre, $idCategoria, $precioNum, $existenciasNum, $descripcion, $nombreOriginal);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode(["ok" => true]);
} else {
    echo json_encode(["ok" => false, "mensaje" => "Error al guardar el producto (revisa si el código ya existe)."]);
}