/**
 * ⚠️ PENDING ENDPOINTS — NOT YET IMPLEMENTED IN BACKEND
 *
 * الـ endpoints دي موجودة في الفرونت اند بس لسه مش موجودة في الباك اند.
 * لازم تتكلم مع الباك اند عشان يضيفهم.
 *
 * الـ endpoints المطلوبة:
 *
 * 1.  GET    /parent/invoices              — قائمة الفواتير
 * 2.  GET    /parent/payments              — قائمة المدفوعات
 * 3.  POST   /parent/payments              — سداد فاتورة
 * 4.  GET    /parent/progress              — تقارير التقدم (اختياري: ?client_id=)
 * 5.  GET    /parent/ratings               — قائمة التقييمات
 * 6.  POST   /parent/ratings               — إرسال تقييم للمدرب
 * 7.  GET    /parent/invitations           — قائمة الدعوات
 * 8.  POST   /parent/invitations/{id}/respond — قبول / رفض دعوة
 * 9.  GET    /parent/notifications         — قائمة الإشعارات (pagination)
 * 10. PATCH  /parent/notifications/{id}/read   — تحديد إشعار كمقروء
 * 11. PATCH  /parent/notifications/read-all    — تحديد كل الإشعارات كمقروءة
 * 12. GET    /parent/dashboard            — بيانات الصفحة الرئيسية
 */

import client, { uploadFile } from "./client";
import type { PaginationParams, InvoiceFromAPI, PaymentFromAPI } from "./parent";

const apiClient = client;

export const parentPendingApi = {
  // =========================
  // Invoices & Payments
  // =========================

  /** GET /parent/invoices */
  getInvoices: async (params?: PaginationParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    return apiClient.get(`/parent/invoices${query ? `?${query}` : ""}`);
  },

  /** GET /parent/payments */
  getPayments: async (params?: PaginationParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    return apiClient.get(`/parent/payments${query ? `?${query}` : ""}`);
  },

  /** POST /parent/payments */
  makePayment: async (invoiceId: string, paymentMethod: string): Promise<any> => {
    return apiClient.post("/parent/payments", {
      invoice_id: invoiceId,
      payment_method: paymentMethod,
    });
  },

  // =========================
  // Progress Reports
  // =========================

  /** GET /parent/progress?client_id={id} */
  getProgressReports: async (childId?: string): Promise<any> => {
    const url = childId
      ? `/parent/progress?client_id=${childId}`
      : "/parent/progress";
    return apiClient.get(url);
  },

  // =========================
  // Ratings & Reviews
  // =========================

  /** GET /parent/ratings */
  getRatings: async (): Promise<any> => {
    return apiClient.get("/parent/ratings");
  },

  /** POST /parent/ratings */
  submitRating: async (data: {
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
  }): Promise<any> => {
    return apiClient.post("/parent/ratings", {
      trainer_id: data.trainerId,
      session_id: data.sessionId,
      overall_rating: data.overallRating,
      punctuality: data.punctuality,
      professionalism: data.professionalism,
      communication_skills: data.communicationSkills,
      child_engagement: data.childEngagement,
      review_title: data.reviewTitle,
      review_text: data.reviewText,
      is_public: data.isPublic,
    });
  },

  // =========================
  // Invitations
  // =========================

  /** GET /parent/invitations */
  getInvitations: async (): Promise<any> => {
    return apiClient.get("/parent/invitations");
  },

  /** POST /parent/invitations/{id}/respond */
  respondToInvitation: async (
    invitationId: string,
    accept: boolean,
    notes?: string,
  ): Promise<any> => {
    return apiClient.post(`/parent/invitations/${invitationId}/respond`, {
      accept,
      notes,
    });
  },

  // =========================
  // Notifications
  // =========================

  /** GET /parent/notifications */
  getNotifications: async (params?: PaginationParams): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.perPage) queryParams.append("per_page", String(params.perPage));
    const query = queryParams.toString();
    return apiClient.get(`/parent/notifications${query ? `?${query}` : ""}`);
  },

  /** PATCH /parent/notifications/{id}/read */
  markNotificationAsRead: async (notificationId: string): Promise<any> => {
    return apiClient.patch(`/parent/notifications/${notificationId}/read`);
  },

  /** PATCH /parent/notifications/read-all */
  markAllNotificationsAsRead: async (): Promise<any> => {
    return apiClient.patch("/parent/notifications/read-all");
  },

  // =========================
  // Dashboard
  // =========================

  /** GET /parent/dashboard */
  getDashboard: async (): Promise<any> => {
    return apiClient.get("/parent/dashboard");
  },
};

export default parentPendingApi;
