import { create } from 'zustand';
import { Todo, FilterOptions, ViewMode, TodoState } from '@/types';

interface TodoStore extends TodoState {
  // Actions
  setTodos: (todos: Todo[]) => void;
  addTodo: (todo: Todo) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  deleteTodo: (id: string) => void;
  toggleTodo: (id: string) => void;
  setSelectedTodo: (todo: Todo | null) => void;
  setFilters: (filters: Partial<FilterOptions>) => void;
  clearFilters: () => void;
  setViewMode: (viewMode: Partial<ViewMode>) => void;
  setLoading: (loading: boolean) => void;

  // Computed
  getFilteredTodos: () => Todo[];
  getTodosByProject: (projectId: string) => Todo[];
  getTodosByCategory: (category: string) => Todo[];
  getCompletedTodos: () => Todo[];
  getPendingTodos: () => Todo[];
  getTodoStats: () => {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
  };
}

const initialFilters: FilterOptions = {
  completed: undefined,
  priority: undefined,
  category: undefined,
  project: undefined,
  tags: undefined,
  dueDate: undefined,
  search: undefined,
};

const initialViewMode: ViewMode = {
  type: 'list',
  groupBy: 'none',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export const useTodoStore = create<TodoStore>((set, get) => ({
  // Initial state
  todos: [],
  selectedTodo: null,
  filters: initialFilters,
  viewMode: initialViewMode,
  isLoading: false,

  // Actions
  setTodos: (todos: Todo[]) => {
    set({ todos, isLoading: false });
  },

  addTodo: (todo: Todo) => {
    set((state) => ({
      todos: [todo, ...state.todos],
    }));
  },

  updateTodo: (id: string, updates: Partial<Todo>) => {
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, ...updates } : todo
      ),
      selectedTodo:
        state.selectedTodo?.id === id
          ? { ...state.selectedTodo, ...updates }
          : state.selectedTodo,
    }));
  },

  deleteTodo: (id: string) => {
    set((state) => ({
      todos: state.todos.filter((todo) => todo.id !== id),
      selectedTodo: state.selectedTodo?.id === id ? null : state.selectedTodo,
    }));
  },

  toggleTodo: (id: string) => {
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      ),
    }));
  },

  setSelectedTodo: (todo: Todo | null) => {
    set({ selectedTodo: todo });
  },

  setFilters: (newFilters: Partial<FilterOptions>) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  clearFilters: () => {
    set({ filters: initialFilters });
  },

  setViewMode: (newViewMode: Partial<ViewMode>) => {
    set((state) => ({
      viewMode: { ...state.viewMode, ...newViewMode },
    }));
  },

  setLoading: (isLoading: boolean) => {
    set({ isLoading });
  },

  // Computed functions
  getFilteredTodos: () => {
    const { todos, filters } = get();

    return todos.filter((todo) => {
      // Filter by completion status
      if (filters.completed !== undefined && todo.completed !== filters.completed) {
        return false;
      }

      // Filter by priority
      if (filters.priority && filters.priority.length > 0) {
        if (!filters.priority.includes(todo.priority)) {
          return false;
        }
      }

      // Filter by category
      if (filters.category && filters.category.length > 0) {
        if (!todo.category || !filters.category.includes(todo.category)) {
          return false;
        }
      }

      // Filter by project
      if (filters.project && filters.project.length > 0) {
        if (!todo.projectId || !filters.project.includes(todo.projectId)) {
          return false;
        }
      }

      // Filter by tags
      if (filters.tags && filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag =>
          todo.tags.includes(tag)
        );
        if (!hasMatchingTag) {
          return false;
        }
      }

      // Filter by due date range
      if (filters.dueDate) {
        if (filters.dueDate.start && todo.dueDate) {
          if (new Date(todo.dueDate) < new Date(filters.dueDate.start)) {
            return false;
          }
        }
        if (filters.dueDate.end && todo.dueDate) {
          if (new Date(todo.dueDate) > new Date(filters.dueDate.end)) {
            return false;
          }
        }
      }

      // Filter by search term
      if (filters.search && filters.search.trim()) {
        const searchTerm = filters.search.toLowerCase().trim();
        const titleMatch = todo.title.toLowerCase().includes(searchTerm);
        const descriptionMatch = todo.description?.toLowerCase().includes(searchTerm) || false;
        const tagMatch = todo.tags.some(tag => tag.toLowerCase().includes(searchTerm));

        if (!titleMatch && !descriptionMatch && !tagMatch) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      const { viewMode } = get();
      const { sortBy, sortOrder } = viewMode;

      let comparison = 0;

      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) comparison = 0;
          else if (!a.dueDate) comparison = 1;
          else if (!b.dueDate) comparison = -1;
          else comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          break;
        case 'updatedAt':
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case 'createdAt':
        default:
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  },

  getTodosByProject: (projectId: string) => {
    const { todos } = get();
    return todos.filter((todo) => todo.projectId === projectId);
  },

  getTodosByCategory: (category: string) => {
    const { todos } = get();
    return todos.filter((todo) => todo.category === category);
  },

  getCompletedTodos: () => {
    const { todos } = get();
    return todos.filter((todo) => todo.completed);
  },

  getPendingTodos: () => {
    const { todos } = get();
    return todos.filter((todo) => !todo.completed);
  },

  getTodoStats: () => {
    const { todos } = get();
    const completed = todos.filter((todo) => todo.completed).length;
    const pending = todos.filter((todo) => !todo.completed).length;
    const overdue = todos.filter((todo) => {
      if (!todo.dueDate || todo.completed) return false;
      return new Date(todo.dueDate) < new Date();
    }).length;

    return {
      total: todos.length,
      completed,
      pending,
      overdue,
    };
  },
}));