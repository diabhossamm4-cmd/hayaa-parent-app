/**
 * Progress Slice (spec-aligned stub)
 * ملاحظة: مسارات التقدم غير موثقة في الـ OpenAPI الحالي، لذا نعيد بيانات فارغة.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../index';

export interface ChildProgress {
  id: string;
  childId: string;
  childName: string;
  trainerId: string;
  trainerName: string;
  reportDate: string;
  sessionId?: string;
  overallRating: number;
  technicalSkills: number;
  physicalFitness: number;
  socialSkills: number;
  focusAndDiscipline: number;
  achievements: string[];
  areasForImprovement: string[];
  trainerNotes: string;
  currentGoals: string[];
  completedGoals: string[];
  mediaUrls?: string[];
  createdAt: string;
}

export interface ProgressSummary {
  childId: string;
  childName: string;
  totalSessions: number;
  averageRating: number;
  improvementTrend: 'improving' | 'stable' | 'declining';
  recentReports: ChildProgress[];
}

export interface ProgressState {
  reports: ChildProgress[];
  summaries: ProgressSummary[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ProgressState = {
  reports: [],
  summaries: [],
  isLoading: false,
  error: null,
};

export const fetchProgressReports = createAsyncThunk(
  'progress/fetchReports',
  async (_childId: string | undefined) => {
    return [] as ChildProgress[]; // stub
  },
);

export const fetchProgressSummaries = createAsyncThunk(
  'progress/fetchSummaries',
  async () => {
    return [] as ProgressSummary[]; // stub
  },
);

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearReports: (state) => {
      state.reports = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProgressReports.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProgressReports.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reports = action.payload;
      })
      .addCase(fetchProgressReports.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || 'Failed to fetch progress';
      })
      .addCase(fetchProgressSummaries.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProgressSummaries.fulfilled, (state, action) => {
        state.isLoading = false;
        state.summaries = action.payload;
      })
      .addCase(fetchProgressSummaries.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || 'Failed to fetch summaries';
      });
  },
});

export const { clearError, clearReports } = progressSlice.actions;
export default progressSlice.reducer;

export const selectProgress = (state: RootState) => state.progress;
export const selectProgressReports = (state: RootState) => state.progress.reports;
export const selectProgressSummaries = (state: RootState) => state.progress.summaries;
export const selectProgressLoading = (state: RootState) => state.progress.isLoading;
export const selectProgressError = (state: RootState) => state.progress.error;
