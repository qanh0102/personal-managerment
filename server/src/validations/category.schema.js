const { z } = require('zod');

const createCategorySchema = z.object({
  name: z.string().min(1, 'name is required'),
  kind: z.enum(['income', 'expense']),
  icon: z.string().optional().default('')
});

const updateCategorySchema = createCategorySchema.partial();

const queryCategorySchema = z.object({
  kind: z.enum(['income', 'expense']).optional(),
  q: z.string().optional()
});

module.exports = { createCategorySchema, updateCategorySchema, queryCategorySchema };
