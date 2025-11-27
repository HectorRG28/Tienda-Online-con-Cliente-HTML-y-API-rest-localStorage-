# Tienda Online con Cliente HTML, API REST y uso LocalStorage

Pequeño proyecto de e-commerce o tienda en línea desarrollado con **PHP** para el *backend* y **HTML/CSS/JavaScript** para el *frontend*. Este sistema simula un entorno de autenticación, visualización de productos, manejo de carrito de compras y procesamiento de pedidos.

---

## Instalación y Visualización del proyecto

Para ver este proyecto se necesita un servidor XAMPP o similar

### Requisitos Previos

-Servidor XAMPP
-Soporte para PHP superior a 7.0

### Pasos de Instalación

1.  **Para clonar/descargar este proyecto**
    *Copia la url del proyecto y copialo en la barra superior de visual studio code después de haber pulsado "git clone" en una ventana nueva, o directamente desde cmd con "git clone" y el link
2.  **Configurar en el Servidor Web:**
    * Copiar el contenido dentro del directorio de xampp/htdocs
3.  **Iniciar el Servidor:**
    pulsar en "Admin" para iniciarlo

4.  **Acceder a la Aplicación:**
    * sustituye "dashboard por el nombre de la carpeta y añade /index.html
    * El archivo `index.html` redirigirá automáticamente a `login.html`.

## Credenciales de Prueba
La autenticación del usario se comprueba a partir de usuarios.json
Usuario: Usuario
Contraseña: contraseña123

## Estructura del Proyecto
 `css/`  Contiene la estética del proyecto
 `js/`  Contiene la lógica del proyecto
 `servidor/` contiene los scripts del back
 `carrito.php` contiene los datos para almacenar el carrito
 `login.php` contiene la lógica para manejar los usarios
 `tienda.json` datos de la tienda online
  `usuarios.json` Datos de los usuario
 `*.html`Archivos de lo que ve el cliente


## Tecnologías Utilizadas

* **Frontend:** HTML, CSS, JavaScript
* **Backend:** PHP
* **Estilos:** Bootstrap5
* **Datos:** JSON


## Solución de Errores Comunes

Si encuentras el error "**Error de conexión con el servidor**" al intentar iniciar sesión:

1.  **Verifica Apache/PHP:** Asegúrate de que el servidor web (Apache) esté **iniciado** y funcionando correctamente en tu entorno local.
2.  **Verifica la URL:** Confirma que estás accediendo a través de `http://localhost/...` 
3.  **Ruta de API:** Revisa que las rutas definidas en `js/index.js` sean correctas:
    ```javascript
    const API_URL = {
        LOGIN: './server/login.php', 
    };
    ```


##  Autor

* HectorRG28 (Héctor Reca García)