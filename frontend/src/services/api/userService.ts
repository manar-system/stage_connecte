import { AccountStatus, CompanyInfo, StudentProfile, User } from '@/services/types/models';
import { api } from '@/services/http/apiClient';

type ApiUser = Omit<User, 'password'>;

const toUser = (raw: ApiUser): User => ({ ...raw, password: '' });

export const userService = {
  async getAllUsers(): Promise<User[]> {
    return (await api.get<ApiUser[]>('/users/')).map(toUser);
  },

  async getAllCompanies(): Promise<CompanyInfo[]> {
    return api.get<CompanyInfo[]>('/companies/');
  },

  async updateUserStatus(userId: string, status: AccountStatus): Promise<User> {
    return toUser(await api.patch<ApiUser>(`/users/${userId}/status/`, { status }));
  },

  /** Suppression d'un compte étudiant (admin) : l'historique des candidatures est conservé. */
  async deleteStudent(userId: string): Promise<void> {
    await api.delete(`/users/${userId}/`);
  },

  /** L'utilisateur modifié est toujours celui de la session (le serveur ignore tout autre id). */
  async updateStudentProfile(
    _userId: string,
    fullName: string,
    profile: StudentProfile,
  ): Promise<User> {
    return toUser(await api.put<ApiUser>('/users/me/student-profile/', { fullName, profile }));
  },

  async updateCompanyProfile(companyId: string, updates: Partial<CompanyInfo>): Promise<CompanyInfo> {
    return api.patch<CompanyInfo>(`/companies/${companyId}/`, updates);
  },

  async getFavorites(): Promise<string[]> {
    return api.get<string[]>('/favorites/');
  },

  async toggleFavoriteOffer(_studentId: string, offerId: string): Promise<string[]> {
    return api.post<string[]>(`/favorites/${offerId}/toggle/`);
  },
};
