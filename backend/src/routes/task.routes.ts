import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate, authorizeResource } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import {
  createTaskSchema,
  updateTaskSchema,
  getTaskSchema,
  deleteTaskSchema,
  getTasksSchema,
  completeTaskSchema,
  duplicateTaskSchema,
  bulkUpdateTasksSchema,
  bulkDeleteTasksSchema,
  reorderTasksSchema,
  getTaskStatsSchema
} from '../validators/task.validator';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Unique identifier for the task
 *         title:
 *           type: string
 *           description: Task title
 *         description:
 *           type: string
 *           description: Task description
 *         priority:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, URGENT]
 *           description: Task priority level
 *         status:
 *           type: string
 *           enum: [TODO, IN_PROGRESS, REVIEW, DONE, CANCELLED]
 *           description: Current task status
 *         dueDate:
 *           type: string
 *           format: date-time
 *           description: Task due date
 *         startDate:
 *           type: string
 *           format: date-time
 *           description: Task start date
 *         completedAt:
 *           type: string
 *           format: date-time
 *           description: Task completion timestamp
 *         userId:
 *           type: string
 *           description: ID of the user who owns the task
 *         projectId:
 *           type: string
 *           description: ID of the project this task belongs to
 *         categoryId:
 *           type: string
 *           description: ID of the category this task belongs to
 *         parentId:
 *           type: string
 *           description: ID of the parent task (for subtasks)
 *         estimatedMinutes:
 *           type: integer
 *           description: Estimated time to complete in minutes
 *         actualMinutes:
 *           type: integer
 *           description: Actual time spent on the task in minutes
 *         isRecurring:
 *           type: boolean
 *           description: Whether this is a recurring task
 *         recurringPattern:
 *           type: string
 *           description: CRON-like pattern for recurring tasks
 *         sortOrder:
 *           type: integer
 *           description: Order for sorting tasks
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         user:
 *           $ref: '#/components/schemas/UserProfile'
 *         project:
 *           $ref: '#/components/schemas/ProjectInfo'
 *         category:
 *           $ref: '#/components/schemas/CategoryInfo'
 *         tags:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/TagInfo'
 *
 *     TaskCreate:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         title:
 *           type: string
 *           minLength: 1
 *           maxLength: 255
 *         description:
 *           type: string
 *           maxLength: 2000
 *         priority:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, URGENT]
 *           default: MEDIUM
 *         status:
 *           type: string
 *           enum: [TODO, IN_PROGRESS, REVIEW, DONE, CANCELLED]
 *           default: TODO
 *         dueDate:
 *           type: string
 *           format: date-time
 *         startDate:
 *           type: string
 *           format: date-time
 *         projectId:
 *           type: string
 *         categoryId:
 *           type: string
 *         parentId:
 *           type: string
 *         estimatedMinutes:
 *           type: integer
 *           minimum: 1
 *         isRecurring:
 *           type: boolean
 *           default: false
 *         recurringPattern:
 *           type: string
 *           maxLength: 100
 *         tagIds:
 *           type: array
 *           items:
 *             type: string
 *
 *     TaskUpdate:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           minLength: 1
 *           maxLength: 255
 *         description:
 *           type: string
 *           maxLength: 2000
 *         priority:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, URGENT]
 *         status:
 *           type: string
 *           enum: [TODO, IN_PROGRESS, REVIEW, DONE, CANCELLED]
 *         dueDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         startDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         completedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         projectId:
 *           type: string
 *           nullable: true
 *         categoryId:
 *           type: string
 *           nullable: true
 *         parentId:
 *           type: string
 *           nullable: true
 *         estimatedMinutes:
 *           type: integer
 *           minimum: 1
 *           nullable: true
 *         actualMinutes:
 *           type: integer
 *           minimum: 1
 *           nullable: true
 *         isRecurring:
 *           type: boolean
 *         recurringPattern:
 *           type: string
 *           maxLength: 100
 *           nullable: true
 *         sortOrder:
 *           type: integer
 *           minimum: 0
 *         tagIds:
 *           type: array
 *           items:
 *             type: string
 */

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks for the authenticated user
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of tasks per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [TODO, IN_PROGRESS, REVIEW, DONE, CANCELLED]
 *         description: Filter by task status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, URGENT]
 *         description: Filter by priority
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: string
 *         description: Filter by project ID
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *         description: Filter by category ID
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in title and description
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, dueDate, priority, title, sortOrder]
 *           default: createdAt
 *         description: Sort field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort direction
 *       - in: query
 *         name: includeSubtasks
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include subtasks in results
 *       - in: query
 *         name: includeCompleted
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Include completed tasks
 *       - in: query
 *         name: overdue
 *         schema:
 *           type: boolean
 *         description: Filter overdue tasks only
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     tasks:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Task'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         totalCount:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *                         hasNext:
 *                           type: boolean
 *                         hasPrev:
 *                           type: boolean
 *       401:
 *         description: Authentication required
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskCreate'
 *     responses:
 *       201:
 *         description: Task created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Task created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     task:
 *                       $ref: '#/components/schemas/Task'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 */
router.get('/', authenticate, validate(getTasksSchema), taskController.getTasks);
router.post('/', authenticate, validate(createTaskSchema), taskController.createTask);

