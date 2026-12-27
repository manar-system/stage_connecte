import React from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  LayoutDashboard,
  Plus,
  Users,
} from 'lucide-react';
import { useHrWorkspace } from '@/domain';
import { DashboardLayout, NavItem } from './DashboardLayout';

interface HrLayoutProps {
  breadcrumbCurrent: string;
  children: React.ReactNode;
}

export const HrLayout: React.FC<HrLayoutProps> = ({ breadcrumbCurrent, children }) => {
  const { myNotifications, stats } = useHrWorkspace();
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const navItems: NavItem[] = [
    {
      to: '/rh/tableau-de-bord',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      to: '/rh/publier',
      label: 'Publier une offre',
      icon: <Plus className="w-4 h-4" />,
    },
    {
      to: '/rh/offres',
      label: 'Mes offres',
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      to: '/rh/candidatures',
      label: 'Candidatures reçues',
      icon: <Users className="w-4 h-4" />,
      badgeCount: stats.pendingApplications,
    },
    {
      to: '/rh/profil-entreprise',
      label: 'Profil entreprise',
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      to: '/rh/notifications',
      label: 'Notifications',
      icon: <Bell className="w-4 h-4" />,
      badgeCount: unreadCount,
    },
  ];

  return (
    <DashboardLayout
      spaceTitle="ESPACE ENTREPRISE"
      roleLabel="Responsable RH"
      accountBadgeLabel="Compte RH"
      breadcrumbSection="Entreprise"
      breadcrumbCurrent={breadcrumbCurrent}
      navItems={navItems}
      unreadNotificationsCount={unreadCount}
      notificationsPath="/rh/notifications"
      profilePath="/rh/profil-entreprise"
    >
      {children}
    </DashboardLayout>
  );
};
