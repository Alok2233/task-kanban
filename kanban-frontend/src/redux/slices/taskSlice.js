import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchTasks = createAsyncThunk('tasks/fetchTasks', async (boardId, { rejectWithValue }) => {
  try {
    const response = await api.get(`/tasks/board/${boardId}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data);
  }
});

export const createTask = createAsyncThunk('tasks/createTask', async (taskData, { rejectWithValue }) => {
  try {
    const response = await api.post('/tasks', taskData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data);
  }
});

export const updateTask = createAsyncThunk('tasks/updateTask', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/tasks/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data);
  }
});

export const moveTask = createAsyncThunk('tasks/moveTask', async ({ id, status, position }, { rejectWithValue }) => {
  try {
    const response = await api.patch(`/tasks/${id}/move`, { status, position });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data);
  }
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    items: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    // Used for optimistic UI updates during drag and drop
    optimisticMoveTask: (state, action) => {
      const { id, status, position } = action.payload;
      const taskIndex = state.items.findIndex(t => t._id === id);
      if (taskIndex !== -1) {
        state.items[taskIndex].status = status;
        state.items[taskIndex].position = position;
        // Re-sort the items array by position after optimistic update
        state.items.sort((a, b) => a.position - b.position);
      }
    },
    // Socket real-time events
    socketTaskCreated: (state, action) => {
      const exists = state.items.find(t => t._id === action.payload._id);
      if (!exists) {
        state.items.push(action.payload);
        state.items.sort((a, b) => a.position - b.position);
      }
    },
    socketTaskUpdated: (state, action) => {
      const taskIndex = state.items.findIndex(t => t._id === action.payload._id);
      if (taskIndex !== -1) {
        state.items[taskIndex] = action.payload;
        state.items.sort((a, b) => a.position - b.position);
      }
    },
    socketTaskDeleted: (state, action) => {
      state.items = state.items.filter(t => t._id !== action.payload);
    },
    socketTaskMoved: (state, action) => {
      const taskIndex = state.items.findIndex(t => t._id === action.payload._id);
      if (taskIndex !== -1) {
        state.items[taskIndex].status = action.payload.status;
        state.items[taskIndex].position = action.payload.position;
        state.items.sort((a, b) => a.position - b.position);
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        // Sort tasks by position
        state.items = action.payload.sort((a, b) => a.position - b.position);
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.items.sort((a, b) => a.position - b.position);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.items.findIndex(t => t._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      });
  },
});

export const { 
  optimisticMoveTask, 
  socketTaskCreated, 
  socketTaskUpdated, 
  socketTaskDeleted, 
  socketTaskMoved 
} = taskSlice.actions;

export default taskSlice.reducer;
