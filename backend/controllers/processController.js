const Process = require('../models/Process');
const Workflow = require('../models/Workflow');
const WorkflowStep = require('../models/WorkflowStep');
const Task = require('../models/Task');
const User = require('../models/User');
const { evaluateRules } = require('./ruleController');

// Helper: create a task for the current step
const createTaskForStep = async (process, step) => {
  await Task.create({
    process: process._id,
    workflow: process.workflow,
    step: step._id,
    assignedRole: step.assignedRole,
    assignedTo: step.assignedTo || null,
    status: 'Pending',
    title: step.name,
    description: step.description || '',
  });
};

// @route  POST /api/process/start
// @access Private
const startProcess = async (req, res) => {
  try {
    const { workflowId, data = {} } = req.body;

    const workflow = await Workflow.findById(workflowId);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    const steps = await WorkflowStep.find({ workflow: workflowId })
      .sort({ stepNumber: 1 });

    if (steps.length === 0) {
      return res.status(400).json({ message: 'Workflow has no steps defined' });
    }

    const ruleMatchedStep = await evaluateRules(workflowId, data);
    const firstStep = ruleMatchedStep || steps[0];

    const process = await Process.create({
      workflow: workflowId,
      startedBy: req.user._id,
      currentStep: firstStep._id,
      status: 'Running',
      data,
    });

    await createTaskForStep(process, firstStep);

    await process.populate([
      { path: 'workflow', select: 'name description' },
      { path: 'startedBy', select: 'name email role' },
      { path: 'currentStep', select: 'name stepNumber assignedRole assignedTo' },
    ]);

    res.status(201).json({
      message: 'Process started successfully',
      process,
      firstStep,
      ruleApplied: !!ruleMatchedStep,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  GET /api/process
// @access Private
const getProcesses = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role !== 'Admin') {
      filter.startedBy = req.user._id;
    }

    const processes = await Process.find(filter)
      .populate('workflow', 'name description')
      .populate('startedBy', 'name email role')
      .populate('currentStep', 'name stepNumber assignedRole assignedTo')
      .sort({ createdAt: -1 });

    res.json(processes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  GET /api/process/:id
// @access Private
const getProcessById = async (req, res) => {
  try {
    const process = await Process.findById(req.params.id)
      .populate('workflow', 'name description')
      .populate('startedBy', 'name email role')
      .populate('currentStep', 'name stepNumber assignedRole assignedTo');

    if (!process) return res.status(404).json({ message: 'Process not found' });

    const allSteps = await WorkflowStep.find({ workflow: process.workflow._id })
      .sort({ stepNumber: 1 })
      .populate('assignedTo', 'name email');

    const tasks = await Task.find({ process: process._id })
      .populate('completedBy', 'name role')
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: 1 });

    res.json({ process, allSteps, tasks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  POST /api/process/:id/advance
// @access Private
const advanceProcess = async (req, res) => {
  try {
    const { action, comment } = req.body;
    const process = await Process.findById(req.params.id)
      .populate('currentStep');

    if (!process) return res.status(404).json({ message: 'Process not found' });
    if (process.status !== 'Running') {
      return res.status(400).json({ message: `Process is already ${process.status}` });
    }

    const currentStep = process.currentStep;
    const requiredRole = currentStep.assignedRole;
    const assignedTo = currentStep.assignedTo;

    // Check 1 — role must match
    if (req.user.role !== requiredRole) {
      return res.status(403).json({
        message: `Only a ${requiredRole} can action this step. You are a ${req.user.role}.`
      });
    }

    // Check 2 — if step is assigned to specific person, only they can action it
    if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      const assignedUser = await User.findById(assignedTo).select('name email');
      return res.status(403).json({
        message: `This task is specifically assigned to ${assignedUser?.name}. You cannot action it.`
      });
    }

    if (action === 'reject') {
      process.status = 'Rejected';
      process.completedAt = new Date();
      await process.save();

      await Task.findOneAndUpdate(
        { process: process._id, step: currentStep._id, status: 'Pending' },
        { status: 'Rejected', comment, completedBy: req.user._id, completedAt: new Date() }
      );

      return res.json({ message: 'Process rejected', process });
    }

    // Mark current task complete
    await Task.findOneAndUpdate(
      { process: process._id, step: currentStep._id, status: 'Pending' },
      { status: 'Completed', comment, completedBy: req.user._id, completedAt: new Date() }
    );

    // Get next step
    const nextStep = await WorkflowStep.findOne({
      workflow: process.workflow,
      stepNumber: currentStep.stepNumber + 1,
    });

    if (!nextStep) {
      process.status = 'Completed';
      process.completedAt = new Date();
      process.currentStep = null;
      await process.save();
      return res.json({ message: 'Process completed successfully', process });
    }

    const ruleMatchedStep = await evaluateRules(process.workflow, process.data);
    const targetStep = ruleMatchedStep || nextStep;

    process.currentStep = targetStep._id;
    await process.save();

    await createTaskForStep(process, targetStep);

    await process.populate([
      { path: 'workflow', select: 'name' },
      { path: 'currentStep', select: 'name stepNumber assignedRole assignedTo' },
    ]);

    res.json({ message: 'Process advanced to next step', process, nextStep: targetStep });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  DELETE /api/process/:id
// @access Private (Admin)
const cancelProcess = async (req, res) => {
  try {
    const process = await Process.findById(req.params.id);
    if (!process) return res.status(404).json({ message: 'Process not found' });
    process.status = 'Cancelled';
    process.completedAt = new Date();
    await process.save();
    res.json({ message: 'Process cancelled', process });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  startProcess, getProcesses, getProcessById,
  advanceProcess, cancelProcess
};