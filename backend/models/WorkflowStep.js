const mongoose = require('mongoose');

const workflowStepSchema = new mongoose.Schema(
  {
    workflow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
    },
    stepNumber: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Step name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    assignedRole: {
      type: String,
      enum: ['Admin', 'Manager', 'Reviewer', 'Employee'],
      required: [true, 'Assigned role is required'],
    },
    // NEW — specific person assigned to this step
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed', 'Rejected'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WorkflowStep', workflowStepSchema);