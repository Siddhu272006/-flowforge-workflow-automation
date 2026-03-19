const mongoose = require('mongoose');

const ruleSchema = new mongoose.Schema(
  {
    workflow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Rule name is required'],
      trim: true,
    },
    // The field to check e.g. "amount", "department", "priority"
    field: {
      type: String,
      required: [true, 'Field is required'],
      trim: true,
    },
    // Operator: greaterThan, lessThan, equals, notEquals, contains
    operator: {
      type: String,
      enum: ['greaterThan', 'lessThan', 'equals', 'notEquals', 'contains'],
      required: true,
    },
    // Value to compare against e.g. 10000
    value: {
      type: String,
      required: [true, 'Value is required'],
    },
    // Which step to jump to when rule matches
    targetStep: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkflowStep',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Rule', ruleSchema);