-- MariaDB dump 10.19-11.4.13-MariaDB, for Linux (x86_64)
--
-- Host: localhost    Database: tienda_inventario
-- ------------------------------------------------------
-- Server version	11.4.13-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Current Database: `tienda_inventario`
--

/*!40000 DROP DATABASE IF EXISTS `tienda_inventario`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `tienda_inventario` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `tienda_inventario`;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id_categoria` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) NOT NULL,
  PRIMARY KEY (`id_categoria`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES
(3,'Accesorios'),
(2,'Papelería'),
(1,'Ropa');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detalle_pedido_tienda`
--

DROP TABLE IF EXISTS `detalle_pedido_tienda`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `detalle_pedido_tienda` (
  `id_detalle` int(11) NOT NULL AUTO_INCREMENT,
  `id_pedido` int(11) NOT NULL,
  `producto` varchar(150) NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL,
  `cantidad` int(11) NOT NULL,
  PRIMARY KEY (`id_detalle`),
  KEY `fk_detalle_pedido` (`id_pedido`),
  CONSTRAINT `fk_detalle_pedido` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos_tienda` (`id_pedido`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detalle_pedido_tienda`
--

LOCK TABLES `detalle_pedido_tienda` WRITE;
/*!40000 ALTER TABLE `detalle_pedido_tienda` DISABLE KEYS */;
INSERT INTO `detalle_pedido_tienda` VALUES
(1,1,'Bata de laboratorio',500.00,1),
(2,2,'Bata de laboratorio',500.00,1),
(3,3,'Sudadera',550.00,2),
(4,3,'Libreta',200.00,2);
/*!40000 ALTER TABLE `detalle_pedido_tienda` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ofertas`
--

DROP TABLE IF EXISTS `ofertas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ofertas` (
  `id_oferta` int(11) NOT NULL AUTO_INCREMENT,
  `id_producto` int(11) NOT NULL,
  `descuento` tinyint(3) unsigned NOT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT 1,
  `creada_en` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_oferta`),
  KEY `fk_ofertas_producto` (`id_producto`),
  CONSTRAINT `fk_ofertas_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_descuento` CHECK (`descuento` between 1 and 99)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ofertas`
--

LOCK TABLES `ofertas` WRITE;
/*!40000 ALTER TABLE `ofertas` DISABLE KEYS */;
INSERT INTO `ofertas` VALUES
(1,1,20,1,'2026-12-05 03:03:23'),
(2,3,10,1,'2026-12-05 03:03:23'),
(3,4,15,1,'2026-12-05 03:03:23'),
(4,14,10,1,'2026-12-05 03:03:23'),
(10,2,50,1,'2026-12-10 07:44:18');
/*!40000 ALTER TABLE `ofertas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedidos_tienda`
--

DROP TABLE IF EXISTS `pedidos_tienda`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `pedidos_tienda` (
  `id_pedido` int(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` int(11) NOT NULL,
  `metodo_pago` varchar(30) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `estado` varchar(30) NOT NULL DEFAULT 'PAGADO',
  `fecha_pedido` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_pedido`),
  KEY `fk_pedidos_usuario` (`id_usuario`),
  CONSTRAINT `fk_pedidos_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedidos_tienda`
--

LOCK TABLES `pedidos_tienda` WRITE;
/*!40000 ALTER TABLE `pedidos_tienda` DISABLE KEYS */;
INSERT INTO `pedidos_tienda` VALUES
(1,4,'TARJETA',500.00,'PAGADO','2026-12-10 05:37:05'),
(2,4,'EFECTIVO',500.00,'PAGADO','2026-12-10 05:38:55'),
(3,4,'TRANSFERENCIA',1500.00,'PAGADO','2026-12-10 05:39:47');
/*!40000 ALTER TABLE `pedidos_tienda` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id_producto` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(30) NOT NULL,
  `id_categoria` int(11) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `existencia` int(11) NOT NULL DEFAULT 0,
  `descripcion` text NOT NULL,
  `tallas` varchar(100) DEFAULT NULL,
  `colores` varchar(100) DEFAULT NULL,
  `imagen` varchar(255) NOT NULL,
  `creado_en` timestamp NULL DEFAULT current_timestamp(),
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_producto`),
  UNIQUE KEY `codigo` (`codigo`),
  KEY `fk_productos_categoria` (`id_categoria`),
  CONSTRAINT `fk_productos_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES
(1,'ROP-001',1,'Bata de laboratorio',500.00,10,'Bata de laboratorio con diseño clásico, confeccionada con tela resistente y cómoda.\nIdeal para prácticas escolares y actividades de laboratorio.\nCuenta con botones frontales, bolsillos.','CH, M, G, EG.','Blanco y Guinda.','img/bata.jfif','2026-12-05 02:50:23',1),
(2,'ROP-002',1,'Gorra',160.00,2,'Gorra casual con bordado del escudo del IPN en la parte frontal.\nCuenta con visera curva y ajuste posterior para adaptarse cómodamente a diferentes tamaños de cabeza.','Unitalla.','Negro, Blanco y Guinda.','img/gorra.jfif','2026-12-05 02:50:23',1),
(3,'ROP-003',1,'Chamarra',1400.00,8,'Chamarra universitaria con diseño moderno y detalles representativos del IPN.\nFabricada con materiales resistentes, ideal para protegerse del frío y mostrar el orgullo politécnico.','CH, M, G, EG.','Negro, Gris y Guinda.','img/chamarra.jfif','2026-12-05 02:50:23',1),
(4,'ROP-004',1,'Sudadera',550.00,13,'Sudadera cómoda de estilo universitario, elaborada con tela suave y cálida.\nIncluye capucha, bolsa frontal y diseño con el logotipo del IPN.\nPerfecta para uso diario.','CH, M, G, EG.','Negro, Gris, Blanco y Guinda.','img/sudadera.jfif','2026-12-05 02:50:23',1),
(5,'ROP-005',1,'Playera',270.00,20,'Playera universitaria de algodón, ligera y transpirable, con bordado.\nIdeal para clases, eventos escolares y actividades cotidianas.','CH, M, G, EG.','Negro, Gris, Blanco y Guinda.','img/playera.jfif','2026-12-05 02:50:23',1),
(6,'ROP-006',1,'Chaleco',1100.00,8,'Chaleco universitario ligero y práctico, con diseño institucional y bolsillos funcionales.\nIdeal para complementar cualquier atuendo y representar al IPN en diferentes actividades.','CH, M, G, EG.','Negro, Gris y Guinda.','img/chaleco.jfif','2026-12-05 02:50:23',1),
(7,'PAP-001',2,'Libreta',200.00,16,'Libreta escolar con diseño del IPN, ideal para tomar apuntes, realizar actividades y organizar información.\nCuenta con hojas de gran gramaje y portada resistente.\n\n# Hojas: 100 y 200 hojas.\nTipo: Cuadro chico, Cuadro grande, Rayado, Blanco.',NULL,NULL,'img/libreta.jfif','2026-12-05 02:50:23',1),
(8,'PAP-002',2,'Carpeta',250.00,10,'Carpeta escolar con diseño del IPN, fabricada con material resistente para guardar, organizar y transportar documentos, tareas y trabajos.\nIdeal para mantener tus apuntes protegidos.',NULL,'Guinda, Negro y Blanco.','img/carpeta.jpg','2026-12-05 02:50:23',1),
(9,'PAP-003',2,'Mochila',900.00,7,'Mochila universitaria espaciosa y resistente, diseñada para transportar libros, libretas, dispositivos electrónicos y otros materiales escolares.\nCuenta con compartimentos organizadores y correas ajustables.',NULL,'Guinda y Negro.','img/mochila.jpg','2026-12-05 02:50:23',1),
(10,'PAP-004',2,'Pos-it',70.00,25,'Kit de Notas adhesivas, ideales para organizar pendientes, marcar páginas, escribir recordatorios y destacar información importante.\n\nNota: 8 colores diferentes, 40 por cada color.',NULL,NULL,'img/pos-it.jfif','2026-12-05 02:50:23',1),
(11,'ACC-001',3,'Cartera',250.00,1,'Cartera compacta y funcional.\nCuenta con compartimentos para guardar billetes, tarjetas e identificaciones, combinando practicidad y estilo.',NULL,'Café y Negro.','img/cartera.jfif','2026-12-05 02:50:23',1),
(12,'ACC-002',3,'Pin',35.00,30,'Pin metálico coleccionable con diseños del escudo.\nCuenta con broche de seguridad para colocarlo en mochilas, chamarras, gorras o accesorios.',NULL,'Dorado, Plateado, Negro y Blanco.','img/pin.jfif','2026-12-05 02:50:23',1),
(13,'ACC-003',3,'Termo',500.00,1,'Termo de acero inoxidable, ideal para transportar bebidas frías o calientes.\nCuenta con tapa hermética y estructura resistente para acompañarte durante tus actividades escolares.',NULL,'Personalizable.','img/termo.jfif','2026-12-05 02:50:23',1),
(14,'ACC-004',3,'Taza',220.00,14,'Taza de cerámica con diseño exclusivo del IPN, perfecta para disfrutar café, té o cualquier bebida.\nCuenta con asa ergonómica y estampado institucional, ideal para uso personal o como recuerdo.',NULL,'Personalizable.','img/taza.jfif','2026-12-05 02:50:23',1),
(15,'ACC-005',3,'Peluche',470.00,30,'Peluche de la mascota oficial del Instituto Politécnico Nacional, el emblemático Burro Blanco.\nElaborado con materiales suaves y agradables al tacto, cuenta con vestimenta representativa del IPN.\nIdeal como recuerdo, regalo o artículo de colección para la comunidad politécnica.',NULL,NULL,'img/peluche.jfif','2026-12-05 02:50:23',1);
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL AUTO_INCREMENT,
  `usuario` varchar(50) NOT NULL,
  `correo` varchar(150) DEFAULT NULL,
  `contrasena` varchar(255) NOT NULL,
  `rol` enum('administrador','admin','empleado','almacen','cliente') NOT NULL DEFAULT 'cliente',
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `usuario` (`usuario`),
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES
(1,'admin','admin@ipn.mx','$2y$12$6FjTTZg9OQ2Bab1PoChwR.1jP/BNlFstw/vmlK5Y3pBz2jCL9Rd/m','administrador',1,'2026-12-10 05:27:38'),
(2,'empleado','empleado@ipn.mx','$2y$12$2v4FDtuZ2J6Zssxv.het2ubrDo2SYQqW.tV8gGy8SAXylK.eR11mO','empleado',1,'2026-12-10 05:27:39'),
(3,'cliente','cliente@ipn.mx','$2y$12$TXwAXXATUBkKmOxNOPTYVuwEVvPGVum7j9azm8MhXY3QxurJ0YWpa','cliente',1,'2026-12-10 05:27:39'),
(4,'jesus','jesus@gmail.com','$2y$12$VcNm70U.QTmDI8U8ZT2vHuhYaZP1rAOZHasF0BsFO793W9Nus0rCW','cliente',1,'2026-12-10 05:28:06');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed
