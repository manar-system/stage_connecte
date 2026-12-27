import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { storageAdapter, UserRole } from '@/services';
import { useAuth } from '@/domain/hooks/useAuth';
import { getHomeRouteForRole } from '@/domain/rules/authRules';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
}

/**
 * Garde de route (Tiers 2) :
 * - Vérifie la session en temps réel (et empêche le retour navigateur après déconnexion)
 * - Vérifie strictement le rôle autorisé (ex: Admin uniquement pour /admin/*)
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const activeSession = storageAdapter.getSession();

  useEffect(() => {
    const enforceSessionOnBack = () => {
      if (!storageAdapter.getSession()) {
        navigate('/connexion', { replace: true });
      }
    };
    window.addEventListener('popstate', enforceSessionOnBack);
    window.addEventListener('pageshow', enforceSessionOnBack);
    return () => {
      window.removeEventListener('popstate', enforceSessionOnBack);
      window.removeEventListener('pageshow', enforceSessionOnBack);
    };
  }, [navigate]);

  if (!currentUser || !activeSession) {
    return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getHomeRouteForRole(currentUser.role)} replace />;
  }

  return <Outlet />;
};

export const GuestOnlyRoute: React.FC = () => {
  const { currentUser } = useAuth();
  const activeSession = storageAdapter.getSession();

  if (currentUser && activeSession) {
    return <Navigate to={getHomeRouteForRole(currentUser.role)} replace />;
  }

  return <Outlet />;
};
