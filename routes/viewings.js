const express = require('express');
const router = express.Router();
const {
  getViewings, getViewing, createViewing, updateViewing, deleteViewing,
} = require('../controllers/viewingController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/', getViewings);
router.get('/:id', getViewing);
router.post('/', authorize('admin', 'agent'), createViewing);
router.put('/:id', authorize('admin', 'agent'), updateViewing);
router.delete('/:id', authorize('admin', 'agent'), deleteViewing);

module.exports = router;
