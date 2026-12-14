/**
 * Parent API Endpoints
 * API calls specific to parent functionality
 * Based on OpenAPI spec: hayah project.openapi.json
 */

import client from "./client";

const apiClient = client;

/**
 * Parent Registration Data
 * Maps to POST /parent/register
 */
export interface ParentRegistrationData {
  nameAr: string;
  nameEn: string;
  email: string;
  password: string;
  phone?: string;
}

/**
 * Profile Update Data
 * Maps to PUT /profile (if available)
 */
export interface UpdateProfilePayload {
  nameAr?: string;
  nameEn?: string;
  phone?: string;
  image?: { uri: string; name: string; type: string };
}

/**
 * Change Password Data
 */
export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Invoice/Payment types — used by parent.pending.ts
 */
export interface InvoiceFromAPI {
  id: string;
  invoice_number: string;
  client_id: string;
  items: {
    description: { ar: string; en: string };
    quantity: number;
    unit_price: number;
    total: number;
  }[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  due_date: string;
  issued_at: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentFromAPI {
  id: string;
  invoice_id: string;
  amount: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  payment_method?: "card" | "cash" | "bank_transfer";
  paid_at?: string;
  created_at: string;
}

/** Pagination params */
export interface PaginationParams {
  page?: number;
  perPage?: number;
}

/** API Paginated Response */
export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: {
    pagination: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
    links: {
      first: string;
      last: string;
      prev: string | null;
      next: string | null;
    };
  };
}

/** Families */
export interface CreateFamilyPayload {
  nameAr: string;
  nameEn: string;
  notesAr?: string;
  notesEn?: string;
  // photo?: { uri: string; name: string; type: string }; // later
}

/** Children (Clients) */
export interface CreateChildPayload {
  firstNameAr: string;
  firstNameEn: string;
  lastNameAr: string;
  lastNameEn: string;
  gender: "male" | "female";
  birthDate: string; // YYYY-MM-DD
  medicalNotesAr?: string;
  medicalNotesEn?: string;
  skillLevel?: string;
  // attachments/photo later
}

/** Session Requests */
export interface CreateSessionRequestPayload {
  clientId: string | number;
  clientIds?: string[];
  programId: string | number;
  preferredStartDate: string; // DD-M-YYYY
  preferredEndDate: string; // DD-M-YYYY
  preferredTimeFrom: string; // HH:mm:ss
  preferredTimeTo: string; // HH:mm:ss
  requirementsAr?: string;
  requirementsEn?: string;
  preferredTrainerId?: string;
  locationUrl?: string;
  address?: string;
}

export const parentApi = {
  /**
   * Parent Registration
   * POST /parent/register
   * Uses multipart/form-data as per OpenAPI spec
   */
  register: async (
    data: ParentRegistrationData,
  ): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post("/parent/register", {
      name: { en: data.nameEn, ar: data.nameAr },
      email: data.email,
      password: data.password,
      password_confirmation: data.password,
      ...(data.phone ? { phone: data.phone } : {}),
    });
    return response as unknown as { success: boolean; message: string };
  },

  // =========================
  // Families
  // =========================
  getFamilies: async (params?: PaginationParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    return apiClient.get(`/parent/families${query ? `?${query}` : ""}`);
  },

  createFamily: async (data: CreateFamilyPayload): Promise<any> => {
    return apiClient.post("/parent/families", {
      "family name": { ar: data.nameAr, en: data.nameEn },
      ...(data.notesAr || data.notesEn
        ? { notes: { ar: data.notesAr, en: data.notesEn } }
        : {}),
    });
  },

  // =========================
  // Children (Clients)
  // =========================
  getChildren: async (params?: PaginationParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    try {
      return await apiClient.get(`/parent/clients${query ? `?${query}` : ""}`);
    } catch (error: any) {
      if (error?.status === 404) {
        console.warn(
          "Children API: no family found for this account, returning empty list",
        );
        return { data: [], success: true };
      }
      throw error;
    }
  },

  getChildById: async (id: string | number): Promise<any> => {
    return apiClient.get(`/parent/clients/${id}`);
  },

