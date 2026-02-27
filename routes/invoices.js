const express = require('express');
const router = express.Router();
const { getInvoices, getInvoice, createInvoice } = require('../controllers/invoiceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/', getInvoices);
router.get('/:id', getInvoice);
router.post('/', authorize('admin', 'accountant'), createInvoice);

module.exports = router;
