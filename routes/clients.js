const express = require('express');
const router = express.Router();
const {
  getClients, getClient, createClient, updateClient, deleteClient,
} = require('../controllers/clientController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/', getClients);
router.get('/:id', getClient);
router.post('/', authorize('admin', 'agent'), createClient);
router.put('/:id', authorize('admin', 'agent'), updateClient);
router.delete('/:id', authorize('admin'), deleteClient);

module.exports = router;
