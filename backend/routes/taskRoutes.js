const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// GET /api/tasks — my pending tasks
router.get('/', async (req, res) => {
  try {
    const filter = { assignedRole: req.user.role };
    if (req.user.role !== 'Admin') {
      filter.$or = [
        { assignedTo: req.user._id },
        { assignedTo: null },
      ];
    }
    const tasks = await Task.find(filter)
      .populate('process', 'status data createdAt')
      .populate('workflow', 'name')
      .populate('step', 'name stepNumber')
      .populate('completedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tasks/stats
router.get('/stats', async (req, res) => {
  try {
    const filter = req.user.role !== 'Admin'
      ? { assignedRole: req.user.role } : {};
    const [pending, completed, rejected, total] = await Promise.all([
      Task.countDocuments({ ...filter, status: 'Pending' }),
      Task.countDocuments({ ...filter, status: 'Completed' }),
      Task.countDocuments({ ...filter, status: 'Rejected' }),
      Task.countDocuments(filter),
    ]);
    res.json({ pending, completed, rejected, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;