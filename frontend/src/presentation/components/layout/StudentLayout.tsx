import React from 'react';
import {
  Bell,
  Briefcase,
  FileCheck2,
  Heart,
  LayoutDashboard,
  Search,
  User as UserIcon,
} from 'lucide-react';
import { useStudentWorkspace } from '@/domain';
import { DashboardLayout, NavItem } from './DashboardLayout';

interface StudentLayoutProps {
  breadcrumbCurrent: string;
  children: React.ReactNode;
}

export const StudentLayout: React.FC<StudentLayoutProps> = ({
  breadcrumbCurrent,
  children,
}) => {
  const { myNotifications } = useStudentWorkspace();
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const navItems: NavItem[] = [
    {
      to: '/etudiant/tableau-de-bord',
      label: 'Tableau de bord',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      to: '/etudiant/offres',
      label: 'Explorer les stages',
      icon: <Search className="w-4 h-4" />,
    },
    {
      to: '/etudiant/candidatures',
      label: 'Mes candidatures',
      icon: <FileCheck2 className="w-4 h-4" />,
    },
    {
      to: '/etudiant/favoris',
      label: 'Mes favoris',
      icon: <Heart className="w-4 h-4" />,
    },
    {
      to: '/etudiant/profil',
      label: 'Mon profil',
      icon: <UserIcon className="w-4 h-4" />,
    },
    {
      to: '/etudiant/notifications',
      label: 'Notifications',
      icon: <Bell className="w-4 h-4" />,
      badgeCount: unreadCount,
    },
  ];

  return (
    <DashboardLayout
      spaceTitle="ESPACE ÉTUDIANT"
      roleLabel="Étudiant"
      accountBadgeLabel="Compte étudiant"
      breadcrumbSection="Étudiant"
      breadcrumbCurrent={breadcrumbCurrent}
      navItems={navItems}
      unreadNotificationsCount={unreadCount}
      notificationsPath="/etudiant/notifications"
      profilePath="/etudiant/profil"
    >
      {children}
    </DashboardLayout>
  );
};
export { Briefcase };
