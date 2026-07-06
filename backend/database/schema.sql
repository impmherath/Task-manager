-- Task Management System Database Schema

CREATE DATABASE IF NOT EXISTS task_management_db;
USE task_management_db;

CREATE TABLE IF NOT EXISTS tasks (
    task_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    due_date DATE,
    priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
    status ENUM('Pending', 'Completed') NOT NULL DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sample seed data (optional, safe to remove)
INSERT INTO tasks (title, description, due_date, priority, status) VALUES
('Prepare project proposal', 'Draft the initial proposal document for review', '2026-07-10', 'High', 'Pending'),
('Fix login bug', 'Investigate and resolve the session timeout issue', '2026-07-07', 'High', 'Pending'),
('Update README', 'Add setup instructions to the repository', '2026-07-06', 'Low', 'Completed');
