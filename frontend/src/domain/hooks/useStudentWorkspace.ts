import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { useAppData } from './useAppData';
import { isOfferPubliclyVisible } from '@/domain/rules/offerRules';
import { hasStudentAppliedToOffer } from '@/domain/rules/applicationRules';

export function useStudentWorkspace() {
  const { currentUser } = useAuth();
  const data = useAppData();

  const publishedOffers = useMemo(
    () => data.offers.filter(isOfferPubliclyVisible),
    [data.offers],
  );

  const myApplications = useMemo(() => {
    if (!currentUser) return [];
    return data.applications.filter((a) => a.studentId === currentUser.id);
  }, [data.applications, currentUser]);

  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    return data.notifications.filter(
      (n) => n.userId === currentUser.id || n.role === 'student',
    );
  }, [data.notifications, currentUser]);

  const favoriteOffers = useMemo(
    () => publishedOffers.filter((o) => data.favorites.includes(o.id)),
    [publishedOffers, data.favorites],
  );

  const stats = useMemo(() => {
    const total = myApplications.length;
    const pending = myApplications.filter(
      (a) => a.status === 'pending' || a.status === 'in_review',
    ).length;
    const accepted = myApplications.filter((a) => a.status === 'accepted').length;
    const refused = myApplications.filter((a) => a.status === 'refused').length;
    return {
      total,
      pending,
      accepted,
      refused,
      availableOffers: publishedOffers.length,
    };
  }, [myApplications, publishedOffers.length]);

  const getApplicationForOffer = (offerId: string) =>
    hasStudentAppliedToOffer(myApplications, currentUser?.id, offerId);

  const getCompanyForOffer = (companyId: string) =>
    data.companies.find((c) => c.id === companyId);

  return {
    student: currentUser,
    publishedOffers,
    myApplications,
    myNotifications,
    favoriteOffers,
    favorites: data.favorites,
    stats,
    getApplicationForOffer,
    getCompanyForOffer,
    toggleFavorite: data.toggleFavorite,
    submitApplication: data.submitApplication,
    withdrawApplication: data.withdrawApplication,
    updateStudentProfile: data.updateStudentProfile,
    markNotificationRead: data.markNotificationRead,
    markAllNotificationsRead: data.markAllNotificationsRead,
  };
}
