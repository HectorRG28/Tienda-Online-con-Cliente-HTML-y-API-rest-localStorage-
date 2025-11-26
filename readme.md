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

---

## Credenciales de Prueba

La autenticación se gestiona a través del archivo `servidor/usuarios.json`.
Usuario: user
Contraseña: pass

## Estructura del Proyecto
 `css/`  Contiene la estética del proyecto
 `js/`  Contiene el código JavaScript del cliente (`index.js`) con toda la lógica de la tienda (login, carrito, renderizado). 
 `servidor/`  Contiene los scripts de backend PHP y archivos de datos.
 `carrito.php` Lógica para procesar y validar pedidos del carrito. 
 `login.php` Script para manejar la autenticación del usuario. 
 `tienda.json` Datos estáticos de los productos y categorías de la tienda. 
  `usuarios.json` Datos de los usuarios y contraseñas para el login. 
 `*.html`Archivos de la interfaz de usuario (login, dashboard, carrito, etc.). 


## Tecnologías Utilizadas

* **Frontend:** HTML5, CSS3, JavaScript (Vanilla JS)
* **Backend:** PHP
* **Estilos:** [Si usas un framework como Bootstrap, menciónalo aquí]
* **Datos:** JSON


##  Solución de Errores Comunes

Si encuentras el error "**Error de conexión con el servidor**" al intentar iniciar sesión:

1.  **Verifica Apache/PHP:** Asegúrate de que el servidor web (Apache) esté **iniciado** y funcionando correctamente en tu entorno local.
2.  **Verifica la URL:** Confirma que estás accediendo a través de `http://localhost/...` y **no** abriendo los archivos HTML directamente desde el explorador de archivos.
3.  **Ruta de API:** Revisa que las rutas definidas en `js/index.js` sean correctas:
    ```javascript
    const API_URL = {
        LOGIN: './server/login.php', 
        // Asegúrate de que esta ruta relativa sea correcta.
    };
    ```


##  Autor

* **[Tu Nombre o Usuario de GitHub]** - ([Tu Enlace a GitHub o Red Social])