import { api } from '@/services/http/apiClient';

export const adminService = {
  /** Recharge les données de démonstration côté serveur (DEMO_MODE uniquement). */
  async resetDemoData(): Promise<void> {
    await api.post<void>('/admin/reset-demo/');
  },
};
