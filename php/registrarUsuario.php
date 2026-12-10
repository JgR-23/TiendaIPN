<?php
require_once("config.php");

verificarAdmin();

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder([
        "error" => true,
        "mensaje" => "Método no permitido."
    ], 405);
}

$datos = json_decode(file_get_contents("php://input"), true);

if (!$datos) {
    responder([
        "error" => true,
        "mensaje" => "Datos inválidos."
    ], 400);
}

$usuario = trim($datos["usuario"] ?? "");
$correo = trim($datos["correo"] ?? "");
$contrasena = $datos["contrasena"] ?? "";
$rol = $datos["rol"] ?? "";

if (
    $usuario === "" ||
    $correo === "" ||
    $contrasena === "" ||
    $rol === ""
) {
    responder([
        "error" => true,
        "mensaje" => "Todos los campos son obligatorios."
    ], 400);
}

if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    responder([
        "error" => true,
        "mensaje" => "El correo electrónico no es válido."
    ], 400);
}

if (strlen($contrasena) < 8) {
    responder([
        "error" => true,
        "mensaje" => "La contraseña debe tener al menos 8 caracteres."
    ], 400);
}

if (!in_array($rol, ["empleado", "cliente"], true)) {
    responder([
        "error" => true,
        "mensaje" => "El tipo de usuario no es válido."
    ], 400);
}

$sql = "SELECT id_usuario
        FROM usuarios
        WHERE usuario = ? OR correo = ?
        LIMIT 1";

$stmt = mysqli_prepare($conexion, $sql);
mysqli_stmt_bind_param($stmt, "ss", $usuario, $correo);
mysqli_stmt_execute($stmt);

$resultado = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($resultado) > 0) {
    responder([
        "error" => true,
        "mensaje" => "El usuario o correo ya está registrado."
    ], 409);
}

$contrasenaHash = password_hash(
    $contrasena,
    PASSWORD_DEFAULT
);

$sql = "INSERT INTO usuarios
        (usuario, correo, contrasena, rol, activo)
        VALUES (?, ?, ?, ?, 1)";

$stmt = mysqli_prepare($conexion, $sql);

mysqli_stmt_bind_param(
    $stmt,
    "ssss",
    $usuario,
    $correo,
    $contrasenaHash,
    $rol
);

if (!mysqli_stmt_execute($stmt)) {
    responder([
        "error" => true,
        "mensaje" => "No se pudo registrar el usuario."
    ], 500);
}

responder([
    "error" => false,
    "mensaje" => "Usuario registrado correctamente.",
    "id_usuario" => mysqli_insert_id($conexion)
]);
?>
