/**
 * Parent Slice
 * Covers OpenAPI-documented parent endpoints: families, children, session requests, programs.
 */

import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import parentApi, {
  CreateChildPayload,
  CreateFamilyPayload,
  CreateSessionRequestPayload,
  ProgramQueryParams,
  PaginationParams,
} from '../../api/parent';

interface ParentState {
  families: any[];
  children: any[];
  selectedChild: any | null;
  sessionRequests: any[];
  selectedRequest: any | null;
  programs: any[];
  activePrograms: any[];
  dayUsePrograms: any[];
  isLoading: boolean;
  isLoadingMoreChildren: boolean;
  childrenCurrentPage: number;
  childrenLastPage: number;
  error: string | null;
}

const initialState: ParentState = {
  families: [],
  children: [],
  selectedChild: null,
  sessionRequests: [],
  selectedRequest: null,
  programs: [],
  activePrograms: [],
  dayUsePrograms: [],
  isLoading: false,
  isLoadingMoreChildren: false,
  childrenCurrentPage: 1,
  childrenLastPage: 1,
  error: null,
};

const unpack = (res: any) => (res?.data ?? res);

// Families
export const fetchFamilies = createAsyncThunk(
  'parent/fetchFamilies',
  async (params: PaginationParams | undefined, { rejectWithValue }) => {
    try {
      const res = await parentApi.getFamilies(params);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch families');
    }
  },
);

export const createFamily = createAsyncThunk(
  'parent/createFamily',
  async (payload: CreateFamilyPayload, { rejectWithValue }) => {
    try {
      const res = await parentApi.createFamily(payload);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to create family');
    }
  },
);

// Children
const fetchChildrenApi = async (params?: PaginationParams) => {
  const res = await parentApi.getChildren(params);
  const data = unpack(res);
  const pagination = res?.meta?.pagination ?? res?.pagination ?? {};
  return {
    children: Array.isArray(data) ? data : [],
    currentPage: pagination.current_page ?? params?.page ?? 1,
    lastPage: pagination.last_page ?? 1,
  };
};

export const fetchChildren = createAsyncThunk(
  'parent/fetchChildren',
  async (params: PaginationParams | undefined, { rejectWithValue }) => {
    try {
      return await fetchChildrenApi(params);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch children');
    }
  },
);

export const fetchMoreChildren = createAsyncThunk(
  'parent/fetchMoreChildren',
  async (page: number, { rejectWithValue }) => {
    try {
      return await fetchChildrenApi({ page });
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch more children');
    }
  },
);

export const fetchChildById = createAsyncThunk(
  'parent/fetchChildById',
  async (id: string | number, { rejectWithValue }) => {
    try {
      const res = await parentApi.getChildById(id);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch child');
    }
  },
);

export const createChild = createAsyncThunk(
  'parent/createChild',
  async (payload: CreateChildPayload, { rejectWithValue }) => {
    try {
      const res = await parentApi.createChild(payload);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to create child');
    }
  },
);

// Session Requests
export const fetchSessionRequests = createAsyncThunk(
  'parent/fetchSessionRequests',
  async (params: PaginationParams | undefined, { rejectWithValue }) => {
    try {
      const res = await parentApi.getSessionRequests(params);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch session requests');
    }
  },
);

export const fetchSessionRequestById = createAsyncThunk(
  'parent/fetchSessionRequestById',
  async (id: string | number, { rejectWithValue }) => {
    try {
      const res = await parentApi.getSessionRequestById(id);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch session request');
    }
  },
);

export const createSessionRequest = createAsyncThunk(
  'parent/createSessionRequest',
  async (payload: CreateSessionRequestPayload, { rejectWithValue }) => {
    try {
      const res = await parentApi.createSessionRequest(payload);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to create session request');
    }
  },
);

export const deleteSessionRequest = createAsyncThunk(
  'parent/deleteSessionRequest',
  async (id: string | number, { rejectWithValue }) => {
    try {
      await parentApi.deleteSessionRequest(id);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to delete session request');
    }
  },
);

// Programs
export const fetchPrograms = createAsyncThunk(
  'parent/fetchPrograms',
  async (params: ProgramQueryParams | undefined, { rejectWithValue }) => {
    try {
      const res = await parentApi.getPrograms(params);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch programs');
    }
  },
);

export const fetchActivePrograms = createAsyncThunk(
  'parent/fetchActivePrograms',
  async (params: ProgramQueryParams | undefined, { rejectWithValue }) => {
    try {
      const res = await parentApi.getActivePrograms(params);
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch active programs');
    }
  },
);

export const fetchDayUsePrograms = createAsyncThunk(
  'parent/fetchDayUsePrograms',
  async (_, { rejectWithValue }) => {
    try {
      const res = await parentApi.getDayUsePrograms();
      return unpack(res);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch day-use programs');
    }
  },
);

