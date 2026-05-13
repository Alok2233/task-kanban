import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchBoards = createAsyncThunk('boards/fetchBoards', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/boards');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data);
  }
});

export const createBoard = createAsyncThunk('boards/createBoard', async (title, { rejectWithValue }) => {
  try {
    const response = await api.post('/boards', { title });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data);
  }
});

export const fetchBoardById = createAsyncThunk('boards/fetchBoardById', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/boards/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data);
  }
});

const boardSlice = createSlice({
  name: 'boards',
  initialState: {
    items: [],
    activeBoard: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    clearActiveBoard: (state) => {
      state.activeBoard = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch all boards
      .addCase(fetchBoards.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchBoards.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message;
      })
      // Create board
      .addCase(createBoard.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      // Fetch specific board
      .addCase(fetchBoardById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchBoardById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activeBoard = action.payload;
      })
      .addCase(fetchBoardById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message;
      });
  },
});

export const { clearActiveBoard } = boardSlice.actions;
export default boardSlice.reducer;
