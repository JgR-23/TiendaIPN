<?php

header("Content-Type: application/json; charset=UTF-8");

require_once("config.php");

mysqli_set_charset($conexion, "utf8mb4");

try {

    $sql = "SELECT id_categoria, nombre
            FROM categorias
            ORDER BY nombre ASC";

    $resultado = mysqli_query($conexion, $sql);

    if (!$resultado) {
        throw new Exception(mysqli_error($conexion));
    }

    $categorias = [];

    while ($fila = mysqli_fetch_assoc($resultado)) {
        $categorias[] = $fila;
    }

    echo json_encode([
        "error" => false,
        "categorias" => $categorias
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {

    http_response_code(500);

    echo json_encode([
        "error" => true,
        "mensaje" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);

}

?>
