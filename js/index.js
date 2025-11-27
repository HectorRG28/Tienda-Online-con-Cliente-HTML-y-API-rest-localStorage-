// Variables y URLs globales
const API_L = './servidor/login.php';
const API_C = './servidor/carrito.php';

// Función única de login que hace todo: fetch, guardar y redirigir
async function login(e) {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const loginStatus = document.getElementById('login-status');

    loginStatus.innerHTML = '<span class="text-info">Iniciando sesión...</span>';

    try {
        const res = await fetch(API_L, { 
            method: 'POST', 
            // 🚨 CORRECCIÓN CRÍTICA: Se envían 'username' y 'password' para que PHP los reciba.
            body: JSON.stringify({ 
                username: user, 
                password: pass 
            }) 
        });
        
        const data = await res.json();

        if (data.success) {
            // Guardado directo sin utilidades ni try-catch
            localStorage.setItem('token', data.token);
            localStorage.setItem('datos_tienda', JSON.stringify(data.storeData));
            window.location.href = 'dashboard.html';
        } else {
            loginStatus.innerHTML = `<span class="text-danger">${data.message || 'Error en login. Verifica usuario y contraseña.'}</span>`;
            // alert(data.message || 'Error en login. Verifica usuario y contraseña.');
        }
    } catch (error) {
        console.error("Error de conexión:", error);
        loginStatus.innerHTML = '<span class="text-danger">Error de conexión con el servidor.</span>';
        // alert('Error de conexión.');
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
    const producto = datosTienda.products.find(p => p.id === id);

    if (!producto) return;

    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const index = carrito.findIndex(item => item.id === id);

    if (index > -1) {
        carrito[index].quantity += 1;
    } else {
        carrito.push({ id: producto.id, name: producto.name, price: producto.price, quantity: 1 });
    }

    localStorage.setItem('carrito', JSON.stringify(carrito));
    alert(`${producto.name} añadido al carrito.`);
    // Opcional: Recargar o actualizar solo la vista del carrito si estamos allí
}

// Función para simular el proceso de compra (Validación de precios con el Servidor)
async function checkout() {
    const carrito = JSON.parse(localStorage.getItem('carrito'));
    const token = localStorage.getItem('token');
    const loginStatus = document.getElementById('login-status'); // Usado en carrito para estatus

    if (!carrito || carrito.length === 0) return alert('Carrito vacío.');
    // if (loginStatus) loginStatus.innerHTML = '<span class="text-info">Procesando compra...</span>';

    try {
        const resp = await fetch(API_C, { method: 'POST', body: JSON.stringify({ token, cart: carrito }) });
        const data = await resp.json();
        
        if (data.success) {
            alert('¡Compra OK! ' + data.message);
            localStorage.removeItem('carrito'); // Borramos el carrito
            // Aquí deberías llamar a una función para re-renderizar el carrito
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
    
    // Hacemos las funciones accesibles globalmente si se necesitan en HTML (como logout y addToCart)
    window.logout = logout;
    window.addToCart = addToCart;
    window.checkout = checkout;
    
    // Aquí iría el código para renderizar el dashboard, carrito, etc. si lo tienes implementado
    // Por ejemplo:
    // if (window.location.pathname.includes('dashboard.html')) {
    //     renderDashboard();
    // }
});