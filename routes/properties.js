const express = require('express');
const router = express.Router();
const {
  getProperties, getProperty, createProperty, updateProperty, deleteProperty,
} = require('../controllers/propertyController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/', getProperties);
router.get('/:id', getProperty);
router.post('/', authorize('admin', 'agent'), createProperty);
router.put('/:id', authorize('admin', 'agent'), updateProperty);
router.delete('/:id', authorize('admin'), deleteProperty);

module.exports = router;