  createChild: async (data: CreateChildPayload): Promise<any> => {
    return apiClient.post("/parent/clients", {
      first_name: { ar: data.firstNameAr, en: data.firstNameEn },
      last_name: { ar: data.lastNameAr, en: data.lastNameEn },
      gender: data.gender,
      birth_date: data.birthDate,
      ...(data.medicalNotesAr || data.medicalNotesEn
        ? {
            medical_notes: { ar: data.medicalNotesAr, en: data.medicalNotesEn },
          }
        : {}),
      ...(data.skillLevel ? { skill_level: data.skillLevel } : {}),
    });
  },

  // =========================
  // Session Requests
  // =========================
  getSessionRequests: async (params?: PaginationParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    return apiClient.get(`/parent/session-requests${query ? `?${query}` : ""}`);
  },

  getSessionRequestById: async (id: string | number): Promise<any> => {
    return apiClient.get(`/parent/session-requests/${id}`);
  },

  getUpcomingSessions: async (perPage = 10): Promise<any> => {
    return apiClient.get(`/parent/upcoming/sessions?per_page=${perPage}`);
  },

  createSessionRequest: async (
    data: CreateSessionRequestPayload,
  ): Promise<any> => {
    return apiClient.post("/parent/session-requests", {
      clients: data.clientIds?.length
        ? data.clientIds.map((id) => ({ client_id: String(id) }))
        : [{ client_id: String(data.clientId) }],
      program_id: String(data.programId),
      preferred_start_date: data.preferredStartDate,
      preferred_end_date: data.preferredEndDate,
      preferred_time_from: data.preferredTimeFrom,
      preferred_time_to: data.preferredTimeTo,
      ...(data.requirementsEn ? { requirements: data.requirementsEn } : {}),
      ...(data.preferredTrainerId
        ? { preferred_trainer_id: data.preferredTrainerId }
        : {}),
      ...(data.locationUrl ? { location_url: data.locationUrl } : {}),
      ...(data.address ? { address: data.address } : {}),
    });
  },

  // =========================
  // Profile Management
  // =========================
  getProfile: async (): Promise<any> => {
    return apiClient.get("/profile");
  },

  updateProfile: async (data: UpdateProfilePayload): Promise<any> => {
    return apiClient.post("/edit/profile", {
      ...(data.nameAr || data.nameEn
        ? { name: { ar: data.nameAr, en: data.nameEn } }
        : {}),
      ...(data.phone ? { phone: data.phone } : {}),
      ...(data.image ? { image: data.image } : {}),
    });
  },

  changePassword: async (data: ChangePasswordPayload): Promise<any> => {
    return apiClient.post("/update/password", {
      current_password: data.currentPassword,
      new_password: data.newPassword,
      new_password_confirmation: data.confirmPassword,
    });
  },

  deleteSessionRequest: async (id: string | number): Promise<any> => {
    return apiClient.delete(`/parent/session-requests/${id}`);
  },

