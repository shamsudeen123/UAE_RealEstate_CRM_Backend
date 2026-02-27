const express = require('express');
const router = express.Router();
const {
  getLeads, getLead, createLead, updateLead, deleteLead,
} = require('../controllers/leadController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/', getLeads);
router.get('/:id', getLead);
router.post('/', authorize('admin', 'agent'), createLead);
router.put('/:id', authorize('admin', 'agent'), updateLead);
router.delete('/:id', authorize('admin'), deleteLead);

module.exports = router;
