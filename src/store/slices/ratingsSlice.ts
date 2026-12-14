/**
 * Ratings Slice (spec-aligned stub)
 * مسارات التقييم غير موثقة في الـ OpenAPI الحالي، لذا نعيد بيانات فارغة.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../index';

export interface Rating {
  id: string;
  trainerId: string;
  trainerName: string;
  parentId: string;
  parentName: string;
  childId: string;
  childName: string;
  sessionId?: string;
  overallRating: number;
  punctuality: number;
  professionalism: number;
  communicationSkills: number;
  childEngagement: number;
  reviewTitle?: string;
  reviewText?: string;
  trainerResponse?: string;
  trainerResponseDate?: string;
  isPublic: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRatingData {
  trainerId: string;
  sessionId?: string;
  overallRating: number;
  punctuality: number;
  professionalism: number;
  communicationSkills: number;
  childEngagement: number;
  reviewTitle?: string;
  reviewText?: string;
  isPublic: boolean;
}

export interface RatingsState {
  ratings: Rating[];
  isLoading: boolean;
  error: string | null;
}

const initialState: RatingsState = {
  ratings: [],
  isLoading: false,
  error: null,
};

export const fetchRatings = createAsyncThunk('ratings/fetchAll', async () => {
  return [] as Rating[]; // stub
});

export const submitRating = createAsyncThunk(
  'ratings/submit',
  async (_data: CreateRatingData, { rejectWithValue }) => {
    return rejectWithValue('Ratings API غير موثّق في الـ OpenAPI الحالي');
  },
);

export const updateRating = createAsyncThunk(
  'ratings/update',
  async (_args: { id: string; data: Partial<CreateRatingData> }, { rejectWithValue }) => {
    return rejectWithValue('Ratings API غير موثّق في الـ OpenAPI الحالي');
  },
);

export const deleteRating = createAsyncThunk(
  'ratings/delete',
  async (id: string) => {
    return id; // consider it deleted locally
  },
);

const ratingsSlice = createSlice({
  name: 'ratings',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRatings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRatings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.ratings = action.payload;
      })
      .addCase(fetchRatings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || 'Failed to fetch ratings';
      })
      .addCase(submitRating.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(submitRating.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(submitRating.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || 'Submit rating not supported';
      })
      .addCase(updateRating.rejected, (state, action) => {
        state.error = (action.payload as string) || 'Update rating not supported';
      })
      .addCase(deleteRating.fulfilled, (state, action) => {
        state.ratings = state.ratings.filter((r) => r.id !== action.payload);
      });
  },
});

export const { clearError } = ratingsSlice.actions;
export default ratingsSlice.reducer;

export const selectRatings = (state: RootState) => state.ratings.ratings;
export const selectRatingsLoading = (state: RootState) => state.ratings.isLoading;
export const selectRatingsError = (state: RootState) => state.ratings.error;
