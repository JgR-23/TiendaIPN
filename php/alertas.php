<?php

header("Content-Type: application/json; charset=UTF-8");

require_once("config.php");

mysqli_set_charset($conexion, "utf8mb4");

try {

    $sql = "SELECT id_producto, codigo, nombre, existencia
            FROM productos
            WHERE existencia <= 5
            ORDER BY existencia ASC";

    $resultado = mysqli_query($conexion, $sql);

    if (!$resultado) {
        throw new Exception(mysqli_error($conexion));
    }

    $productos_bajos = [];

    while ($fila = mysqli_fetch_assoc($resultado)) {
        $productos_bajos[] = $fila;
    }

    echo json_encode([
        "error" => false,
        "total_bajas" => count($productos_bajos),
        "productos_bajos" => $productos_bajos
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {

    http_response_code(500);

    echo json_encode([
        "error" => true,
        "mensaje" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);

}

?>
