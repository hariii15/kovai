import express from 'express';
import { TaskController } from '../controllers/task.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

// All task routes require authentication
router.use(verifyToken);

router.get('/', TaskController.getTasks);
router.post('/', TaskController.createTask);
router.put('/:id', TaskController.updateTask);
router.delete('/:id', TaskController.deleteTask);

export default router;
