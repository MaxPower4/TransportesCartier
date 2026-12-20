<?php
// Formulario de contacto de Transportes Cartier.
// Recibe los datos del formulario de index.html y los envía por correo.

$destino   = 'cartiertransport@hotmail.es';
// Remitente: debe ser una dirección del propio dominio para que el correo no acabe en spam.
$remitente = 'web@transportescartier.com';

$esAjax = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;

function responder($ok, $error = '')
{
    global $esAjax;
    if ($esAjax) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array('ok' => $ok, 'error' => $error));
    } else {
        header('Content-Type: text/html; charset=utf-8');
        echo $ok
            ? '<p>Mensaje enviado correctamente. <a href="./">Volver a la web</a></p>'
            : '<p>El mensaje no se ha podido enviar. Llámanos al 973 50 16 39. <a href="./">Volver a la web</a></p>';
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    responder(false, 'metodo');
}

// Campo trampa: si un robot lo rellena, fingimos éxito y no enviamos nada.
if (!empty($_POST['web'])) {
    responder(true);
}

function limpiar($clave, $max = 200)
{
    $v = isset($_POST[$clave]) ? trim((string) $_POST[$clave]) : '';
    $v = str_replace(array("\r", "\n"), ' ', $v); // evita inyectar cabeceras
    return mb_substr($v, 0, $max);
}

$nombre   = limpiar('nombre', 100);
$email    = limpiar('email', 150);
$telefono = limpiar('telefono', 40);
$asunto   = limpiar('asunto', 150);
$mensaje  = isset($_POST['mensaje']) ? mb_substr(trim((string) $_POST['mensaje']), 0, 5000) : '';

if (empty($_POST['privacidad'])) {
    http_response_code(422);
    responder(false, 'privacidad');
}

if ($nombre === '' || $asunto === '' || $mensaje === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    responder(false, 'datos');
}

$cuerpo  = "Nuevo mensaje desde la web\n\n";
$cuerpo .= "Nombre: $nombre\n";
$cuerpo .= "Correo: $email\n";
$cuerpo .= "Teléfono: " . ($telefono !== '' ? $telefono : '-') . "\n";
$cuerpo .= "Asunto: $asunto\n";
$cuerpo .= "Acepta la política de privacidad: sí\n\n";
$cuerpo .= "Mensaje:\n$mensaje\n";

$cabeceras  = "From: Web Transportes Cartier <$remitente>\r\n";
$cabeceras .= "Reply-To: $nombre <$email>\r\n";
$cabeceras .= "MIME-Version: 1.0\r\n";
$cabeceras .= "Content-Type: text/plain; charset=UTF-8\r\n";

$tituloCorreo = '=?UTF-8?B?' . base64_encode('[Web] ' . $asunto) . '?=';

if (@mail($destino, $tituloCorreo, $cuerpo, $cabeceras)) {
    responder(true);
}

http_response_code(500);
responder(false, 'envio');
