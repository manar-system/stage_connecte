import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AccountStatus,
  adminService,
  Application,
  applicationService,
  ApplicationStatus,
  AppNotification,
  CompanyInfo,
  notificationService,
  Offer,
  OfferModificationRequest,
  offerService,
  SaveOfferPayload,
  StudentProfile,
  SubmitApplicationPayload,
  User,
  userService,
} from '@/services';
import { AuthContext } from './AuthContext';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}

export interface AppDataContextValue {
  offers: Offer[];
  modificationRequests: OfferModificationRequest[];
  applications: Application[];
  users: User[];
  companies: CompanyInfo[];
  notifications: AppNotification[];
  favorites: string[];
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  reloadAll: () => Promise<void>;
  resetDemoData: () => void;

  // Actions Étudiant
  toggleFavorite: (offerId: string) => Promise<void>;
  submitApplication: (payload: SubmitApplicationPayload) => Promise<Application>;
  withdrawApplication: (applicationId: string) => Promise<void>;
  updateStudentProfile: (fullName: string, profile: StudentProfile) => Promise<void>;

  // Actions RH
  createOffer: (payload: SaveOfferPayload, asDraft: boolean) => Promise<Offer>;
  updateOffer: (
    offer: Offer,
    payload: SaveOfferPayload,
    submitForValidation: boolean,
  ) => Promise<{ kind: 'offer' | 'modification_request' }>;
  setOfferStatusByHr: (offerId: string, status: 'closed' | 'approved' | 'deleted') => Promise<void>;
  updateApplicationStatusByHr: (
    applicationId: string,
    status: ApplicationStatus,
  ) => Promise<void>;
  updateCompanyProfile: (updates: Partial<CompanyInfo>) => Promise<void>;

  // Actions Admin
  approveOfferByAdmin: (offerId: string) => Promise<void>;
  refuseOfferByAdmin: (offerId: string, reason: string, details: string) => Promise<void>;
  deleteOfferByAdmin: (offerId: string, reason?: string) => Promise<void>;
  approveModificationRequest: (requestId: string) => Promise<void>;
  refuseModificationRequest: (requestId: string, reason: string, details: string) => Promise<void>;
  updateUserStatusByAdmin: (userId: string, status: AccountStatus) => Promise<void>;
  deleteStudentByAdmin: (userId: string) => Promise<void>;

  // Notifications
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

export const AppDataContext = createContext<AppDataContextValue | null>(null);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useContext(AuthContext);
  const currentUser = auth?.currentUser ?? null;

