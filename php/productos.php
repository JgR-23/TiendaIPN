<?php
require_once("config.php");
require_once("imagenes.php");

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


    

        // La imagen se guarda en img/ y en la BD queda "img/<archivo>"
    $imagen = "";

    if (
        isset($_FILES["imagen"]) &&
        $_FILES["imagen"]["error"] !== UPLOAD_ERR_NO_FILE
    ) {
        try {
            $imagen = guardarImagenProducto($_FILES["imagen"], $codigo, 5 * 1024 * 1024);
        } catch (RuntimeException $e) {
            responder(["error" => true, "mensaje" => $e->getMessage()], 400);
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

    try {
        mysqli_stmt_execute($stmt);
    } catch (mysqli_sql_exception $e) {
        borrarImagenProducto($imagen);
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
