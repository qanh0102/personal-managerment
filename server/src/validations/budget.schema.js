const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');
const ymRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
const baseBudget = z.object({
  categoryId: objectId,
  limitAmount: z.number().min(0, 'limitAmount must be >= 0'),
  period: z.enum(['weekly', 'monthly', 'yearly']).default('monthly'),
  startMonth: z.string().regex(ymRegex, 'startMonth must be YYYY-MM'),
});

const createBudgetSchema = baseBudget;
const updateBudgetSchema = baseBudget.partial();

const queryBudgetSchema = z.object({
  month: z.string().regex(ymRegex).optional(),
  categoryId: objectId.optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

module.exports = {
  createBudgetSchema,
  updateBudgetSchema,
  queryBudgetSchema,
};
