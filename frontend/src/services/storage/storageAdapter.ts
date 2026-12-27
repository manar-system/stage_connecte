import { User } from '@/services/types/models';

const SESSION_STORAGE_KEY = 'stage_connect_session_v2';

/**
 * Session côté navigateur : jeton d'API Django + copie de l'utilisateur connecté.
 * (Les données métier ne sont plus stockées localement : elles viennent de PostgreSQL
 * via l'API Django.)
 */
export interface StoredSession {
  token: string;
  userId: string;
  role: string;
  rememberMe: boolean;
  loginTimestamp: number;
  user: User;
}

export const storageAdapter = {
  getSession(): StoredSession | null {
    try {
      const rawSession =
        sessionStorage.getItem(SESSION_STORAGE_KEY) ||
        localStorage.getItem(SESSION_STORAGE_KEY);
      if (!rawSession) return null;
      return JSON.parse(rawSession) as StoredSession;
    } catch {
      return null;
    }
  },

  saveSession(session: StoredSession): void {
    const serialized = JSON.stringify(session);
    sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
    if (session.rememberMe) {
      localStorage.setItem(SESSION_STORAGE_KEY, serialized);
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  },

  clearSession(): void {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  },
};
