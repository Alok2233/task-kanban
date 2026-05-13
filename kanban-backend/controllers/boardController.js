const Board = require('../models/Board');
const Task = require('../models/Task');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');

// @desc    Create a new board
// @route   POST /api/boards
// @access  Private
const createBoard = catchAsync(async (req, res) => {
  const { title } = req.body;

  const board = await Board.create({
    title,
    createdBy: req.user._id,
    members: [req.user._id],
  });

  res.status(201).json(board);
});

// @desc    Get all boards for a user
// @route   GET /api/boards
// @access  Private
const getUserBoards = catchAsync(async (req, res) => {
  const boards = await Board.find({
    members: req.user._id,
  }).populate('members', 'name email');

  res.json(boards);
});

// @desc    Get single board by ID
// @route   GET /api/boards/:id
// @access  Private
const getBoardById = catchAsync(async (req, res) => {
  const board = await Board.findById(req.params.id).populate(
    'members',
    'name email'
  );

  if (!board) {
    res.status(404);
    throw new Error('Board not found');
  }

  // Check if user is a member of the board
  const isMember = board.members.some(
    (member) => member._id.toString() === req.user._id.toString()
  );

  if (!isMember) {
    res.status(403);
    throw new Error('Not authorized to access this board');
  }

  res.json(board);
});

// @desc    Invite a member to the board
// @route   POST /api/boards/:id/invite
// @access  Private
const inviteMember = catchAsync(async (req, res) => {
  const { email } = req.body;

  const board = await Board.findById(req.params.id);

  if (!board) {
    res.status(404);
    throw new Error('Board not found');
  }

  // Only creator or existing members can invite
  if (!board.members.includes(req.user._id)) {
    res.status(403);
    throw new Error('Not authorized to invite members to this board');
  }

  const userToInvite = await User.findOne({ email });

  if (!userToInvite) {
    res.status(404);
    throw new Error('User to invite not found');
  }

  if (board.members.includes(userToInvite._id)) {
    res.status(400);
    throw new Error('User is already a member of this board');
  }

  board.members.push(userToInvite._id);
  await board.save();

  const updatedBoard = await Board.findById(req.params.id).populate(
    'members',
    'name email'
  );

  res.json(updatedBoard);
});

// @desc    Delete a board
// @route   DELETE /api/boards/:id
// @access  Private
const deleteBoard = catchAsync(async (req, res) => {
  const board = await Board.findById(req.params.id);

  if (!board) {
    res.status(404);
    throw new Error('Board not found');
  }

  // Only the creator can delete the board
  if (board.createdBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this board');
  }

  // Delete all tasks associated with the board
  await Task.deleteMany({ boardId: board._id });
  
  await board.deleteOne();

  res.json({ message: 'Board removed' });
});

module.exports = {
  createBoard,
  getUserBoards,
  getBoardById,
  inviteMember,
  deleteBoard,
};
