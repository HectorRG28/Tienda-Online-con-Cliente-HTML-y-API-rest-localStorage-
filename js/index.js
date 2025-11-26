// Constantes de LocalStorage
const STORAGE_KEYS = {
    TOKEN: 'authToken',
    STORE_DATA: 'storeData',
    CART: 'cart',
    RECENTLY_VIEWED: 'recentlyViewed'
};

// URL de la API (Asegúrate que estas rutas son correctas en tu servidor)
const API_URL = {
    LOGIN: './servidor/login.php',
    CART: './servidor/carrito.php'
};

// --- LocalStorage Utility Functions ---

/**
 * Guarda un objeto o valor en LocalStorage.
 */
function setLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error(`Error guardando ${key} en LocalStorage:`, e);
        return false;
    }
}

/**
 * Obtiene un objeto o valor de LocalStorage.
 */
function getLocalStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
        console.error(`Error leyendo ${key} de LocalStorage:`, e);
        return defaultValue;
    }
}

// --- Autenticación y Carga de Datos ---

function getAuthToken() {
    return getLocalStorage(STORAGE_KEYS.TOKEN);
}

function getStoreData() {
    return getLocalStorage(STORAGE_KEYS.STORE_DATA);
}

/**
 * Redirige al login si no hay token (en páginas protegidas).
 */
function checkAuthAndLoadStore() {
    if (window.location.pathname.includes('login.html')) {
        return; // No chequear auth en login
    }
    const token = getAuthToken();
    const storeData = getStoreData();
    
    // Si no hay token o datos, redirigir
    if (!token || !storeData) {
        window.location.href = 'login.html';
        return;
    }
}

/**
 * Cierra la sesión y limpia LocalStorage. 
 */
window.logout = function() {
    if (confirm("¿Está seguro que desea cerrar la sesión?")) {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.STORE_DATA);
        localStorage.removeItem(STORAGE_KEYS.CART);
        localStorage.removeItem(STORAGE_KEYS.RECENTLY_VIEWED);
        alert("Sesión cerrada. LocalStorage limpiado.");
        window.location.href = 'login.html';
    }
}

// --- Lógica de Login ---

/**
 * Maneja el envío del formulario de login.
 */
async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const loginStatus = document.getElementById('login-status');
    loginStatus.textContent = 'Iniciando sesión...';

    try {
        const response = await fetch(API_URL.LOGIN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            // Éxito: Guardar token y datos de la tienda en LocalStorage [cite: 169]
            setLocalStorage(STORAGE_KEYS.TOKEN, data.token);
            setLocalStorage(STORAGE_KEYS.STORE_DATA, data.storeData);

            loginStatus.className = 'alert alert-success mt-3';
            loginStatus.textContent = '¡Login exitoso! Redirigiendo al Dashboard...';
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            loginStatus.className = 'alert alert-danger mt-3';
            loginStatus.textContent = data.message;
        }

    } catch (error) {
        console.error('Error en la comunicación con el servidor:', error);
        loginStatus.className = 'alert alert-danger mt-3';
        loginStatus.textContent = 'Error de conexión con el servidor.';
    }
}

// --- Lógica de Productos Vistos Recientemente ---

/**
 * Añade un producto a la lista de vistos recientemente. [cite: 94]
 */
function addRecentlyViewed(product) {
    let viewed = getLocalStorage(STORAGE_KEYS.RECENTLY_VIEWED, []);
    viewed = viewed.filter(p => p.id !== product.id);
    viewed.unshift(product); 
    
    if (viewed.length > 5) {
        viewed = viewed.slice(0, 5);
    }
    setLocalStorage(STORAGE_KEYS.RECENTLY_VIEWED, viewed);
}

// --- Lógica del Carrito ---

function getCart() {
    return getLocalStorage(STORAGE_KEYS.CART, []);
}

/**
 * Añade un producto al carrito y lo guarda en LocalStorage. [cite: 119]
 */
window.addToCart = function(productId, quantity = 1) {
    const storeData = getStoreData();
    const product = storeData.products.find(p => p.id == productId);

    if (!product) return alert('Producto no encontrado.');

    let cart = getCart();
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        // Guardamos el precio del producto para la futura validación del servidor
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price, 
            quantity: quantity
        });
    }

    setLocalStorage(STORAGE_KEYS.CART, cart);
    alert(`"${product.name}" añadido al carrito.`);
    
    // Actualizar el DOM del carrito si es necesario
    if (document.getElementById('cart-items')) {
        renderCartPage();
    }
}

/**
 * Elimina un producto del carrito.
 */
window.removeFromCart = function(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id != productId);
    setLocalStorage(STORAGE_KEYS.CART, cart);
    renderCartPage();
}

/**
 * Envía el carrito al servidor para la validación de precios y la compra. [cite: 89, 180]
 */
