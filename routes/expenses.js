const express = require('express');
const router = express.Router();
const {
  getExpenses, createExpense, updateExpense, deleteExpense,
} = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

router.get('/', getExpenses);
router.post('/', authorize('admin', 'accountant'), createExpense);
router.put('/:id', authorize('admin', 'accountant'), updateExpense);
router.delete('/:id', authorize('admin'), deleteExpense);

module.exports = router;
