<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$codigo       = trim($_POST['producto'] ?? '');
$descuentoRaw = trim($_POST['descuento'] ?? '');

if ($codigo === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Selecciona un producto.']);
    exit;
}

if (!preg_match('/^\d+$/', $descuentoRaw) || (int) $descuentoRaw < 1 || (int) $descuentoRaw > 90) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'El descuento debe ser un entero entre 1% y 90%.']);
    exit;
}

$descuento = (int) $descuentoRaw;

// Buscar el producto por código
$stmtProd = $conn->prepare("SELECT id_producto, codigo, nombre, precio, imagen FROM productos WHERE codigo = ? LIMIT 1");
$stmtProd->bind_param("s", $codigo);
$stmtProd->execute();
$producto = $stmtProd->get_result()->fetch_assoc();
$stmtProd->close();

if (!$producto) {
    http_response_code(404);
    echo json_encode(['ok' => false, 'mensaje' => 'El producto seleccionado no existe en la base de datos.']);
    exit;
}

$idProducto = (int) $producto['id_producto'];

// Desactivar ofertas activas anteriores de ese producto (para saber si se reemplazó)
$stmtDesactivar = $conn->prepare("UPDATE ofertas SET activa = 0 WHERE id_producto = ? AND activa = 1");
$stmtDesactivar->bind_param("i", $idProducto);
$stmtDesactivar->execute();
$reemplazada = $stmtDesactivar->affected_rows > 0;
$stmtDesactivar->close();

// Insertar nueva oferta activa
$stmtInsert = $conn->prepare("INSERT INTO ofertas (id_producto, descuento, activa) VALUES (?, ?, 1)");
$stmtInsert->bind_param("ii", $idProducto, $descuento);
$stmtInsert->execute();
$stmtInsert->close();

$precioOriginal = (float) $producto['precio'];
$precioOferta   = round($precioOriginal * (100 - $descuento) / 100, 2);

echo json_encode([
    'ok'          => true,
    'reemplazada' => $reemplazada,
    'oferta'      => [
        'codigo'         => $producto['codigo'],
        'nombre'         => $producto['nombre'],
        'imagen'         => $producto['imagen'],
        'descuento'      => $descuento,
        'precioOriginal' => $precioOriginal,
        'precioOferta'   => $precioOferta
    ]
], JSON_UNESCAPED_UNICODE);