/**
 * @swagger
 * /api/tasks/stats:
 *   get:
 *     summary: Get task statistics
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [week, month, quarter, year]
 *           default: week
 *         description: Statistics period
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: string
 *         description: Filter by project ID
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *         description: Filter by category ID
 *     responses:
 *       200:
 *         description: Task statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     stats:
 *                       type: object
 *                       properties:
 *                         period:
 *                           type: string
 *                         summary:
 *                           type: object
 *                           properties:
 *                             total:
 *                               type: integer
 *                             completed:
 *                               type: integer
 *                             inProgress:
 *                               type: integer
 *                             overdue:
 *                               type: integer
 *                             completionRate:
 *                               type: number
 *                         byPriority:
 *                           type: object
 *                         byStatus:
 *                           type: object
 */
router.get('/stats', authenticate, validate(getTaskStatsSchema), taskController.getTaskStats);

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Get a specific task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     task:
 *                       $ref: '#/components/schemas/Task'
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskUpdate'
 *     responses:
 *       200:
 *         description: Task updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Task updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     task:
 *                       $ref: '#/components/schemas/Task'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Task deleted successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 */
router.get('/:id', authenticate, validate(getTaskSchema), authorizeResource('task', (req) => req.params.id), taskController.getTask);
router.put('/:id', authenticate, validate(updateTaskSchema), authorizeResource('task', (req) => req.params.id), taskController.updateTask);
router.delete('/:id', authenticate, validate(deleteTaskSchema), authorizeResource('task', (req) => req.params.id), taskController.deleteTask);

/**
 * @swagger
 * /api/tasks/{id}/complete:
 *   post:
 *     summary: Mark a task as completed
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               actualMinutes:
 *                 type: integer
 *                 minimum: 1
 *                 description: Actual time spent on the task
 *               completionNote:
 *                 type: string
 *                 maxLength: 500
 *                 description: Optional completion note
 *     responses:
 *       200:
 *         description: Task completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Task completed successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     task:
 *                       $ref: '#/components/schemas/Task'
 *       400:
 *         description: Task is already completed
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 */
router.post('/:id/complete', authenticate, validate(completeTaskSchema), authorizeResource('task', (req) => req.params.id), taskController.completeTask);

/**
 * @swagger
 * /api/tasks/{id}/duplicate:
 *   post:
 *     summary: Duplicate a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID to duplicate
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               includeSubtasks:
 *                 type: boolean
 *                 default: false
 *                 description: Whether to include subtasks in duplication
 *               newTitle:
 *                 type: string
 *                 description: Optional new title for the duplicated task
 *     responses:
 *       201:
 *         description: Task duplicated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Task duplicated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     task:
 *                       $ref: '#/components/schemas/Task'
 */
router.post('/:id/duplicate', authenticate, validate(duplicateTaskSchema), authorizeResource('task', (req) => req.params.id), taskController.duplicateTask);

/**
 * @swagger
 * /api/tasks/bulk/update:
 *   put:
 *     summary: Bulk update multiple tasks
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - taskIds
 *               - updates
 *             properties:
 *               taskIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 minItems: 1
 *                 maxItems: 100
 *                 description: Array of task IDs to update
 *               updates:
 *                 type: object
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [TODO, IN_PROGRESS, REVIEW, DONE, CANCELLED]
 *                   priority:
 *                     type: string
 *                     enum: [LOW, MEDIUM, HIGH, URGENT]
 *                   projectId:
 *                     type: string
 *                     nullable: true
 *                   categoryId:
 *                     type: string
 *                     nullable: true
 *                   dueDate:
 *                     type: string
 *                     format: date-time
 *                     nullable: true
 *                   tagIds:
 *                     type: array
 *                     items:
 *                       type: string
 *     responses:
 *       200:
 *         description: Tasks updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: 5 tasks updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     updatedCount:
 *                       type: integer
 *                     taskIds:
 *                       type: array
 *                       items:
 *                         type: string
 */
router.put('/bulk/update', authenticate, validate(bulkUpdateTasksSchema), taskController.bulkUpdateTasks);

/**
 * @swagger
 * /api/tasks/bulk/delete:
 *   delete:
 *     summary: Bulk delete multiple tasks
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - taskIds
 *             properties:
 *               taskIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 minItems: 1
 *                 maxItems: 100
 *                 description: Array of task IDs to delete
 *     responses:
 *       200:
 *         description: Tasks deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: 5 tasks deleted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     deletedCount:
 *                       type: integer
 *                     taskIds:
 *                       type: array
 *                       items:
 *                         type: string
 */
router.delete('/bulk/delete', authenticate, validate(bulkDeleteTasksSchema), taskController.bulkDeleteTasks);

/**
 * @swagger
 * /api/tasks/reorder:
 *   put:
 *     summary: Reorder tasks by updating sort order
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - taskOrders
 *             properties:
 *               taskOrders:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - id
 *                     - sortOrder
 *                   properties:
 *                     id:
 *                       type: string
 *                       description: Task ID
 *                     sortOrder:
 *                       type: integer
 *                       minimum: 0
 *                       description: New sort order position
 *                 minItems: 1
 *                 maxItems: 100
 *     responses:
 *       200:
 *         description: Tasks reordered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Tasks reordered successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     reorderedCount:
 *                       type: integer
 */
router.put('/reorder', authenticate, validate(reorderTasksSchema), taskController.reorderTasks);

export default router;