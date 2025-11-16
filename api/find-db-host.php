<?php
/**
 * Database Host Finder - Helps identify correct database connection settings
 * Copy your cPanel database credentials to test different hosts
 */

$db_user = 'creaostq_arraid';
$db_pass = '5UVE1ms[T8pd';
$db_name = 'creaostq_arraid';

// Common host patterns for cPanel hosting
$hosts_to_try = [
    '127.0.0.1',
    'localhost',
    'localhost.localdomain',
    gethostname(),  // Server hostname
    $_SERVER['SERVER_ADDR'] ?? null,  // Server IP
    'db.createvia.org',
    'mysql.createvia.org',
    'createvia.org',
];

// Also try reading from environment or local config
if (file_exists('/etc/mysql/mysql.conf.d/mysqld.cnf')) {
    $hosts_to_try[] = 'local';
}

?>
<!DOCTYPE html>
<html>
<head>
    <title>Database Host Finder</title>
    <style>
        body { font-family: Arial; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        h1 { color: #333; }
        .test { margin: 15px 0; padding: 15px; border: 1px solid #ddd; border-radius: 4px; }
        .pass { background: #d4edda; border-color: #28a745; }
        .fail { background: #f8d7da; border-color: #dc3545; }
        .pending { background: #fff3cd; border-color: #ffc107; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; font-family: monospace; }
        .host { font-weight: bold; }
        .result { margin-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔍 Database Host Finder</h1>
        <p>Testing connection to database with different hosts...</p>
        
        <?php
        $found = false;
        $successful_host = null;

        foreach ($hosts_to_try as $host) {
            if (empty($host)) continue;
            
            echo "<div class='test pending'>";
            echo "<strong class='host'>Testing: " . htmlspecialchars($host) . "</strong><br>";
            
            try {
                $mysqli = new mysqli($host, $db_user, $db_pass, $db_name);
                
                if ($mysqli->connect_error) {
                    echo "<div class='result fail'>❌ Failed: " . htmlspecialchars($mysqli->connect_error) . "</div>";
                } else {
                    echo "<div class='result pass'>✅ SUCCESS! Connection established!</div>";
                    echo "<div style='background: #e7f5e7; padding: 10px; margin-top: 10px; border-radius: 4px;'>";
                    echo "<strong>Use this host in db-config.php:</strong><br>";
                    echo "<code>\$db_host = '" . htmlspecialchars($host) . "';</code><br><br>";
                    echo "<strong>Database Info:</strong><br>";
                    echo "Host: " . htmlspecialchars($host) . "<br>";
                    echo "User: " . htmlspecialchars($db_user) . "<br>";
                    echo "Database: " . htmlspecialchars($db_name) . "<br>";
                    echo "Server Version: " . htmlspecialchars($mysqli->server_info) . "<br>";
                    
                    // Test if tables exist
                    $result = $mysqli->query("SHOW TABLES");
                    $table_count = $result->num_rows;
                    echo "Tables in database: " . $table_count . "<br>";
                    
                    if ($table_count > 0) {
                        echo "<strong>Existing tables:</strong><br>";
                        while ($row = $result->fetch_row()) {
                            echo "- " . htmlspecialchars($row[0]) . "<br>";
                        }
                    } else {
                        echo "<em>No tables found. Run the SQL setup script first.</em><br>";
                    }
                    echo "</div>";
                    
                    $found = true;
                    $successful_host = $host;
                    $mysqli->close();
                }
            } catch (Exception $e) {
                echo "<div class='result fail'>❌ Error: " . htmlspecialchars($e->getMessage()) . "</div>";
            }
            
            echo "</div>";
            
            if ($found) break;
        }
        
        if (!$found) {
            echo "<div class='test fail'>";
            echo "<strong>❌ No suitable database host found!</strong><br>";
            echo "<p>Next steps:</p>";
            echo "<ol>";
            echo "<li>Log in to your cPanel</li>";
            echo "<li>Go to <strong>MySQL Databases</strong></li>";
            echo "<li>Look for the <strong>Database Host</strong> field (usually starts with your cPanel username)</li>";
            echo "<li>Add that host to the list above and try again</li>";
            echo "<li>Or check the error logs: /var/log/mysql/error.log</li>";
            echo "</ol>";
            echo "</div>";
        }
        ?>
    </div>
</body>
</html>
