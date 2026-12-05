<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$sql = "
    SELECT
        c.nombre AS categoria,
        p.id_producto,
        p.nombre,
        p.precio,
        p.descripcion,
        p.tallas,
        p.colores,
        p.imagen,
        (
            SELECT o.descuento
            FROM ofertas o
            WHERE o.id_producto = p.id_producto AND o.activa = 1
            ORDER BY o.id_oferta DESC
            LIMIT 1
        ) AS descuento
    FROM productos p
    INNER JOIN categorias c ON c.id_categoria = p.id_categoria
    ORDER BY c.id_categoria, p.id_producto
";

$resultado = $conn->query($sql);

$catalogo = [];
while ($fila = $resultado->fetch_assoc()) {
    $catalogo[$fila['categoria']][] = [
        'id_producto' => (int) $fila['id_producto'],
        'nombre'      => $fila['nombre'],
        'precio'      => (float) $fila['precio'],
        'descripcion' => $fila['descripcion'],
        'tallas'      => $fila['tallas'],
        'colores'     => $fila['colores'],
        'imagen'      => $fila['imagen'],
        'descuento'   => $fila['descuento'] ? (int) $fila['descuento'] : 0
    ];
}

echo json_encode($catalogo, JSON_UNESCAPED_UNICODE);
