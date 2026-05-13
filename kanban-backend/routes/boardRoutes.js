const express = require('express');
const { body } = require('express-validator');
const {
  createBoard,
  getUserBoards,
  getBoardById,
  inviteMember,
  deleteBoard,
} = require('../controllers/boardController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router
  .route('/')
  .post(
    protect,
    [body('title').notEmpty().withMessage('Board title is required')],
    validateRequest,
    createBoard
  )
  .get(protect, getUserBoards);

router
  .route('/:id')
  .get(protect, getBoardById)
  .delete(protect, deleteBoard);

router.post(
  '/:id/invite',
  protect,
  [body('email').isEmail().withMessage('Please include a valid email')],
  validateRequest,
  inviteMember
);

module.exports = router;
