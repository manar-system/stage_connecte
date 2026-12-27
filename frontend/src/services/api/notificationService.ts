import { AppNotification } from '@/services/types/models';
import { api } from '@/services/http/apiClient';

export const notificationService = {
  async getAllNotifications(): Promise<AppNotification[]> {
    return api.get<AppNotification[]>('/notifications/');
  },

  async markAsRead(notificationId: string): Promise<void> {
    await api.post<void>(`/notifications/${notificationId}/read/`);
  },

  async markAllAsRead(_userId: string): Promise<void> {
    await api.post<void>('/notifications/read-all/');
  },
};
