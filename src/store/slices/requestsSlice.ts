/**
 * Session Requests Slice
 * Manages session request state for parents
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import parentApi from '../../api/parent';

// Local session request types (inlined from shared types)
export interface SessionRequest {
  id: string;
  parentId?: string;
  parentName?: string;
  parentPhone?: string;
  childId: string;
  childName: string;
  childBirthDate?: string;
  childAge?: number | string;
  clients?: { id: string; firstName: string; lastName: string; birthDate?: string; age?: number }[];
  programId?: string;
  trainerId?: string;
  trainerName?: string;
  preferredTrainerId?: string;
  convertedSessionId?: string | null;
  requestedDate: string;
  requestedEndDate: string;
  requestedTime: string;
  requestedTimeTo: string;
  duration: number;
  sessionType: 'indoor' | 'outdoor';
  location?: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  notes?: string;
  adminNotes?: string;
  programName?: string;
  reason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSessionRequestData {
  childId: string;
  requestedDate: string;
  requestedEndDate?: string;
  requestedTime: string;
  requestedTimeTo?: string;
  duration: number;
  sessionType: 'indoor' | 'outdoor';
  location?: string;
  notes?: string;
  preferredTrainerId?: string;
  requirementsAr?: string;
  requirementsEn?: string;
  programId?: string;
  locationUrl?: string;
  address?: string;
}

export interface RequestsState {
  requests: SessionRequest[];
  isLoading: boolean;
  isLoadingMore: boolean;
  currentPage: number;
  lastPage: number;
  error: string | null;
  upcomingSessions: SessionRequest[];
  isLoadingUpcoming: boolean;
}

// ---------- Local helpers (moved from requests.service) ----------
const safeStr = (v: any) => (v == null ? '' : String(v));
const pick = <T>(...vals: T[]) => vals.find((v) => v !== undefined && v !== null);

const parseTimeToMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map((x) => Number(x));
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

const minutesToTime = (mins: number) => {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const addMinutesToTime = (hhmm: string, add: number) => {
  const base = parseTimeToMinutes(hhmm);
  if (base == null) return hhmm;
  return minutesToTime(base + add);
};

const extractList = (res: any): any[] => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.result)) return res.result;
  return [];
};

const strOrLocale = (v: any) =>
  typeof v === 'string' ? v : (v?.en ?? v?.ar ?? undefined);

const buildChildName = (item: any) => {
  const fn = pick(
    strOrLocale(item?.client?.first_name),
    strOrLocale(item?.child?.first_name),
  );
  const ln = pick(
    strOrLocale(item?.client?.last_name),
    strOrLocale(item?.child?.last_name),
  );
  const joined = [fn, ln].filter(Boolean).join(' ').trim();
  return joined || pick(item?.childName, item?.child_name, item?.client_name) || 'Child';
};

const calcDurationFromRange = (from?: string, to?: string) => {
  if (!from || !to) return 60;
  const a = parseTimeToMinutes(from);
  const b = parseTimeToMinutes(to);
  if (a == null || b == null) return 60;
  const diff = b - a;
  return diff > 0 ? diff : 60;
};

const toSessionRequest = (item: any): SessionRequest => {
  const id = safeStr(pick(item?.id, item?.request_id, item?._id, `req_${Date.now()}`));

  const preferredFrom = pick(item?.session?.start_time, item?.preferred_time_from, item?.requestedTime, item?.time_from);
  const preferredTo = pick(item?.session?.end_time, item?.preferred_time_to, item?.time_to);

  const preferredDate = pick(
    item?.session?.session_date,
    item?.preferred_start_date,
    item?.requestedDate,
    item?.date,
    item?.created_at?.slice?.(0, 10),
  );

  const status = (pick(item?.session?.status, item?.status, item?.state, 'pending') as any) || 'pending';

  const notes =
    pick(
      typeof item?.requirements === 'string' ? item.requirements : undefined,
      item?.requirements?.en,
      item?.requirements?.ar,
      item?.requirements_en,
      item?.requirements_ar,
      item?.notes,
    ) || '';

  return {
    id,
    parentId: safeStr(pick(item?.parent?.id, item?.parent_id, item?.parentId, '')),
    parentName: safeStr(pick(item?.parent?.name, item?.parent_name, '')),
    parentPhone: safeStr(pick(item?.parent?.phone, item?.parent_phone, '')),
    childId: safeStr(pick(item?.clients?.[0]?.id, item?.client?.id, item?.client_id, item?.child_id, item?.childId, '')),
    childName: buildChildName(item),
    childBirthDate: safeStr(pick(item?.clients?.[0]?.birth_date, item?.client?.birth_date, item?.birth_date, '')),
    childAge: pick(item?.clients?.[0]?.age, item?.client?.age, item?.age),
    clients: Array.isArray(item?.clients)
      ? item.clients.map((c: any) => ({
          id: c.id,
          firstName: c.first_name || '',
          lastName: c.last_name || '',
          birthDate: c.birth_date || '',
          age: c.age,
        }))
      : undefined,
    programId: safeStr(pick(item?.program?.id, item?.program_id, item?.programId, '')),
    trainerId: safeStr(pick(item?.preferred_trainer_id, item?.trainer_id, item?.trainerId, '')),
    trainerName: safeStr(pick(item?.trainer?.name, item?.trainer_name, item?.trainerName, '')),
    preferredTrainerId: safeStr(pick(item?.preferred_trainer_id, item?.preferredTrainerId, '')),
    convertedSessionId: pick(item?.converted_session_id, item?.convertedSessionId, null),
    requestedDate: safeStr(preferredDate || ''),
    requestedEndDate: safeStr(pick(item?.preferred_end_date, item?.requestedEndDate, preferredDate || '')),
    requestedTime: safeStr(preferredFrom || ''),
    requestedTimeTo: safeStr(preferredTo || ''),
    duration: calcDurationFromRange(safeStr(preferredFrom || ''), safeStr(preferredTo || '')),
    sessionType: (pick(item?.session?.session_type, item?.session_type, item?.sessionType, 'indoor') as any) || 'indoor',
    location: safeStr(pick(item?.location, item?.place, '')),
    status,
    notes: safeStr(notes),
    adminNotes: safeStr(pick(item?.admin_notes, item?.adminNotes, '')),
    programName: safeStr(pick(item?.program?.title, item?.programName, '')),
    createdAt: safeStr(pick(item?.created_at, item?.createdAt, new Date().toISOString())),
    updatedAt: safeStr(pick(item?.updated_at, item?.updatedAt, new Date().toISOString())),
  };
};

const fetchRequestsApi = async (page = 1): Promise<{ requests: SessionRequest[]; currentPage: number; lastPage: number }> => {
  const res = await parentApi.getSessionRequests({ page });
  const list = extractList(res);
  const pagination = res?.meta?.pagination ?? res?.pagination ?? {};
  return {
    requests: list.map(toSessionRequest),
    currentPage: pagination.current_page ?? page,
    lastPage: pagination.last_page ?? 1,
  };
};

// Convert YYYY-MM-DD → dd-M-yyyy (as expected by the API)
const toApiDateFormat = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${parseInt(day, 10)}-${parseInt(month, 10)}-${year}`;
};

const createRequestApi = async (data: CreateSessionRequestData): Promise<SessionRequest> => {
  const preferredTimeFrom = data.requestedTime;
  const preferredTimeTo = data.requestedTimeTo || addMinutesToTime(data.requestedTime, data.duration ?? 60);

  const apiPayload = {
    clientId: (data as any).clientIds?.length > 1 ? (data as any).clientIds[0] : data.childId,
    ...(((data as any).clientIds?.length ?? 0) > 0 ? { clientIds: (data as any).clientIds } : {}),
    programId: data.programId ?? (data as any).programId ?? '1',
    preferredStartDate: toApiDateFormat(data.requestedDate),
    preferredEndDate: toApiDateFormat(data.requestedEndDate || data.requestedDate),
    preferredTimeFrom,
    preferredTimeTo,
    requirementsEn: (data.requirementsEn ?? data.requirementsAr ?? (data as any).requirementsEn ?? data.notes ?? '').toString(),
    preferredTrainerId: data.preferredTrainerId || undefined,
    locationUrl: data.locationUrl || undefined,
    address: data.address || undefined,
  };

  const created = await parentApi.createSessionRequest(apiPayload as any);
  const item = created?.data ?? created;

  if (item && (item.id || item.preferred_start_date || item.client_id)) {
    return toSessionRequest(item);
  }

  return {
    id: `req_${Date.now()}`,
    childId: safeStr(data.childId),
    childName: 'Child',
    trainerId: '',
    trainerName: '',
    requestedDate: safeStr(data.requestedDate),
    requestedEndDate: safeStr(data.requestedDate),
    requestedTime: safeStr(data.requestedTime),
    requestedTimeTo: '',
    duration: data.duration ?? 60,
    sessionType: (data.sessionType as any) ?? 'indoor',
    location: safeStr(data.location ?? ''),
    status: 'pending',
    notes: safeStr(data.notes ?? ''),
    adminNotes: '',
    programName: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
};

const cancelRequestApi = async (requestId: string): Promise<void> => {
  await parentApi.deleteSessionRequest(requestId);
};

// Initial state
const initialState: RequestsState = {
  requests: [],
  isLoading: false,
  isLoadingMore: false,
  currentPage: 1,
  lastPage: 1,
  error: null,
  upcomingSessions: [],
  isLoadingUpcoming: false,
};

/**
 * Async Thunks
 */

