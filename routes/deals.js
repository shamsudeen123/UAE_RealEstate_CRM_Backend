const express = require('express');
const router = express.Router();
const {
  getDeals, getDeal, createDeal, updateDeal, deleteDeal,
} = require('../controllers/dealController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/', getDeals);
router.get('/:id', getDeal);
router.post('/', authorize('admin', 'agent'), createDeal);
router.put('/:id', authorize('admin', 'agent'), updateDeal);
router.delete('/:id', authorize('admin'), deleteDeal);

module.exports = router;
