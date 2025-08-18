const { z } = require('zod');

const dateStr = z.string().refine(v => {
  const d = new Date(v);
  return !isNaN(d.getTime());
}, { message: 'date must be a valid date string' });

const createTransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.coerce.number().nonnegative(),
  categoryId: z.string().min(1, 'categoryId required'),
  note: z.string().optional().default(''),
  date: dateStr,
  attachmentUrl: z.string().optional().default('')
});

const updateTransactionSchema = createTransactionSchema.partial();

const queryTransactionSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  type: z.enum(['income', 'expense']).optional(),
  categoryId: z.string().optional(),
  from: dateStr.optional(),
  to: dateStr.optional(),
  q: z.string().optional(),          // tìm theo note (text)
  sort: z.string().optional()        // vd "-date,amount"
});

module.exports = { createTransactionSchema, updateTransactionSchema, queryTransactionSchema };