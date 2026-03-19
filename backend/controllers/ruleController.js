const Rule = require('../models/Rule');
const Workflow = require('../models/Workflow');
const WorkflowStep = require('../models/WorkflowStep');

const createRule = async (req, res) => {
  try {
    const { workflow, name, field, operator, value, targetStep } = req.body;
    const wf = await Workflow.findById(workflow);
    if (!wf) return res.status(404).json({ message: 'Workflow not found' });
    const step = await WorkflowStep.findOne({ _id: targetStep, workflow });
    if (!step) return res.status(404).json({ message: 'Target step not found in this workflow' });
    const rule = await Rule.create({ workflow, name, field, operator, value, targetStep });
    await rule.populate('targetStep', 'name stepNumber');
    res.status(201).json(rule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRulesByWorkflow = async (req, res) => {
  try {
    const rules = await Rule.find({ workflow: req.params.workflowId, isActive: true })
      .populate('targetStep', 'name stepNumber assignedRole');
    res.json(rules);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRuleById = async (req, res) => {
  try {
    const rule = await Rule.findById(req.params.id)
      .populate('targetStep', 'name stepNumber assignedRole')
      .populate('workflow', 'name');
    if (!rule) return res.status(404).json({ message: 'Rule not found' });
    res.json(rule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateRule = async (req, res) => {
  try {
    const rule = await Rule.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('targetStep', 'name stepNumber');
    if (!rule) return res.status(404).json({ message: 'Rule not found' });
    res.json(rule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteRule = async (req, res) => {
  try {
    const rule = await Rule.findById(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Rule not found' });
    rule.isActive = false;
    await rule.save();
    res.json({ message: 'Rule deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const evaluateRules = async (workflowId, data) => {
  const rules = await Rule.find({ workflow: workflowId, isActive: true })
    .populate('targetStep');
  for (const rule of rules) {
    const fieldValue = data[rule.field];
    if (fieldValue === undefined) continue;
    const ruleValue = isNaN(rule.value) ? rule.value : Number(rule.value);
    const compareValue = isNaN(fieldValue) ? fieldValue : Number(fieldValue);
    let matched = false;
    switch (rule.operator) {
      case 'greaterThan': matched = compareValue > ruleValue; break;
      case 'lessThan':    matched = compareValue < ruleValue; break;
      case 'equals':      matched = compareValue == ruleValue; break;
      case 'notEquals':   matched = compareValue != ruleValue; break;
      case 'contains':    matched = String(fieldValue).includes(String(rule.value)); break;
    }
    if (matched) return rule.targetStep;
  }
  return null;
};

module.exports = { createRule, getRulesByWorkflow, getRuleById, updateRule, deleteRule, evaluateRules };