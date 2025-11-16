<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db-config.php';

$method = $_SERVER['REQUEST_METHOD'];
$request = isset($_GET['action']) ? $_GET['action'] : '';

try {
    switch ($method) {
        case 'GET':
            if ($request === 'all') {
                getAllTrips();
            } elseif ($request === 'single' && isset($_GET['id'])) {
                getTripById($_GET['id']);
            } else {
                getAllTrips();
            }
            break;

        case 'POST':
            createTrip();
            break;

        case 'PUT':
            updateTrip();
            break;

        case 'DELETE':
            deleteTrip();
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    logError("API Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

// GET all trips
function getAllTrips() {
    global $conn;
    
    try {
        $query = "SELECT * FROM trips WHERE status = 'active' ORDER BY createdAt DESC";
        $result = $conn->query($query);
        
        if (!$result) {
            logError("getAllTrips Query Error: " . $conn->error);
            throw new Exception("Query failed: " . $conn->error);
        }
        
        $trips = [];
        while ($row = $result->fetch_assoc()) {
            $row['includes'] = json_decode($row['includes'], true) ?? [];
            $row['highlights'] = json_decode($row['highlights'], true) ?? [];
            $row['photos'] = json_decode($row['photos'], true) ?? [];
            $row['itinerary'] = json_decode($row['itinerary'], true) ?? [];
            $row['availableSpots'] = $row['maxParticipants'] - $row['currentBookings'];
            $trips[] = $row;
        }
        
        logError("getAllTrips Success: Retrieved " . count($trips) . " trips");
        http_response_code(200);
        echo json_encode($trips);
    } catch (Exception $e) {
        logError("getAllTrips Error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// GET single trip by ID
function getTripById($id) {
    global $conn;
    
    try {
        $id = intval($id);
        $query = "SELECT * FROM trips WHERE id = ?";
        $stmt = $conn->prepare($query);
        
        if (!$stmt) {
            logError("getTripById Prepare Error: " . $conn->error);
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Trip not found']);
            $stmt->close();
            return;
        }
        
        $trip = $result->fetch_assoc();
        $trip['includes'] = json_decode($trip['includes'], true) ?? [];
        $trip['highlights'] = json_decode($trip['highlights'], true) ?? [];
        $trip['photos'] = json_decode($trip['photos'], true) ?? [];
        $trip['itinerary'] = json_decode($trip['itinerary'], true) ?? [];
        $trip['availableSpots'] = $trip['maxParticipants'] - $trip['currentBookings'];
        
        http_response_code(200);
        echo json_encode($trip);
        $stmt->close();
    } catch (Exception $e) {
        logError("getTripById Error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// CREATE new trip
function createTrip() {
    global $conn;
    
    try {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);
        
        if (!$data) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON data']);
            return;
        }
        
        // Validate required fields
        if (empty($data['title']) || empty($data['destination']) || !isset($data['price'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing required fields: title, destination, price']);
            return;
        }
        
        $includes = json_encode($data['includes'] ?? []);
        $highlights = json_encode($data['highlights'] ?? []);
        $photos = json_encode($data['photos'] ?? []);
        $itinerary = json_encode($data['itinerary'] ?? []);
        
        // Set default values for fields not provided
        $rating = floatval($data['rating'] ?? 4.8);
        $reviews = intval($data['reviews'] ?? 0);
        $currentBookings = intval($data['currentBookings'] ?? 0);
        $status = $data['status'] ?? 'active';
        
        // Build the query with all fields
        $query = "INSERT INTO trips (
            title, destination, description, price, originalPrice, duration,
            startDate, endDate, image, maxParticipants, location, status,
            includes, highlights, accommodation, accommodationDetails,
            whatToBring, language, currency, visa, itinerary, photos,
            rating, reviews, currentBookings
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $stmt = $conn->prepare($query);
        
        if (!$stmt) {
            logError("createTrip Prepare Error: " . $conn->error);
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        $typeString = 'sssddisssissssssssssssdii';
        
        $stmt->bind_param(
            $typeString,
            $data['title'],
            $data['destination'],
            $data['description'] ?? '',
            floatval($data['price']),
            floatval($data['originalPrice'] ?? 0),
            intval($data['duration'] ?? 0),
            $data['startDate'] ?? '',
            $data['endDate'] ?? '',
            $data['image'] ?? '',
            intval($data['maxParticipants'] ?? 20),
            $data['location'] ?? 'tangier',
            $status,
            $includes,
            $highlights,
            $data['accommodation'] ?? '',
            $data['accommodationDetails'] ?? '',
            $data['whatToBring'] ?? '',
            $data['language'] ?? '',
            $data['currency'] ?? '',
            $data['visa'] ?? '',
            $itinerary,
            $photos,
            $rating,
            $reviews,
            $currentBookings
        );
        
        if ($stmt->execute()) {
            $tripId = $conn->insert_id;
            logError("createTrip Success: Created trip ID $tripId");
            http_response_code(201);
            echo json_encode(['id' => $tripId, 'message' => 'Trip created successfully']);
        } else {
            logError("createTrip Execute Error: " . $stmt->error);
            throw new Exception("Execute failed: " . $stmt->error);
        }
        
        $stmt->close();
    } catch (Exception $e) {
        logError("createTrip Error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// UPDATE trip
function updateTrip() {
    global $conn;
    
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (empty($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Trip ID is required']);
            return;
        }
        
        $includes = json_encode($data['includes'] ?? []);
        $highlights = json_encode($data['highlights'] ?? []);
        $photos = json_encode($data['photos'] ?? []);
        $itinerary = json_encode($data['itinerary'] ?? []);
        
        $query = "UPDATE trips SET
            title = ?, destination = ?, description = ?, price = ?,
            originalPrice = ?, duration = ?, startDate = ?, endDate = ?,
            image = ?, maxParticipants = ?, location = ?, status = ?,
            includes = ?, highlights = ?, accommodation = ?,
            accommodationDetails = ?, whatToBring = ?, language = ?,
            currency = ?, visa = ?, itinerary = ?, photos = ?
            WHERE id = ?";
        
        $stmt = $conn->prepare($query);
        
        if (!$stmt) {
            logError("updateTrip Prepare Error: " . $conn->error);
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        $typeString = 'sssddisisssissssssssssi';
        
        $stmt->bind_param(
            $typeString,
            $data['title'],
            $data['destination'],
            $data['description'] ?? '',
            floatval($data['price']),
            floatval($data['originalPrice'] ?? 0),
            intval($data['duration'] ?? 0),
            $data['startDate'] ?? '',
            $data['endDate'] ?? '',
            $data['image'] ?? '',
            intval($data['maxParticipants'] ?? 20),
            $data['location'] ?? 'tangier',
            $data['status'] ?? 'active',
            $includes,
            $highlights,
            $data['accommodation'] ?? '',
            $data['accommodationDetails'] ?? '',
            $data['whatToBring'] ?? '',
            $data['language'] ?? '',
            $data['currency'] ?? '',
            $data['visa'] ?? '',
            $itinerary,
            $photos,
            intval($data['id'])
        );
        
        if ($stmt->execute()) {
            logError("updateTrip Success: Updated trip ID " . $data['id']);
            http_response_code(200);
            echo json_encode(['message' => 'Trip updated successfully']);
        } else {
            logError("updateTrip Execute Error: " . $stmt->error);
            throw new Exception("Execute failed: " . $stmt->error);
        }
        
        $stmt->close();
    } catch (Exception $e) {
        logError("updateTrip Error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

// DELETE trip
function deleteTrip() {
    global $conn;
    
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (empty($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Trip ID is required']);
            return;
        }
        
        $id = intval($data['id']);
        $query = "DELETE FROM trips WHERE id = ?";
        $stmt = $conn->prepare($query);
        $stmt->bind_param('i', $id);
        
        if ($stmt->execute()) {
            logError("deleteTrip Success: Deleted trip ID $id");
            http_response_code(200);
            echo json_encode(['message' => 'Trip deleted successfully']);
        } else {
            logError("deleteTrip Execute Error: " . $stmt->error);
            throw new Exception("Delete failed: " . $stmt->error);
        }
        
        $stmt->close();
    } catch (Exception $e) {
        logError("deleteTrip Error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>
