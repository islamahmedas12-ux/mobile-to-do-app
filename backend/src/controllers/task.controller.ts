import { Request, Response, NextFunction } from 'express';
import { databaseService } from '../services/database.service';
import { logger } from '../utils/logger';
import { ValidationError, NotFoundError, AuthorizationError } from '../utils/AppError';
import { Prisma } from '@prisma/client';

class TaskController {
  /**
   * Create a new task
   */
  async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { tagIds, ...taskData } = req.body;

      // Validate project access if projectId is provided
      if (taskData.projectId) {
        const projectMember = await databaseService.getClient().projectMember.findFirst({
          where: {
            projectId: taskData.projectId,
            userId: req.user.id
          }
        });

        if (!projectMember) {
          return next(new AuthorizationError('Access denied to this project', 'PROJECT_ACCESS_DENIED'));
        }
      }

      // Validate parent task access if parentId is provided
      if (taskData.parentId) {
        const parentTask = await databaseService.getClient().task.findFirst({
          where: {
            id: taskData.parentId,
            userId: req.user.id
          }
        });

        if (!parentTask) {
          return next(new NotFoundError('Parent task not found', 'PARENT_TASK_NOT_FOUND'));
        }
      }

      // Validate category ownership if categoryId is provided
      if (taskData.categoryId) {
        const category = await databaseService.getClient().category.findFirst({
          where: {
            id: taskData.categoryId,
            OR: [
              { userId: req.user.id },
              { project: { members: { some: { userId: req.user.id } } } }
            ]
          }
        });

        if (!category) {
          return next(new NotFoundError('Category not found', 'CATEGORY_NOT_FOUND'));
        }
      }

      // Prepare task data with user ID
      const taskToCreate = {
        ...taskData,
        userId: req.user.id,
        dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
        startDate: taskData.startDate ? new Date(taskData.startDate) : null,
      };

