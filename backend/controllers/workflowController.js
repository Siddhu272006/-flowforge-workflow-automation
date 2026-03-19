const Workflow = require('../models/Workflow');
const WorkflowStep = require('../models/WorkflowStep');
const User = require('../models/User');

const createWorkflow = async (req, res) => {
  try {
    const { name, description } = req.body;
    const workflow = await Workflow.create({
      name,
      description,
      createdBy: req.user._id,
    });
    res.status(201).json(workflow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getWorkflows = async (req, res) => {
  try {
    const workflows = await Workflow.find({ isActive: true })
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });
    res.json(workflows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getWorkflowById = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id)
      .populate('createdBy', 'name email role');
    if (!workflow) {
      return res.status(404).json({ message: 'Workflow not found' });
    }
    const steps = await WorkflowStep.find({ workflow: req.params.id })
      .populate('assignedTo', 'name email role')
      .sort({ stepNumber: 1 });
    res.json({ workflow, steps });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });
    res.json(workflow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });
    workflow.isActive = false;
    await workflow.save();
    res.json({ message: 'Workflow deactivated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const addStep = async (req, res) => {
  try {
    const { name, description, assignedRole, assignedTo } = req.body;

    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    if (assignedTo) {
      const user = await User.findById(assignedTo);
      if (!user) return res.status(404).json({ message: 'Assigned user not found' });
      if (user.role !== assignedRole) {
        return res.status(400).json({
          message: `User ${user.name} has role ${user.role}, but step requires ${assignedRole}`,
        });
      }
    }

    const lastStep = await WorkflowStep.findOne({ workflow: req.params.id })
      .sort({ stepNumber: -1 });
    const stepNumber = lastStep ? lastStep.stepNumber + 1 : 1;

    const step = await WorkflowStep.create({
      workflow: req.params.id,
      stepNumber,
      name,
      description,
      assignedRole,
      assignedTo: assignedTo || null,
    });

    await step.populate('assignedTo', 'name email role');
    res.status(201).json(step);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateStep = async (req, res) => {
  try {
    const step = await WorkflowStep.findOneAndUpdate(
      { _id: req.params.stepId, workflow: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!step) return res.status(404).json({ message: 'Step not found' });
    res.json(step);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteStep = async (req, res) => {
  try {
    const step = await WorkflowStep.findOneAndDelete({
      _id: req.params.stepId,
      workflow: req.params.id,
    });
    if (!step) return res.status(404).json({ message: 'Step not found' });

    const remainingSteps = await WorkflowStep.find({ workflow: req.params.id })
      .sort({ stepNumber: 1 });

    for (let i = 0; i < remainingSteps.length; i++) {
      remainingSteps[i].stepNumber = i + 1;
      await remainingSteps[i].save();
    }

    res.json({ message: 'Step deleted and steps renumbered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createWorkflow,
  getWorkflows,
  getWorkflowById,
  updateWorkflow,
  deleteWorkflow,
  addStep,
  updateStep,
  deleteStep,
};