window.processOrder = async function() {
    const cart = getCart();
    if (cart.length === 0) return alert("El carrito está vacío.");

    const token = getAuthToken();
    const statusDiv = document.getElementById('checkout-status');
    statusDiv.textContent = 'Procesando pedido y validando precios...';
    statusDiv.className = 'alert alert-info mt-3';

    try {
        const response = await fetch(API_URL.CART, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, cart })
        });

        const data = await response.json();
        
        if (data.success) {
            statusDiv.className = 'alert alert-success mt-3';
            statusDiv.textContent = data.message;
            
            // Vaciar el carrito después de la compra exitosa [cite: 91]
            setLocalStorage(STORAGE_KEYS.CART, []);
            setTimeout(renderCartPage, 1000); // Renderiza el carrito vacío
            
        } else {
            statusDiv.className = 'alert alert-danger mt-3';
            statusDiv.textContent = data.message;
        }

    } catch (error) {
        console.error('Error de comunicación con el servidor en la compra:', error);
        statusDiv.className = 'alert alert-danger mt-3';
        statusDiv.textContent = 'Error de conexión con el servidor al procesar la compra.';
    }
}

// --- Funciones de Renderizado ---

function renderDashboard() {
    const storeData = getStoreData();
    if (!storeData) return;

    // Renderizar Productos Destacados
    const featuredProducts = storeData.products.filter(p => p.is_featured);
    const featuredContainer = document.getElementById('featured-products');
    
    if (featuredContainer) {
        featuredContainer.innerHTML = '<h2>Productos Destacados</h2><hr><div class="row">';
        featuredProducts.forEach(product => {
            // Muestra productos y permite añadir al carrito o ver detalle [cite: 68, 76]
            featuredContainer.innerHTML += `
                <div class="col-md-4 mb-4">
                    <div class="card product-card h-100">
                        <img src="https://via.placeholder.com/400x200?text=${product.name.replace(/\s/g, '+')}" class="card-img-top" alt="${product.name}">
                        <div class="card-body">
                            <h5 class="card-title">${product.name}</h5>
                            <p class="card-text"><strong>${product.price.toFixed(2)} €</strong></p>
                            <a href="product.html?id=${product.id}" class="btn btn-sm btn-outline-info">Ver Detalle</a>
                            <button class="btn btn-sm btn-primary" onclick="addToCart(${product.id})">Añadir al Carrito</button>
                        </div>
                    </div>
                </div>
            `;
        });
        featuredContainer.innerHTML += '</div>';
    }

    // Mostrar Productos Vistos Recientemente
    const recentlyViewed = getLocalStorage(STORAGE_KEYS.RECENTLY_VIEWED, []);
    const viewedContainer = document.getElementById('recently-viewed');

    if (viewedContainer && recentlyViewed.length > 0) {
        viewedContainer.innerHTML = '<h2>Vistos Recientemente</h2><hr><div class="row">';
        recentlyViewed.forEach(product => {
             viewedContainer.innerHTML += `
                <div class="col-md-2 mb-4">
                    <div class="card product-card h-100">
                        <div class="card-body p-2">
                            <h6 class="card-title text-truncate">${product.name}</h6>
                            <a href="product.html?id=${product.id}" class="btn btn-sm btn-outline-dark w-100">Ver</a>
                        </div>
                    </div>
                </div>
            `;
        });
         viewedContainer.innerHTML += '</div>';
    }
}

function renderCategoriesPage() {
    const storeData = getStoreData();
    if (!storeData) return;

    const categoriesContainer = document.getElementById('categories-list');
    const productsContainer = document.getElementById('category-products');
    const urlParams = new URLSearchParams(window.location.search);
    const categoryId = urlParams.get('category');
    
    // Renderizar lista de categorías [cite: 79]
    categoriesContainer.innerHTML = '<h2>Categorías</h2><hr><div class="row">';
    storeData.categories.forEach(category => {
        categoriesContainer.innerHTML += `
            <div class="col-md-4 mb-3">
                <a href="categories.html?category=${category.id}" class="category-link">${category.name}</a>
            </div>
        `;
    });
    categoriesContainer.innerHTML += '</div>';

    // Renderizar productos de la categoría seleccionada [cite: 81, 82]
    if (categoryId && productsContainer) {
        const selectedCategory = storeData.categories.find(c => c.id == categoryId);
        const products = storeData.products.filter(p => p.id_categoria == categoryId);

        productsContainer.innerHTML = `<h3 class="mt-4">Productos en: ${selectedCategory ? selectedCategory.name : 'Categoría'}</h3><hr><div class="row">`;
        
        products.forEach(product => {
            productsContainer.innerHTML += `
                <div class="col-md-3 mb-4">
                    <div class="card product-card h-100">
                        <img src="https://via.placeholder.com/400x200?text=${product.name.replace(/\s/g, '+')}" class="card-img-top" alt="${product.name}">
                        <div class="card-body">
                            <h5 class="card-title">${product.name}</h5>
                            <p class="card-text"><strong>${product.price.toFixed(2)} €</strong></p>
                            <a href="product.html?id=${product.id}" class="btn btn-sm btn-outline-info">Ver Detalle</a>
                            <button class="btn btn-sm btn-primary" onclick="addToCart(${product.id})">Añadir al Carrito</button>
                        </div>
                    </div>
                </div>
            `;
        });
        productsContainer.innerHTML += '</div>';

    } else if (productsContainer) {
        productsContainer.innerHTML = '<p class="mt-4 alert alert-info">Seleccione una categoría para ver los productos.</p>';
    }
}

