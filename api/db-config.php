<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database configuration - direct connection (proven pattern)
$db_host = '127.0.0.1';
$db_user = 'creaostq_arraid';
$db_pass = '5UVE1ms[T8pd';
$db_name = 'creaostq_arraid';

// Create connection directly - this is the proven working pattern
$conn = @mysqli_connect($db_host, $db_user, $db_pass, $db_name);

if (!$conn) {
    $error = mysqli_connect_error() ?: 'Unknown connection error';
    error_log("[" . date('Y-m-d H:i:s') . "] Database Connection Failed: $error");
    http_response_code(500);
    die(json_encode([
        'error' => 'Database connection failed',
        'message' => $error,
        'debug' => [
            'host' => $db_host,
            'database' => $db_name,
            'timestamp' => date('Y-m-d H:i:s')
        ]
    ]));
}

// Set character set
mysqli_set_charset($conn, 'utf8mb4');

// Increase POST size for image uploads
ini_set('post_max_size', '50M');
ini_set('upload_max_filesize', '50M');
ini_set('max_input_time', 300);

// Error logging
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/errors.log');

// Set timezone
date_default_timezone_set('Africa/Casablanca');

// Error logging helper
function logError($message) {
    error_log("[" . date('Y-m-d H:i:s') . "] " . $message);
}
?>
