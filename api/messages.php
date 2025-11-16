<?php
// CORS Headers - MUST BE FIRST
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db-config.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            getAllMessages();
            break;

        case 'POST':
            createMessage();
            break;

        case 'DELETE':
            deleteMessage();
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    logError("Messages API Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}

// GET all messages
function getAllMessages() {
    global $conn;
    
    try {
        $query = "SELECT * FROM messages ORDER BY createdAt DESC";
        $result = $conn->query($query);
        
        $messages = [];
        while ($row = $result->fetch_assoc()) {
            $messages[] = $row;
        }
        
        http_response_code(200);
        echo json_encode($messages);
    } catch (Exception $e) {
        logError("getAllMessages Error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// CREATE new message
function createMessage() {
    global $conn;
    
    try {
        $input = file_get_contents('php://input');
        logError("createMessage received: " . $input);
        
        $data = json_decode($input, true);
        
        // Validate required fields
        if (empty($data['fullName']) || empty($data['email']) || empty($data['subject']) || empty($data['message'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing required fields: fullName, email, subject, message']);
            return;
        }
        
        // Sanitize inputs
        $fullName = trim($data['fullName']);
        $email = trim($data['email']);
        $phone = isset($data['phone']) ? trim($data['phone']) : '';
        $subject = trim($data['subject']);
        $message = trim($data['message']);
        
        // Validate email format
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid email format']);
            return;
        }
        
        $query = "INSERT INTO messages (
            fullName, email, phone, subject, message, status
        ) VALUES (?, ?, ?, ?, ?, 'unread')";
        
        $stmt = $conn->prepare($query);
        
        if (!$stmt) {
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        $stmt->bind_param(
            'sssss',
            $fullName,
            $email,
            $phone,
            $subject,
            $message
        );
        
        if ($stmt->execute()) {
            $messageId = $conn->insert_id;
            
            // Optional: Send confirmation email
            $to = $email;
            $emailSubject = 'تم استقبال رسالتك - الرائد للسياحة';
            $emailMessage = "السلام عليكم ورحمة الله وبركاته\n\n";
            $emailMessage .= "شكراً على تواصلك معنا. تم استقبال رسالتك بنجاح.\n";
            $emailMessage .= "سيتم الرد على رسالتك قريباً من قبل فريقنا.\n\n";
            $emailMessage .= "مع أطيب التحيات،\n";
            $emailMessage .= "فريق الرائد للسياحة";
            
            $headers = "MIME-Version: 1.0\r\n";
            $headers .= "Content-type: text/plain; charset=UTF-8\r\n";
            $headers .= "From: info@arraid.travel\r\n";
            
            // Uncomment to enable email sending
            // @mail($to, $emailSubject, $emailMessage, $headers);
            
            http_response_code(201);
            echo json_encode(['id' => $messageId, 'message' => 'Message received successfully']);
            logError("Message created successfully: ID $messageId");
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to save message: ' . $stmt->error]);
            logError("Execute failed: " . $stmt->error);
        }
    } catch (Exception $e) {
        logError("createMessage Exception: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// DELETE message
function deleteMessage() {
    global $conn;
    
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (empty($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Message ID is required']);
            return;
        }
        
        $id = intval($data['id']);
        $query = "DELETE FROM messages WHERE id = ?";
        $stmt = $conn->prepare($query);
        
        if (!$stmt) {
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        $stmt->bind_param('i', $id);
        
        if ($stmt->execute()) {
            http_response_code(200);
            echo json_encode(['message' => 'Message deleted successfully']);
            logError("Message deleted: ID $id");
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete message']);
        }
    } catch (Exception $e) {
        logError("deleteMessage Error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>
