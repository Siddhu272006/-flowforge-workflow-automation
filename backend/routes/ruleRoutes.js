const express = require('express');
const router = express.Router();
const {
  createRule, getRulesByWorkflow,
  getRuleById, updateRule, deleteRule,
} = require('../controllers/ruleController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All rule routes are Admin only
router.use(protect);
router.use(adminOnly);

router.route('/')
  .post(createRule);

router.get('/workflow/:workflowId', getRulesByWorkflow);

router.route('/:id')
  .get(getRuleById)
  .put(updateRule)
  .delete(deleteRule);

module.exports = router;