// Fetch all session requests (page 1)
export const fetchSessionRequests = createAsyncThunk(
  'requests/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRequestsApi(1);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch session requests');
    }
  }
);

// Fetch next page of session requests
export const fetchMoreSessionRequests = createAsyncThunk(
  'requests/fetchMore',
  async (page: number, { rejectWithValue }) => {
    try {
      return await fetchRequestsApi(page);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch more session requests');
    }
  }
);

// Fetch upcoming sessions (home screen)
export const fetchUpcomingSessions = createAsyncThunk(
  'requests/fetchUpcoming',
  async (_, { rejectWithValue }) => {
    try {
      const res = await parentApi.getUpcomingSessions();
      console.log('[upcoming] total:', res?.meta?.pagination?.total, '| data length:', res?.data?.length);
      const list = extractList(res);
      return list.map(toSessionRequest);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch upcoming sessions');
    }
  }
);

// Fetch single session request by id
export const fetchSessionRequestById = createAsyncThunk(
  'requests/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const res = await parentApi.getSessionRequestById(id);
      const item = res?.data ?? res;
      return toSessionRequest(item);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch session request');
    }
  }
);

// Create new session request
export const createSessionRequest = createAsyncThunk(
  'requests/create',
  async (data: CreateSessionRequestData, { rejectWithValue }) => {
    try {
      const request = await createRequestApi(data);
      return request;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create session request');
    }
  }
);

