<?php
//Configuracion del endpoint de login

// Permite solicitudes desde culquier sitio
header("Access-Control-Allow-Origin: *");

// Respuesta en JSON
header("Content-Type: application/json; charset=UTF-8");

// Permite solo el método POST
header("Access-Control-Allow-Methods: POST");

// Obtiene los datos de cliente y los convierte en un objeto de PHP
$data = json_decode(file_get_contents("php://input"));

// Valores enviados por el cliente
$username = $data->username ?? '';
$password = $data->password ?? '';


// Validación del usuario

// Simulación de base de datos
$usuarios_json = file_get_contents('usuarios.json');
$usuarios = json_decode($usuarios_json, true); // true → convierte a arreglo asociativo

$authenticated = false;

// Recorro la lista de usuarios
foreach ($usuarios as $user) {
    if ($user['username'] === $username && $user['password'] === $password) {
        $authenticated = true;
        break; // Usuario válido encontrado
    }
}


//Repuesta según la validación

if ($authenticated) {

    // Si las credenciales son correctas se carga la tienda
    $tienda_data_json = file_get_contents('tienda.json');
    $tienda_data = json_decode($tienda_data_json);

    http_response_code(200); // Login hecho

    // Se envía el token  y datos de la tienda
    echo json_encode([
        "success" => true,
        "token" => $tienda_data->token,
        "storeData" => $tienda_data
    ]);

} else {

    // Si no son correctas las credenciales
    http_response_code(401); // No autorizado
    echo json_encode([
        "success" => false,
        "message" => "Credenciales incorrectas"
    ]);
}

?>
