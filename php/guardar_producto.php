<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$codigo       = trim($_POST['codigo'] ?? '');
$idCategoria  = (int) ($_POST['categoria'] ?? 0);
$nombre       = trim($_POST['nombre'] ?? '');
$precioRaw    = trim($_POST['precio'] ?? '');
$existRaw     = trim($_POST['existencia'] ?? '');
$descripcion  = trim($_POST['descripcion'] ?? '');
$tallas       = trim($_POST['tallas'] ?? '');
$colores      = trim($_POST['colores'] ?? '');

// Validaciones básicas del lado del servidor
if (!preg_match('/^[A-Za-z0-9-]{3,12}$/', $codigo)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'El código debe tener de 3 a 12 caracteres (letras, números o guion).']);
    exit;
}
if ($idCategoria <= 0) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Selecciona una categoría válida.']);
    exit;
}
if (mb_strlen($nombre) < 3 || mb_strlen($nombre) > 150) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'El nombre debe tener entre 3 y 150 caracteres.']);
    exit;
}
if (!preg_match('/^\d+(\.\d{1,2})?$/', $precioRaw) || (float) $precioRaw <= 0 || (float) $precioRaw > 100000) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'El precio debe ser mayor que 0 y máximo $100,000.']);
    exit;
}
if (!preg_match('/^\d+$/', $existRaw) || (int) $existRaw > 100000) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'La existencia debe ser un entero entre 0 y 100,000.']);
    exit;
}
if (mb_strlen($descripcion) < 10) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'La descripción debe tener al menos 10 caracteres.']);
    exit;
}

// Verificar que el código no esté repetido
$stmtCheck = $conn->prepare("SELECT id_producto FROM productos WHERE LOWER(codigo) = LOWER(?) LIMIT 1");
$stmtCheck->bind_param("s", $codigo);
$stmtCheck->execute();
if ($stmtCheck->get_result()->fetch_assoc()) {
    http_response_code(409);
    echo json_encode(['ok' => false, 'mensaje' => 'Ya existe un producto con ese código.']);
    exit;
}
$stmtCheck->close();

// Obtener el nombre de la categoría para comprobar que existe
$stmtCat = $conn->prepare("SELECT nombre FROM categorias WHERE id_categoria = ? LIMIT 1");
$stmtCat->bind_param("i", $idCategoria);
$stmtCat->execute();
$catRow = $stmtCat->get_result()->fetch_assoc();
$stmtCat->close();

if (!$catRow) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'La categoría seleccionada no existe.']);
    exit;
}

// Validar y guardar la imagen en img/productos/
if (!isset($_FILES['imagen']) || $_FILES['imagen']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Selecciona una imagen válida del producto.']);
    exit;
}

$archivo = $_FILES['imagen'];
if ($archivo['size'] > 2 * 1024 * 1024) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'La imagen pesa más de 2 MB.']);
    exit;
}

$infoImg = @getimagesize($archivo['tmp_name']);
$extensiones = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp'
];

if (!$infoImg || !isset($extensiones[$infoImg['mime']])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Formato no válido. Usa JPG, PNG o WebP.']);
    exit;
}

$carpetaDestino = __DIR__ . '/../img/productos';
if (!is_dir($carpetaDestino) && !mkdir($carpetaDestino, 0775, true)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => 'No se pudo crear la carpeta de imágenes.']);
    exit;
}

$nombreArchivo = strtolower($codigo) . '_' . time() . '.' . $extensiones[$infoImg['mime']];
$rutaFisica    = $carpetaDestino . '/' . $nombreArchivo;
$rutaRelativa  = 'img/productos/' . $nombreArchivo;

if (!move_uploaded_file($archivo['tmp_name'], $rutaFisica)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => 'Error al guardar la imagen en el servidor.']);
    exit;
}

// Insertar producto en MariaDB
$precio     = (float) $precioRaw;
$existencia = (int) $existRaw;
$tallasDb   = $tallas !== '' ? $tallas : null;
$coloresDb  = $colores !== '' ? $colores : null;

$stmt = $conn->prepare("
    INSERT INTO productos (codigo, id_categoria, nombre, precio, existencia, descripcion, tallas, colores, imagen)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
");
$stmt->bind_param(
    "sisdissss",
    $codigo,
    $idCategoria,
    $nombre,
    $precio,
    $existencia,
    $descripcion,
    $tallasDb,
    $coloresDb,
    $rutaRelativa
);
$stmt->execute();
$idNuevo = $stmt->insert_id;
$stmt->close();

echo json_encode([
    'ok' => true,
    'producto' => [
        'id_producto' => $idNuevo,
        'codigo'      => $codigo,
        'categoria'   => $catRow['nombre'],
        'nombre'      => $nombre,
        'precio'      => $precio,
        'existencia'  => $existencia,
        'descripcion' => $descripcion,
        'tallas'      => $tallasDb,
        'colores'     => $coloresDb,
        'imagen'      => $rutaRelativa
    ]
], JSON_UNESCAPED_UNICODE);
