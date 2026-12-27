import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { useAppData } from './useAppData';
import { isOfferOwnedByCompany } from '@/domain/rules/offerRules';

export function useHrWorkspace() {
  const { currentUser } = useAuth();
  const data = useAppData();

  const company = useMemo(
    () => data.companies.find((c) => c.id === currentUser?.companyId),
    [data.companies, currentUser?.companyId],
  );

  // Isolation stricte par entreprise (US24, US27)
  const companyOffers = useMemo(
    () =>
      data.offers.filter(
        (o) => isOfferOwnedByCompany(o, currentUser?.companyId) && o.status !== 'deleted',
      ),
    [data.offers, currentUser?.companyId],
  );

  const companyModificationRequests = useMemo(
    () =>
      data.modificationRequests.filter(
        (m) => m.companyId === currentUser?.companyId,
      ),
    [data.modificationRequests, currentUser?.companyId],
  );

  const companyApplications = useMemo(
    () =>
      data.applications.filter(
        (a) => a.companyId === currentUser?.companyId,
      ),
    [data.applications, currentUser?.companyId],
  );

  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    return data.notifications.filter(
      (n) => n.userId === currentUser.id || (n.role === 'hr' && n.userId === currentUser.id),
    );
  }, [data.notifications, currentUser]);

  const stats = useMemo(() => {
    const approved = companyOffers.filter((o) => o.status === 'approved').length;
    const pending = companyOffers.filter((o) => o.status === 'pending').length;
    const refused = companyOffers.filter((o) => o.status === 'refused').length;
    const drafts = companyOffers.filter((o) => o.status === 'draft').length;
    const closed = companyOffers.filter((o) => o.status === 'closed').length;
    const totalApplications = companyApplications.length;
    const pendingApplications = companyApplications.filter(
      (a) => a.status === 'pending' || a.status === 'in_review',
    ).length;
    return {
      approved,
      pending,
      refused,
      drafts,
      closed,
      totalApplications,
      pendingApplications,
    };
  }, [companyOffers, companyApplications]);

  const getPendingModificationForOffer = (offerId: string) =>
    companyModificationRequests.find((m) => m.offerId === offerId && m.status === 'pending');

  const getApplicationsCountForOffer = (offerId: string) =>
    companyApplications.filter((a) => a.offerId === offerId).length;

  return {
    hrUser: currentUser,
    company,
    companyOffers,
    companyModificationRequests,
    companyApplications,
    myNotifications,
    stats,
    getPendingModificationForOffer,
    getApplicationsCountForOffer,
    createOffer: data.createOffer,
    updateOffer: data.updateOffer,
    setOfferStatusByHr: data.setOfferStatusByHr,
    updateApplicationStatusByHr: data.updateApplicationStatusByHr,
    updateCompanyProfile: data.updateCompanyProfile,
    markNotificationRead: data.markNotificationRead,
    markAllNotificationsRead: data.markAllNotificationsRead,
  };
}
