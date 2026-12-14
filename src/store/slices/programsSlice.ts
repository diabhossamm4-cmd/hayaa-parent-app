/**
 * Programs Slice
 * Jira: Parent App – Browse Programs & Rate Sessions
 * Manages training programs, sessions, and ratings state
 */

import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { parentApi } from "../../api/parent";
import type { RootState } from "../index";

// ================== Types ==================

// Child/Client info nested in enrollment
export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  gender: string;
  birthDate: string;
  image: string | null;
  medicalNotes: string | null;
  skillLevel: string | null;
}

// Program info nested in enrollment
export interface ProgramInfo {
  id: string;
  title: string;
  description: string;
  programType: "subscription" | "compensation" | "day_use" | string;
  price: number;
  totalSessions: number;
  isActive: boolean;
}

// Rating nested in session
export interface SessionRating {
  id: string;
  clientId: string;
  sessionId: string;
  trainerId: string;
  rating: number;
  comment: string | null;
  status: "pending" | "published" | string;
}

// Trainer info (from session details API)
export interface Trainer {
  id: string;
  name: string;
  nameAr?: string;
  email?: string;
  phone?: string;
  image?: string | null;
}

// Facility info (from session details API)
export interface Facility {
  id: string;
  name: { en: string; ar: string };
  address?: { en: string; ar: string };
  type?: string;
  capacity?: number;
  latitude?: number;
  longitude?: number;
}

// Session with rating
export interface Session {
  id: string;
  clientProgramId: string;
  trainerId: string;
  facilityId: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  sessionType: "private" | "group";
  status:
    | "scheduled"
    | "completed"
    | "cancelled"
    | "in_progress"
    | "rescheduled";
  isCompensation: boolean;
  rating: SessionRating | null;
  // Nested objects from session details API
  trainer?: Trainer;
  facility?: Facility;
  program?: ProgramInfo;
  client?: Client;
  clients?: Client[];
}

// Progress info
export interface Progress {
  totalSessionsAllocated: number;
  sessionsConsumed: number;
  sessionsRemaining: number;
  overallCompletionPercent: number;
  progressLogsCount: number;
}

// Client Program (enrollment) - main entity from API
export interface ClientProgram {
  id: string;
  clientId: string;
  programId: string;
  startDate: string;
  endDate: string;
  status: "active" | "paused" | "completed" | string;
  discount: string;
  total: string;
  totalSessions: number;
  remainingSessions: number;
  client: Client;
  program: ProgramInfo;
  sessions: Session[];
  progress: Progress;
}

// Legacy Program type for backward compatibility
export interface Program {
  id: string;
  name: string;
  nameAr?: string;
  description: string;
  descriptionAr?: string;
  imageUrl: string | null;
  duration: string;
  price: number;
  sessionsCount: number;
  isActive: boolean;
  // New fields from API
  clientName?: string;
  clientImage?: string | null;
  status?: string;
  totalSessions?: number;
  remainingSessions?: number;
  progress?: Progress;
}

export interface ProgramDetails extends Program {
  sessions: Session[];
}

export interface ProgramsState {
  programs: Program[];
  clientPrograms: ClientProgram[]; // Raw API data
  selectedProgram: ProgramDetails | null;
  selectedClientProgram: ClientProgram | null;
  selectedSession: Session | null;
  loading: boolean;
  loadingDetails: boolean;
  loadingSession: boolean;
  submittingRating: boolean;
  deletingRating: boolean;
  sessionRatings: SessionRating[];
  loadingSessionRatings: boolean;
  selectedRatingDetails: SessionRating | null;
  loadingRatingDetails: boolean;
  error: string | null;
  currentPage: number;
  lastPage: number;
  totalPrograms: number;
}

const initialState: ProgramsState = {
  programs: [],
  clientPrograms: [],
  selectedProgram: null,
  selectedClientProgram: null,
  selectedSession: null,
  loading: false,
  loadingDetails: false,
  loadingSession: false,
  submittingRating: false,
  deletingRating: false,
  sessionRatings: [],
  loadingSessionRatings: false,
  selectedRatingDetails: null,
  loadingRatingDetails: false,
  error: null,
  currentPage: 1,
  lastPage: 1,
  totalPrograms: 0,
};

