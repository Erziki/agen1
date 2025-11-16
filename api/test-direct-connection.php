<?php
/**
 * Direct Database Connection Tester
 * Use this to test different database hosts directly
 */

header('Content-Type: application/json');

$test_results = [];

// Test credentials from your hosting
$credentials = [
    'user' => 'creaostq_arraid',
    'pass' => '5UVE1ms[T8pd',
    'db' => 'creaostq_arraid'
];

// Common cPanel database hosts - ADD YOUR SPECIFIC HOST HERE
$hosts_to_test = [
    '127.0.0.1',
    'localhost',
    'localhost.localdomain',
    '192.168.1.1',              // Example: replace with your server IP
    gethostname(),
];

// READ THIS: Go to your cPanel → MySQL Databases section
// Find the "Database Host" field - it might look like:
// - "localhost"
// - "127.0.0.1" 
// - "192.168.xx.xx" (your server IP)
// - "mysql.createvia.org"
// Add it to the list above and test again

foreach ($hosts_to_test as $host) {
    if (empty($host)) continue;
    
    $test_result = [
        'host' => $host,
        'status' => 'pending'
    ];
    
    try {
        $mysqli = @new mysqli($host, $credentials['user'], $credentials['pass'], $credentials['db']);
        
        if ($mysqli->connect_errno) {
            $test_result['status'] = 'failed';
            $test_result['error'] = $mysqli->connect_error;
            $test_result['errno'] = $mysqli->connect_errno;
        } else {
            $test_result['status'] = 'success';
            $test_result['server_version'] = $mysqli->server_info;
            
            // Check if tables exist
            $tables = [];
            $result = $mysqli->query("SHOW TABLES");
            if ($result) {
                while ($row = $result->fetch_row()) {
                    $tables[] = $row[0];
                }
            }
            $test_result['tables'] = $tables;
            $test_result['table_count'] = count($tables);
            
            $mysqli->close();
        }
    } catch (Exception $e) {
        $test_result['status'] = 'error';
        $test_result['error'] = $e->getMessage();
    }
    
    $test_results[] = $test_result;
}

// Find successful connection
$successful = array_filter($test_results, fn($r) => $r['status'] === 'success');

$response = [
    'timestamp' => date('Y-m-d H:i:s'),
    'tests' => $test_results,
    'credentials_used' => $credentials,
    'successful_connection' => !empty($successful),
];

if (!empty($successful)) {
    $success = reset($successful);
    $response['next_step'] = 'Use host: ' . $success['host'] . ' in your db-config.php';
}

echo json_encode($response, JSON_PRETTY_PRINT);
?>
