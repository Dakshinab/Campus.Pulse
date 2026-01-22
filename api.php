<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
require 'db_connect.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'fetch':
        fetchEvents($conn);
        break;
    case 'add':
        addEvent($conn);
        break;
    case 'search':
        searchEvents($conn);
        break;
    case 'delete':
        deleteEvent($conn);
        break;
    case 'update':
        updateEvent($conn);
        break;
    default:
        echo json_encode(["status" => "error", "message" => "Invalid action"]);
        break;
}

function fetchEvents($conn) {
    $sql = "SELECT * FROM events ORDER BY start_date ASC";
    $result = $conn->query($sql);

    $events = [];
    if ($result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            $events[] = $row;
        }
    }
    echo json_encode($events);
}

function addEvent($conn) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(["status" => "error", "message" => "Invalid request method"]);
        return;
    }

    $title = $_POST['title'];
    $start_date = $_POST['start_date'];
    $end_date = $_POST['end_date'];
    $category = $_POST['category'];
    $description = isset($_POST['description']) ? $_POST['description'] : '';

    $stmt = $conn->prepare("INSERT INTO events (title, start_date, end_date, category, description) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $title, $start_date, $end_date, $category, $description);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Event created successfully"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error: " . $stmt->error]);
    }
    $stmt->close();
}

function updateEvent($conn) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(["status" => "error", "message" => "Invalid request method"]);
        return;
    }

    $id = $_POST['id'];
    $title = $_POST['title'];
    $start_date = $_POST['start_date'];
    $end_date = $_POST['end_date'];
    $category = $_POST['category'];
    $description = isset($_POST['description']) ? $_POST['description'] : '';

    $stmt = $conn->prepare("UPDATE events SET title=?, start_date=?, end_date=?, category=?, description=? WHERE id=?");
    $stmt->bind_param("sssssi", $title, $start_date, $end_date, $category, $description, $id);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Event updated successfully"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error: " . $stmt->error]);
    }
    $stmt->close();
}

function deleteEvent($conn) {
    $id = isset($_GET['id']) ? $_GET['id'] : '';
    
    if (!$id) {
        echo json_encode(["status" => "error", "message" => "Missing ID"]);
        return;
    }

    $stmt = $conn->prepare("DELETE FROM events WHERE id = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Event deleted successfully"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error: " . $stmt->error]);
    }
    $stmt->close();
}

function searchEvents($conn) {
    $search = isset($_GET['q']) ? $_GET['q'] : '';
    $searchTerm = "%" . $search . "%";

    $stmt = $conn->prepare("SELECT * FROM events WHERE title LIKE ? OR category LIKE ? ORDER BY start_date ASC");
    $stmt->bind_param("ss", $searchTerm, $searchTerm);
    $stmt->execute();
    $result = $stmt->get_result();

    $events = [];
    while ($row = $result->fetch_assoc()) {
        $events[] = $row;
    }
    echo json_encode($events);
    $stmt->close();
}

$conn->close();
?>