  // =========================
  // Programs (for session requests)
  // =========================
  getPrograms: async (params?: ProgramQueryParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.clientId)
      queryParams.append("client_id", String(params.clientId));
    if (params?.programId)
      queryParams.append("program_id", String(params.programId));
    if (params?.status) queryParams.append("status", params.status);
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    return apiClient.get(`/parent/programms${query ? `?${query}` : ""}`);
  },

  getActivePrograms: async (params?: ProgramQueryParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.clientId)
      queryParams.append("client_id", String(params.clientId));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    return apiClient.get(`/parent/programms/active${query ? `?${query}` : ""}`);
  },

  getDayUsePrograms: async (): Promise<any> => {
    return apiClient.get("/parent/day-use/programs");
  },

  getInvoices: async (params?: {
    status?: string;
    page?: number;
  }): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.set("status", params.status);
    if (params?.page) queryParams.set("page", String(params.page));
    const query = queryParams.toString();
    return apiClient.get(`/parent/finance/invoices${query ? `?${query}` : ""}`);
  },

  payInvoice: async (data: {
    client_id: string;
    invoice_id: string;
    currency: string;
    gateway: string;
  }): Promise<any> => {
    return apiClient.post("/payments/pay", data);
  },

  getInvitations: async (page = 1): Promise<any> => {
    return apiClient.get(`/parent/invitation?page=${page}`);
  },

  createInvitation: async (data: InvitationPayload): Promise<any> => {
    return apiClient.post("/parent/invitation", data);
  },

  getInvitation: async (id: string): Promise<any> => {
    return apiClient.get(`/parent/invitation/${id}`);
  },

  updateInvitation: async (
    id: string,
    data: InvitationPayload,
  ): Promise<any> => {
    return apiClient.post(`/parent/invitation/${id}`, data);
  },

  deleteInvitation: async (id: string): Promise<any> => {
    return apiClient.delete(`/parent/invitation/${id}`);
  },

  // =========================
  // Notifications
  // =========================
  getNotifications: async (params?: PaginationParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    return apiClient.get(`/notifications${query ? `?${query}` : ""}`);
  },

  markNotificationAsRead: async (id: string): Promise<any> => {
    return apiClient.post(`/notifications/${id}/read`);
  },

  markAllNotificationsAsRead: async (): Promise<any> => {
    return apiClient.post("/notifications/read-all");
  },

  deleteNotification: async (id: string): Promise<any> => {
    return apiClient.delete(`/notifications/${id}`);
  },

  // =========================
  // Training Programs & Sessions (Jira: Browse Programs & Rate Sessions)
  // =========================

  /**
   * Get all training programs for browsing
   * GET /parent/programms (note: double 'm' in backend)
   */
  getTrainingPrograms: async (params?: PaginationParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    // Using /parent/programms (existing endpoint) - backend uses double 'm'
    return apiClient.get(`/parent/programms${query ? `?${query}` : ""}`);
  },

  /**
   * Get program details with sessions
   * GET /parent/programms/{id}
   */
  getTrainingProgramDetails: async (
    programId: string | number,
  ): Promise<any> => {
    // Using /parent/programms (existing endpoint)
    return apiClient.get(`/parent/programms/${programId}`);
  },

  /**
   * Get session details
   * GET /parent/sessions/{id}
   * Note: This endpoint may need to be created on backend
   * Returns: session details + attended_by_current_parent + has_rated + rating_value
   */
  getSessionDetails: async (sessionId: string | number): Promise<any> => {
    return apiClient.get(`/parent/sessions/${sessionId}`);
  },

  /**
   * Submit rating for a session
   * POST /parent/ratings
   */
  submitSessionRating: async (data: {
    client_id: string | number;
    session_id: string | number;
    rating: number;
    comment?: { en: string; ar: string } | string;
  }): Promise<any> => {
    return apiClient.post("/parent/session-ratings", data);
  },

  /**
   * Get ratings for a session
   * GET /parent/session-ratings?session_id={id}
   */
  getSessionRating: async (sessionId?: string | number): Promise<any> => {
    const query = sessionId ? `?session_id=${sessionId}` : "";
    return apiClient.get(`/parent/session-ratings${query}`);
  },

  getSingleRating: async (ratingId: string): Promise<any> => {
    return apiClient.get(`/parent/session-ratings/${ratingId}`);
  },

  /**
   * Update a rating
   * PUT /parent/session-ratings/{id}
   */
  updateSessionRating: async (
    ratingId: string,
    data: {
      rating: number;
      comment?: { en: string; ar: string } | string;
    },
  ): Promise<any> => {
    return apiClient.put(`/parent/session-ratings/${ratingId}`, data);
  },

  /**
   * Delete a rating
   * DELETE /parent/session-ratings/{id}
   */
  deleteSessionRating: async (ratingId: string): Promise<any> => {
    return apiClient.delete(`/parent/session-ratings/${ratingId}`);
  },
};

// Program filters (OpenAPI: /parent/programms)
export interface ProgramQueryParams extends PaginationParams {
  clientId?: string;
  programId?: string;
  status?: string; // e.g., active
}

export interface InvitationPayload {
  name: string;
  phone: string;
  email: string;
}

export default parentApi;