const parentSlice = createSlice({
  name: 'parent',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetParentState: () => initialState,
    setSelectedChild: (state, action: PayloadAction<any | null>) => {
      state.selectedChild = action.payload;
    },
    setSelectedRequest: (state, action: PayloadAction<any | null>) => {
      state.selectedRequest = action.payload;
    },
  },
  extraReducers: (builder) => {
    const pending = (state: ParentState) => {
      state.isLoading = true;
      state.error = null;
    };
    const rejected = (state: ParentState, action: any) => {
      state.isLoading = false;
      state.error = action.payload as string;
    };

    builder
      // Families
      .addCase(fetchFamilies.pending, pending)
      .addCase(fetchFamilies.fulfilled, (state, action) => {
        state.isLoading = false;
        state.families = action.payload;
      })
      .addCase(fetchFamilies.rejected, rejected)

      .addCase(createFamily.pending, pending)
      .addCase(createFamily.fulfilled, (state, action) => {
        state.isLoading = false;
        state.families = [action.payload, ...state.families];
      })
      .addCase(createFamily.rejected, rejected)

      // Children
      .addCase(fetchChildren.pending, pending)
      .addCase(fetchChildren.fulfilled, (state, action) => {
        state.isLoading = false;
        state.children = action.payload.children;
        state.childrenCurrentPage = action.payload.currentPage;
        state.childrenLastPage = action.payload.lastPage;
      })
      .addCase(fetchChildren.rejected, rejected)

      .addCase(fetchMoreChildren.pending, (state) => { state.isLoadingMoreChildren = true; })
      .addCase(fetchMoreChildren.fulfilled, (state, action) => {
        state.isLoadingMoreChildren = false;
        const existingIds = new Set(state.children.map((c: any) => c.id));
        const newItems = action.payload.children.filter((c: any) => !existingIds.has(c.id));
        state.children.push(...newItems);
        state.childrenCurrentPage = action.payload.currentPage;
        state.childrenLastPage = action.payload.lastPage;
      })
      .addCase(fetchMoreChildren.rejected, (state) => { state.isLoadingMoreChildren = false; })

      .addCase(fetchChildById.pending, pending)
      .addCase(fetchChildById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedChild = action.payload;
      })
      .addCase(fetchChildById.rejected, rejected)

      .addCase(createChild.pending, pending)
      .addCase(createChild.fulfilled, (state, action) => {
        state.isLoading = false;
        state.children = [action.payload, ...state.children];
      })
      .addCase(createChild.rejected, rejected)

      // Session Requests
      .addCase(fetchSessionRequests.pending, pending)
      .addCase(fetchSessionRequests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sessionRequests = action.payload;
      })
      .addCase(fetchSessionRequests.rejected, rejected)

      .addCase(fetchSessionRequestById.pending, pending)
      .addCase(fetchSessionRequestById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedRequest = action.payload;
      })
      .addCase(fetchSessionRequestById.rejected, rejected)

      .addCase(createSessionRequest.pending, pending)
      .addCase(createSessionRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sessionRequests = [action.payload, ...state.sessionRequests];
      })
      .addCase(createSessionRequest.rejected, rejected)

      .addCase(deleteSessionRequest.pending, pending)
      .addCase(deleteSessionRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sessionRequests = state.sessionRequests.filter((r) => r.id !== action.payload);
        if (state.selectedRequest?.id === action.payload) state.selectedRequest = null;
      })
      .addCase(deleteSessionRequest.rejected, rejected)

      // Programs
      .addCase(fetchPrograms.pending, pending)
      .addCase(fetchPrograms.fulfilled, (state, action) => {
        state.isLoading = false;
        state.programs = action.payload;
      })
      .addCase(fetchPrograms.rejected, rejected)

      .addCase(fetchActivePrograms.pending, pending)
      .addCase(fetchActivePrograms.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activePrograms = action.payload;
      })
      .addCase(fetchActivePrograms.rejected, rejected)

      .addCase(fetchDayUsePrograms.pending, pending)
      .addCase(fetchDayUsePrograms.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dayUsePrograms = action.payload;
      })
      .addCase(fetchDayUsePrograms.rejected, rejected);
  },
});

export const {
  clearError,
  resetParentState,
  setSelectedChild,
  setSelectedRequest,
} = parentSlice.actions;

export default parentSlice.reducer;

// Selectors
export const selectParentState = (state: { parent: ParentState }) => state.parent;
export const selectFamilies = (state: { parent: ParentState }) => state.parent.families;
export const selectChildren = (state: { parent: ParentState }) => state.parent.children;
export const selectSelectedChild = (state: { parent: ParentState }) => state.parent.selectedChild;
export const selectSessionRequests = (state: { parent: ParentState }) => state.parent.sessionRequests;
export const selectSelectedRequest = (state: { parent: ParentState }) => state.parent.selectedRequest;
export const selectPrograms = (state: { parent: ParentState }) => state.parent.programs;
export const selectActivePrograms = (state: { parent: ParentState }) => state.parent.activePrograms;
export const selectDayUsePrograms = (state: { parent: ParentState }) => state.parent.dayUsePrograms;
export const selectParentLoading = (state: { parent: ParentState }) => state.parent.isLoading;
export const selectParentError = (state: { parent: ParentState }) => state.parent.error;
export const selectChildrenLoadingMore = (state: { parent: ParentState }) => state.parent.isLoadingMoreChildren;
export const selectChildrenCurrentPage = (state: { parent: ParentState }) => state.parent.childrenCurrentPage;
export const selectChildrenLastPage = (state: { parent: ParentState }) => state.parent.childrenLastPage;
