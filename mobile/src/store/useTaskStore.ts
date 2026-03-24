import { create } from 'zustand';
import { TaskState, Task, Category, TaskForm, CategoryForm, TaskFilter, TaskPriority } from '../types';
import { taskService } from '../services/taskService';

interface TaskStore extends TaskState {
  // Task actions
  fetchTasks: () => Promise<void>;
  fetchTask: (id: string) => Promise<void>;
  createTask: (data: TaskForm) => Promise<void>;
  updateTask: (id: string, data: Partial<TaskForm>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;

  // Category actions
  fetchCategories: () => Promise<void>;
  createCategory: (data: CategoryForm) => Promise<void>;
  updateCategory: (id: string, data: Partial<CategoryForm>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // Filter actions
  setFilter: (filter: Partial<TaskFilter>) => void;
  resetFilter: () => void;

  // UI actions
  setCurrentTask: (task: Task | null) => void;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
}

const initialFilter: TaskFilter = {
  search: '',
  categoryId: null,
  priority: null,
  completed: null,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export const useTaskStore = create<TaskStore>((set, get) => ({
  // Initial state
  tasks: [],
  categories: [],
  currentTask: null,
  isLoading: false,
  error: null,
  filter: initialFilter,

  // Task actions
  fetchTasks: async () => {
    try {
      set({ isLoading: true, error: null });

      const { filter } = get();
      const response = await taskService.getTasks(filter);

      set({
        tasks: response.data,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل في جلب المهام',
      });
    }
  },

  fetchTask: async (id: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await taskService.getTask(id);

      set({
        currentTask: response.data,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل في جلب المهمة',
        currentTask: null,
      });
    }
  },

  createTask: async (data: TaskForm) => {
    try {
      set({ isLoading: true, error: null });

      const response = await taskService.createTask(data);
      const newTask = response.data;

      set((state) => ({
        tasks: [newTask, ...state.tasks],
        isLoading: false,
        error: null,
      }));

      // Update category task count
      set((state) => ({
        categories: state.categories.map((cat) =>
          cat.id === newTask.categoryId
            ? { ...cat, taskCount: cat.taskCount + 1 }
            : cat
        ),
      }));
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل في إنشاء المهمة',
      });
      throw error;
    }
  },

  updateTask: async (id: string, data: Partial<TaskForm>) => {
    try {
      set({ isLoading: true, error: null });

      const response = await taskService.updateTask(id, data);
      const updatedTask = response.data;

      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id ? updatedTask : task
        ),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
        isLoading: false,
        error: null,
      }));
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل في تحديث المهمة',
      });
      throw error;
    }
  },

  deleteTask: async (id: string) => {
    try {
      set({ isLoading: true, error: null });

      const taskToDelete = get().tasks.find((task) => task.id === id);
      await taskService.deleteTask(id);

      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
        currentTask: state.currentTask?.id === id ? null : state.currentTask,
        isLoading: false,
        error: null,
      }));

      // Update category task count
      if (taskToDelete) {
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === taskToDelete.categoryId
              ? { ...cat, taskCount: Math.max(0, cat.taskCount - 1) }
              : cat
          ),
        }));
      }
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل في حذف المهمة',
      });
      throw error;
    }
  },

  toggleTaskComplete: async (id: string) => {
    try {
      const task = get().tasks.find((t) => t.id === id);
      if (!task) return;

      const response = await taskService.toggleComplete(id);
      const updatedTask = response.data;

      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id ? updatedTask : task
        ),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'فشل في تحديث حالة المهمة',
      });
    }
  },

  // Category actions
  fetchCategories: async () => {
    try {
      const response = await taskService.getCategories();

      set({
        categories: response.data,
        error: null,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'فشل في جلب التصنيفات',
      });
    }
  },

  createCategory: async (data: CategoryForm) => {
    try {
      set({ isLoading: true, error: null });

      const response = await taskService.createCategory(data);

      set((state) => ({
        categories: [...state.categories, response.data],
        isLoading: false,
        error: null,
      }));
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل في إنشاء التصنيف',
      });
      throw error;
    }
  },

  updateCategory: async (id: string, data: Partial<CategoryForm>) => {
    try {
      set({ isLoading: true, error: null });

      const response = await taskService.updateCategory(id, data);

      set((state) => ({
        categories: state.categories.map((cat) =>
          cat.id === id ? response.data : cat
        ),
        isLoading: false,
        error: null,
      }));
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل في تحديث التصنيف',
      });
      throw error;
    }
  },

  deleteCategory: async (id: string) => {
    try {
      set({ isLoading: true, error: null });

      await taskService.deleteCategory(id);

      set((state) => ({
        categories: state.categories.filter((cat) => cat.id !== id),
        tasks: state.tasks.filter((task) => task.categoryId !== id),
        isLoading: false,
        error: null,
      }));
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'فشل في حذف التصنيف',
      });
      throw error;
    }
  },

  // Filter actions
  setFilter: (newFilter: Partial<TaskFilter>) => {
    set((state) => ({
      filter: { ...state.filter, ...newFilter },
    }));
  },

  resetFilter: () => {
    set({ filter: initialFilter });
  },

  // UI actions
  setCurrentTask: (task: Task | null) => set({ currentTask: task }),

  clearError: () => set({ error: null }),

  setLoading: (loading: boolean) => set({ isLoading: loading }),
}));