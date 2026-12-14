/**
 * Invitations Slice
 * Aligned with real API: /parent/invitation
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import parentApi, { InvitationPayload } from '../../api/parent';

export interface Invitation {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  email: string;
  status: 'pending' | 'approved' | 'declined' | 'completed';
  session_id: string | null;
  trainer_id: string | null;
  created_at: string;
  updated_at: string;
}

interface InvitationsPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

interface InvitationsState {
  invitations: Invitation[];
  pagination: InvitationsPagination | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

const initialState: InvitationsState = {
  invitations: [],
  pagination: null,
  isLoading: false,
  isSubmitting: false,
  error: null,
};

export const fetchInvitations = createAsyncThunk(
  'invitations/fetchAll',
  async (page: number = 1, { rejectWithValue }) => {
    try {
      const res: any = await parentApi.getInvitations(page);
      return res as { data: Invitation[]; meta: { pagination: InvitationsPagination } };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch invitations');
    }
  },
);

export const createInvitation = createAsyncThunk(
  'invitations/create',
  async (data: InvitationPayload, { rejectWithValue }) => {
    try {
      const res: any = await parentApi.createInvitation(data);
      return res.data as Invitation;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create invitation');
    }
  },
);

export const updateInvitation = createAsyncThunk(
  'invitations/update',
  async ({ id, data }: { id: string; data: InvitationPayload }, { rejectWithValue }) => {
    try {
      const res: any = await parentApi.updateInvitation(id, data);
      return res.data as Invitation;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update invitation');
    }
  },
);

export const deleteInvitation = createAsyncThunk(
  'invitations/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await parentApi.deleteInvitation(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete invitation');
    }
  },
);

const invitationsSlice = createSlice({
  name: 'invitations',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvitations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchInvitations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.invitations = action.payload.data;
        state.pagination = action.payload.meta?.pagination ?? null;
      })
      .addCase(fetchInvitations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || 'Failed to fetch invitations';
      })
      .addCase(createInvitation.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(createInvitation.fulfilled, (state, action) => {
        state.isSubmitting = false;
        if (action.payload) {
          state.invitations.unshift(action.payload);
        }
      })
      .addCase(createInvitation.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = (action.payload as string) || 'Failed to create invitation';
      })
      .addCase(updateInvitation.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(updateInvitation.fulfilled, (state, action) => {
        state.isSubmitting = false;
        const idx = state.invitations.findIndex((inv) => inv.id === action.payload?.id);
        if (idx !== -1 && action.payload) state.invitations[idx] = action.payload;
      })
      .addCase(updateInvitation.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = (action.payload as string) || 'Failed to update invitation';
      })
      .addCase(deleteInvitation.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(deleteInvitation.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.invitations = state.invitations.filter((inv) => inv.id !== action.payload);
      })
      .addCase(deleteInvitation.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = (action.payload as string) || 'Failed to delete invitation';
      });
  },
});

export const { clearError } = invitationsSlice.actions;
export default invitationsSlice.reducer;

export const selectInvitations = (state: RootState) => state.invitations.invitations;
export const selectInvitationsLoading = (state: RootState) => state.invitations.isLoading;
export const selectInvitationsSubmitting = (state: RootState) => state.invitations.isSubmitting;
export const selectInvitationsError = (state: RootState) => state.invitations.error;
export const selectInvitationsPagination = (state: RootState) => state.invitations.pagination;
export const selectPendingInvitations = (state: RootState) =>
  state.invitations.invitations.filter((inv) => inv.status === 'pending');