      // Create task with tags in a transaction
      const task = await databaseService.getClient().$transaction(async (prisma) => {
        // Create the task
        const newTask = await prisma.task.create({
          data: taskToCreate,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                avatar: true
              }
            },
            project: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            category: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            parent: {
              select: {
                id: true,
                title: true
              }
            },
            tags: {
              include: {
                tag: {
                  select: {
                    id: true,
                    name: true,
                    color: true
                  }
                }
              }
            },
            _count: {
              select: {
                subtasks: true,
                comments: true,
                attachments: true
              }
            }
          }
        });

        // Add tags if provided
        if (tagIds && tagIds.length > 0) {
          // Validate tags belong to user
          const userTags = await prisma.tag.findMany({
            where: {
              id: { in: tagIds },
              userId: req.user!.id
            }
          });

          if (userTags.length !== tagIds.length) {
            throw new ValidationError('One or more tags are invalid', 'INVALID_TAGS');
          }

          // Create tag associations
          await prisma.taskTag.createMany({
            data: tagIds.map((tagId: string) => ({
              taskId: newTask.id,
              tagId
            }))
          });

          // Fetch the task again with tags
          return await prisma.task.findUnique({
            where: { id: newTask.id },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                  avatar: true
                }
              },
              project: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                  icon: true
                }
              },
              category: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                  icon: true
                }
              },
              parent: {
                select: {
                  id: true,
                  title: true
                }
              },
              tags: {
                include: {
                  tag: {
                    select: {
                      id: true,
                      name: true,
                      color: true
                    }
                  }
                }
              },
              _count: {
                select: {
                  subtasks: true,
                  comments: true,
                  attachments: true
                }
              }
            }
          });
        }

        return newTask;
      });

      // Log activity
      await databaseService.getClient().activity.create({
        data: {
          action: 'TASK_CREATED',
          userId: req.user.id,
          taskId: task!.id,
          details: {
            taskTitle: task!.title,
            priority: task!.priority
          }
        }
      });

      res.status(201).json({
        status: 'success',
        message: 'Task created successfully',
        data: {
          task
        }
      });

      logger.info(`Task created: ${task!.id}`, {
        userId: req.user.id,
        taskId: task!.id,
        title: task!.title
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all tasks for the authenticated user
   */
  async getTasks(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const {
        page,
        limit,
        status,
        priority,
        projectId,
        categoryId,
        parentId,
        search,
        sortBy,
        sortOrder,
        dueDateFrom,
        dueDateTo,
        completed,
        overdue,
        includeSubtasks,
        includeCompleted
      } = req.query as any;

      const skip = (page - 1) * limit;

      // Build where clause
      const where: Prisma.TaskWhereInput = {
        userId: req.user.id,
      };

      // Status filter
      if (status) {
        where.status = status;
      }

      // Completed filter
      if (completed !== undefined) {
        if (completed) {
          where.status = 'DONE';
        } else {
          where.status = { not: 'DONE' };
        }
      }

      // Include completed filter
      if (!includeCompleted) {
        where.status = { not: 'DONE' };
      }

      // Priority filter
      if (priority) {
        where.priority = priority;
      }

      // Project filter
      if (projectId) {
        where.projectId = projectId;
      }

      // Category filter
      if (categoryId) {
        where.categoryId = categoryId;
      }

      // Parent filter
      if (parentId) {
        where.parentId = parentId;
      } else if (!includeSubtasks) {
        // Exclude subtasks if not explicitly requested
        where.parentId = null;
      }

      // Search filter
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ];
      }

      // Date range filter
      if (dueDateFrom || dueDateTo) {
        where.dueDate = {};
        if (dueDateFrom) {
          where.dueDate.gte = new Date(dueDateFrom);
        }
        if (dueDateTo) {
          where.dueDate.lte = new Date(dueDateTo);
        }
      }

      // Overdue filter
      if (overdue) {
        where.dueDate = {
          lt: new Date(),
          ...where.dueDate
        };
        where.status = { not: 'DONE' };
      }

      // Build order by clause
      let orderBy: Prisma.TaskOrderByWithRelationInput[] = [];

      switch (sortBy) {
        case 'priority':
          // Custom priority ordering: URGENT > HIGH > MEDIUM > LOW
          orderBy = [
            {
              priority: sortOrder === 'asc' ? 'asc' : 'desc'
            }
          ];
          break;
        case 'dueDate':
          orderBy = [
            {
              dueDate: {
                sort: sortOrder === 'asc' ? 'asc' : 'desc',
                nulls: 'last'
              }
            }
          ];
          break;
        case 'sortOrder':
          orderBy = [
            { sortOrder: sortOrder === 'asc' ? 'asc' : 'desc' }
          ];
          break;
        default:
          orderBy = [
            { [sortBy]: sortOrder === 'asc' ? 'asc' : 'desc' }
          ];
      }

      // Add secondary sort by creation date
      orderBy.push({ createdAt: 'desc' });

      // Execute query
      const [tasks, totalCount] = await Promise.all([
        databaseService.getClient().task.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                avatar: true
              }
            },
            project: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            category: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            parent: {
              select: {
                id: true,
                title: true
              }
            },
            tags: {
              include: {
                tag: {
                  select: {
                    id: true,
                    name: true,
                    color: true
                  }
                }
              }
            },
            _count: {
              select: {
                subtasks: true,
                comments: true,
                attachments: true
              }
            }
          },
          orderBy,
          skip,
          take: limit
        }),
        databaseService.getClient().task.count({ where })
      ]);

      const totalPages = Math.ceil(totalCount / limit);

      res.json({
        status: 'success',
        data: {
          tasks,
          pagination: {
            page,
            limit,
            totalCount,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a specific task by ID
   */
  async getTask(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { id } = req.params;

      const task = await databaseService.getClient().task.findFirst({
        where: {
          id,
          OR: [
            { userId: req.user.id },
            { shares: { some: { userId: req.user.id } } },
            { project: { members: { some: { userId: req.user.id } } } }
          ]
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              avatar: true
            }
          },
          project: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true
            }
          },
          category: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true
            }
          },
          parent: {
            select: {
              id: true,
              title: true
            }
          },
          subtasks: {
            select: {
              id: true,
              title: true,
              status: true,
              priority: true,
              dueDate: true,
              createdAt: true
            },
            orderBy: {
              sortOrder: 'asc'
            }
          },
          tags: {
            include: {
              tag: {
                select: {
                  id: true,
                  name: true,
                  color: true
                }
              }
            }
          },
          comments: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                  avatar: true
                }
              }
            },
            orderBy: {
              createdAt: 'desc'
            }
          },
          attachments: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true
                }
              }
            },
            orderBy: {
              createdAt: 'desc'
            }
          },
          shares: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                  avatar: true
                }
              }
            }
          },
          _count: {
            select: {
              subtasks: true,
              comments: true,
              attachments: true
            }
          }
        }
      });

      if (!task) {
        return next(new NotFoundError('Task not found', 'TASK_NOT_FOUND'));
      }

      res.json({
        status: 'success',
        data: {
          task
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a task
   */
  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { id } = req.params;
      const { tagIds, ...updateData } = req.body;

      // Check if task exists and user has access
      const existingTask = await databaseService.getClient().task.findFirst({
        where: {
          id,
          OR: [
            { userId: req.user.id },
            { shares: { some: { userId: req.user.id, access: { in: ['WRITE', 'ADMIN'] } } } }
          ]
        }
      });

      if (!existingTask) {
        return next(new NotFoundError('Task not found', 'TASK_NOT_FOUND'));
      }

      // Validate project access if projectId is being changed
      if (updateData.projectId !== undefined) {
        if (updateData.projectId) {
          const projectMember = await databaseService.getClient().projectMember.findFirst({
            where: {
              projectId: updateData.projectId,
              userId: req.user.id
            }
          });

          if (!projectMember) {
            return next(new AuthorizationError('Access denied to this project', 'PROJECT_ACCESS_DENIED'));
          }
        }
      }

      // Prepare update data
      const taskUpdateData = {
        ...updateData,
        ...(updateData.dueDate !== undefined && {
          dueDate: updateData.dueDate ? new Date(updateData.dueDate) : null
        }),
        ...(updateData.startDate !== undefined && {
          startDate: updateData.startDate ? new Date(updateData.startDate) : null
        }),
        ...(updateData.completedAt !== undefined && {
          completedAt: updateData.completedAt ? new Date(updateData.completedAt) : null
        }),
      };

      // Update task with tags in a transaction
      const updatedTask = await databaseService.getClient().$transaction(async (prisma) => {
        // Update the task
        const task = await prisma.task.update({
          where: { id },
          data: taskUpdateData,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                avatar: true
              }
            },
            project: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            category: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            parent: {
              select: {
                id: true,
                title: true
              }
            },
            tags: {
              include: {
                tag: {
                  select: {
                    id: true,
                    name: true,
                    color: true
                  }
                }
              }
            },
            _count: {
              select: {
                subtasks: true,
                comments: true,
                attachments: true
              }
            }
          }
        });

        // Update tags if provided
        if (tagIds !== undefined) {
          // Remove existing tags
          await prisma.taskTag.deleteMany({
            where: { taskId: id }
          });

          // Add new tags if any
          if (tagIds.length > 0) {
            // Validate tags belong to user
            const userTags = await prisma.tag.findMany({
              where: {
                id: { in: tagIds },
                userId: req.user!.id
              }
            });

            if (userTags.length !== tagIds.length) {
              throw new ValidationError('One or more tags are invalid', 'INVALID_TAGS');
            }

            // Create tag associations
            await prisma.taskTag.createMany({
              data: tagIds.map((tagId: string) => ({
                taskId: id,
                tagId
              }))
            });
          }

          // Fetch the task again with updated tags
          return await prisma.task.findUnique({
            where: { id },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                  avatar: true
                }
              },
              project: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                  icon: true
                }
              },
              category: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                  icon: true
                }
              },
              parent: {
                select: {
                  id: true,
                  title: true
                }
              },
              tags: {
                include: {
                  tag: {
                    select: {
                      id: true,
                      name: true,
                      color: true
                    }
                  }
                }
              },
              _count: {
                select: {
                  subtasks: true,
                  comments: true,
                  attachments: true
                }
              }
            }
          });
        }

        return task;
      });

      // Log activity
      await databaseService.getClient().activity.create({
        data: {
          action: 'TASK_UPDATED',
          userId: req.user.id,
          taskId: id,
          details: {
            taskTitle: updatedTask!.title,
            changes: Object.keys(updateData)
          }
        }
      });

      res.json({
        status: 'success',
        message: 'Task updated successfully',
        data: {
          task: updatedTask
        }
      });

      logger.info(`Task updated: ${id}`, {
        userId: req.user.id,
        taskId: id,
        changes: Object.keys(updateData)
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a task
   */
  async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { id } = req.params;

      // Check if task exists and user has access
      const task = await databaseService.getClient().task.findFirst({
        where: {
          id,
          OR: [
            { userId: req.user.id },
            { shares: { some: { userId: req.user.id, access: 'ADMIN' } } }
          ]
        },
        include: {
          subtasks: {
            select: { id: true }
          }
        }
      });

      if (!task) {
        return next(new NotFoundError('Task not found', 'TASK_NOT_FOUND'));
      }

      // Delete task and all related data (cascading deletes handled by Prisma)
      await databaseService.getClient().task.delete({
        where: { id }
      });

      // Log activity
      await databaseService.getClient().activity.create({
        data: {
          action: 'TASK_DELETED',
          userId: req.user.id,
          details: {
            taskId: id,
            taskTitle: task.title,
            subtasksCount: task.subtasks.length
          }
        }
      });

      res.json({
        status: 'success',
        message: 'Task deleted successfully'
      });

      logger.info(`Task deleted: ${id}`, {
        userId: req.user.id,
        taskId: id,
        title: task.title
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Complete a task
   */
  async completeTask(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { id } = req.params;
      const { actualMinutes, completionNote } = req.body;

      // Check if task exists and user has access
      const task = await databaseService.getClient().task.findFirst({
        where: {
          id,
          OR: [
            { userId: req.user.id },
            { shares: { some: { userId: req.user.id, access: { in: ['WRITE', 'ADMIN'] } } } }
          ]
        }
      });

      if (!task) {
        return next(new NotFoundError('Task not found', 'TASK_NOT_FOUND'));
      }

      if (task.status === 'DONE') {
        return res.status(400).json({
          status: 'fail',
          message: 'Task is already completed'
        });
      }

      // Update task to completed
      const updatedTask = await databaseService.getClient().task.update({
        where: { id },
        data: {
          status: 'DONE',
          completedAt: new Date(),
          ...(actualMinutes && { actualMinutes })
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              avatar: true
            }
          },
          project: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true
            }
          },
          category: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true
            }
          },
          tags: {
            include: {
              tag: {
                select: {
                  id: true,
                  name: true,
                  color: true
                }
              }
            }
          }
        }
      });

      // Add completion comment if provided
      if (completionNote) {
        await databaseService.getClient().comment.create({
          data: {
            content: completionNote,
            taskId: id,
            userId: req.user.id
          }
        });
      }

      // Log activity
      await databaseService.getClient().activity.create({
        data: {
          action: 'TASK_COMPLETED',
          userId: req.user.id,
          taskId: id,
          details: {
            taskTitle: task.title,
            actualMinutes,
            completionNote
          }
        }
      });

      res.json({
        status: 'success',
        message: 'Task completed successfully',
        data: {
          task: updatedTask
        }
      });

      logger.info(`Task completed: ${id}`, {
        userId: req.user.id,
        taskId: id,
        title: task.title,
        actualMinutes
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get task statistics
   */
  async getTaskStats(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { period, projectId, categoryId } = req.query as any;

      // Calculate date range based on period
      const now = new Date();
      let dateFrom: Date;

      switch (period) {
        case 'week':
          dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          dateFrom = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'quarter':
          const quarterStart = Math.floor(now.getMonth() / 3) * 3;
          dateFrom = new Date(now.getFullYear(), quarterStart, 1);
          break;
        case 'year':
          dateFrom = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      const where: Prisma.TaskWhereInput = {
        userId: req.user.id,
        createdAt: { gte: dateFrom }
      };

      if (projectId) {
        where.projectId = projectId;
      }

      if (categoryId) {
        where.categoryId = categoryId;
      }

      // Get statistics
      const [
        totalTasks,
        completedTasks,
        inProgressTasks,
        overdueTasks,
        tasksByPriority,
        tasksByStatus
      ] = await Promise.all([
        // Total tasks
        databaseService.getClient().task.count({ where }),

        // Completed tasks
        databaseService.getClient().task.count({
          where: { ...where, status: 'DONE' }
        }),

        // In progress tasks
        databaseService.getClient().task.count({
          where: { ...where, status: 'IN_PROGRESS' }
        }),

        // Overdue tasks
        databaseService.getClient().task.count({
          where: {
            ...where,
            status: { not: 'DONE' },
            dueDate: { lt: now }
          }
        }),

        // Tasks by priority
        databaseService.getClient().task.groupBy({
          by: ['priority'],
          where,
          _count: { priority: true }
        }),

        // Tasks by status
        databaseService.getClient().task.groupBy({
          by: ['status'],
          where,
          _count: { status: true }
        })
      ]);

      const stats = {
        period,
        dateFrom,
        dateTo: now,
        summary: {
          total: totalTasks,
          completed: completedTasks,
          inProgress: inProgressTasks,
          overdue: overdueTasks,
          completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0
        },
        byPriority: tasksByPriority.reduce((acc, item) => {
          acc[item.priority] = item._count.priority;
          return acc;
        }, {} as Record<string, number>),
        byStatus: tasksByStatus.reduce((acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        }, {} as Record<string, number>)
      };

      res.json({
        status: 'success',
        data: {
          stats
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Duplicate a task
   */
  async duplicateTask(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { id } = req.params;
      const { includeSubtasks, newTitle } = req.body;

      // Check if task exists and user has access
      const originalTask = await databaseService.getClient().task.findFirst({
        where: {
          id,
          OR: [
            { userId: req.user.id },
            { shares: { some: { userId: req.user.id } } },
            { project: { members: { some: { userId: req.user.id } } } }
          ]
        },
        include: {
          tags: {
            select: {
              tagId: true
            }
          },
          subtasks: includeSubtasks ? {
            include: {
              tags: {
                select: {
                  tagId: true
                }
              }
            }
          } : false
        }
      });

      if (!originalTask) {
        return next(new NotFoundError('Task not found', 'TASK_NOT_FOUND'));
      }

      // Duplicate task in transaction
      const duplicatedTask = await databaseService.getClient().$transaction(async (prisma) => {
        // Prepare task data for duplication
        const taskData = {
          title: newTitle || `Copy of ${originalTask.title}`,
          description: originalTask.description,
          priority: originalTask.priority,
          status: 'TODO' as const,
          dueDate: originalTask.dueDate,
          startDate: originalTask.startDate,
          userId: req.user!.id,
          projectId: originalTask.projectId,
          categoryId: originalTask.categoryId,
          parentId: originalTask.parentId,
          estimatedMinutes: originalTask.estimatedMinutes,
          isRecurring: originalTask.isRecurring,
          recurringPattern: originalTask.recurringPattern,
          sortOrder: originalTask.sortOrder
        };

        // Create the main task
        const newTask = await prisma.task.create({
          data: taskData,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                avatar: true
              }
            },
            project: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            category: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            tags: {
              include: {
                tag: {
                  select: {
                    id: true,
                    name: true,
                    color: true
                  }
                }
              }
            },
            _count: {
              select: {
                subtasks: true,
                comments: true,
                attachments: true
              }
            }
          }
        });

        // Duplicate tags
        if (originalTask.tags.length > 0) {
          await prisma.taskTag.createMany({
            data: originalTask.tags.map(tag => ({
              taskId: newTask.id,
              tagId: tag.tagId
            }))
          });
        }

        // Duplicate subtasks if requested
        if (includeSubtasks && originalTask.subtasks && originalTask.subtasks.length > 0) {
          for (const subtask of originalTask.subtasks) {
            const subtaskData = {
              title: `Copy of ${subtask.title}`,
              description: subtask.description,
              priority: subtask.priority,
              status: 'TODO' as const,
              dueDate: subtask.dueDate,
              startDate: subtask.startDate,
              userId: req.user!.id,
              projectId: subtask.projectId,
              categoryId: subtask.categoryId,
              parentId: newTask.id, // Link to the new parent task
              estimatedMinutes: subtask.estimatedMinutes,
              isRecurring: subtask.isRecurring,
              recurringPattern: subtask.recurringPattern,
              sortOrder: subtask.sortOrder
            };

            const newSubtask = await prisma.task.create({
              data: subtaskData
            });

            // Duplicate subtask tags
            if (subtask.tags && subtask.tags.length > 0) {
              await prisma.taskTag.createMany({
                data: subtask.tags.map(tag => ({
                  taskId: newSubtask.id,
                  tagId: tag.tagId
                }))
              });
            }
          }
        }

        // Fetch the complete duplicated task with all relations
        return await prisma.task.findUnique({
          where: { id: newTask.id },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                avatar: true
              }
            },
            project: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            category: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            },
            tags: {
              include: {
                tag: {
                  select: {
                    id: true,
                    name: true,
                    color: true
                  }
                }
              }
            },
            subtasks: {
              select: {
                id: true,
                title: true,
                status: true,
                priority: true,
                dueDate: true,
                createdAt: true
              },
              orderBy: {
                sortOrder: 'asc'
              }
            },
            _count: {
              select: {
                subtasks: true,
                comments: true,
                attachments: true
              }
            }
          }
        });
      });

      // Log activity
      await databaseService.getClient().activity.create({
        data: {
          action: 'TASK_CREATED',
          userId: req.user.id,
          taskId: duplicatedTask!.id,
          details: {
            taskTitle: duplicatedTask!.title,
            originalTaskId: id,
            action: 'duplicate',
            includeSubtasks
          }
        }
      });

      res.status(201).json({
        status: 'success',
        message: 'Task duplicated successfully',
        data: {
          task: duplicatedTask
        }
      });

      logger.info(`Task duplicated: ${id} -> ${duplicatedTask!.id}`, {
        userId: req.user.id,
        originalTaskId: id,
        newTaskId: duplicatedTask!.id,
        includeSubtasks
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Bulk update tasks
   */
  async bulkUpdateTasks(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { taskIds, updates } = req.body;

      // Verify all tasks belong to user
      const tasks = await databaseService.getClient().task.findMany({
        where: {
          id: { in: taskIds },
          OR: [
            { userId: req.user.id },
            { shares: { some: { userId: req.user.id, access: { in: ['WRITE', 'ADMIN'] } } } }
          ]
        }
      });

      if (tasks.length !== taskIds.length) {
        return res.status(404).json({
          status: 'fail',
          message: 'One or more tasks not found or access denied'
        });
      }

      // Prepare update data
      const updateData: any = {};
      if (updates.status !== undefined) updateData.status = updates.status;
      if (updates.priority !== undefined) updateData.priority = updates.priority;
      if (updates.projectId !== undefined) updateData.projectId = updates.projectId;
      if (updates.categoryId !== undefined) updateData.categoryId = updates.categoryId;
      if (updates.dueDate !== undefined) {
        updateData.dueDate = updates.dueDate ? new Date(updates.dueDate) : null;
      }

      // Update tasks in transaction
      const result = await databaseService.getClient().$transaction(async (prisma) => {
        // Update all tasks
        const updateResult = await prisma.task.updateMany({
          where: {
            id: { in: taskIds }
          },
          data: updateData
        });

        // Update tags if provided
        if (updates.tagIds !== undefined) {
          // Remove existing tags
          await prisma.taskTag.deleteMany({
            where: {
              taskId: { in: taskIds }
            }
          });

          // Add new tags if any
          if (updates.tagIds.length > 0) {
            // Validate tags belong to user
            const userTags = await prisma.tag.findMany({
              where: {
                id: { in: updates.tagIds },
                userId: req.user!.id
              }
            });

            if (userTags.length !== updates.tagIds.length) {
              throw new ValidationError('One or more tags are invalid', 'INVALID_TAGS');
            }

            // Create tag associations for all tasks
            const tagAssociations = taskIds.flatMap((taskId: string) =>
              updates.tagIds.map((tagId: string) => ({ taskId, tagId }))
            );

            await prisma.taskTag.createMany({
              data: tagAssociations
            });
          }
        }

        return updateResult;
      });

      // Log activity for each task
      await Promise.all(
        taskIds.map((taskId: string) =>
          databaseService.getClient().activity.create({
            data: {
              action: 'TASK_UPDATED',
              userId: req.user!.id,
              taskId,
              details: {
                action: 'bulk_update',
                changes: Object.keys(updates),
                affectedTasks: taskIds.length
              }
            }
          })
        )
      );

      res.json({
        status: 'success',
        message: `${result.count} tasks updated successfully`,
        data: {
          updatedCount: result.count,
          taskIds
        }
      });

      logger.info(`Bulk updated ${result.count} tasks`, {
        userId: req.user.id,
        taskIds,
        updates: Object.keys(updates)
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Bulk delete tasks
   */
  async bulkDeleteTasks(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { taskIds } = req.body;

      // Verify all tasks belong to user
      const tasks = await databaseService.getClient().task.findMany({
        where: {
          id: { in: taskIds },
          OR: [
            { userId: req.user.id },
            { shares: { some: { userId: req.user.id, access: 'ADMIN' } } }
          ]
        },
        select: {
          id: true,
          title: true
        }
      });

      if (tasks.length !== taskIds.length) {
        return res.status(404).json({
          status: 'fail',
          message: 'One or more tasks not found or access denied'
        });
      }

      // Delete tasks (cascading deletes handled by Prisma)
      const result = await databaseService.getClient().task.deleteMany({
        where: {
          id: { in: taskIds }
        }
      });

      // Log activity
      await databaseService.getClient().activity.create({
        data: {
          action: 'TASK_DELETED',
          userId: req.user.id,
          details: {
            action: 'bulk_delete',
            deletedTasks: tasks.map(t => ({ id: t.id, title: t.title })),
            deletedCount: result.count
          }
        }
      });

      res.json({
        status: 'success',
        message: `${result.count} tasks deleted successfully`,
        data: {
          deletedCount: result.count,
          taskIds
        }
      });

      logger.info(`Bulk deleted ${result.count} tasks`, {
        userId: req.user.id,
        taskIds
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Reorder tasks
   */
  async reorderTasks(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { taskOrders } = req.body;
      const taskIds = taskOrders.map((item: any) => item.id);

      // Verify all tasks belong to user
      const tasks = await databaseService.getClient().task.findMany({
        where: {
          id: { in: taskIds },
          OR: [
            { userId: req.user.id },
            { shares: { some: { userId: req.user.id, access: { in: ['WRITE', 'ADMIN'] } } } }
          ]
        }
      });

      if (tasks.length !== taskIds.length) {
        return res.status(404).json({
          status: 'fail',
          message: 'One or more tasks not found or access denied'
        });
      }

      // Update sort orders in transaction
      await databaseService.getClient().$transaction(
        taskOrders.map((item: any) =>
          databaseService.getClient().task.update({
            where: { id: item.id },
            data: { sortOrder: item.sortOrder }
          })
        )
      );

      res.json({
        status: 'success',
        message: 'Tasks reordered successfully',
        data: {
          reorderedCount: taskOrders.length
        }
      });

      logger.info(`Reordered ${taskOrders.length} tasks`, {
        userId: req.user.id,
        taskIds
      });

    } catch (error) {
      next(error);
    }
  }
}

export const taskController = new TaskController();