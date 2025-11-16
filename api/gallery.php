<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db-config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getAllGalleryImages();
        break;

    case 'POST':
        uploadGalleryImage();
        break;

    case 'DELETE':
        deleteGalleryImage();
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        break;
}

// GET all gallery images
function getAllGalleryImages() {
    global $conn;
    
    try {
        $query = "SELECT id, image_url, trip_name, description, uploaded_at FROM gallery_images ORDER BY uploaded_at DESC";
        $result = $conn->query($query);
        
        $images = [];
        while ($row = $result->fetch_assoc()) {
            $images[] = $row;
        }
        
        http_response_code(200);
        echo json_encode($images);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// UPLOAD gallery image
function uploadGalleryImage() {
    global $conn;
    
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Validate required fields
        if (empty($data['image_url']) || empty($data['trip_name'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing required fields']);
            return;
        }
        
        $query = "INSERT INTO gallery_images (
            image_url, trip_name, description
        ) VALUES (?, ?, ?)";
        
        $stmt = $conn->prepare($query);
        $stmt->bind_param(
            'sss',
            $data['image_url'],
            $data['trip_name'],
            $data['description']
        );
        
        if ($stmt->execute()) {
            $imageId = $conn->insert_id;
            http_response_code(201);
            echo json_encode(['id' => $imageId, 'message' => 'Image uploaded successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to upload image']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// DELETE gallery image
function deleteGalleryImage() {
    global $conn;
    
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (empty($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Image ID is required']);
            return;
        }
        
        $id = intval($data['id']);
        $query = "DELETE FROM gallery_images WHERE id = ?";
        $stmt = $conn->prepare($query);
        $stmt->bind_param('i', $id);
        
        if ($stmt->execute()) {
            http_response_code(200);
            echo json_encode(['message' => 'Image deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete image']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>
