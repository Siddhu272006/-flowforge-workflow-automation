const express = require('express');
const router = express.Router();
const {
  startProcess, getProcesses,
  getProcessById, advanceProcess, cancelProcess,
} = require('../controllers/processController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/start', startProcess);
router.get('/', getProcesses);
router.get('/:id', getProcessById);
router.post('/:id/advance', advanceProcess);
router.delete('/:id', authorize('Admin'), cancelProcess);

module.exports = router;