  // Les données viennent désormais du backend Django (chargées après connexion).
  const [offers, setOffers] = useState<Offer[]>([]);
  const [modificationRequests, setModificationRequests] = useState<OfferModificationRequest[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<CompanyInfo[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const reloadAll = useCallback(async () => {
    const isStudent = auth?.currentUser?.role === 'student';
    const [nextOffers, nextMods, nextApps, nextUsers, nextCompanies, nextNotifs, nextFavorites] =
      await Promise.all([
        offerService.getAllOffers(),
        offerService.getAllModificationRequests(),
        applicationService.getAllApplications(),
        userService.getAllUsers(),
        userService.getAllCompanies(),
        notificationService.getAllNotifications(),
        isStudent ? userService.getFavorites() : Promise.resolve<string[]>([]),
      ]);
    setOffers(nextOffers);
    setModificationRequests(nextMods);
    setApplications(nextApps);
    setUsers(nextUsers);
    setCompanies(nextCompanies);
    setNotifications(nextNotifs);
    setFavorites(nextFavorites);
    await auth?.refreshCurrentUser();
  }, [auth]);

  // Chargement initial / changement de compte : on recharge depuis le backend.
  const reloadRef = useRef(reloadAll);
  reloadRef.current = reloadAll;
  const currentUserId = currentUser?.id;
  useEffect(() => {
    if (!currentUserId) {
      setOffers([]);
      setModificationRequests([]);
      setApplications([]);
      setUsers([]);
      setCompanies([]);
      setNotifications([]);
      setFavorites([]);
      return;
    }
    reloadRef.current().catch((error: unknown) => {
      pushToast({
        title: 'Chargement des données impossible',
        description: error instanceof Error ? error.message : undefined,
        variant: 'error',
      });
    });
  }, [currentUserId, pushToast]);

  const resetDemoData = useCallback(() => {
    adminService
      .resetDemoData()
      .then(() => {
        // Les comptes sont recréés : une nouvelle connexion est nécessaire.
        auth?.logout();
        pushToast({
          title: 'Données de démonstration réinitialisées',
          description: 'Reconnectez-vous pour continuer.',
          variant: 'info',
        });
      })
      .catch((error: unknown) => {
        pushToast({
          title: 'Réinitialisation impossible',
          description: error instanceof Error ? error.message : undefined,
          variant: 'error',
        });
      });
  }, [auth, pushToast]);

  const toggleFavorite = useCallback(
    async (offerId: string) => {
      if (!currentUser || currentUser.role !== 'student') return;
      const updated = await userService.toggleFavoriteOffer(currentUser.id, offerId);
      setFavorites(updated);
    },
    [currentUser],
  );

  const submitApplication = useCallback(
    async (payload: SubmitApplicationPayload) => {
      const created = await applicationService.submitApplication(payload);
      await reloadAll();
      return created;
    },
    [reloadAll],
  );

  const withdrawApplication = useCallback(
    async (applicationId: string) => {
      if (!currentUser) return;
      await applicationService.withdrawApplicationByStudent(applicationId, currentUser.id);
      await reloadAll();
      pushToast({ title: 'Candidature retirée', variant: 'info' });
    },
    [currentUser, reloadAll, pushToast],
  );

  const updateStudentProfile = useCallback(
    async (fullName: string, profile: StudentProfile) => {
      if (!currentUser) return;
      await userService.updateStudentProfile(currentUser.id, fullName, profile);
      await reloadAll();
      pushToast({ title: 'Profil mis à jour avec succès', variant: 'success' });
    },
    [currentUser, reloadAll, pushToast],
  );

  const createOffer = useCallback(
    async (payload: SaveOfferPayload, asDraft: boolean) => {
      if (!currentUser || !currentUser.companyId) {
        throw new Error('Compte RH non associé à une entreprise.');
      }
      const created = await offerService.createOffer(
        payload,
        currentUser.id,
        currentUser.companyId,
        asDraft,
      );
      await reloadAll();
      pushToast({
        title: asDraft ? 'Brouillon enregistré' : 'Offre soumise pour validation',
        description: asDraft
          ? 'Tu peux la finaliser à tout moment.'
          : 'Un administrateur va vérifier l’offre avant sa publication.',
        variant: 'success',
      });
      return created;
    },
    [currentUser, reloadAll, pushToast],
  );

  const updateOffer = useCallback(
    async (offer: Offer, payload: SaveOfferPayload, submitForValidation: boolean) => {
      if (!currentUser || !currentUser.companyId) {
        throw new Error('Compte RH non associé à une entreprise.');
      }
      if (offer.status === 'approved') {
        await offerService.submitOfferModificationRequest(
          offer.id,
          payload,
          currentUser.id,
          currentUser.companyId,
        );
        await reloadAll();
        pushToast({
          title: 'Demande de modification envoyée',
          description:
            'L’offre actuelle reste en ligne jusqu’à validation par l’administrateur.',
          variant: 'info',
        });
        return { kind: 'modification_request' as const };
      }

      await offerService.updateUnpublishedOffer(
        offer.id,
        payload,
        currentUser.companyId,
        submitForValidation,
      );
      await reloadAll();
      pushToast({
        title: submitForValidation ? 'Offre soumise pour validation' : 'Offre mise à jour',
        variant: 'success',
      });
      return { kind: 'offer' as const };
    },
    [currentUser, reloadAll, pushToast],
  );

  const setOfferStatusByHr = useCallback(
    async (offerId: string, status: 'closed' | 'approved' | 'deleted') => {
      if (!currentUser?.companyId) return;
      await offerService.setOfferStatusByHr(offerId, currentUser.companyId, status);
      await reloadAll();
      pushToast({
        title:
          status === 'deleted'
            ? 'Offre supprimée (historique des candidatures conservé)'
            : status === 'closed'
              ? 'Offre clôturée'
              : 'Offre réactivée',
        variant: 'info',
      });
    },
    [currentUser, reloadAll, pushToast],
  );

  const updateApplicationStatusByHr = useCallback(
    async (applicationId: string, status: ApplicationStatus) => {
      if (!currentUser?.companyId) return;
      await applicationService.updateApplicationStatusByHr(
        applicationId,
        currentUser.companyId,
        status,
      );
      await reloadAll();
      const labels: Record<ApplicationStatus, string> = {
        pending: 'En attente',
        in_review: 'En cours d’examen',
        accepted: 'Candidature acceptée',
        refused: 'Candidature refusée',
      };
      pushToast({ title: labels[status], variant: status === 'refused' ? 'info' : 'success' });
    },
    [currentUser, reloadAll, pushToast],
  );

  const updateCompanyProfile = useCallback(
    async (updates: Partial<CompanyInfo>) => {
      if (!currentUser?.companyId) return;
      await userService.updateCompanyProfile(currentUser.companyId, updates);
      await reloadAll();
      pushToast({ title: 'Profil entreprise mis à jour', variant: 'success' });
    },
    [currentUser, reloadAll, pushToast],
  );

  const approveOfferByAdmin = useCallback(
    async (offerId: string) => {
      await offerService.approveOfferByAdmin(offerId);
      await reloadAll();
      pushToast({ title: 'Offre approuvée et publiée', variant: 'success' });
    },
    [reloadAll, pushToast],
  );

  const refuseOfferByAdmin = useCallback(
    async (offerId: string, reason: string, details: string) => {
      await offerService.refuseOfferByAdmin(offerId, reason, details);
      await reloadAll();
      pushToast({ title: 'Offre refusée et RH notifié', variant: 'info' });
    },
    [reloadAll, pushToast],
  );

  const deleteOfferByAdmin = useCallback(
    async (offerId: string, reason?: string) => {
      await offerService.deleteOrRemoveOfferByAdmin(offerId, reason);
      await reloadAll();
      pushToast({
        title: 'Offre retirée des offres disponibles',
        description: 'L’historique des candidatures a été conservé.',
        variant: 'info',
      });
    },
    [reloadAll, pushToast],
  );

  const approveModificationRequest = useCallback(
    async (requestId: string) => {
      await offerService.approveModificationRequest(requestId);
      await reloadAll();
      pushToast({
        title: 'Modification acceptée',
        description: 'La nouvelle version remplace désormais l’offre publiée.',
        variant: 'success',
      });
    },
    [reloadAll, pushToast],
  );

  const refuseModificationRequest = useCallback(
    async (requestId: string, reason: string, details: string) => {
      await offerService.refuseModificationRequest(requestId, reason, details);
      await reloadAll();
      pushToast({
        title: 'Modification refusée',
        description: 'La version d’origine reste publiée sans modification.',
        variant: 'info',
      });
    },
    [reloadAll, pushToast],
  );

  const updateUserStatusByAdmin = useCallback(
    async (userId: string, status: AccountStatus) => {
      await userService.updateUserStatus(userId, status);
      await reloadAll();
      pushToast({ title: 'Statut du compte mis à jour', variant: 'success' });
    },
    [reloadAll, pushToast],
  );

  const deleteStudentByAdmin = useCallback(
    async (userId: string) => {
      await userService.deleteStudent(userId);
      await reloadAll();
      pushToast({
        title: 'Étudiant supprimé',
        description: 'Le compte étudiant a été retiré de la plateforme.',
        variant: 'info',
      });
    },
    [reloadAll, pushToast],
  );

  const markNotificationRead = useCallback(
    async (id: string) => {
      await notificationService.markAsRead(id);
      await reloadAll();
    },
    [reloadAll],
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!currentUser) return;
    await notificationService.markAllAsRead(currentUser.id);
    await reloadAll();
  }, [currentUser, reloadAll]);

  return (
    <AppDataContext.Provider
      value={{
        offers,
        modificationRequests,
        applications,
        users,
        companies,
        notifications,
        favorites,
        toasts,
        pushToast,
        dismissToast,
        reloadAll,
        resetDemoData,
        toggleFavorite,
        submitApplication,
        withdrawApplication,
        updateStudentProfile,
        createOffer,
        updateOffer,
        setOfferStatusByHr,
        updateApplicationStatusByHr,
        updateCompanyProfile,
        approveOfferByAdmin,
        refuseOfferByAdmin,
        deleteOfferByAdmin,
        approveModificationRequest,
        refuseModificationRequest,
        updateUserStatusByAdmin,
        deleteStudentByAdmin,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};
