/**
 * Notifications Slice
 * Real API integration for notifications
 */

import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { parentApi } from "../../api/parent";
import type { RootState } from "../index";

export interface Notification {
  id: string;
  type:
    | "session_reminder"
    | "payment_due"
    | "progress_report"
    | "invitation"
    | "general"
    | "emergency";
  title: string;
  message: string;
  priority: "low" | "medium" | "high" | "urgent";
  isRead: boolean;
  actionUrl?: string;
  actionText?: string;
  relatedId?: string;
  createdAt: string;
  readAt?: string;
}

export interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  currentPage: number;
  lastPage: number;
  error: string | null;
}

const initialState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isLoadingMore: false,
  currentPage: 1,
  lastPage: 1,
  error: null,
};

const toNotification = (item: any): Notification => ({
  id: String(item.id),
  type: item.type || "general",
  title: item.title || "",
  message: item.message || item.body || "",
  priority: item.priority || "medium",
  isRead: item.read_at !== null || item.is_read === true,
  actionUrl: item.action_url || item.data?.action_url,
  actionText: item.action_text || item.data?.action_text,
  relatedId: item.related_id || item.data?.related_id,
  createdAt: item.created_at,
  readAt: item.read_at,
});

const fetchNotificationsApi = async (params?: { page?: number; perPage?: number }) => {
  const response = await parentApi.getNotifications(params);
  const rawData = response?.data || [];
  const pagination = response?.meta?.pagination ?? response?.pagination ?? {};
  return {
    notifications: rawData.map(toNotification),
    currentPage: pagination.current_page ?? params?.page ?? 1,
    lastPage: pagination.last_page ?? 1,
  };
};

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchAll",
  async (params: { page?: number; perPage?: number } | undefined, { rejectWithValue }) => {
    try {
      return await fetchNotificationsApi(params);
    } catch (error: any) {
      return rejectWithValue(error?.message || "Failed to fetch notifications");
    }
  },
);

export const fetchMoreNotifications = createAsyncThunk(
  "notifications/fetchMore",
  async (page: number, { rejectWithValue }) => {
    try {
      return await fetchNotificationsApi({ page });
    } catch (error: any) {
      return rejectWithValue(error?.message || "Failed to fetch more notifications");
    }
  },
);

export const markAsRead = createAsyncThunk(
  "notifications/markAsRead",
  async (id: string, { rejectWithValue }) => {
    try {
      await parentApi.markNotificationAsRead(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error?.message || "Failed to mark as read");
    }
  },
);

export const markAllAsRead = createAsyncThunk(
  "notifications/markAllAsRead",
  async (_, { rejectWithValue }) => {
    try {
      await parentApi.markAllNotificationsAsRead();
      return true;
    } catch (error: any) {
      return rejectWithValue(error?.message || "Failed to mark all as read");
    }
  },
);

export const deleteNotification = createAsyncThunk(
  "notifications/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await parentApi.deleteNotification(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error?.message || "Failed to delete notification");
    }
  },
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.isRead) state.unreadCount += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload.notifications;
        state.currentPage = action.payload.currentPage;
        state.lastPage = action.payload.lastPage;
        state.unreadCount = action.payload.notifications.filter((n: Notification) => !n.isRead).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          (action.payload as string) || "Failed to fetch notifications";
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        const notif = state.notifications.find((n) => n.id === action.payload);
        if (notif && !notif.isRead) {
          notif.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications.forEach((n) => (n.isRead = true));
        state.unreadCount = 0;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.notifications = state.notifications.filter(
          (n) => n.id !== action.payload,
        );
      })
      .addCase(fetchMoreNotifications.pending, (state) => {
        state.isLoadingMore = true;
        state.error = null;
      })
      .addCase(fetchMoreNotifications.fulfilled, (state, action) => {
        state.isLoadingMore = false;
        const existingIds = new Set(state.notifications.map((n) => n.id));
        const newItems = action.payload.notifications.filter((n: Notification) => !existingIds.has(n.id));
        state.notifications.push(...newItems);
        state.currentPage = action.payload.currentPage;
        state.lastPage = action.payload.lastPage;
        state.unreadCount = state.notifications.filter((n) => !n.isRead).length;
      })
      .addCase(fetchMoreNotifications.rejected, (state, action) => {
        state.isLoadingMore = false;
        state.error = (action.payload as string) || "Failed to fetch more notifications";
      });
  },
});

export const { clearError, addNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;

export const selectNotifications = (state: RootState) =>
  state.notifications.notifications;
export const selectUnreadCount = (state: RootState) =>
  state.notifications.unreadCount;
export const selectNotificationsLoading = (state: RootState) =>
  state.notifications.isLoading;
export const selectNotificationsLoadingMore = (state: RootState) =>
  state.notifications.isLoadingMore;
export const selectNotificationsCurrentPage = (state: RootState) =>
  state.notifications.currentPage;
export const selectNotificationsLastPage = (state: RootState) =>
  state.notifications.lastPage;
export const selectNotificationsError = (state: RootState) =>
  state.notifications.error;
