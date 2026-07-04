// controllers/taskcontroller.js
const mongoose = require('mongoose');
const Task = require('../models/task');

const createTask = async (req, res) => {
  try {
    const {
      project_id, assigned_to, title, description,
      status = 'to_do', due_date, priority = 'medium', labels
    } = req.body;

    const task = new Task({
      project_id,
      assigned_to,
      title,
      description,
      status,
      due_date,
      priority,
      labels,
      created_by: req.user.userId,
    });

    await task.save();
    await task.populate('project_id', 'title');
    await task.populate('assigned_to', 'name email');
    await task.populate('created_by', 'name email');

    res.status(201).json({ success: true, task });
  } catch (e) {
    console.error('createTask error:', e);
    res.status(400).json({ success: false, message: e.message });
  }
};

const getAllTasks = async (_req, res) => {
  try {
    const tasks = await Task.find()
      .populate('project_id', 'title')
      .populate('assigned_to', 'name email')
      .populate('created_by', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (e) {
    console.error('getAllTasks error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const id = req.user.userId;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.json({ success: true, tasks: [] });
    }
    const me = new mongoose.Types.ObjectId(id);
    const tasks = await Task.find({
      $or: [{ assigned_to: me }, { created_by: me }],
    })
      .populate('project_id', 'title')
      .populate('assigned_to', 'name email')
      .populate('created_by', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, tasks });
  } catch (e) {
    console.error('getMyTasks error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('project_id', 'title')
      .populate('assigned_to', 'name email')
      .populate('created_by', 'name email')
      .populate('comments.user', 'name email');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, task });
  } catch (e) {
    console.error('getTaskById error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    )
      .populate('project_id', 'title')
      .populate('assigned_to', 'name email')
      .populate('created_by', 'name email');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, task });
  } catch (e) {
    console.error('updateTask error:', e);
    res.status(400).json({ success: false, message: e.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (e) {
    console.error('deleteTask error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const getTasksByProject = async (req, res) => {
  try {
    const tasks = await Task.find({ project_id: req.params.projectId })
      .populate('assigned_to', 'name email')
      .populate('created_by', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (e) {
    console.error('getTasksByProject error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTasksByProject,
};
