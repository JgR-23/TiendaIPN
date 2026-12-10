<?php
session_start();
require_once("config.php");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: ../html/Inicio.html");
    exit;
}


$acceso = (($_POST["acceso"] ?? "cliente") === "personal") ? "personal" : "cliente";
$paginaError = ($acceso === "personal") ? "personal.html?" : "Inicio.html?login=1&";

$usuario = trim($_POST["usuario"] ?? "");
$password = $_POST["password"] ?? "";

if ($usuario === "" || $password === "") {
    header("Location: ../html/" . $paginaError . "error=campos");
    exit;
}

$stmt = mysqli_prepare($conexion, "SELECT id_usuario, usuario, contrasena, rol FROM usuarios WHERE usuario = ? AND activo = 1 LIMIT 1");
mysqli_stmt_bind_param($stmt, "s", $usuario);
mysqli_stmt_execute($stmt);
$resultado = mysqli_stmt_get_result($stmt);

if ($resultado && $fila = mysqli_fetch_assoc($resultado)) {
    if (password_verify($password, $fila["contrasena"])) {
        $rol = strtolower(trim($fila["rol"]));
        $esPersonal = in_array($rol, ["admin", "administrador", "empleado", "almacen"], true);

        
        if (($acceso === "personal") !== $esPersonal) {
            header("Location: ../html/" . $paginaError . "error=rol");
            exit;
        }

        session_regenerate_id(true);
        $_SESSION["id_usuario"] = $fila["id_usuario"];
        $_SESSION["usuario"] = $fila["usuario"];
        $_SESSION["rol"] = $fila["rol"];

        if (in_array($rol, ["admin", "administrador"], true)) {
            header("Location: ../html/admin.html");
        } elseif ($esPersonal) {
            header("Location: ../html/formularios.html");
        } else {
            header("Location: ../html/catalogo.html");
        }
        exit;
    }
}

header("Location: ../html/" . $paginaError . "error=credenciales");
exit;