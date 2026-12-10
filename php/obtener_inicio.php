<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';
require_once __DIR__ . '/imagenes.php';

// 1. Productos con oferta activa para el carrusel
$sqlOfertas = "
    SELECT
        p.id_producto,
        p.nombre,
        p.precio,
        p.imagen,
        o.descuento
    FROM ofertas o
    INNER JOIN productos p ON p.id_producto = o.id_producto
    WHERE o.activa = 1
    ORDER BY o.id_oferta ASC
";

$resOfertas = $conn->query($sqlOfertas);
$ofertas = [];

while ($fila = $resOfertas->fetch_assoc()) {
    $precio = (float) $fila['precio'];
    $descuento = (int) $fila['descuento'];
    $ofertas[] = [
        'id_producto'   => (int) $fila['id_producto'],
        'nombre'        => $fila['nombre'],
        'precio'        => $precio,
        'descuento'     => $descuento,
        'precio_oferta' => round($precio * (1 - $descuento / 100), 2),
        'imagen' => rutaImagenPublica($fila['imagen'])
    ];
}

// 2. Productos con existencias bajas (entre 1 y 5 unidades)
$sqlBajas = "
    SELECT
        p.id_producto,
        p.nombre,
        p.precio,
        p.existencia,
        p.descripcion,
        p.imagen
    FROM productos p
    WHERE p.existencia > 0 AND p.existencia <= 5
    ORDER BY p.existencia ASC, p.id_producto ASC
";

$resBajas = $conn->query($sqlBajas);
$bajaExistencia = [];

while ($fila = $resBajas->fetch_assoc()) {
    $bajaExistencia[] = [
        'id_producto' => (int) $fila['id_producto'],
        'nombre'      => $fila['nombre'],
        'precio'      => (float) $fila['precio'],
        'existencia'  => (int) $fila['existencia'],
        'descripcion' => $fila['descripcion'],
        'imagen' => rutaImagenPublica($fila['imagen'])

    ];
}

echo json_encode([
    'ofertas'         => $ofertas,
    'baja_existencia' => $bajaExistencia
], JSON_UNESCAPED_UNICODE);
