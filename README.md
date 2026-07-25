# Campus Pulse - Campus Engagement & Event Dashboard

**Campus Pulse** is a dynamic web-based dashboard designed to keep students and faculty connected with campus activities. It serves as a central hub for tracking upcoming events, exams, sports meets, and functions, offering features like live countdowns, categorical filtering, and an administrative panel for event management.

##  Features

### Public User Features
*   **Live Event Countdown:** Automatically highlights the nearest upcoming event with a real-time countdown timer.
*   **Event Search & Filtering:** Quickly find events by title or filter by categories such as *Exams*, *Sports*, and *Functions*.
*   **Upcoming Events List:** A clean, scrollable list of all future events.
*   **Interactive Calendar:** A visually rich 2-year calendar that highlights event dates with color-coded indicators.

### Admin Features
*   **Secure Authentication:** Simple login system to access administrative capabilities.
*   **Create Events:** Add new events with Title, Start/End timestamps, Category, and Description.
*   **Manage Events:** Edit existing event details or delete cancelled events from the system.

##  Technology Stack

*   **Frontend:** HTML5, CSS3 (Vanilla), JavaScript (ES6+)
*   **Backend:** PHP (Vanilla)
*   **Database:** MySQL
*   **Server Environment:** XAMPP / Apache

##  Installation & Setup

1.  **Clone / Download:**
    Place the project folder `Campus_Enagagement` inside your XAMPP `htdocs` directory (e.g., `C:\xampp\htdocs\Campus_Enagagement`).

2.  **Database Setup:**
    *   Open **phpMyAdmin** (`http://localhost/phpmyadmin`).
    *   Create a new database named: `campus_pulse_db`.
    *   Run the following SQL SQL query to create the necessary table:

    ```sql
    CREATE TABLE `events` (
      `id` int(11) NOT NULL AUTO_INCREMENT,
      `title` varchar(255) NOT NULL,
      `start_date` datetime NOT NULL,
      `end_date` datetime NOT NULL,
      `category` varchar(50) NOT NULL,
      `description` text,
      PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ```

3.  **Configuration:**
    *   Ensure `db_connect.php` matches your local database credentials (default is usually `root` with no password).

4.  **Run the App:**
    *   Start **Apache** and **MySQL** in XAMPP Control Panel.
    *   Open your browser and navigate to: `http://localhost/Campus_Enagagement/`

##  Default Admin Credentials

*   **Username:** `dakshinab`
*   **Password:** `dakshina123`

*(Note: These are hardcoded in `script.js` for this version. For production, move authentication to the backend.)*

##  API Endpoints (`api.php`)

The application uses a simple REST-like PHP API to handle data.

| Action | Method | Description |
| :--- | :--- | :--- |
| `?action=fetch` | GET | Retrieve all events (JSON) |
| `?action=search&q=...` | GET | Search events by title or category |
| `?action=add` | POST | Create a new event |
| `?action=update` | POST | Update an existing event |
| `?action=delete&id=...` | GET | Delete an event by ID |

##  directory Structure

```
Campus_Enagagement/
├── index.html       # Main application interface
├── style.css        # Global styles and layout
├── script.js        # Frontend logic (Countdowns, UI, API calls)
├── api.php          # Backend logic for CRUD operations
├── db_connect.php   # Database connection settings
└── README.md        # Project documentation
```
## Security Notes

This is a portfolio and learning project. Admin credentials are currently hardcoded in the frontend for simplicity. In a production environment, authentication should be handled server-side with hashed passwords, session management, and environment variables — not exposed in client-side JavaScript.
