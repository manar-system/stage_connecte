import React, { createContext, useCallback, useEffect, useState } from 'react';
import {
  authService,
  HrRegistrationPayload,
  LoginPayload,
  StudentRegistrationPayload,
  UNAUTHORIZED_EVENT,
  User,
  UserRole,
} from '@/services';

export interface AuthContextValue {
  currentUser: User | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  loginDemo: (role: UserRole) => Promise<User>;
  registerStudent: (payload: StudentRegistrationPayload) => Promise<User>;
  registerHr: (payload: HrRegistrationPayload) => Promise<User>;
  logout: () => void;
  refreshCurrentUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    authService.getCurrentSessionUser(),
  );
  const [isLoading, setIsLoading] = useState(false);

  // Recharge l'utilisateur depuis le serveur (n'actualise l'état que si quelque chose a changé).
  const refreshCurrentUser = useCallback(async () => {
    try {
      const fresh = await authService.fetchCurrentUser();
      setCurrentUser((prev) => (JSON.stringify(prev) === JSON.stringify(fresh) ? prev : fresh));
    } catch {
      // Serveur injoignable : on conserve l'utilisateur de la session locale.
    }
  }, []);

  // Vérifie la session auprès du backend au chargement de l'application.
  useEffect(() => {
    if (authService.getCurrentSessionUser()) {
      void refreshCurrentUser();
    }
  }, [refreshCurrentUser]);

  // Jeton rejeté par le serveur (expiré, compte suspendu...) : retour à la connexion.
  useEffect(() => {
    const handleUnauthorized = () => setCurrentUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  useEffect(() => {
    const handleStorageOrPageShow = () => {
      setCurrentUser(authService.getCurrentSessionUser());
    };
    window.addEventListener('pageshow', handleStorageOrPageShow);
    window.addEventListener('popstate', handleStorageOrPageShow);
    window.addEventListener('storage', handleStorageOrPageShow);
    return () => {
      window.removeEventListener('pageshow', handleStorageOrPageShow);
      window.removeEventListener('popstate', handleStorageOrPageShow);
      window.removeEventListener('storage', handleStorageOrPageShow);
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    setIsLoading(true);
    try {
      const user = await authService.login(payload);
      setCurrentUser(user);
      return user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginDemo = useCallback(async (role: UserRole) => {
    setIsLoading(true);
    try {
      const user = await authService.loginDemo(role);
      setCurrentUser(user);
      return user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const registerStudent = useCallback(async (payload: StudentRegistrationPayload) => {
    setIsLoading(true);
    try {
      return await authService.registerStudent(payload);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const registerHr = useCallback(async (payload: HrRegistrationPayload) => {
    setIsLoading(true);
    try {
      const result = await authService.registerHr(payload);
      return result.user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setCurrentUser(null);
    // Remplace l'entrée d'historique active pour bloquer le retour arrière sur page protégée
    window.history.replaceState(null, '', '/connexion');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isLoading,
        login,
        loginDemo,
        registerStudent,
        registerHr,
        logout,
        refreshCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
