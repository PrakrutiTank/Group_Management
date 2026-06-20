import express from 'express';
import Task from '../models/Task.js';
import { protect, isGroupMember } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

// @desc    Get all tasks for a group
// @route   GET /api/groups/:groupId/tasks
// @access  Private (Group Member Only)
router.get('/', protect, isGroupMember, async (req, res) => {
  try {
    const tasks = await Task.find({ groupId: req.params.groupId })
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving tasks' });
  }
});

// @desc    Create a task
// @route   POST /api/groups/:groupId/tasks
// @access  Private (Group Member Only)
router.post('/', protect, isGroupMember, async (req, res) => {
  const { title, description, deadline, assignedTo } = req.body;

  try {
    if (!title) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const task = await Task.create({
      groupId: req.params.groupId,
      title,
      description,
      deadline: deadline || null,
      assignedTo: assignedTo || null,
      status: 'Pending',
    });

    const populatedTask = await Task.findById(task._id).populate('assignedTo', 'name email');

    res.status(201).json(populatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating task' });
  }
});

// @desc    Update a task (status, description, details, etc.)
// @route   PUT /api/groups/:groupId/tasks/:taskId
// @access  Private (Group Member Only)
router.put('/:taskId', protect, isGroupMember, async (req, res) => {
  const { title, description, deadline, assignedTo, status } = req.body;

  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.groupId.toString() !== req.params.groupId) {
      return res.status(400).json({ message: 'Task does not belong to this group' });
    }

    // Update fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (deadline !== undefined) task.deadline = deadline || null;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
    if (status !== undefined) task.status = status;

    await task.save();

    const populatedTask = await Task.findById(task._id).populate('assignedTo', 'name email');

    res.json(populatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating task' });
  }
});

// @desc    Delete a task
// @route   DELETE /api/groups/:groupId/tasks/:taskId
// @access  Private (Group Member Only)
router.delete('/:taskId', protect, isGroupMember, async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.groupId.toString() !== req.params.groupId) {
      return res.status(400).json({ message: 'Task does not belong to this group' });
    }

    await Task.findByIdAndDelete(req.params.taskId);
    res.json({ message: 'Task successfully deleted', taskId: req.params.taskId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting task' });
  }
});

export default router;
