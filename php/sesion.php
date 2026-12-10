 <?php
require_once("config.php");


verificarAdmin();


$usuario = $_SESSION["nombre_usuario"] ?? "";


if ($usuario === "" && isset($_SESSION["usuario"])) {

    if (is_array($_SESSION["usuario"])) {
        $usuario = $_SESSION["usuario"]["nombre"]
            ?? $_SESSION["usuario"]["usuario"]
            ?? "";
    } else {
        $usuario = $_SESSION["usuario"];
    }
}

if ($usuario === "") {
    responder([
        "error" => true,
        "mensaje" => "No se encontró el nombre del administrador."
    ], 401);
}

responder([
    "error" => false,
    "usuario" => $usuario
]); 
?> 
