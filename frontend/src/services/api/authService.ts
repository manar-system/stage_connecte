import { CompanyInfo, User, UserRole } from '@/services/types/models';
import { storageAdapter } from '@/services/storage/storageAdapter';
import { api } from '@/services/http/apiClient';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
  expectedRole?: UserRole;
}

export interface StudentRegistrationPayload {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  university: string;
  specialty: string;
  studyLevel: string;
}

export interface HrRegistrationPayload {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  sector: string;
  website?: string;
  password: string;
  proofDocumentName: string;
}

interface SessionResponse {
  token: string;
  user: Omit<User, 'password'>;
}

/** Le mot de passe n'est jamais renvoyé par l'API (champ conservé pour le type du frontend). */
function toUser(raw: Omit<User, 'password'>): User {
  return { ...raw, password: '' };
}

function openSession(response: SessionResponse, rememberMe: boolean): User {
  const user = toUser(response.user);
  storageAdapter.saveSession({
    token: response.token,
    userId: user.id,
    role: user.role,
    rememberMe,
    loginTimestamp: Date.now(),
    user,
  });
  return user;
}

// Jeton de réinitialisation conservé entre les 2 étapes de la page « mot de passe oublié ».
let pendingResetToken: string | null = null;

export const authService = {
  async login(payload: LoginPayload): Promise<User> {
    const response = await api.post<SessionResponse>(
      '/auth/login/',
      {
        email: payload.email.trim(),
        password: payload.password,
        expectedRole: payload.expectedRole,
      },
      { auth: false },
    );
    return openSession(response, payload.rememberMe);
  },

  async loginDemo(role: UserRole): Promise<User> {
    const response = await api.post<SessionResponse>('/auth/demo-login/', { role }, { auth: false });
    return openSession(response, true);
  },

  async registerStudent(payload: StudentRegistrationPayload): Promise<User> {
    const response = await api.post<{ user: Omit<User, 'password'> }>(
      '/auth/register/student/',
      payload,
      { auth: false },
    );
    return toUser(response.user);
  },

  async registerHr(payload: HrRegistrationPayload): Promise<{ user: User; company: CompanyInfo }> {
    const response = await api.post<{ user: Omit<User, 'password'>; company: CompanyInfo }>(
      '/auth/register/hr/',
      payload,
      { auth: false },
    );
    return { user: toUser(response.user), company: response.company };
  },

  async requestPasswordReset(email: string): Promise<void> {
    const response = await api.post<{ resetToken?: string }>(
      '/auth/password-reset/request/',
      { email: email.trim() },
      { auth: false },
    );
    pendingResetToken = response.resetToken ?? null;
  },

  async resetPassword(email: string, newPassword: string): Promise<void> {
    if (!pendingResetToken) {
      throw new Error('Demande de réinitialisation expirée : recommencez depuis la première étape.');
    }
    await api.post<void>(
      '/auth/password-reset/confirm/',
      { email: email.trim(), resetToken: pendingResetToken, newPassword },
      { auth: false },
    );
    pendingResetToken = null;
  },

  /** Utilisateur de la session locale (lecture synchrone, sans appel réseau). */
  getCurrentSessionUser(): User | null {
    return storageAdapter.getSession()?.user ?? null;
  },

  /** Recharge l'utilisateur depuis le serveur ; la session est supprimée si le jeton est invalide. */
  async fetchCurrentUser(): Promise<User | null> {
    const session = storageAdapter.getSession();
    if (!session) return null;
    try {
      const user = toUser(await api.get<Omit<User, 'password'>>('/auth/me/'));
      storageAdapter.saveSession({ ...session, userId: user.id, role: user.role, user });
      return user;
    } catch (error) {
      if (!storageAdapter.getSession()) return null; // 401 : session déjà effacée
      throw error;
    }
  },

  logout(): void {
    const token = storageAdapter.getSession()?.token;
    storageAdapter.clearSession();
    if (token) {
      void api.post<void>('/auth/logout/', {}, { token, auth: false }).catch(() => undefined);
    }
  },
};
