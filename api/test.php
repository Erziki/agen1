<?php
// API Test File - Comprehensive connectivity test
// Access this file at: https://hospitality.createvia.org/api/test.php

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');

$response = [
    'status' => 'testing',
    'timestamp' => date('Y-m-d H:i:s'),
    'tests' => []
];

// Test 1: PHP Version
$response['tests']['php_version'] = [
    'name' => 'PHP Version',
    'value' => phpversion(),
    'status' => 'pass'
];

// Test 2: Config file exists
$config_file = __DIR__ . '/db-config.php';
$response['tests']['config_file'] = [
    'name' => 'Config File',
    'exists' => file_exists($config_file),
    'status' => file_exists($config_file) ? 'pass' : 'fail'
];

// Test 3: Database connection
try {
    require_once 'db-config.php';
    
    if ($conn && !mysqli_connect_error()) {
        $response['tests']['database_connection'] = [
            'name' => 'Database Connection',
            'status' => 'pass',
            'host' => DB_HOST,
            'database' => DB_NAME
        ];
        
        // Test 4: Check tables
        $tables = ['trips', 'bookings', 'messages', 'gallery_images'];
        $response['tests']['tables'] = [];
        
        foreach ($tables as $table) {
            $query = "SELECT COUNT(*) as count FROM $table";
            $result = mysqli_query($conn, $query);
            
            if ($result) {
                $row = mysqli_fetch_assoc($result);
                $response['tests']['tables'][$table] = [
                    'exists' => true,
                    'rows' => $row['count'],
                    'status' => 'pass'
                ];
            } else {
                $response['tests']['tables'][$table] = [
                    'exists' => false,
                    'error' => mysqli_error($conn),
                    'status' => 'fail'
                ];
            }
        }
        
        $trips_result = mysqli_query($conn, "SELECT * FROM trips LIMIT 1");
        $has_trips = mysqli_num_rows($trips_result) > 0;
        
        $response['tests']['sample_data'] = [
            'name' => 'Sample Data',
            'has_trips' => $has_trips,
            'status' => $has_trips ? 'pass' : 'warning'
        ];
        
        mysqli_close($conn);
    } else {
        $response['tests']['database_connection'] = [
            'name' => 'Database Connection',
            'status' => 'fail',
            'error' => mysqli_connect_error()
        ];
    }
    
    $response['status'] = 'complete';
} catch (Exception $e) {
    $response['status'] = 'error';
    $response['error'] = $e->getMessage();
}

// Summary
$failed_tests = 0;
$warning_tests = 0;
foreach ($response['tests'] as $test_name => $test) {
    if (is_array($test)) {
        if (isset($test['status']) && $test['status'] === 'fail') {
            $failed_tests++;
        } elseif (isset($test['status']) && $test['status'] === 'warning') {
            $warning_tests++;
        }
    }
}

$response['summary'] = [
    'total_tests' => count($response['tests']),
    'passed' => count($response['tests']) - $failed_tests - $warning_tests,
    'failed' => $failed_tests,
    'warnings' => $warning_tests,
    'overall' => $failed_tests === 0 ? ($warning_tests === 0 ? 'All tests passed! ✓' : 'All tests passed, but some have warnings.') : "Some tests failed - See details above"
];

echo json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
?>
