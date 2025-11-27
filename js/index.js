// Variables globales y URL de la API


// url del endpoint de login
const API_L = './servidor/login.php';

// url del endpoint del carrito
const API_C = './servidor/carrito.php';


// Función de Log in

async function login(e) {
    e.preventDefault(); // Evita que el formulario haga el submit de forma tradicional

    // Obtiene los valores ingresados del input
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const loginStatus = document.getElementById('login-status');

    loginStatus.innerHTML = '<span class="text-info">Iniciando sesión...</span>';

    try {
        // Llamada al endpoint de login usando el método  fetch
        const res = await fetch(API_L, { 
            method: 'POST', 
            // enviar datos al php
            body: JSON.stringify({ 
                username: user, 
                password: pass 
            }) 
        });
        
        const data = await res.json(); // Cambiamos la respuesta a JSON

        if (data.success) {
            // Si el login es exitoso guardamos el token
            localStorage.setItem('token', data.token);
            // NOTA: Se asume que 'data.storeData' contiene los datos de tienda, incluyendo los productos.
            localStorage.setItem('datos_tienda', JSON.stringify(data.storeData)); 

            // Redirige al dashboard
            window.location.href = 'dashboard.html';
        } else {
            // Si falla el login, mostramos mensaje de error
            loginStatus.innerHTML = `<span class="text-danger">${data.message || 'Error en login. Verifica usuario y contraseña.'}</span>`;
        }
    } catch (error) {
        // Error de conexión con el servidor
        console.error("Error de conexión:", error);
        loginStatus.innerHTML = '<span class="text-danger">Error de conexión con el servidor.</span>';
    }
}


// Función del LOGOUT

function logout() {
    localStorage.clear(); // Borra todo el almacenamiento local (token, carrito, datos de tienda)
    window.location.href = 'login.html'; // Redirige al login
}

// Función para añadir productos al carrito

function addToCart(id) {
    // Obtiene los datos de la tienda desde localStorage
    const datosTienda = JSON.parse(localStorage.getItem('datos_tienda'));
    const producto = datosTienda.products.find(p => p.id === id); // Busca el producto por id

    if (!producto) return; // Si no existe el producto, salimos de ahí

    const carrito = JSON.parse(localStorage.getItem('carrito')) || []; // Carrito actual o vacío
    const index = carrito.findIndex(item => item.id === id);

    if (index > -1) {
        carrito[index].quantity += 1; // Si ya está en carrito, sumo la cantidad
    } else {
        // Si no está, agregamos 1
        carrito.push({ id: producto.id, name: producto.name, price: producto.price, quantity: 1 });
    }

    localStorage.setItem('carrito', JSON.stringify(carrito)); // Guardamos el carrito actualizado
    alert(`${producto.name} añadido al carrito.`); // Mensaje de confirmación
}


// Proceso de compra

async function checkout() {
    const carrito = JSON.parse(localStorage.getItem('carrito')); // Obtenemos carrito
    const token = localStorage.getItem('token'); // Obtenemos token
    const loginStatus = document.getElementById('login-status'); // Elemento para mostrar estado (opcional)

    if (!carrito || carrito.length === 0) return alert('Carrito vacío.');

    try {
        // Envio token a carrito
        const resp = await fetch(API_C, { method: 'POST', body: JSON.stringify({ token, cart: carrito }) });
        const data = await resp.json();
        
        if (data.success) {
            alert('¡Compra realizada con éxito! ' + data.message); 
            localStorage.removeItem('carrito'); // Limpiamos el carrito

            // Actualiza la vista del carrito 
            if (document.getElementById('cart-items')) {
                document.getElementById('cart-items').innerHTML = '<div class="alert alert-success">¡Compra finalizada con éxito! Tu carrito está vacío.</div>';
                document.getElementById('cart-summary').innerHTML = '';
            }
        } else {
            alert('Fallo de compra: ' + (data.message || 'Error desconocido.'));
        }
    } catch (e) {
        alert('Error al conectar con el API de carrito.');
    }
}