// ================== Async Thunks ==================

/**
 * Fetch all training programs
 * GET /parent/programs
 */
export const fetchPrograms = createAsyncThunk(
  "programs/fetchPrograms",
  async (
    params: { page?: number; perPage?: number } | undefined,
    { rejectWithValue },
  ) => {
    try {
      const response = await parentApi.getTrainingPrograms(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch programs",
      );
    }
  },
);

/**
 * Fetch program details with sessions
 * Note: Backend doesn't have /parent/programms/{id} endpoint
 * We use the data from the programs list instead
 */
export const fetchProgramDetails = createAsyncThunk(
  "programs/fetchProgramDetails",
  async (programId: number | string, { getState, rejectWithValue }) => {
    try {
      // Get program from already loaded list (backend doesn't have single program endpoint)
      const state = getState() as { programs: ProgramsState };
      const program = state.programs.programs.find(
        (p) => String(p.id) === String(programId),
      );

      if (program) {
        // Return the program with empty sessions (sessions need separate API)
        return {
          data: {
            ...program,
            sessions: [], // Sessions endpoint also doesn't exist yet
          },
        };
      }

      return rejectWithValue("Program not found");
    } catch (error: any) {
      return rejectWithValue(
        error?.message || "Failed to fetch program details",
      );
    }
  },
);

/**
 * Fetch session details
 * GET /parent/sessions/{id}
 * Pass existingSession to preserve rating data since API doesn't always return it
 */
export const fetchSessionDetails = createAsyncThunk(
  "programs/fetchSessionDetails",
  async (
    params: { sessionId: number | string; existingSession?: Session },
    { rejectWithValue },
  ) => {
    try {
      const { sessionId, existingSession } = params;
      const response = await parentApi.getSessionDetails(sessionId);
      return { response, existingSession };
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch session details",
      );
    }
  },
);

/**
 * Submit rating for a session
 * POST /parent/ratings
 */
export const submitSessionRating = createAsyncThunk(
  "programs/submitRating",
  async (
    data: {
      client_id: string | number;
      session_id: string | number;
      rating: number;
      comment?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const payload = {
        client_id: data.client_id,
        session_id: data.session_id,
        rating: data.rating,
        ...(data.comment
          ? { comment: { en: data.comment, ar: data.comment } }
          : {}),
      };
      const response = await parentApi.submitSessionRating(payload);
      return {
        ...response,
        sessionId: data.session_id,
        rating: data.rating,
      };
    } catch (error: any) {
      const data = error?.response?.data;
      if (error?.response?.status === 422) {
        const firstError = data?.errors
          ? Object.values(data.errors).flat()[0]
          : data?.message;
        return rejectWithValue(firstError || "Already rated this session");
      }
      return rejectWithValue(
        data?.message || error?.message || "Failed to submit rating",
      );
    }
  },
);

/**
 * Update a session rating
 * PUT /parent/session-ratings/{id}
 */
export const updateSessionRating = createAsyncThunk(
  "programs/updateRating",
  async (
    data: {
      ratingId: string;
      session_id: string;
      rating: number;
      comment?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const payload = {
        rating: data.rating,
        ...(data.comment
          ? { comment: { en: data.comment, ar: data.comment } }
          : {}),
      };
      const response = await parentApi.updateSessionRating(
        data.ratingId,
        payload,
      );
      return {
        ...response,
        sessionId: data.session_id,
        rating: data.rating,
        ratingId: data.ratingId,
      };
    } catch (error: any) {
      const d = error?.response?.data;
      const firstError = d?.errors
        ? Object.values(d.errors).flat()[0]
        : d?.message;
      return rejectWithValue(
        firstError || error?.message || "Failed to update rating",
      );
    }
  },
);

/**
 * Delete a session rating
 * DELETE /parent/session-ratings/{id}
 */
export const deleteSessionRating = createAsyncThunk(
  "programs/deleteRating",
  async (
    data: { ratingId: string; session_id: string },
    { rejectWithValue },
  ) => {
    try {
      await parentApi.deleteSessionRating(data.ratingId);
      return { sessionId: data.session_id };
    } catch (error: any) {
      const d = error?.response?.data;
      return rejectWithValue(
        d?.message || error?.message || "Failed to delete rating",
      );
    }
  },
);

