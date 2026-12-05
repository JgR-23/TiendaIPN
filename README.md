# Sistema de Inventario y Catálogo — Tienda IPN

Aplicación web para la gestión de inventario, catálogo público, productos con baja existencia y administración de ofertas, desarrollada con HTML, CSS, JavaScript, Bootstrap, PHP y MySQL/MariaDB.

---

## Requisitos previos

* **XAMPP** instalado en Windows (incluye Apache, PHP y MySQL/MariaDB).
* **Git** (opcional, si clonas el repositorio desde consola) o descarga directa en `.zip` desde GitHub.

---

## Instalación y puesta en marcha con XAMPP

### 1. Colocar el proyecto en `htdocs`

**Opción A — Con Git (recomendado):**
Abre una terminal (Git Bash, PowerShell o CMD) y ejecuta:

```bash
cd C:\xampp\htdocs
git clone <URL-DEL-REPOSITORIO>
```

**Opción B — Descargando el `.zip`:**
1. En GitHub haz clic en **Code → Download ZIP**.
2. Descomprime la carpeta dentro de `C:\xampp\htdocs\`.
3. Asegúrate de que los archivos del proyecto queden directo dentro de `C:\xampp\htdocs\<nombre-carpeta>\` (no una carpeta repetida dentro de otra).

---

### 2. Iniciar Apache y MySQL en XAMPP

1. Abre **XAMPP Control Panel**.
2. Haz clic en **Start** en **Apache** y en **MySQL**.
3. Verifica que ambos módulos se pongan en color **verde** y muestren sus puertos activos (`80/443` y `3306`).

---

### 3. Importar la base de datos en phpMyAdmin

1. Abre tu navegador y entra a:
   `http://localhost/phpmyadmin`
2. Desde la **pantalla principal** (sin entrar a ninguna base de datos), haz clic en la pestaña **Importar** en el menú superior.
3. Haz clic en **Seleccionar archivo** y busca:
   `C:\xampp\htdocs\<nombre-carpeta>\database\tienda_inventario.sql`
4. Baja hasta el final de la página y haz clic en **Importar** (o **Continuar**).
5. Confirma que aparezca el aviso verde de importación exitosa y que en el menú izquierdo se muestre la base de datos **`tienda_inventario`** con las tablas `categorias`, `ofertas`, `productos` y `usuarios`.

> **Nota:** Si tu instalación de XAMPP tiene una contraseña personalizada para `root` o usa un puerto distinto al `3306`, actualiza únicamente esas variables en `php/conexion.php` sin subir ese cambio local a Git.

---

### 4. Abrir y probar el sistema

> **Importante:** Abre siempre las páginas mediante `http://localhost/...`. **No** abras los archivos `.html` dando doble clic desde el Explorador de Windows (`file:///...`), ya que las peticiones a PHP no funcionarán.

Entra a estas rutas en tu navegador (cambiando `<nombre-carpeta>` por el nombre exacto de la carpeta en `htdocs`):

| Pantalla | URL en XAMPP | Qué probar |
|---|---|---|
| **Inicio** | `http://localhost/<nombre-carpeta>/html/Inicio.html` | Carrusel de ofertas activas y tarjetas de productos con existencias bajas (1 a 5 unidades). |
| **Catálogo** | `http://localhost/<nombre-carpeta>/html/catalogo.html` | Productos agrupados por categoría, precios con descuento y botón **Más Info** (descripción, tallas y colores, sin mostrar existencias). |
| **Formularios** | `http://localhost/<nombre-carpeta>/html/formularios.html` | Alta de nuevos productos con imagen y asignación de descuentos por código. |

---

## Pruebas rápidas recomendadas

1. **Verificar conexión con la base de datos:**
   Abre `http://localhost/<nombre-carpeta>/php/obtener_catalogo.php`. Si muestra texto JSON con las categorías y productos, PHP y MySQL están conectados correctamente.
2. **Probar alta de producto:**
   En `formularios.html` llena el **Formulario 1** con un código nuevo y una imagen (`.jpg`, `.png` o `.webp` menor a 2 MB). Recarga `catalogo.html` y confirma que el producto aparece automáticamente en su categoría.
3. **Probar asignación de oferta:**
   En el **Formulario 2**, elige un producto y asigna un porcentaje de descuento. Recarga `catalogo.html` (debe mostrar el precio tachado con la etiqueta de descuento) e `Inicio.html` (debe aparecer en el carrusel).

---

## Cómo actualizar el proyecto cuando haya cambios en GitHub

1. En `C:\xampp\htdocs\<nombre-carpeta>`, descarga los cambios:
   ```bash
   git pull
   ```
2. Si hubo cambios en `database/tienda_inventario.sql`, repite el **Paso 3** en phpMyAdmin. El script incluye `DROP DATABASE` y `CREATE DATABASE`, por lo que actualizará las tablas y datos automáticamente.

---

## Solución de problemas frecuentes

* **Aparece "Error al cargar el catálogo / los productos" o no carga ningún producto:**
  Verifica que la URL empiece con `http://localhost/...` y no con `file:///...`, y que **Apache** y **MySQL** sigan en verde en XAMPP.
* **Error `Unknown database 'tienda_inventario'`:**
  Falta importar `database/tienda_inventario.sql` en phpMyAdmin (Paso 3).
* **Error `Access denied for user 'root'`:**
  Tu MySQL local en XAMPP tiene contraseña configurada o el servicio corre en otro puerto; revisa `php/conexion.php`.
* **No se ven los cambios después de hacer `git pull`:**
  Recarga la página limpiando caché con `Ctrl + F5`.
