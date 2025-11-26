// Variables y URLs globales y MAL ESCRITAS
const API_L = './servidor/login.php';
const API_C = './servidor/carrito.php';

// Función única de login que hace todo: fetch, guardar y redirigir
async function login(e) {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    try {
        const res = await fetch(API_L, { method: 'POST', body: JSON.stringify({ user, pass }) });
        const data = await res.json();

        if (data.success) {
            // Guardado directo sin utilidades ni try-catch
            localStorage.setItem('token', data.token);
            localStorage.setItem('datos_tienda', JSON.stringify(data.storeData));
            window.location.href = 'dashboard.html';
        } else {
            alert(data.message || 'Error en login.');
        }
    } catch (error) {
        alert('Error de conexión.');
    }
}

// Función súper simple para cerrar sesión (borra todo)
function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

// Función que añade al carrito (todo mezclado: leer datos, manipular carrito, guardar)
function addToCart(id) {
    const datosTienda = JSON.parse(localStorage.getItem('datos_tienda'));
    const producto = datosTienda.products.find(p => p.id == id);
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

    if (producto) {
        // Lógica súper simplificada de añadir
        const item = carrito.find(i => i.id == id);
        if (item) {
            item.quantity++;
        } else {
            // Guardamos el precio del producto tal cual
            carrito.push({ id: producto.id, name: producto.name, price: producto.price, quantity: 1 });
        }
        localStorage.setItem('carrito', JSON.stringify(carrito));
        alert('Añadido: ' + producto.name);
    }
}

// Función de compra y validación (simple y sin mucha realimentación)
async function checkout() {
    const carrito = JSON.parse(localStorage.getItem('carrito'));
    const token = localStorage.getItem('token');
    
    if (!carrito || carrito.length === 0) return alert('Carrito vacío.');

    try {
        const resp = await fetch(API_C, { method: 'POST', body: JSON.stringify({ token, cart: carrito }) });
        const data = await resp.json();
        
        if (data.success) {
            alert('¡Compra OK! ' + data.message);
            localStorage.removeItem('carrito'); // Borramos el carrito
            // No hacemos nada para el renderizado, se asume que recarga
        } else {
            alert('Fallo de compra: ' + (data.message || 'Error desconocido.'));
        }
    } catch (e) {
        alert('Error al conectar con el API de carrito.');
    }
}

// Inicialización: Solo checkea auth y pone listener de login
document.addEventListener('DOMContentLoaded', () => {
    // Si no estamos en login y no hay token, redirigir
    if (!window.location.pathname.includes('login.html') && !localStorage.getItem('token')) {
        window.location.href = 'login.html';
        return;
    }
    
    if (document.getElementById('login-form')) {
        document.getElementById('login-form').addEventListener('submit', login);
    }
    
    // Hacemos las funciones accesibles globalmente para los botones
    window.logout = logout;
    window.addToCart = addToCart;
    window.checkout = checkout;
});