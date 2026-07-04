// routes/api/taskRoutes.js
const express = require('express');
const router = express.Router();
const protect = require('../../middlewares/authMiddleware');
const {
  createTask, getAllTasks, getMyTasks, getTaskById, updateTask, deleteTask, getTasksByProject
} = require('../../controllers/taskcontroller');

// create
router.post('/', protect, createTask);

// specific FIRST (so they don't get swallowed by :id)
router.get('/my-tasks', protect, getMyTasks);
router.get('/project/:projectId', protect, getTasksByProject);

// general
router.get('/', protect, getAllTasks);
router.get('/:id', protect, getTaskById);

// mutations
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);

module.exports = router;
