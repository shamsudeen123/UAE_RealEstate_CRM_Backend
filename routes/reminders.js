const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { runAllReminders } = require('../jobs/reminderScheduler');

// POST /api/reminders/run — admin-only manual trigger (useful for testing)
router.post('/run', protect, authorize('admin'), async (req, res, next) => {
  try {
    const result = await runAllReminders();
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
