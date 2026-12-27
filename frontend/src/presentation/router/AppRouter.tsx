import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GuestOnlyRoute, ProtectedRoute } from '@/domain';
import { ToastContainer } from '@/presentation/components/ui';

// Public
import { LandingPage } from '@/presentation/pages/public/LandingPage';
import { LoginPage } from '@/presentation/pages/public/LoginPage';
import { RegisterPage } from '@/presentation/pages/public/RegisterPage';
import { ForgotPasswordPage } from '@/presentation/pages/public/ForgotPasswordPage';

// Étudiant
import { StudentDashboardPage } from '@/presentation/pages/student/StudentDashboardPage';
import { ExploreOffersPage } from '@/presentation/pages/student/ExploreOffersPage';
import { OfferDetailPage } from '@/presentation/pages/student/OfferDetailPage';
import { StudentApplicationsPage } from '@/presentation/pages/student/StudentApplicationsPage';
import { StudentFavoritesPage } from '@/presentation/pages/student/StudentFavoritesPage';
import { StudentProfilePage } from '@/presentation/pages/student/StudentProfilePage';
import { NotificationsPage } from '@/presentation/pages/student/NotificationsPage';

// Responsable RH
import { HrDashboardPage } from '@/presentation/pages/hr/HrDashboardPage';
import { HrOffersPage } from '@/presentation/pages/hr/HrOffersPage';
import { HrOfferFormPage } from '@/presentation/pages/hr/HrOfferFormPage';
import { HrApplicationsPage } from '@/presentation/pages/hr/HrApplicationsPage';
import { HrCompanyProfilePage } from '@/presentation/pages/hr/HrCompanyProfilePage';

// Administrateur
import { AdminDashboardPage } from '@/presentation/pages/admin/AdminDashboardPage';
import { AdminRegistrationsPage } from '@/presentation/pages/admin/AdminRegistrationsPage';
import { AdminValidationPage } from '@/presentation/pages/admin/AdminValidationPage';
import { AdminOfferModerationDetailPage } from '@/presentation/pages/admin/AdminOfferModerationDetailPage';
import { AdminAllOffersPage } from '@/presentation/pages/admin/AdminAllOffersPage';
import { AdminHistoryStatsPage } from '@/presentation/pages/admin/AdminHistoryStatsPage';
import { AdminUsersPage } from '@/presentation/pages/admin/AdminUsersPage';
import { AdminUserDetailPage } from '@/presentation/pages/admin/AdminUserDetailPage';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Routes invités uniquement */}
        <Route element={<GuestOnlyRoute />}>
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/inscription" element={<RegisterPage />} />
          <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
        </Route>

        {/* Espace Étudiant */}
        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/etudiant/tableau-de-bord" element={<StudentDashboardPage />} />
          <Route path="/etudiant/offres" element={<ExploreOffersPage />} />
          <Route path="/etudiant/offres/:offerId" element={<OfferDetailPage />} />
          <Route path="/etudiant/candidatures" element={<StudentApplicationsPage />} />
          <Route path="/etudiant/favoris" element={<StudentFavoritesPage />} />
          <Route path="/etudiant/profil" element={<StudentProfilePage />} />
          <Route
            path="/etudiant/notifications"
            element={<NotificationsPage role="student" />}
          />
        </Route>

        {/* Espace Responsable RH */}
        <Route element={<ProtectedRoute allowedRoles={['hr']} />}>
          <Route path="/rh/tableau-de-bord" element={<HrDashboardPage />} />
          <Route path="/rh/publier" element={<HrOfferFormPage />} />
          <Route path="/rh/offres" element={<HrOffersPage />} />
          <Route path="/rh/offres/:offerId/modifier" element={<HrOfferFormPage />} />
          <Route path="/rh/candidatures" element={<HrApplicationsPage />} />
          <Route path="/rh/profil-entreprise" element={<HrCompanyProfilePage />} />
          <Route path="/rh/notifications" element={<NotificationsPage role="hr" />} />
        </Route>

        {/* Espace Administrateur (strictement réservé au rôle admin) */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin/tableau-de-bord" element={<AdminDashboardPage />} />
          <Route path="/admin/demandes" element={<AdminRegistrationsPage />} />
          <Route path="/admin/validation" element={<AdminValidationPage />} />
          <Route
            path="/admin/validation/:offerId"
            element={<AdminOfferModerationDetailPage />}
          />
          <Route path="/admin/offres" element={<AdminAllOffersPage />} />
          <Route path="/admin/utilisateurs" element={<AdminUsersPage />} />
          <Route
            path="/admin/utilisateurs/etudiant/:userId"
            element={<AdminUserDetailPage kind="student" />}
          />
          <Route
            path="/admin/utilisateurs/rh/:userId"
            element={<AdminUserDetailPage kind="hr" />}
          />
          <Route
            path="/admin/historique"
            element={<AdminHistoryStatsPage mode="history" />}
          />
          <Route
            path="/admin/statistiques"
            element={<AdminHistoryStatsPage mode="stats" />}
          />
          <Route path="/admin/notifications" element={<NotificationsPage role="admin" />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
};
