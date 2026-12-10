<?php
require_once("config.php");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder(["error" => true, "mensaje" => "Método no permitido."], 405);
}


$idUsuario = (int)($_SESSION["id_usuario"] ?? 0);
$rol = strtolower(trim($_SESSION["rol"] ?? ""));
if ($idUsuario <= 0 || in_array($rol, ["admin", "administrador", "empleado", "almacen"], true)) {
    responder(["error" => true, "mensaje" => "Inicia sesión como cliente para comprar."], 403);
}

$datos = json_decode(file_get_contents("php://input"), true);
$metodo = strtoupper(trim($datos["metodo_pago"] ?? ""));
$items = $datos["items"] ?? [];

if (
    !in_array($metodo, ["TARJETA", "EFECTIVO", "TRANSFERENCIA"], true) ||
    !is_array($items) || count($items) === 0
) {
    responder(["error" => true, "mensaje" => "Datos del pedido inválidos."], 400);
}

mysqli_begin_transaction($conexion);

try {
    $buscar = mysqli_prepare(
        $conexion,
        "SELECT id_producto, nombre, precio, existencia
         FROM productos WHERE nombre = ? AND activo = 1 FOR UPDATE"
    );
    $descontar = mysqli_prepare(
        $conexion,
        "UPDATE productos SET existencia = existencia - ? WHERE id_producto = ?"
    );

    $total = 0;
    $lineas = [];

    foreach ($items as $item) {
        $nombre = trim($item["nombre"] ?? "");
        $cantidad = filter_var($item["cantidad"] ?? null, FILTER_VALIDATE_INT);

        if ($nombre === "" || !$cantidad || $cantidad < 1 || $cantidad > 99) {
            throw new Exception("Producto o cantidad inválidos.");
        }

        mysqli_stmt_bind_param($buscar, "s", $nombre);
        mysqli_stmt_execute($buscar);
        $producto = mysqli_fetch_assoc(mysqli_stmt_get_result($buscar));

        if (!$producto) {
            throw new Exception("El producto «" . $nombre . "» ya no está disponible.");
        }
        if ((int)$producto["existencia"] < $cantidad) {
            throw new Exception("No hay suficientes existencias de «" . $producto["nombre"] .
                "» (quedan " . $producto["existencia"] . ").");
        }

        
        $idProducto = (int)$producto["id_producto"];
        mysqli_stmt_bind_param($descontar, "ii", $cantidad, $idProducto);
        mysqli_stmt_execute($descontar);

        $total += (float)$producto["precio"] * $cantidad;
        $lineas[] = [$producto["nombre"], (float)$producto["precio"], $cantidad];
    }

    $insertarPedido = mysqli_prepare(
        $conexion,
        "INSERT INTO pedidos_tienda (id_usuario, metodo_pago, total, estado)
         VALUES (?, ?, ?, 'PAGADO')"
    );
    mysqli_stmt_bind_param($insertarPedido, "isd", $idUsuario, $metodo, $total);
    mysqli_stmt_execute($insertarPedido);
    $idPedido = mysqli_insert_id($conexion);

    $insertarDetalle = mysqli_prepare(
        $conexion,
        "INSERT INTO detalle_pedido_tienda (id_pedido, producto, precio_unitario, cantidad)
         VALUES (?, ?, ?, ?)"
    );
    foreach ($lineas as $linea) {
        $nom = $linea[0]; $precio = $linea[1]; $cant = $linea[2];
        mysqli_stmt_bind_param($insertarDetalle, "isdi", $idPedido, $nom, $precio, $cant);
        mysqli_stmt_execute($insertarDetalle);
    }

    mysqli_commit($conexion);

    responder([
        "error" => false,
        "mensaje" => "Compra realizada correctamente.",
        "id_pedido" => $idPedido,
        "total" => round($total, 2)
    ]);

} catch (Throwable $e) {
    mysqli_rollback($conexion);
    $mensaje = ($e instanceof mysqli_sql_exception)
        ? "No se pudo registrar el pedido."
        : $e->getMessage();
    responder(["error" => true, "mensaje" => $mensaje], 400);
}