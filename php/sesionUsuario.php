<?php

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
header("Content-Type: application/json; charset=utf-8");

if (empty($_SESSION["id_usuario"])) {
    echo json_encode(["logueado" => false]);
    exit;
}

$rol = strtolower(trim($_SESSION["rol"] ?? ""));
$esPersonal = in_array($rol, ["admin", "administrador", "empleado", "almacen"], true);

echo json_encode([
    "logueado" => true,
    "usuario"  => is_string($_SESSION["usuario"] ?? null) ? $_SESSION["usuario"] : "",
    "rol"      => $rol,
    "tipo"     => $esPersonal ? "personal" : "cliente"
], JSON_UNESCAPED_UNICODE);