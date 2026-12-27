import React from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  History,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAdminWorkspace } from '@/domain';
import { DashboardLayout, NavItem } from './DashboardLayout';

interface AdminLayoutProps {
  breadcrumbCurrent: string;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ breadcrumbCurrent, children }) => {
  const { stats, myNotifications } = useAdminWorkspace();
  const unreadCount = myNotifications.filter((n) => !n.read).length;
  const totalToValidate = stats.pendingOffers + stats.pendingModifications;

  const navItems: NavItem[] = [
    {
      to: '/admin/tableau-de-bord',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      to: '/admin/validation',
      label: 'Validation des offres',
      icon: <ShieldCheck className="w-4 h-4" />,
      badgeCount: totalToValidate,
    },
    {
      to: '/admin/offres',
      label: 'Gestion des offres',
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      to: '/admin/utilisateurs',
      label: 'Gestion des utilisateurs',
      icon: <Users className="w-4 h-4" />,
      badgeCount: stats.pendingRegistrations,
    },
    {
      to: '/admin/historique',
      label: 'Historique candidatures',
      icon: <History className="w-4 h-4" />,
    },
    {
      to: '/admin/statistiques',
      label: 'Statistiques',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      to: '/admin/notifications',
      label: 'Notifications',
      icon: <Bell className="w-4 h-4" />,
      badgeCount: unreadCount,
    },
  ];

  return (
    <DashboardLayout
      spaceTitle="ESPACE ADMINISTRATION"
      roleLabel="Administrateur"
      accountBadgeLabel="Compte administrateur"
      breadcrumbSection="Administration"
      breadcrumbCurrent={breadcrumbCurrent}
      navItems={navItems}
      unreadNotificationsCount={unreadCount}
      notificationsPath="/admin/notifications"
    >
      {children}
    </DashboardLayout>
  );
};
