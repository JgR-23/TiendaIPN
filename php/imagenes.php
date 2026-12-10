<?php
// Funciones compartidas para las imágenes de productos.
// Convención: en la BD la columna `imagen` guarda la ruta relativa a la raíz
// del proyecto, por ejemplo "img/bata.jfif". El HTML le antepone "../".

const CARPETA_IMG = __DIR__ . '/../img';

function guardarImagenProducto(array $archivo, string $codigo, int $maxBytes = 2097152): string
{
    if (($archivo['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new RuntimeException('Debes seleccionar una imagen válida del producto.');
    }

    if ($archivo['size'] > $maxBytes) {
        throw new RuntimeException('La imagen no debe superar los ' . round($maxBytes / 1048576) . ' MB.');
    }

    // Revisa el contenido real del archivo, no solo la extensión (.jfif es JPEG)
    $info = @getimagesize($archivo['tmp_name']);
    $extensiones = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp'
    ];

    if (!$info || !isset($extensiones[$info['mime']])) {
        throw new RuntimeException('Formato no válido. Usa JPG, PNG o WebP.');
    }

    if (!is_dir(CARPETA_IMG) || !is_writable(CARPETA_IMG)) {
        throw new RuntimeException('El servidor no puede escribir en la carpeta img/. Revisa sus permisos.');
    }

    // Nombre único a partir del código para no sobrescribir otras imágenes
    $base = preg_replace('/[^a-z0-9-]/', '', strtolower($codigo));
    $nombreArchivo = $base . '_' . time() . '.' . $extensiones[$info['mime']];

    if (!move_uploaded_file($archivo['tmp_name'], CARPETA_IMG . '/' . $nombreArchivo)) {
        throw new RuntimeException('Error al guardar la imagen en img/.');
    }

    return 'img/' . $nombreArchivo;
}

// Borra una imagen guardada (por ejemplo, si después falló el INSERT)
function borrarImagenProducto(string $ruta): void
{
    $archivo = CARPETA_IMG . '/' . basename($ruta);
    if ($ruta !== '' && is_file($archivo)) {
        unlink($archivo);
    }
}

// Normaliza lo que viene de la BD a "img/<archivo>" (arregla registros viejos)
function rutaImagenPublica(?string $valor): string
{
    $valor = trim((string) $valor);

    if ($valor === '') {
        return '';
    }

    $valor = preg_replace('#^(\.\./|/)+#', '', $valor);

    return strpos($valor, '/') === false ? 'img/' . $valor : $valor;
}
