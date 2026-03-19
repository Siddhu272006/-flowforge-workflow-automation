const User = require('../models/User');
const Workflow = require('../models/Workflow');
const Process = require('../models/Process');
const Task = require('../models/Task');
const Leave = require('../models/Leave');

// @route GET /api/dashboard/stats
// @access All roles — filtered by role
const getStats = async (req, res) => {
  try {
    const role = req.user.role;
    const userId = req.user._id;

    if (role === 'Admin') {
      const [
        totalWorkflows, totalUsers, totalProcesses,
        runningProcesses, completedProcesses,
        pendingTasks, totalLeaves, pendingLeaves,
      ] = await Promise.all([
        Workflow.countDocuments({ isActive: true }),
        User.countDocuments(),
        Process.countDocuments(),
        Process.countDocuments({ status: 'Running' }),
        Process.countDocuments({ status: 'Completed' }),
        Task.countDocuments({ status: 'Pending' }),
        Leave.countDocuments(),
        Leave.countDocuments({ status: 'Pending' }),
      ]);

      return res.json({
        role: 'Admin',
        totalWorkflows, totalUsers, totalProcesses,
        runningProcesses, completedProcesses,
        pendingTasks, totalLeaves, pendingLeaves,
      });
    }

    if (role === 'Manager') {
      const [
        pendingTasks, completedTasks,
        pendingLeaves, totalLeaves,
        runningProcesses,
      ] = await Promise.all([
        Task.countDocuments({ assignedRole: 'Manager', status: 'Pending' }),
        Task.countDocuments({ assignedRole: 'Manager', status: 'Completed' }),
        Leave.countDocuments({ status: 'Pending' }),
        Leave.countDocuments(),
        Process.countDocuments({ status: 'Running' }),
      ]);

      return res.json({
        role: 'Manager',
        pendingTasks, completedTasks,
        pendingLeaves, totalLeaves,
        runningProcesses,
      });
    }

    if (role === 'Reviewer') {
      const [
        pendingTasks, completedTasks,
        myLeaves, myProcesses,
      ] = await Promise.all([
        Task.countDocuments({ assignedRole: 'Reviewer', status: 'Pending' }),
        Task.countDocuments({ assignedRole: 'Reviewer', status: 'Completed' }),
        Leave.countDocuments({ employee: userId }),
        Process.countDocuments({ startedBy: userId }),
      ]);

      return res.json({
        role: 'Reviewer',
        pendingTasks, completedTasks,
        myLeaves, myProcesses,
      });
    }

    // Employee
    const [
      pendingTasks, completedTasks,
      myLeaves, pendingLeaves,
      myProcesses,
    ] = await Promise.all([
      Task.countDocuments({ assignedRole: 'Employee', status: 'Pending' }),
      Task.countDocuments({ assignedRole: 'Employee', status: 'Completed' }),
      Leave.countDocuments({ employee: userId }),
      Leave.countDocuments({ employee: userId, status: 'Pending' }),
      Process.countDocuments({ startedBy: userId }),
    ]);

    return res.json({
      role: 'Employee',
      pendingTasks, completedTasks,
      myLeaves, pendingLeaves,
      myProcesses,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/dashboard/recent
// @access All roles
const getRecentActivity = async (req, res) => {
  try {
    const processes = await Process.find()
      .populate('workflow', 'name')
      .populate('startedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(5);

    const leaves = await Leave.find()
      .populate('employee', 'name role')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({ processes, leaves });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStats, getRecentActivity };