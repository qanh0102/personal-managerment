const { z } = require("zod");

const createRecurringSchema = z.object({
  categoryId: z.string().min(1, "categoryId is required"),
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive("amount must be > 0"),
  note: z.string().optional().default(""),
  frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
  startDate: z.coerce.date(),       
  endDate: z.coerce.date().optional()
    .refine((v) => !v || v instanceof Date, "endDate invalid"),
});

const updateRecurringSchema = createRecurringSchema.partial();

module.exports = {
  createRecurringSchema,
  updateRecurringSchema,
};
