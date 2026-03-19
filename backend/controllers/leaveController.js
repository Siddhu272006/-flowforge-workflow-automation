const Leave = require('../models/Leave');

// @route POST /api/leave
// @access Employee, Reviewer
const applyLeave = async (req, res) => {
  try {
    const { leaveType, fromDate, toDate, reason } = req.body;

    const from = new Date(fromDate);
    const to = new Date(toDate);

    if (to < from) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const totalDays = Math.ceil((to - from) / (1000 * 60 * 60 * 24)) + 1;

    const leave = await Leave.create({
      employee: req.user._id,
      leaveType,
      fromDate: from,
      toDate: to,
      totalDays,
      reason,
    });

    await leave.populate('employee', 'name email role');
    res.status(201).json(leave);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/leave
// @access All roles
const getLeaves = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'Employee' || req.user.role === 'Reviewer') {
      // Only own leaves
      filter.employee = req.user._id;
    } else if (req.user.role === 'Manager') {
      // All employee leaves pending approval
      filter = {};
    }
    // Admin sees all

    const leaves = await Leave.find(filter)
      .populate('employee', 'name email role')
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/leave/stats
// @access All roles
const getLeaveStats = async (req, res) => {
  try {
    const filter = (req.user.role === 'Employee' || req.user.role === 'Reviewer')
      ? { employee: req.user._id }
      : {};

    const [pending, approved, rejected, total] = await Promise.all([
      Leave.countDocuments({ ...filter, status: 'Pending' }),
      Leave.countDocuments({ ...filter, status: 'Approved' }),
      Leave.countDocuments({ ...filter, status: 'Rejected' }),
      Leave.countDocuments(filter),
    ]);

    res.json({ pending, approved, rejected, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/leave/:id/action
// @access Manager, Admin
const actionLeave = async (req, res) => {
  try {
    const { action, comment } = req.body;

    if (!['Approved', 'Rejected'].includes(action)) {
      return res.status(400).json({ message: 'Action must be Approved or Rejected' });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: `Leave already ${leave.status}` });
    }

    leave.status = action;
    leave.reviewedBy = req.user._id;
    leave.reviewComment = comment || '';
    leave.reviewedAt = new Date();
    await leave.save();

    await leave.populate('employee', 'name email role');
    await leave.populate('reviewedBy', 'name role');

    res.json(leave);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/leave/:id
// @access Employee (own pending leave only)
const cancelLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    if (leave.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this leave' });
    }

    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: 'Can only cancel pending leaves' });
    }

    await Leave.findByIdAndDelete(req.params.id);
    res.json({ message: 'Leave cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { applyLeave, getLeaves, getLeaveStats, actionLeave, cancelLeave };