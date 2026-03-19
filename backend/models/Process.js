const mongoose = require('mongoose');

const processSchema = new mongoose.Schema(
  {
    workflow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
    },
    startedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    currentStep: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkflowStep',
      default: null,
    },
    status: {
      type: String,
      enum: ['Running', 'Completed', 'Rejected', 'Cancelled'],
      default: 'Running',
    },
    // Dynamic data submitted when starting the process
    // e.g. { amount: 15000, department: "Engineering" }
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Process', processSchema);