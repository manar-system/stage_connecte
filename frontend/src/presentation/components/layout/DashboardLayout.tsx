import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '@/domain';
import { Logo } from '@/presentation/components/ui';
import { LogoutModal } from '@/presentation/components/modals/LogoutModal';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  badgeCount?: number;
}

interface DashboardLayoutProps {
  spaceTitle: string;
  roleLabel: string;
  accountBadgeLabel: string;
  breadcrumbSection: string;
  breadcrumbCurrent: string;
  navItems: NavItem[];
  unreadNotificationsCount?: number;
  notificationsPath?: string;
  profilePath?: string;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  spaceTitle,
  accountBadgeLabel,
  breadcrumbSection,
  breadcrumbCurrent,
  navItems,
  unreadNotificationsCount = 0,
  notificationsPath,
  profilePath,
  children,
}) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleConfirmLogout = () => {
    setLogoutOpen(false);
    logout();
    navigate('/connexion', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#312E81] text-white">
      <div className="px-5 py-5 flex items-center justify-between">
        <Logo inverted size="sm" />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden text-[#A5B4FC] hover:text-white cursor-pointer"
          aria-label="Fermer le menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 pt-2 pb-2">
        <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#A5B4FC]/80">
          {spaceTitle}
        </span>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#EEF2FF] text-[#312E81] font-semibold shadow-sm'
                  : 'text-[#EEF2FF]/85 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className={isActive ? 'text-[#312E81]' : 'text-[#A5B4FC]'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive
                        ? 'bg-[#6366F1] text-white'
                        : 'bg-[#6366F1]/80 text-white'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setLogoutOpen(true);
          }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#EEF2FF]/80 hover:bg-white/10 hover:text-white transition-all cursor-pointer mt-2"
        >
          <LogOut className="w-4 h-4 text-[#A5B4FC]" />
          <span>Déconnexion</span>
        </button>
      </nav>

      <div className="p-4">
        <div className="rounded-xl border border-[#A5B4FC]/25 bg-white/5 px-3.5 py-3">
          <div className="text-xs font-bold text-white">Stage-Connect</div>
          <div className="text-[11px] text-[#A5B4FC]/85 mt-0.5">Plateforme de stages</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F7FB]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-60 xl:w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Sidebar Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-[#1E1B4B]/45"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200/80 px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-[#312E81] hover:bg-[#EEF2FF] cursor-pointer"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav className="flex items-center gap-1.5 text-xs sm:text-sm truncate">
              <span className="text-slate-400 font-medium">{breadcrumbSection}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="font-semibold text-[#312E81] truncate">
                {breadcrumbCurrent}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {notificationsPath && (
              <button
                type="button"
                onClick={() => navigate(notificationsPath)}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-[#EEF2FF] hover:border-[#A5B4FC] flex items-center justify-center text-[#312E81] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#6366F1] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-[#EEF2FF] hover:border-[#A5B4FC] flex items-center gap-2 text-xs font-semibold text-[#312E81] transition-colors cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#6366F1]" />
                <span className="hidden sm:inline">{accountBadgeLabel}</span>
                <span className="sm:hidden">{currentUser?.avatarInitials}</span>
              </button>

              {accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setAccountMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white border border-[#A5B4FC]/60 shadow-xl py-2 z-30">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <div className="text-xs font-bold text-[#312E81] truncate">
                        {currentUser?.fullName}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {currentUser?.email}
                      </div>
                    </div>
                    {profilePath && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate(profilePath);
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#312E81] hover:bg-[#EEF2FF] flex items-center gap-2 cursor-pointer"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-[#6366F1]" />
                        Mon profil
                      </button>
                    )}
                    {notificationsPath && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate(notificationsPath);
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#312E81] hover:bg-[#EEF2FF] flex items-center gap-2 cursor-pointer"
                      >
                        <Bell className="w-3.5 h-3.5 text-[#6366F1]" />
                        Notifications ({unreadNotificationsCount})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setLogoutOpen(true);
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer mt-1 border-t border-slate-100 pt-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Déconnexion
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7 max-w-[1380px] w-full mx-auto">
          {children}
        </main>
      </div>

      <LogoutModal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
};