// Cancel session request
export const cancelSessionRequest = createAsyncThunk(
  'requests/cancel',
  async (requestId: string, { rejectWithValue }) => {
    try {
      await cancelRequestApi(requestId);
      return requestId;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to cancel session request');
    }
  }
);

/**
 * Requests Slice
 */
const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateRequestStatus: (
      state,
      action: PayloadAction<{ id: string; status: SessionRequest['status'] }>
    ) => {
      const request = state.requests.find((r) => r.id === action.payload.id);
      if (request) {
        request.status = action.payload.status;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch requests
    builder
      .addCase(fetchSessionRequests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSessionRequests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.requests = action.payload.requests;
        state.currentPage = action.payload.currentPage;
        state.lastPage = action.payload.lastPage;
      })
      .addCase(fetchSessionRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchMoreSessionRequests.pending, (state) => {
        state.isLoadingMore = true;
      })
      .addCase(fetchMoreSessionRequests.fulfilled, (state, action) => {
        state.isLoadingMore = false;
        // Append new items, avoid duplicates
        const existingIds = new Set(state.requests.map((r) => r.id));
        const newItems = action.payload.requests.filter((r) => !existingIds.has(r.id));
        state.requests.push(...newItems);
        state.currentPage = action.payload.currentPage;
        state.lastPage = action.payload.lastPage;
      })
      .addCase(fetchMoreSessionRequests.rejected, (state) => {
        state.isLoadingMore = false;
      });

    // Fetch upcoming sessions
    builder
      .addCase(fetchUpcomingSessions.pending, (state) => {
        state.isLoadingUpcoming = true;
      })
      .addCase(fetchUpcomingSessions.fulfilled, (state, action) => {
        state.isLoadingUpcoming = false;
        state.upcomingSessions = action.payload;
      })
      .addCase(fetchUpcomingSessions.rejected, (state) => {
        state.isLoadingUpcoming = false;
      });

    // Fetch single request by id
    builder
      .addCase(fetchSessionRequestById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSessionRequestById.fulfilled, (state, action) => {
        state.isLoading = false;
        const existingIndex = state.requests.findIndex((r) => r.id === action.payload.id);
        if (existingIndex >= 0) {
          state.requests[existingIndex] = action.payload;
        } else {
          state.requests.unshift(action.payload);
        }
      })
      .addCase(fetchSessionRequestById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create request
    builder
      .addCase(createSessionRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createSessionRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.requests.unshift(action.payload); // Add to beginning
      })
      .addCase(createSessionRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Cancel request
    builder
      .addCase(cancelSessionRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(cancelSessionRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        const request = state.requests.find((r) => r.id === action.payload);
        if (request) {
          request.status = 'cancelled';
        }
      })
      .addCase(cancelSessionRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const { clearError, updateRequestStatus } = requestsSlice.actions;

// Export reducer
export default requestsSlice.reducer;

// Selectors
export const selectRequests = (state: RootState) => state.requests.requests;
export const selectRequestsLoading = (state: RootState) => state.requests.isLoading;
export const selectRequestsLoadingMore = (state: RootState) => state.requests.isLoadingMore;
export const selectRequestsCurrentPage = (state: RootState) => state.requests.currentPage;
export const selectRequestsLastPage = (state: RootState) => state.requests.lastPage;
export const selectRequestsError = (state: RootState) => state.requests.error;
export const selectPendingRequests = (state: RootState) =>
  state.requests.requests.filter((r) => r.status === 'pending');
export const selectUpcomingSessions = (state: RootState) => state.requests.upcomingSessions;
export const selectUpcomingSessionsLoading = (state: RootState) => state.requests.isLoadingUpcoming;
