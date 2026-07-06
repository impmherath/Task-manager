const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

// Dashboard summary (placed before /:id to avoid route conflicts)
router.get('/summary/dashboard', taskController.getDashboardSummary);

router.get('/', taskController.getAllTasks);
router.get('/:id', taskController.getTaskById);
router.post('/', taskController.createTask);
router.put('/:id', taskController.updateTask);
router.patch('/:id/status', taskController.updateTaskStatus);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
