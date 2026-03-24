import { z } from 'zod';

// Common validation patterns
const cuidSchema = z.string().cuid('Invalid ID format');
const nonEmptyStringSchema = z.string().min(1, 'Field is required').trim();
const optionalCuidSchema = z.string().cuid('Invalid ID format').optional();

// Enum validations based on Prisma schema
const prioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'], {
  errorMap: () => ({ message: 'Priority must be LOW, MEDIUM, HIGH, or URGENT' })
});

const taskStatusSchema = z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED'], {
  errorMap: () => ({ message: 'Status must be TODO, IN_PROGRESS, REVIEW, DONE, or CANCELLED' })
});

// Create task validation
export const createTaskSchema = z.object({
  body: z.object({
    title: nonEmptyStringSchema.max(255, 'Title is too long'),
    description: z.string().max(2000, 'Description is too long').optional(),
    priority: prioritySchema.default('MEDIUM'),
    status: taskStatusSchema.default('TODO'),
    dueDate: z.string().datetime('Invalid due date format').optional(),
    startDate: z.string().datetime('Invalid start date format').optional(),
    projectId: optionalCuidSchema,
    categoryId: optionalCuidSchema,
    parentId: optionalCuidSchema,
    estimatedMinutes: z.number().int().min(1, 'Estimated minutes must be at least 1').optional(),
    isRecurring: z.boolean().optional().default(false),
    recurringPattern: z.string().max(100, 'Recurring pattern is too long').optional(),
    tagIds: z.array(cuidSchema).optional().default([])
  }).refine(data => {
    // If recurring is true, pattern should be provided
    if (data.isRecurring && !data.recurringPattern) {
      return false;
    }
    // If start date and due date are provided, start date should be before due date
    if (data.startDate && data.dueDate) {
      return new Date(data.startDate) <= new Date(data.dueDate);
    }
    return true;
  }, {
    message: 'Invalid date range or missing recurring pattern',
    path: ['startDate', 'dueDate', 'recurringPattern']
  })
});

// Update task validation
export const updateTaskSchema = z.object({
  params: z.object({
    id: cuidSchema
  }),
  body: z.object({
    title: z.string().min(1, 'Title cannot be empty').max(255, 'Title is too long').trim().optional(),
    description: z.string().max(2000, 'Description is too long').optional(),
    priority: prioritySchema.optional(),
    status: taskStatusSchema.optional(),
    dueDate: z.string().datetime('Invalid due date format').nullable().optional(),
    startDate: z.string().datetime('Invalid start date format').nullable().optional(),
    completedAt: z.string().datetime('Invalid completion date format').nullable().optional(),
    projectId: optionalCuidSchema.nullable().optional(),
    categoryId: optionalCuidSchema.nullable().optional(),
    parentId: optionalCuidSchema.nullable().optional(),
    estimatedMinutes: z.number().int().min(1, 'Estimated minutes must be at least 1').nullable().optional(),
    actualMinutes: z.number().int().min(1, 'Actual minutes must be at least 1').nullable().optional(),
    isRecurring: z.boolean().optional(),
    recurringPattern: z.string().max(100, 'Recurring pattern is too long').nullable().optional(),
    sortOrder: z.number().int().min(0, 'Sort order cannot be negative').optional(),
    tagIds: z.array(cuidSchema).optional()
  }).refine(data => {
    // If recurring is true, pattern should be provided
    if (data.isRecurring && !data.recurringPattern) {
      return false;
    }
    // If start date and due date are provided, start date should be before due date
    if (data.startDate && data.dueDate) {
      return new Date(data.startDate) <= new Date(data.dueDate);
    }
    return true;
  }, {
    message: 'Invalid date range or missing recurring pattern',
    path: ['startDate', 'dueDate', 'recurringPattern']
  })
});

// Get task by ID validation
export const getTaskSchema = z.object({
  params: z.object({
    id: cuidSchema
  })
});

// Delete task validation
export const deleteTaskSchema = z.object({
  params: z.object({
    id: cuidSchema
  })
});

