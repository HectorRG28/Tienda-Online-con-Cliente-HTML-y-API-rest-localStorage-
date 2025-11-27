<?php
// Permite solicitudes desde cualquier origen
header("Access-Control-Allow-Origin: *");

// Indica que responderá con contenido JSON
header("Content-Type: application/json; charset=UTF-8");

// Solo aceta peticiones POST
header("Access-Control-Allow-Methods: POST");

// optienes los datos y lo convierte en un objeto PHP
$data = json_decode(file_get_contents("php://input"));

//VALIDAMOS EK TOKEN

// lee los datos de tienda.json
$tienda_data_json = file_get_contents('tienda.json');
$tienda_data = json_decode($tienda_data_json);

// Almacena el token válido en servidor
$valid_token = $tienda_data->token;

// Token enviado por el cliente
$received_token = $data->token ?? '';

// Si el token enviado no coincide con el token válido el acceso es denegado
if ($received_token !== $valid_token) {
    http_response_code(403); //Prohibido
    echo json_encode(["success" => false, "message" => "Token de autenticación inválido"]);
    exit; // Detiene la ejecución del script
}



// 2. Validación de precios del carrito

// Carrito de compra enviado por el cliente
$client_cart = $data->cart ?? [];

// Lista oficial de productos en el JSON
$store_products = $tienda_data->products;

// Variable que indica si los precios coinciden
$prices_ok = true;

// Recorre los elementos del carrito del cliente
foreach ($client_cart as $cart_item) {

    $product_id = $cart_item->id;       // ID del producto
    $client_price = $cart_item->price;  // Precio

    $server_product = null; // Producto real del servidor

    // Producto en la BD del servidor
    foreach ($store_products as $p) {
        if ($p->id == $product_id) {
            $server_product = $p;
            break;
        }
    }

    // Verifica si el producto existe y coincide el precio
    if (!$server_product || floatval($client_price) !== floatval($server_product->price)) {
        $prices_ok = false; //manipulación en el precio
        break;
    }
}


// Respuesta según la validación


if ($prices_ok) {
    // Si todo es correcto da el ok
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "message" => "¡Compra exitosa! Precios validados. El pedido ha sido procesado."
    ]);

} else {
    // Por si se detecta manipulación.
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Error: Se detectó manipulación en los precios del carrito."
    ]);
}

?>
