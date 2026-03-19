const express = require('express');
const router = express.Router();
const {
  createWorkflow, getWorkflows, getWorkflowById,
  updateWorkflow, deleteWorkflow,
  addStep, updateStep, deleteStep,
} = require('../controllers/workflowController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All routes require login
router.use(protect);

// Admin only — workflow management
router.route('/')
  .get(adminOnly, getWorkflows)
  .post(adminOnly, createWorkflow);

router.route('/:id')
  .get(adminOnly, getWorkflowById)
  .put(adminOnly, updateWorkflow)
  .delete(adminOnly, deleteWorkflow);

// Step management — Admin only
router.post('/:id/steps', adminOnly, addStep);
router.put('/:id/steps/:stepId', adminOnly, updateStep);
router.delete('/:id/steps/:stepId', adminOnly, deleteStep);

// Published workflows — all roles can see (for submit request)
router.get('/published/list', async (req, res) => {
  try {
    const Workflow = require('../models/Workflow');
    const workflows = await Workflow.find({ isActive: true })
      .select('name description')
      .sort({ createdAt: -1 });
    res.json(workflows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;