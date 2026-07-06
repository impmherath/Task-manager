const db = require('../config/db');

// Helper: validate incoming task data
function validateTaskInput(data, isUpdate = false) {
    const errors = [];
    const { title, priority, status } = data;

    if (!isUpdate || title !== undefined) {
        if (!title || title.trim().length === 0) {
            errors.push('Task title is required.');
        }
    }

    if (priority !== undefined && !['Low', 'Medium', 'High'].includes(priority)) {
        errors.push('Priority must be one of: Low, Medium, High.');
    }

    if (status !== undefined && !['Pending', 'Completed'].includes(status)) {
        errors.push('Status must be one of: Pending, Completed.');
    }

    return errors;
}

// GET /api/tasks  (supports ?status=&priority= query filters)
exports.getAllTasks = async (req, res) => {
    try {
        const { status, priority } = req.query;
        let query = 'SELECT * FROM tasks WHERE 1=1';
        const params = [];

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }
        if (priority) {
            query += ' AND priority = ?';
            params.push(priority);
        }

        query += ' ORDER BY created_at DESC';

        const [rows] = await db.query(query, params);
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve tasks.', error: error.message });
    }
};

// GET /api/tasks/:id
exports.getTaskById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query('SELECT * FROM tasks WHERE task_id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        console.error('Error fetching task:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve task.', error: error.message });
    }
};

// POST /api/tasks
exports.createTask = async (req, res) => {
    try {
        const errors = validateTaskInput(req.body);
        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation failed.', errors });
        }

        const { title, description = '', due_date = null, priority = 'Medium', status = 'Pending' } = req.body;

        const [result] = await db.query(
            'INSERT INTO tasks (title, description, due_date, priority, status) VALUES (?, ?, ?, ?, ?)',
            [title.trim(), description, due_date, priority, status]
        );

        const [newTask] = await db.query('SELECT * FROM tasks WHERE task_id = ?', [result.insertId]);
        res.status(201).json({ success: true, message: 'Task created successfully.', data: newTask[0] });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ success: false, message: 'Failed to create task.', error: error.message });
    }
};

// PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const errors = validateTaskInput(req.body, true);
        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation failed.', errors });
        }

        const [existing] = await db.query('SELECT * FROM tasks WHERE task_id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        const current = existing[0];
        const {
            title = current.title,
            description = current.description,
            due_date = current.due_date,
            priority = current.priority,
            status = current.status
        } = req.body;

        await db.query(
            'UPDATE tasks SET title = ?, description = ?, due_date = ?, priority = ?, status = ? WHERE task_id = ?',
            [title, description, due_date, priority, status, id]
        );

        const [updated] = await db.query('SELECT * FROM tasks WHERE task_id = ?', [id]);
        res.status(200).json({ success: true, message: 'Task updated successfully.', data: updated[0] });
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ success: false, message: 'Failed to update task.', error: error.message });
    }
};

// PATCH /api/tasks/:id/status
exports.updateTaskStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !['Pending', 'Completed'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Status must be Pending or Completed.' });
        }

        const [existing] = await db.query('SELECT * FROM tasks WHERE task_id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        await db.query('UPDATE tasks SET status = ? WHERE task_id = ?', [status, id]);
        const [updated] = await db.query('SELECT * FROM tasks WHERE task_id = ?', [id]);

        res.status(200).json({ success: true, message: 'Task status updated.', data: updated[0] });
    } catch (error) {
        console.error('Error updating task status:', error);
        res.status(500).json({ success: false, message: 'Failed to update task status.', error: error.message });
    }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await db.query('SELECT * FROM tasks WHERE task_id = ?', [id]);

        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        await db.query('DELETE FROM tasks WHERE task_id = ?', [id]);
        res.status(200).json({ success: true, message: 'Task deleted successfully.' });
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ success: false, message: 'Failed to delete task.', error: error.message });
    }
};

// GET /api/tasks/summary/dashboard
exports.getDashboardSummary = async (req, res) => {
    try {
        const [[totals]] = await db.query('SELECT COUNT(*) AS total FROM tasks');
        const [[completed]] = await db.query("SELECT COUNT(*) AS completed FROM tasks WHERE status = 'Completed'");
        const [[pending]] = await db.query("SELECT COUNT(*) AS pending FROM tasks WHERE status = 'Pending'");
        const [[highPriority]] = await db.query("SELECT COUNT(*) AS highPriority FROM tasks WHERE priority = 'High'");

        res.status(200).json({
            success: true,
            data: {
                totalTasks: totals.total,
                completedTasks: completed.completed,
                pendingTasks: pending.pending,
                highPriorityTasks: highPriority.highPriority
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard summary:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve dashboard summary.', error: error.message });
    }
};
