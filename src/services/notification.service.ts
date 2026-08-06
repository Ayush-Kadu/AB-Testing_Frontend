import apiCall from "../utils/apiInterceptor";

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  campaignId?: string;
}

export const notificationService = {
  /**
   * Fetch all notifications for the logged-in user
   */
  async list(): Promise<Notification[]> {
    const response: any = await apiCall.get("notifications");

    return Array.isArray(response?.data)
      ? response.data
      : response?.notifications ?? [];
  },

  /**
   * Fetch unread notification count
   */
  async getUnreadCount(): Promise<number> {
    const response: any = await apiCall.get(
      "notifications/unread-count"
    );

    return response?.count ?? 0;
  },

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    await apiCall.patch(
      `notifications/${notificationId}/read`
    );
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    await apiCall.patch("notifications/read-all");
  },
};