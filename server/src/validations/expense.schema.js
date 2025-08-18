const { z } = require('zod');

const dateStr = z.string().refine(v => {
  if (!v) return false;
  const d = new Date(v);
  return !isNaN(d.getTime());
}, { message: 'date must be a valid date string' });

const createExpenseSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().nonnegative(),
  categoryId: z.string().min(1, 'categoryId required'),
  note: z.string().optional().default(''),
  date: dateStr,
  attachmentUrl: z.string().optional().default('')
});

const updateExpenseSchema = createExpenseSchema.partial();

const queryExpenseSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  type: z.enum(['income', 'expense']).optional(),
  categoryId: z.string().optional(),
  from: dateStr.optional(),
  to: dateStr.optional(),
  q: z.string().optional(),
  sort: z.string().optional() // ví dụ: "-date,amount"
});

module.exports = { createExpenseSchema, updateExpenseSchema, queryExpenseSchema };
