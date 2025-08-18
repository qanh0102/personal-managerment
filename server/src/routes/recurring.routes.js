const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { createRecurring, listRecurring, updateRecurring, deleteRecurring, triggerRecurring } = require('../controllers/recurring.controller');

router.use(auth);

router.post('/', createRecurring);
router.get('/', listRecurring);
router.patch('/:id', updateRecurring);
router.delete('/:id', deleteRecurring);
router.post('/trigger', triggerRecurring); // gọi tay để demo/test

module.exports = router;