// Get tasks list validation (with filtering and pagination)
export const getTasksSchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/, 'Page must be a number').transform(Number).default('1'),
    limit: z.string().regex(/^\d+$/, 'Limit must be a number').transform(Number).default('10'),
    status: taskStatusSchema.optional(),
    priority: prioritySchema.optional(),
    projectId: optionalCuidSchema,
    categoryId: optionalCuidSchema,
    parentId: optionalCuidSchema,
    search: z.string().max(100, 'Search term is too long').optional(),
    sortBy: z.enum(['createdAt', 'updatedAt', 'dueDate', 'priority', 'title', 'sortOrder']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    dueDateFrom: z.string().datetime('Invalid date format').optional(),
    dueDateTo: z.string().datetime('Invalid date format').optional(),
    completed: z.string().transform(val => val === 'true').optional(),
    overdue: z.string().transform(val => val === 'true').optional(),
    includeSubtasks: z.string().transform(val => val === 'true').default('false'),
    includeCompleted: z.string().transform(val => val === 'true').default('true')
  }).refine(data => {
    // Validate page and limit ranges
    if (data.page < 1 || data.page > 1000) return false;
    if (data.limit < 1 || data.limit > 100) return false;

    // Validate date range
    if (data.dueDateFrom && data.dueDateTo) {
      return new Date(data.dueDateFrom) <= new Date(data.dueDateTo);
    }
    return true;
  }, {
    message: 'Invalid pagination parameters or date range',
    path: ['page', 'limit', 'dueDateFrom', 'dueDateTo']
  })
});

// Complete task validation
export const completeTaskSchema = z.object({
  params: z.object({
    id: cuidSchema
  }),
  body: z.object({
    actualMinutes: z.number().int().min(1, 'Actual minutes must be at least 1').optional(),
    completionNote: z.string().max(500, 'Completion note is too long').optional()
  })
});

// Duplicate task validation
export const duplicateTaskSchema = z.object({
  params: z.object({
    id: cuidSchema
  }),
  body: z.object({
    includeSubtasks: z.boolean().optional().default(false),
    newTitle: z.string().min(1, 'New title is required').max(255, 'Title is too long').trim().optional()
  })
});

// Bulk operations validation
export const bulkUpdateTasksSchema = z.object({
  body: z.object({
    taskIds: z.array(cuidSchema).min(1, 'At least one task ID is required').max(100, 'Too many tasks selected'),
    updates: z.object({
      status: taskStatusSchema.optional(),
      priority: prioritySchema.optional(),
      projectId: optionalCuidSchema.nullable().optional(),
      categoryId: optionalCuidSchema.nullable().optional(),
      dueDate: z.string().datetime('Invalid due date format').nullable().optional(),
      tagIds: z.array(cuidSchema).optional()
    }).refine(data => {
      // At least one field must be provided for update
      return Object.values(data).some(value => value !== undefined);
    }, {
      message: 'At least one field must be provided for update'
    })
  })
});

export const bulkDeleteTasksSchema = z.object({
  body: z.object({
    taskIds: z.array(cuidSchema).min(1, 'At least one task ID is required').max(100, 'Too many tasks selected')
  })
});

// Reorder tasks validation
export const reorderTasksSchema = z.object({
  body: z.object({
    taskOrders: z.array(z.object({
      id: cuidSchema,
      sortOrder: z.number().int().min(0, 'Sort order cannot be negative')
    })).min(1, 'At least one task order is required').max(100, 'Too many tasks to reorder')
  })
});

// Task statistics validation
export const getTaskStatsSchema = z.object({
  query: z.object({
    period: z.enum(['week', 'month', 'quarter', 'year']).default('week'),
    projectId: optionalCuidSchema,
    categoryId: optionalCuidSchema
  })
});

// Export types for TypeScript
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type GetTaskInput = z.infer<typeof getTaskSchema>;
export type DeleteTaskInput = z.infer<typeof deleteTaskSchema>;
export type GetTasksInput = z.infer<typeof getTasksSchema>;
export type CompleteTaskInput = z.infer<typeof completeTaskSchema>;
export type DuplicateTaskInput = z.infer<typeof duplicateTaskSchema>;
export type BulkUpdateTasksInput = z.infer<typeof bulkUpdateTasksSchema>;
export type BulkDeleteTasksInput = z.infer<typeof bulkDeleteTasksSchema>;
export type ReorderTasksInput = z.infer<typeof reorderTasksSchema>;
export type GetTaskStatsInput = z.infer<typeof getTaskStatsSchema>;