const Task = require('../models/Task');
const Board = require('../models/Board');
const Activity = require('../models/Activity');
const catchAsync = require('../utils/catchAsync');

// Helper function to verify board membership
const checkBoardMembership = async (boardId, userId) => {
  const board = await Board.findById(boardId);
  if (!board) throw new Error('Board not found');
  if (!board.members.includes(userId)) {
    throw new Error('Not authorized to access this board');
  }
  return board;
};

// @desc    Get all tasks for a board
// @route   GET /api/tasks/board/:boardId
// @access  Private
const getBoardTasks = catchAsync(async (req, res) => {
  try {
    await checkBoardMembership(req.params.boardId, req.user._id);
  } catch (error) {
    res.status(403);
    throw error;
  }

  const tasks = await Task.find({ boardId: req.params.boardId }).sort({ position: 1 });
  res.json(tasks);
});

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = catchAsync(async (req, res) => {
  const { title, description, priority, dueDate, assignedTo, status, position, boardId } = req.body;

  try {
    await checkBoardMembership(boardId, req.user._id);
  } catch (error) {
    res.status(403);
    throw error;
  }

  const task = await Task.create({
    title,
    description,
    priority,
    dueDate,
    assignedTo,
    status: status || 'Todo',
    position: position || 0,
    boardId,
  });

  // Log activity
  await Activity.create({
    boardId,
    user: req.user._id,
    action: 'Created task',
    details: `Task: ${title}`,
  });

  res.status(201).json(task);
});

// @desc    Update a task (details)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  try {
    await checkBoardMembership(task.boardId, req.user._id);
  } catch (error) {
    res.status(403);
    throw error;
  }

  const updatedTask = await Task.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true }
  );

  res.json(updatedTask);
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  try {
    await checkBoardMembership(task.boardId, req.user._id);
  } catch (error) {
    res.status(403);
    throw error;
  }

  await task.deleteOne();

  // Log activity
  await Activity.create({
    boardId: task.boardId,
    user: req.user._id,
    action: 'Deleted task',
    details: `Task: ${task.title}`,
  });

  res.json({ message: 'Task removed', id: req.params.id });
});

// @desc    Move/Reorder task
// @route   PATCH /api/tasks/:id/move
// @access  Private
const moveTask = catchAsync(async (req, res) => {
  const { status, position } = req.body;
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  try {
    await checkBoardMembership(task.boardId, req.user._id);
  } catch (error) {
    res.status(403);
    throw error;
  }

  // If status changed, log it (Optional detailed logging)
  if (task.status !== status) {
    await Activity.create({
      boardId: task.boardId,
      user: req.user._id,
      action: 'Moved task',
      details: `Moved '${task.title}' to ${status}`,
    });
  }

  task.status = status;
  task.position = position;
  await task.save();

  res.json(task);
});

module.exports = {
  getBoardTasks,
  createTask,
  updateTask,
  deleteTask,
  moveTask,
};
