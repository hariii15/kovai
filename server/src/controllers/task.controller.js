import { TaskService } from '../services/task.service.js';

const getTasks = async (req, res) => {
  try {
    const userId = req.user.uid;
    const tasks = await TaskService.getTasksByUser(userId);
    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    console.error('[Task Controller] Error in getTasks:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve tasks.',
      error: error.message
    });
  }
};

const createTask = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { title, description, priority, dueDate } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Task title is required.'
      });
    }

    const newTask = await TaskService.createTask(userId, {
      title: title.trim(),
      description: description ? description.trim() : '',
      priority,
      dueDate
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: newTask
    });
  } catch (error) {
    console.error('[Task Controller] Error in createTask:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create task.',
      error: error.message
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const userId = req.user.uid;
    const taskId = req.params.id;
    const updates = req.body;

    const updatedTask = await TaskService.updateTask(userId, taskId, updates);

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or unauthorized to update.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: updatedTask
    });
  } catch (error) {
    console.error('[Task Controller] Error in updateTask:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update task.',
      error: error.message
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const userId = req.user.uid;
    const taskId = req.params.id;

    const isDeleted = await TaskService.deleteTask(userId, taskId);

    if (!isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or unauthorized to delete.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully.'
    });
  } catch (error) {
    console.error('[Task Controller] Error in deleteTask:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete task.',
      error: error.message
    });
  }
};

export const TaskController = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