// NUEVA FUNCIÓN: Obtiene la ruta de la imagen según el nombre del producto
function getImagePath(productName) {
    // Aquí mapeamos el nombre del producto a un nombre de archivo de imagen
    // Es importante que los nombres coincidan con los archivos en la carpeta 'img/'
    const normalizedName = productName.toLowerCase();
    
    if (normalizedName.includes('ipad air')) return 'img/Ipad air.jpg';
    if (normalizedName.includes('nintendo switch 2')) return 'img/SW2.jpg';
    
    // CORRECCIÓN APLICADA AQUÍ: Se cambió 'Cortacésped.jpg' a 'Cortacesped.jpg' para coincidir con la captura.
    if (normalizedName.includes('terrenator')) return 'img/Cortacesped.jpg'; 
    
    // CORRECCIÓN MANTENIDA: Usamos 'alicate.jpg' como acordamos en la iteración anterior.
    if (normalizedName.includes('alicate')) return 'img/alicate.jpg'; 
    
    if (normalizedName.includes('nike air jordan 1 mid')) return 'img/jordans.jpg';
    
    return 'img/placeholder.png'; // Imagen por defecto si no se encuentra
}

// NUEVA FUNCIÓN: Renderiza (dibuja) los productos en el dashboard
function renderProducts() {
    // Obtenemos los datos de la tienda, incluyendo los productos
    const datosTienda = JSON.parse(localStorage.getItem('datos_tienda'));
    if (!datosTienda || !datosTienda.products) return;

    const featuredContainer = document.getElementById('featured-products');
    const allProductsContainer = document.getElementById('all-products-list');

    const featuredProducts = datosTienda.products.filter(p => p.is_featured);
    const regularProducts = datosTienda.products.filter(p => !p.is_featured);

    // Función auxiliar para generar el HTML de los productos
    const generateProductHTML = (products, title) => {
        let html = title ? `<h2>${title}</h2><div class="row">` : '<div class="row">';
        
        if (products.length === 0) {
             html += `<div class="col-12"><div class="alert alert-warning">No hay productos disponibles en esta sección.</div></div>`;
        } else {
             products.forEach(product => {
                const imagePath = getImagePath(product.name);
                html += `
                    <div class="col-lg-4 col-md-6 mb-4">
                        <div class="card product-card h-100">
                            <img src="${imagePath}" class="card-img-top" alt="${product.name}">
                            <div class="card-body d-flex flex-column">
                                <h5 class="card-title">${product.name}</h5>
                                <p class="card-text">${product.description.substring(0, 50)}...</p>
                                <h4 class="mt-auto mb-3 text-primary">$${product.price.toFixed(2)}</h4>
                                <a href="producto.html?id=${product.id}" class="btn btn-outline-primary mb-2">Ver Producto</a>
                                <button class="btn btn-primary" onclick="addToCart(${product.id})">
                                    <i class="fas fa-shopping-cart"></i> Añadir
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        html += '</div>';
        return html;
    };

    // Renderizar productos destacados
    featuredContainer.innerHTML = generateProductHTML(featuredProducts, 'Productos Destacados');

    // Renderizar el resto de productos
    allProductsContainer.innerHTML = generateProductHTML(regularProducts, 'Todos los Productos');
}


// Inicialización del carrito

document.addEventListener('DOMContentLoaded', () => {

    // Redirije al Login
    if (!window.location.pathname.includes('login.html') && !localStorage.getItem('token')) {
        window.location.href = 'login.html';
        return;
    }
    
    // agregamos listener
    if (document.getElementById('login-form')) {
        document.getElementById('login-form').addEventListener('submit', login);
    }
    
    // NUEVA LÍNEA: Si estamos en el dashboard, renderizamos los productos
    if (window.location.pathname.includes('dashboard.html')) {
        renderProducts();
    }
    
    // Hacemos funciones globales
    window.logout = logout;
    window.addToCart = addToCart;
    window.checkout = checkout;
    window.renderProducts = renderProducts; // Se hace global por si se necesita en otro lado
});