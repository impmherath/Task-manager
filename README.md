# Task Management System

A full-stack Task Management System built with **HTML, CSS, JavaScript** (frontend), **Node.js + Express.js** (backend), and **MySQL** (database). Users can create, view, update, complete, filter, and delete daily tasks through a responsive dashboard interface.

---

## Features

- Add tasks with title, description, due date, and priority
- View all tasks in a clean, organized table
- Edit existing task details
- Mark tasks as Pending or Completed with one click
- Delete tasks
- Filter tasks by status (Pending/Completed) and priority (Low/Medium/High)
- Live dashboard: total tasks, completed, pending, and high-priority counts
- Form validation with inline error messages
- Fully responsive design (desktop, tablet, mobile)
- RESTful API with proper error handling

---

## Tech Stack

| Layer      | Technology                     |
|------------|---------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript |
| Backend    | Node.js, Express.js             |
| Database   | MySQL                           |
| Tools      | Git, GitHub                     |

---

## Project Structure

```
task-manager/
├── backend/
│   ├── config/
│   │   └── db.js               # MySQL connection pool
│   ├── controllers/
│   │   └── taskController.js   # Business logic for all endpoints
│   ├── routes/
│   │   └── tasks.js            # API route definitions
│   ├── database/
│   │   └── schema.sql          # Database + table creation script
│   ├── .env.example            # Environment variable template
│   ├── package.json
│   └── server.js                # App entry point
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js               # Handles all API calls & DOM rendering
│   └── index.html
├── screenshots/                  # Add your screenshots here
├── .gitignore
└── README.md
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher
- [MySQL](https://dev.mysql.com/downloads/) v8 or higher
- Git

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/task-management-system.git
cd task-management-system
```

### 2. Set up the MySQL database

Log in to MySQL and run the schema script:

```bash
mysql -u root -p < backend/database/schema.sql
```

This creates the `task_management_db` database, the `tasks` table, and inserts a few sample rows.

### 3. Configure environment variables

Inside the `backend` folder, copy the example env file and update it with your MySQL credentials:

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=task_management_db
```

### 4. Install backend dependencies

```bash
npm install
```

### 5. Start the backend server

```bash
npm start
```

You should see:

```
Connected to MySQL database successfully.
Server running on http://localhost:5000
```

### 6. Launch the frontend

Simply open `frontend/index.html` in your browser (double-click the file, or use a tool like VS Code's "Live Server" extension for auto-reload).

> The frontend calls the API at `http://localhost:5000/api/tasks`. If you change the backend port, update `API_BASE_URL` at the top of `frontend/js/app.js` to match.

---

## API Endpoints

| Method | Endpoint                        | Description                       |
|--------|----------------------------------|-----------------------------------|
| GET    | `/api/tasks`                    | Get all tasks (supports `?status=` & `?priority=` filters) |
| GET    | `/api/tasks/:id`                | Get a single task by ID           |
| POST   | `/api/tasks`                    | Create a new task                 |
| PUT    | `/api/tasks/:id`                | Update an existing task           |
| PATCH  | `/api/tasks/:id/status`         | Update only the status of a task  |
| DELETE | `/api/tasks/:id`                | Delete a task                     |
| GET    | `/api/tasks/summary/dashboard`  | Get dashboard summary statistics  |
| GET    | `/api/health`                   | Health check                      |

### Example: Create a task

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Finish report",
    "description": "Complete the quarterly report",
    "due_date": "2026-07-10",
    "priority": "High",
    "status": "Pending"
  }'
```

---

## Database Schema

**Table: `tasks`**

| Column       | Type                              | Description                  |
|--------------|-------------------------------------|-------------------------------|
| task_id      | INT (PK, Auto Increment)          | Unique task identifier         |
| title        | VARCHAR(150)                      | Task title                     |
| description  | TEXT                               | Task description               |
| due_date     | DATE                                | Due date                       |
| priority     | ENUM('Low','Medium','High')       | Priority level                 |
| status       | ENUM('Pending','Completed')       | Task status                    |
| created_at   | DATETIME                           | Timestamp of creation           |

---

## Usage

1. Open the app in your browser.
2. Fill in the "Add New Task" form and click **Add Task**.
3. View statistics update automatically on the dashboard.
4. Use the filters to narrow tasks by status or priority.
5. Click **Complete/Reopen** to toggle a task's status.
6. Click **Edit** to update a task's details, or **Delete** to remove it.

---

## Screenshots

Add screenshots of the running application to the `screenshots/` folder and reference them here, e.g.:

```markdown
![Dashboard View](screenshots/dashboard.png)
![Task Form](screenshots/task-form.png)
```

---

## Error Handling

All API responses follow a consistent format:

```json
{ "success": true, "data": {...} }
```

or on failure:

```json
{ "success": false, "message": "Description of error", "errors": ["optional validation details"] }
```

Server-side errors are logged to the console and return HTTP status 500 with a descriptive message.

---

## Author

Praveena — BSc (Hons) Management Information Systems, NSBM Green University

## License

This project is submitted as part of a technical internship task and is intended for educational/evaluation purposes.
