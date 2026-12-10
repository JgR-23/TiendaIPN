<?php
require_once("config.php");

verificarAdmin();

header("Content-Type: application/json; charset=utf-8");
mysqli_set_charset($conexion, "utf8mb4");

try {

    $sql = "SELECT
                id_usuario,
                usuario,
                correo,
                rol,
                creado_en
            FROM usuarios
            ORDER BY id_usuario DESC";

    $resultado = mysqli_query($conexion, $sql);

    if (!$resultado) {
        throw new Exception("Error al consultar los usuarios.");
    }

    $usuarios = [];

    while ($fila = mysqli_fetch_assoc($resultado)) {
        $usuarios[] = $fila;
    }

    responder([
        "error" => false,
        "usuarios" => $usuarios
    ]);

} catch (Throwable $e) {

    responder([
        "error" => true,
        "mensaje" => $e->getMessage()
    ], 500);
}
?>
