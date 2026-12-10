<?php
require_once("config.php");

verificarAdmin();

$metodo = $_SERVER["REQUEST_METHOD"];

if ($metodo === "GET") {

    $sql = "SELECT
                p.id_producto,
                p.codigo,
                p.nombre,
                p.id_categoria,
                c.nombre AS categoria,
                p.precio,
                p.existencia,
                p.descripcion,
                p.tallas,
                p.colores,
                p.imagen
            FROM productos p
            LEFT JOIN categorias c
            ON p.id_categoria = c.id_categoria
            ORDER BY p.id_producto DESC";

    $resultado = mysqli_query($conexion, $sql);

    if (!$resultado) {
        responder(["error" => true, "mensaje" => "Error al consultar productos."], 500);
    }

    $productos = [];

    while ($fila = mysqli_fetch_assoc($resultado)) {
        $productos[] = $fila;
    }

    responder([
        "productos" => $productos
    ]);
}


if ($metodo === "POST") {

    $codigo = trim($_POST["codigo"] ?? "");
    $nombre = trim($_POST["nombre"] ?? "");
    $categoria = (int)($_POST["id_categoria"] ?? 0);
    $precio = (float)($_POST["precio"] ?? 0);
    $existencia = filter_var(
        $_POST["existencia"] ?? null,
        FILTER_VALIDATE_INT
    );
    $descripcion = trim($_POST["descripcion"] ?? "");
    $tallas = trim($_POST["tallas"] ?? "");
    $colores = trim($_POST["colores"] ?? "");

    if (
        $codigo === "" ||
        $nombre === "" ||
        $categoria <= 0 ||
        $precio <= 0 ||
        $existencia === false ||
        $existencia < 0
    ) {
        responder([
            "error" => true,
            "mensaje" => "Verifica los datos obligatorios del producto."
        ], 400);
    }


    

    $imagen = "";

    if (
        isset($_FILES["imagen"]) &&
        $_FILES["imagen"]["error"] !== UPLOAD_ERR_NO_FILE
    ) {

        if ($_FILES["imagen"]["error"] !== UPLOAD_ERR_OK) {
            responder(["error" => true, "mensaje" => "Error al subir imagen."], 400);
        }

        if ($_FILES["imagen"]["size"] > 5 * 1024 * 1024) {
            responder(["error" => true, "mensaje" => "La imagen supera los 5 MB."], 400);
        }

        $tiposPermitidos = [
            "image/jpeg" => "jpg",
            "image/png" => "png",
            "image/webp" => "webp"
        ];

        $mime = mime_content_type($_FILES["imagen"]["tmp_name"]);

        if (!isset($tiposPermitidos[$mime])) {
            responder(["error" => true, "mensaje" => "Formato de imagen no permitido."], 400);
        }

        $carpeta = "../img/productos/";

        if (!is_dir($carpeta)) {
            mkdir($carpeta, 0755, true);
        }

        $imagen = bin2hex(random_bytes(16)) . "." . $tiposPermitidos[$mime];

        if (!move_uploaded_file(
            $_FILES["imagen"]["tmp_name"],
            $carpeta . $imagen
        )) {
            responder(["error" => true, "mensaje" => "No se pudo guardar la imagen."], 500);
        }
    }


    

    $sql = "INSERT INTO productos
            (codigo, nombre, id_categoria, precio,
             existencia, descripcion, tallas, colores, imagen)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conexion, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ssidissss",
        $codigo,
        $nombre,
        $categoria,
        $precio,
        $existencia,
        $descripcion,
        $tallas,
        $colores,
        $imagen
    );

    if (!mysqli_stmt_execute($stmt)) {

        responder([
            "error" => true,
            "mensaje" => "No se pudo registrar el producto. Comprueba que el código no esté repetido."
        ], 400);
    }

    responder([
        "error" => false,
        "mensaje" => "Producto registrado correctamente.",
        "id_producto" => mysqli_insert_id($conexion)
    ], 201);
}


responder(["error" => true, "mensaje" => "Método no permitido."], 405);
?>