/**
 * Fetch all ratings for a session
 * GET /parent/session-ratings?session_id={id}
 */
export const fetchSessionRatings = createAsyncThunk(
  "programs/fetchSessionRatings",
  async (sessionId: string | undefined, { rejectWithValue }) => {
    try {
      const response = await parentApi.getSessionRating(sessionId || "");
      const list = response?.data ?? response ?? [];
      return Array.isArray(list) ? list : [list];
    } catch (error: any) {
      return rejectWithValue(error?.message || "Failed to fetch ratings");
    }
  },
);

/**
 * Fetch single rating details
 * GET /parent/session-ratings/{id}
 */
export const fetchRatingDetails = createAsyncThunk(
  "programs/fetchRatingDetails",
  async (ratingId: string, { rejectWithValue }) => {
    try {
      const response = await parentApi.getSingleRating(ratingId);
      const r = response?.data ?? response;
      return {
        id: r.id,
        clientId: r.client_id,
        sessionId: r.session_id,
        trainerId: r.trainer_id,
        rating: r.rating,
        comment: r.comment?.en || r.comment || null,
        status: r.status,
      } as SessionRating;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || "Failed to fetch rating details",
      );
    }
  },
);

// ================== Slice ==================

const programsSlice = createSlice({
  name: "programs",
  initialState,
  reducers: {
    clearSelectedProgram: (state) => {
      state.selectedProgram = null;
    },
    clearSelectedSession: (state) => {
      state.selectedSession = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearPrograms: (state) => {
      state.programs = [];
      state.clientPrograms = [];
      state.currentPage = 1;
      state.lastPage = 1;
    },
    // Select a program from loaded list (no API call needed)
    selectProgramFromList: (state, action: PayloadAction<number | string>) => {
      const programId = String(action.payload);
      const program = state.programs.find((p) => String(p.id) === programId);
      const clientProgram = state.clientPrograms.find(
        (cp) => String(cp.id) === programId,
      );

      if (program && clientProgram) {
        // Set selected client program with all session data
        state.selectedClientProgram = clientProgram;
        state.selectedProgram = {
          ...program,
          sessions: clientProgram.sessions,
        };
        state.loadingDetails = false;
        state.error = null;
      } else if (program) {
        state.selectedProgram = {
          ...program,
          sessions: [],
        };
        state.loadingDetails = false;
        state.error = null;
      }
    },
    // Optimistic update for rating
    setSessionRated: (
      state,
      action: PayloadAction<{ sessionId: string; rating: number }>,
    ) => {
      const { sessionId, rating } = action.payload;

      // Update selected session
      if (state.selectedSession && state.selectedSession.id === sessionId) {
        state.selectedSession.rating = {
          id: "",
          clientId: "",
          sessionId: sessionId,
          trainerId: state.selectedSession.trainerId,
          rating: rating,
          comment: null,
          status: "pending",
        };
      }

      // Update session in selected program
      if (state.selectedProgram) {
        const session = state.selectedProgram.sessions.find(
          (s) => s.id === sessionId,
        );
        if (session) {
          session.rating = {
            id: "",
            clientId: "",
            sessionId: sessionId,
            trainerId: session.trainerId,
            rating: rating,
            comment: null,
            status: "pending",
          };
        }
      }

      // Update in clientPrograms
      if (state.selectedClientProgram) {
        const session = state.selectedClientProgram.sessions.find(
          (s) => s.id === sessionId,
        );
        if (session) {
          session.rating = {
            id: "",
            clientId: state.selectedClientProgram.clientId,
            sessionId: sessionId,
            trainerId: session.trainerId,
            rating: rating,
            comment: null,
            status: "pending",
          };
        }
      }
    },
  },
  extraReducers: (builder) => {
    // ===== Fetch Programs =====
    builder
      .addCase(fetchPrograms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPrograms.fulfilled, (state, action) => {
        state.loading = false;
        const responseData = action.payload?.data || action.payload || [];
        const clientPrograms: any[] = Array.isArray(responseData)
          ? responseData
          : [];

        // Store raw client programs
        state.clientPrograms = clientPrograms.map((cp: any) => ({
          id: cp.id,
          clientId: cp.client_id,
          programId: cp.program_id,
          startDate: cp.start_date,
          endDate: cp.end_date,
          status: cp.status,
          discount: cp.discount,
          total: cp.total,
          totalSessions: cp.total_sessions,
          remainingSessions: cp.remaining_sessions,
          client: {
            id: cp.client?.id || "",
            firstName: cp.client?.first_name || "",
            lastName: cp.client?.last_name || "",
            gender: cp.client?.gender || "",
            birthDate: cp.client?.birth_date || "",
            image: cp.client?.image || null,
            medicalNotes: cp.client?.medical_notes || null,
            skillLevel: cp.client?.skill_level || null,
          },
          program: {
            id: cp.program?.id || "",
            title: cp.program?.title || "",
            description: cp.program?.description || "",
            programType: cp.program?.program_type || "",
            price: cp.program?.price || 0,
            totalSessions: cp.program?.total_sessions || 0,
            isActive: cp.program?.is_active ?? true,
          },
          sessions: (cp.sessions || []).map((s: any) => ({
            id: s.id,
            clientProgramId: s.client_program_id,
            trainerId: s.trainer_id,
            facilityId: s.facility_id,
            sessionDate: s.session_date,
            startTime: s.start_time,
            endTime: s.end_time,
            sessionType: s.session_type,
            status: s.status,
            isCompensation: s.is_compensation ?? false,
            rating: s.rating
              ? {
                  id: s.rating.id,
                  clientId: s.rating.client_id,
                  sessionId: s.rating.session_id,
                  trainerId: s.rating.trainer_id,
                  rating: s.rating.rating,
                  comment: s.rating.comment,
                  status: s.rating.status,
                }
              : null,
          })),
          progress: {
            totalSessionsAllocated: cp.progress?.total_sessions_allocated || 0,
            sessionsConsumed: cp.progress?.sessions_consumed || 0,
            sessionsRemaining: cp.progress?.sessions_remaining || 0,
            overallCompletionPercent:
              cp.progress?.overall_completion_percent || 0,
            progressLogsCount: cp.progress?.progress_logs_count || 0,
          },
        }));

        // Map to legacy Program interface for backward compatibility in UI
        state.programs = clientPrograms.map((cp: any) => ({
          id: cp.id, // Use client_program id as unique identifier
          name: cp.program?.title || "",
          description: cp.program?.description || "",
          imageUrl: cp.client?.image || null,
          duration: `${cp.start_date} - ${cp.end_date}`,
          price: parseFloat(cp.total) || cp.program?.price || 0,
          sessionsCount: cp.total_sessions || 0,
          isActive: cp.status === "active",
          // Additional fields
          clientName:
            `${cp.client?.first_name || ""} ${cp.client?.last_name || ""}`.trim(),
          clientImage: cp.client?.image || null,
          status: cp.status,
          totalSessions: cp.total_sessions,
          remainingSessions: cp.remaining_sessions,
          progress: {
            totalSessionsAllocated: cp.progress?.total_sessions_allocated || 0,
            sessionsConsumed: cp.progress?.sessions_consumed || 0,
            sessionsRemaining: cp.progress?.sessions_remaining || 0,
            overallCompletionPercent:
              cp.progress?.overall_completion_percent || 0,
            progressLogsCount: cp.progress?.progress_logs_count || 0,
          },
        }));

        // Handle pagination meta
        if (action.payload?.meta?.pagination) {
          state.currentPage = action.payload.meta.pagination.current_page;
          state.lastPage = action.payload.meta.pagination.last_page;
          state.totalPrograms = action.payload.meta.pagination.total;
        }
      })
      .addCase(fetchPrograms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ===== Fetch Program Details =====
    builder
      .addCase(fetchProgramDetails.pending, (state) => {
        state.loadingDetails = true;
        state.error = null;
      })
      .addCase(fetchProgramDetails.fulfilled, (state, action) => {
        state.loadingDetails = false;
        // Type as any to handle various API response formats
        const data: any = action.payload?.data || action.payload;

        if (!data) {
          state.selectedProgram = null;
          return;
        }

        state.selectedProgram = {
          id: data.id,
          name: data.name?.en || data.name || data.title || "",
          nameAr: data.name?.ar || "",
          description: data.description?.en || data.description || "",
          descriptionAr: data.description?.ar || "",
          imageUrl: data.image_url || data.imageUrl || data.image || null,
          duration: data.duration || "",
          price: data.price || 0,
          sessionsCount:
            data.sessions_count ||
            data.sessionsCount ||
            data.sessions?.length ||
            0,
          isActive: data.is_active ?? data.isActive ?? true,
          sessions: (data.sessions || []).map((s: any) => ({
            id: s.id,
            programId: s.program_id || data.id,
            startTime: s.start_time || s.startTime || s.start_at,
            endTime: s.end_time || s.endTime || s.end_at,
            trainerId: s.trainer_id || s.trainerId || 0,
            trainerName:
              s.trainer?.name?.en ||
              s.trainer?.name ||
              s.trainer_name ||
              s.trainerName ||
              "",
            trainerAvatar:
              s.trainer?.avatar || s.trainer_avatar || s.trainerAvatar || null,
            facilityLocation:
              s.facility?.name ||
              s.facility_location ||
              s.facilityLocation ||
              s.location ||
              "",
            status: s.status || "scheduled",
            attendedByCurrentParent:
              s.attended_by_current_parent ??
              s.attendedByCurrentParent ??
              false,
            hasRated: s.has_rated ?? s.hasRated ?? false,
            ratingValue: s.rating_value ?? s.ratingValue ?? null,
          })),
        };
      })
      .addCase(fetchProgramDetails.rejected, (state, action) => {
        state.loadingDetails = false;
        state.error = action.payload as string;
      });

    // ===== Fetch Session Details =====
    builder
      .addCase(fetchSessionDetails.pending, (state) => {
        state.loadingSession = true;
        state.error = null;
      })
      .addCase(fetchSessionDetails.fulfilled, (state, action) => {
        state.loadingSession = false;
        const { response, existingSession } = action.payload;
        const data: any = response?.data || response;

        if (!data) {
          state.selectedSession = null;
          return;
        }

        state.selectedSession = {
          id: data.id,
          clientProgramId: data.client_program_id || data.clientProgramId || "",
          trainerId:
            data.trainer_id || data.trainerId || data.trainer?.id || "",
          facilityId:
            data.facility_id || data.facilityId || data.facility?.id || "",
          sessionDate: data.session_date || data.sessionDate || "",
          startTime: data.start_time || data.startTime || data.start_at || "",
          endTime: data.end_time || data.endTime || data.end_at || "",
          sessionType: data.session_type || data.sessionType || "private",
          status: data.status || "scheduled",
          isCompensation: data.is_compensation ?? data.isCompensation ?? false,
          // Preserve rating from existingSession if API doesn't return it
          rating: data.rating
            ? {
                id: data.rating.id,
                clientId: data.rating.client_id || data.rating.clientId,
                sessionId: data.rating.session_id || data.rating.sessionId,
                trainerId: data.rating.trainer_id || data.rating.trainerId,
                rating: data.rating.rating,
                comment: data.rating.comment,
                status: data.rating.status,
              }
            : existingSession?.rating || null,
          // Nested objects from session details API
          trainer: data.trainer
            ? {
                id: data.trainer.id,
                name: typeof data.trainer.name === 'object'
                  ? (data.trainer.name?.en || "")
                  : (data.trainer.name || ""),
                nameAr: typeof data.trainer.name === 'object'
                  ? (data.trainer.name?.ar || "")
                  : "",
                email: data.trainer.email,
                phone: data.trainer.phone,
                image: data.trainer.image || null,
              }
            : undefined,
          facility: data.facility
            ? {
                id: data.facility.id,
                name: data.facility.name || { en: "", ar: "" },
                address: data.facility.address,
                type: data.facility.type,
                capacity: data.facility.capacity,
                latitude: data.facility.latitude,
                longitude: data.facility.longitude,
              }
            : undefined,
          program: data.program
            ? {
                id: data.program.id,
                title: data.program.title || "",
                description: data.program.description || "",
                programType: data.program.program_type || "",
                price: data.program.price || 0,
                totalSessions: data.program.total_sessions || 0,
                isActive: data.program.is_active ?? true,
              }
            : undefined,
          client: data.client_program?.client
            ? {
                id: data.client_program.client.id,
                firstName: data.client_program.client.first_name || "",
                lastName: data.client_program.client.last_name || "",
                gender: data.client_program.client.gender || "",
                birthDate: data.client_program.client.birth_date || "",
                image: data.client_program.client.image || null,
                medicalNotes: data.client_program.client.medical_notes || null,
                skillLevel: data.client_program.client.skill_level || null,
              }
            : undefined,
          clients: Array.isArray(data.clients)
            ? data.clients.map((c: any) => ({
                id: c.id,
                firstName: c.first_name || "",
                lastName: c.last_name || "",
                gender: c.gender || "",
                birthDate: c.birth_date || "",
                image: c.image || null,
                medicalNotes: c.medical_notes || null,
                skillLevel: c.skill_level || null,
              }))
            : undefined,
        };
      })
      .addCase(fetchSessionDetails.rejected, (state, action) => {
        state.loadingSession = false;
        state.error = action.payload as string;
      });

    // ===== Submit Rating =====
    builder
      .addCase(submitSessionRating.pending, (state) => {
        state.submittingRating = true;
        state.error = null;
      })
      .addCase(submitSessionRating.fulfilled, (state, action) => {
        state.submittingRating = false;
        const { sessionId, rating } = action.payload;
        const sessionIdStr = String(sessionId);

        // Update selected session
        if (
          state.selectedSession &&
          state.selectedSession.id === sessionIdStr
        ) {
          state.selectedSession.rating = {
            id: "",
            clientId: "",
            sessionId: sessionIdStr,
            trainerId: state.selectedSession.trainerId,
            rating: rating,
            comment: null,
            status: "pending",
          };
        }

        // Update session in selected program
        if (state.selectedProgram) {
          const session = state.selectedProgram.sessions.find(
            (s) => s.id === sessionIdStr,
          );
          if (session) {
            session.rating = {
              id: "",
              clientId: "",
              sessionId: sessionIdStr,
              trainerId: session.trainerId,
              rating: rating,
              comment: null,
              status: "pending",
            };
          }
        }

        // Update in clientPrograms
        if (state.selectedClientProgram) {
          const session = state.selectedClientProgram.sessions.find(
            (s) => s.id === sessionIdStr,
          );
          if (session) {
            session.rating = {
              id: "",
              clientId: state.selectedClientProgram.clientId,
              sessionId: sessionIdStr,
              trainerId: session.trainerId,
              rating: rating,
              comment: null,
              status: "pending",
            };
          }
        }
      })
      .addCase(submitSessionRating.rejected, (state, action) => {
        state.submittingRating = false;
        state.error = action.payload as string;
      });

    // ===== Update Rating =====
    builder
      .addCase(updateSessionRating.pending, (state) => {
        state.submittingRating = true;
        state.error = null;
      })
      .addCase(updateSessionRating.fulfilled, (state, action) => {
        state.submittingRating = false;
        const { sessionId, rating } = action.payload;
        const sessionIdStr = String(sessionId);
        const updateRating = (session: Session) => {
          if (session.rating) {
            session.rating.rating = rating;
          }
        };
        if (state.selectedSession?.id === sessionIdStr)
          updateRating(state.selectedSession);
        state.selectedProgram?.sessions.find((s) => s.id === sessionIdStr) &&
          updateRating(
            state.selectedProgram.sessions.find((s) => s.id === sessionIdStr)!,
          );
        state.selectedClientProgram?.sessions.find(
          (s) => s.id === sessionIdStr,
        ) &&
          updateRating(
            state.selectedClientProgram.sessions.find(
              (s) => s.id === sessionIdStr,
            )!,
          );
      })
      .addCase(updateSessionRating.rejected, (state, action) => {
        state.submittingRating = false;
        state.error = action.payload as string;
      });

    // ===== Delete Rating =====
    builder
      .addCase(deleteSessionRating.pending, (state) => {
        state.deletingRating = true;
        state.error = null;
      })
      .addCase(deleteSessionRating.fulfilled, (state, action) => {
        state.deletingRating = false;
        const sessionIdStr = String(action.payload.sessionId);
        const clearRating = (session: Session) => {
          session.rating = null;
        };
        if (state.selectedSession?.id === sessionIdStr)
          clearRating(state.selectedSession);
        state.selectedProgram?.sessions.find((s) => s.id === sessionIdStr) &&
          clearRating(
            state.selectedProgram.sessions.find((s) => s.id === sessionIdStr)!,
          );
        state.selectedClientProgram?.sessions.find(
          (s) => s.id === sessionIdStr,
        ) &&
          clearRating(
            state.selectedClientProgram.sessions.find(
              (s) => s.id === sessionIdStr,
            )!,
          );
      })
      .addCase(deleteSessionRating.rejected, (state, action) => {
        state.deletingRating = false;
        state.error = action.payload as string;
      });

    // ===== Fetch Session Ratings =====
    builder
      .addCase(fetchSessionRatings.pending, (state) => {
        state.loadingSessionRatings = true;
      })
      .addCase(fetchSessionRatings.fulfilled, (state, action) => {
        state.loadingSessionRatings = false;
        state.sessionRatings = action.payload.map((r: any) => ({
          id: r.id,
          clientId: r.client_id,
          sessionId: r.session_id,
          trainerId: r.trainer_id,
          rating: r.rating,
          comment: r.comment?.en || r.comment || null,
          status: r.status,
        }));
      })
      .addCase(fetchSessionRatings.rejected, (state) => {
        state.loadingSessionRatings = false;
        state.sessionRatings = [];
      });

    // ===== Fetch Single Rating Details =====
    builder
      .addCase(fetchRatingDetails.pending, (state) => {
        state.loadingRatingDetails = true;
        state.selectedRatingDetails = null;
      })
      .addCase(fetchRatingDetails.fulfilled, (state, action) => {
        state.loadingRatingDetails = false;
        state.selectedRatingDetails = action.payload;
      })
      .addCase(fetchRatingDetails.rejected, (state) => {
        state.loadingRatingDetails = false;
      });
  },
});

// ================== Actions ==================

export const {
  clearSelectedProgram,
  clearSelectedSession,
  clearError,
  clearPrograms,
  selectProgramFromList,
  setSessionRated,
} = programsSlice.actions;

// ================== Selectors ==================

export const selectPrograms = (state: RootState) => state.programs.programs;
export const selectClientPrograms = (state: RootState) =>
  state.programs.clientPrograms;
export const selectSelectedProgram = (state: RootState) =>
  state.programs.selectedProgram;
export const selectSelectedClientProgram = (state: RootState) =>
  state.programs.selectedClientProgram;
export const selectSelectedSession = (state: RootState) =>
  state.programs.selectedSession;
export const selectProgramsLoading = (state: RootState) =>
  state.programs.loading;
export const selectProgramDetailsLoading = (state: RootState) =>
  state.programs.loadingDetails;
export const selectSessionLoading = (state: RootState) =>
  state.programs.loadingSession;
export const selectSubmittingRating = (state: RootState) =>
  state.programs.submittingRating;
export const selectDeletingRating = (state: RootState) =>
  state.programs.deletingRating;
export const selectSessionRatings = (state: RootState) =>
  state.programs.sessionRatings;
export const selectLoadingSessionRatings = (state: RootState) =>
  state.programs.loadingSessionRatings;
export const selectSelectedRatingDetails = (state: RootState) =>
  state.programs.selectedRatingDetails;
export const selectLoadingRatingDetails = (state: RootState) =>
  state.programs.loadingRatingDetails;
export const selectProgramsError = (state: RootState) => state.programs.error;
export const selectProgramsPagination = (state: RootState) => ({
  currentPage: state.programs.currentPage,
  lastPage: state.programs.lastPage,
  total: state.programs.totalPrograms,
});

export default programsSlice.reducer;
