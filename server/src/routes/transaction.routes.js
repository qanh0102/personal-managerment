const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createTransactionSchema, updateTransactionSchema, queryTransactionSchema } = require('../validations/transaction.schema');
const {
  createTransaction, listTransactions, getTransactionById, updateTransaction, deleteTransaction
} = require('../controllers/transaction.controller');

router.use(auth);

router.post('/', validate(createTransactionSchema), createTransaction);
router.get('/', validate(queryTransactionSchema, 'query'), listTransactions);
router.get('/:id', getTransactionById);
router.patch('/:id', validate(updateTransactionSchema), updateTransaction);
router.delete('/:id', deleteTransaction);

module.exports = router;