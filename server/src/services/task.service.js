// In-memory data store for tasks
const tasks = [];

/**
 * Get all tasks for a specific user.
 * @param {string} userId - Firebase user UID
 */
const getTasksByUser = async (userId) => {
  return tasks.filter(task => task.userId === userId);
};

/**
 * Create a new task.
 * @param {string} userId - Firebase user UID
 * @param {object} taskData - Fields for the new task
 */
const createTask = async (userId, taskData) => {
  const newTask = {
    id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    title: taskData.title,
    description: taskData.description || '',
    status: taskData.status || 'pending', // 'pending' or 'completed'
    priority: taskData.priority || 'medium', // 'low', 'medium', 'high'
    dueDate: taskData.dueDate || null,
    createdAt: new Date().toISOString()
  };
  tasks.push(newTask);
  return newTask;
};

/**
 * Update a task details.
 * @param {string} userId - Firebase user UID
 * @param {string} taskId - ID of the task to update
 * @param {object} updates - Key-value updates
 */
const updateTask = async (userId, taskId, updates) => {
  const taskIndex = tasks.findIndex(task => task.id === taskId && task.userId === userId);
  
  if (taskIndex === -1) {
    return null;
  }

  // Permitted updates
  const allowedUpdates = ['title', 'description', 'status', 'priority', 'dueDate'];
  const task = tasks[taskIndex];

  allowedUpdates.forEach(field => {
    if (updates[field] !== undefined) {
      task[field] = updates[field];
    }
  });

  tasks[taskIndex] = task;
  return task;
};

/**
 * Delete a task.
 * @param {string} userId - Firebase user UID
 * @param {string} taskId - ID of the task to delete
 */
const deleteTask = async (userId, taskId) => {
  const taskIndex = tasks.findIndex(task => task.id === taskId && task.userId === userId);
  
  if (taskIndex === -1) {
    return false;
  }

  tasks.splice(taskIndex, 1);
  return true;
};

export const TaskService = {
  getTasksByUser,
  createTask,
  updateTask,
  deleteTask
};
