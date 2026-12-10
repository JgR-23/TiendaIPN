<?php
header("Content-Type: application/json; charset=utf-8");
require_once("config.php");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode(["ok" => false, "mensaje" => "Método no permitido."]);
    exit;
}

$usuario = trim($_POST["usuario"] ?? "");
$correo = trim($_POST["correo"] ?? "");
$contrasena = $_POST["contrasena"] ?? "";

if (
    !preg_match('/^[A-Za-z][A-Za-z0-9_]{3,19}$/', $usuario) ||
    !filter_var($correo, FILTER_VALIDATE_EMAIL) ||
    !preg_match('/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S{8,20}$/', $contrasena)
) {
    echo json_encode(["ok" => false, "mensaje" => "Datos inválidos. Verifica los campos e intenta de nuevo."]);
    exit;
}

$stmtCheck = mysqli_prepare($conexion, "SELECT id_usuario FROM usuarios WHERE usuario = ? OR correo = ? LIMIT 1");
mysqli_stmt_bind_param($stmtCheck, "ss", $usuario, $correo);
mysqli_stmt_execute($stmtCheck);
$resCheck = mysqli_stmt_get_result($stmtCheck);

if ($resCheck && mysqli_num_rows($resCheck) > 0) {
    echo json_encode(["ok" => false, "mensaje" => "Ese nombre de usuario o correo ya está registrado."]);
    exit;
}

$hash = password_hash($contrasena, PASSWORD_DEFAULT);
$rol = "cliente";

$stmtInsert = mysqli_prepare($conexion, "INSERT INTO usuarios (usuario, correo, contrasena, rol) VALUES (?, ?, ?, ?)");
mysqli_stmt_bind_param($stmtInsert, "ssss", $usuario, $correo, $hash, $rol);

if (mysqli_stmt_execute($stmtInsert)) {
    echo json_encode(["ok" => true]);
} else {
    echo json_encode(["ok" => false, "mensaje" => "No se pudo guardar el registro en la base de datos."]);
}