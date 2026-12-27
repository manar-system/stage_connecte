import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { useAppData } from './useAppData';

export function useAdminWorkspace() {
  const { currentUser } = useAuth();
  const data = useAppData();

  const pendingRegistrations = useMemo(
    () => data.users.filter((u) => u.status === 'pending'),
    [data.users],
  );

  const pendingOffers = useMemo(
    () => data.offers.filter((o) => o.status === 'pending'),
    [data.offers],
  );

  const pendingModificationRequests = useMemo(
    () => data.modificationRequests.filter((m) => m.status === 'pending'),
    [data.modificationRequests],
  );

  const allManagedOffers = useMemo(
    () => data.offers.filter((o) => o.status !== 'draft'),
    [data.offers],
  );

  const students = useMemo(
    () => data.users.filter((u) => u.role === 'student'),
    [data.users],
  );

  const hrUsers = useMemo(
    () => data.users.filter((u) => u.role === 'hr'),
    [data.users],
  );

  const myNotifications = useMemo(
    () => data.notifications.filter((n) => n.role === 'admin'),
    [data.notifications],
  );

  const stats = useMemo(() => {
    const activeUsers = data.users.filter((u) => u.status === 'active').length;
    const studentsCount = data.users.filter((u) => u.role === 'student').length;
    const hrCount = data.users.filter((u) => u.role === 'hr').length;
    const approvedOffers = data.offers.filter((o) => o.status === 'approved').length;
    return {
      pendingRegistrations: pendingRegistrations.length,
      pendingOffers: pendingOffers.length,
      pendingModifications: pendingModificationRequests.length,
      activeUsers,
      totalUsers: data.users.length,
      studentsCount,
      hrCount,
      approvedOffers,
      totalApplications: data.applications.length,
    };
  }, [
    data.users,
    data.offers,
    data.applications.length,
    pendingRegistrations.length,
    pendingOffers.length,
    pendingModificationRequests.length,
  ]);

  return {
    adminUser: currentUser,
    users: data.users,
    students,
    hrUsers,
    companies: data.companies,
    offers: allManagedOffers,
    allOffersRaw: data.offers,
    modificationRequests: data.modificationRequests,
    applications: data.applications,
    pendingRegistrations,
    pendingOffers,
    pendingModificationRequests,
    myNotifications,
    stats,
    approveOfferByAdmin: data.approveOfferByAdmin,
    refuseOfferByAdmin: data.refuseOfferByAdmin,
    deleteOfferByAdmin: data.deleteOfferByAdmin,
    approveModificationRequest: data.approveModificationRequest,
    refuseModificationRequest: data.refuseModificationRequest,
    updateUserStatusByAdmin: data.updateUserStatusByAdmin,
    deleteStudentByAdmin: data.deleteStudentByAdmin,
    markNotificationRead: data.markNotificationRead,
    markAllNotificationsRead: data.markAllNotificationsRead,
    resetDemoData: data.resetDemoData,
  };
}
