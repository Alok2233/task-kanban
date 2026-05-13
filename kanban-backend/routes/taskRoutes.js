const express = require('express');
const { body } = require('express-validator');
const {
  getBoardTasks,
  createTask,
  updateTask,
  deleteTask,
  moveTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.get('/board/:boardId', protect, getBoardTasks);

router
  .route('/')
  .post(
    protect,
    [
      body('title').notEmpty().withMessage('Task title is required'),
      body('boardId').notEmpty().withMessage('Board ID is required'),
    ],
    validateRequest,
    createTask
  );

router
  .route('/:id')
  .put(protect, updateTask)
  .delete(protect, deleteTask);

router.patch(
  '/:id/move',
  protect,
  [
    body('status').notEmpty().withMessage('Status is required'),
    body('position').isNumeric().withMessage('Position must be a number'),
  ],
  validateRequest,
  moveTask
);

module.exports = router;
