<?php
// Simulación del endpoint de Carrito para la validación de precios y token
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

$data = json_decode(file_get_contents("php://input"));

// 1. VALIDACIÓN DEL TOKEN
$tienda_data_json = file_get_contents('tienda.json');
$tienda_data = json_decode($tienda_data_json);
$valid_token = $tienda_data->token;
$received_token = $data->token ?? '';

if ($received_token !== $valid_token) {
    http_response_code(403); 
    echo json_encode(["success" => false, "message" => "Token de autenticación inválido"]);
    exit;
}

// 2. VALIDACIÓN DE PRECIOS
$client_cart = $data->cart ?? [];
$store_products = $tienda_data->products;
$prices_ok = true;

foreach ($client_cart as $cart_item) {
    $product_id = $cart_item->id;
    $client_price = $cart_item->price;
    $server_product = null;

    foreach ($store_products as $p) {
        if ($p->id == $product_id) {
            $server_product = $p;
            break;
        }
    }

    // Compara el precio enviado por el cliente con el precio original del servidor
    if (!$server_product || floatval($client_price) !== floatval($server_product->price)) {
        $prices_ok = false;
        break; 
    }
}

if ($prices_ok) {
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "message" => "¡Compra exitosa! Precios validados. El pedido ha sido procesado."
    ]);
} else {
    http_response_code(400); 
    echo json_encode(["success" => false, "message" => "Error: Se detectó manipulación en los precios del carrito."]);
}
?>