function renderProductPage() {
    const storeData = getStoreData();
    if (!storeData) return;

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    const productContainer = document.getElementById('product-detail');

    if (!productId || !productContainer) return;
    
    const product = storeData.products.find(p => p.id == productId);

    if (!product) return;

    // 1. Añadir a productos vistos recientemente [cite: 94]
    addRecentlyViewed(product); 
    
    // 2. Renderizar detalle del producto [cite: 84, 85, 86]
    const category = storeData.categories.find(c => c.id === product.id_categoria);

    productContainer.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <img src="https://via.placeholder.com/600x400?text=${product.name.replace(/\s/g, '+')}" class="img-fluid rounded" alt="${product.name}">
            </div>
            <div class="col-md-6">
                <h1>${product.name}</h1>
                <span class="badge bg-secondary mb-3">${category ? category.name : 'Sin Categoría'}</span>
                <p class="lead">${product.description}</p>
                <h2 class="text-primary">${product.price.toFixed(2)} €</h2>
                <hr>
                <div class="d-grid gap-2">
                    <button class="btn btn-lg btn-primary" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i> Añadir al Carrito
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderCartPage() {
    const cart = getCart();
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSummaryContainer = document.getElementById('cart-summary');
    
    if (!cartItemsContainer || !cartSummaryContainer) return;
    
    cartItemsContainer.innerHTML = '';
    
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="alert alert-info">El carrito de compras está vacío.</div>';
        cartSummaryContainer.innerHTML = '';
        return;
    }

    // Renderizar productos en el carrito [cite: 88]
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        cartItemsContainer.innerHTML += `
            <div class="row cart-item align-items-center">
                <div class="col-2">
                    <img src="https://via.placeholder.com/50?text=${item.name.slice(0, 1)}" class="img-fluid rounded" alt="${item.name}">
                </div>
                <div class="col-4">
                    <h6><a href="product.html?id=${item.id}">${item.name}</a></h6>
                </div>
                <div class="col-2 text-center">
                    ${item.quantity} x ${item.price.toFixed(2)} €
                </div>
                <div class="col-2 text-end">
                    <strong>${subtotal.toFixed(2)} €</strong>
                </div>
                <div class="col-2 text-end">
                    <button class="btn btn-sm btn-danger" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });

    // Renderizar resumen del carrito y botón de compra [cite: 130]
    cartSummaryContainer.innerHTML = `
        <div class="card">
            <div class="card-body">
                <h5 class="card-title">Resumen del Pedido</h5>
                <hr>
                <p class="d-flex justify-content-between">Subtotal: <span>${total.toFixed(2)} €</span></p>
                <p class="d-flex justify-content-between fw-bold">Total: <span class="text-primary fs-4">${total.toFixed(2)} €</span></p>
                <div class="d-grid gap-2">
                    <button class="btn btn-success btn-lg" onclick="processOrder()">
                        Finalizar Compra
                    </button>
                </div>
                <div id="checkout-status"></div>
            </div>
        </div>
    `;
    
    // Mostrar productos vistos recientemente en el carrito [cite: 95]
    const recentlyViewed = getLocalStorage(STORAGE_KEYS.RECENTLY_VIEWED, []);
    const viewedContainer = document.getElementById('recently-viewed-cart');

    if (viewedContainer && recentlyViewed.length > 0) {
        viewedContainer.innerHTML = '<h5 class="mt-4">Quizá te interese...</h5><hr><div class="row">';
        recentlyViewed.forEach(product => {
             viewedContainer.innerHTML += `
                <div class="col-md-4 mb-4">
                    <div class="card h-100">
                        <div class="card-body p-2">
                            <h6 class="card-title text-truncate">${product.name}</h6>
                            <a href="product.html?id=${product.id}" class="btn btn-sm btn-outline-dark w-100">Ver</a>
                        </div>
                    </div>
                </div>
            `;
        });
         viewedContainer.innerHTML += '</div>';
    }
}

// --- Inicialización ---

document.addEventListener('DOMContentLoaded', () => {
    // Redirección de index.html a login.html
    const pathname = window.location.pathname;
    if (pathname === '/' || pathname.endsWith('index.html')) {
        window.location.href = 'login.html';
        return;
    }
    
    // Comprueba autenticación y carga datos de tienda desde LocalStorage
    checkAuthAndLoadStore();
    
    // Inicialización del listener del formulario de login
    if (pathname.endsWith('login.html')) {
        const form = document.getElementById('login-form');
        if (form) {
            form.addEventListener('submit', handleLogin);
        }
    }
    
    // Inicialización del renderizado de la tienda
    if (pathname.endsWith('dashboard.html')) {
        renderDashboard();
    } else if (pathname.endsWith('categories.html')) {
        renderCategoriesPage();
    } else if (pathname.endsWith('product.html')) {
        renderProductPage();
    } else if (pathname.endsWith('cart.html')) {
        renderCartPage();
    }
});