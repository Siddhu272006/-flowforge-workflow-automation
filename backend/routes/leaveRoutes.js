const express = require('express');
const router = express.Router();
const {
  applyLeave, getLeaves, getLeaveStats,
  actionLeave, cancelLeave,
} = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/stats', getLeaveStats);
router.get('/', getLeaves);
router.post('/', authorize('Employee', 'Reviewer'), applyLeave);
router.put('/:id/action', authorize('Manager', 'Admin'), actionLeave);
router.delete('/:id', authorize('Employee', 'Reviewer'), cancelLeave);

module.exports = router;