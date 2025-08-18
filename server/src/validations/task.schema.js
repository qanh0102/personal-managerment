const { z } = require('zod');

const isoDate = z.string().refine(v => {
  if (!v) return true;
  const d = new Date(v);
  return !isNaN(d.getTime());
}, { message: 'dueDate must be a valid date string' });

const createTaskSchema = z.object({
  title: z.string().min(1, 'title is required'),
  description: z.string().optional().default(''),
  status: z.enum(['todo', 'doing', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: isoDate.optional(),
  tags: z.array(z.string()).optional().default([])
});

const updateTaskSchema = createTaskSchema.partial();

const queryTaskSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  status: z.enum(['todo', 'doing', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueFrom: isoDate.optional(),
  dueTo: isoDate.optional(),
  q: z.string().optional(),
  tags: z.string().optional(),
  sort: z.string().optional()
});

module.exports = { createTaskSchema, updateTaskSchema, queryTaskSchema };
