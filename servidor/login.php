<?php
// Simulación del endpoint de Login: devuelve el token y los datos de la tienda
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

$data = json_decode(file_get_contents("php://input"));
$username = $data->username ?? '';
$password = $data->password ?? '';

// Cargar usuarios para validación (en un entorno real sería una DB)
$usuarios_json = file_get_contents('usuarios.json');
$usuarios = json_decode($usuarios_json, true);

$authenticated = false;
foreach ($usuarios as $user) {
    if ($user['username'] === $username && $user['password'] === $password) {
        $authenticated = true;
        break;
    }
}

if ($authenticated) {
    // Éxito: devolver token y storeData
    $tienda_data_json = file_get_contents('tienda.json');
    $tienda_data = json_decode($tienda_data_json);
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "token" => $tienda_data->token,
        "storeData" => $tienda_data
    ]);
} else {
    // Error
    http_response_code(401); 
    echo json_encode(["success" => false, "message" => "Credenciales incorrectas"]);
}
?>