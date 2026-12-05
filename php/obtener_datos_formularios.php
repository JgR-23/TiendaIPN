<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

// 1. Categorías registradas
$resCat = $conn->query("SELECT id_categoria, nombre FROM categorias ORDER BY id_categoria ASC");
$categorias = [];
while ($fila = $resCat->fetch_assoc()) {
    $categorias[] = [
        'id_categoria' => (int) $fila['id_categoria'],
        'nombre'       => $fila['nombre']
    ];
}

// 2. Productos registrados
$resProd = $conn->query("
    SELECT id_producto, codigo, nombre, precio, imagen
    FROM productos
    ORDER BY id_producto ASC
");
$productos = [];
while ($fila = $resProd->fetch_assoc()) {
    $productos[] = [
        'id_producto' => (int) $fila['id_producto'],
        'codigo'      => $fila['codigo'],
        'nombre'      => $fila['nombre'],
        'precio'      => (float) $fila['precio'],
        'imagen'      => $fila['imagen']
    ];
}

echo json_encode([
    'categorias' => $categorias,
    'productos'  => $productos
], JSON_UNESCAPED_UNICODE);
