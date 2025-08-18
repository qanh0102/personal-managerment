const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createCategorySchema, updateCategorySchema, queryCategorySchema } = require('../validations/category.schema');
const { createCategory, listCategories, updateCategory, deleteCategory } = require('../controllers/category.controller');

router.use(auth);
router.post('/', validate(createCategorySchema), createCategory);
router.get('/', validate(queryCategorySchema, 'query'), listCategories);
router.patch('/:id', validate(updateCategorySchema), updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
