import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { AppNotification, UserRole } from '@/services';
import { useAppData, useAuth } from '@/domain';
import { Badge, Button, Card, EmptyState } from '@/presentation/components/ui';
import { StudentLayout } from '@/presentation/components/layout/StudentLayout';
import { HrLayout } from '@/presentation/components/layout/HrLayout';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

export const NotificationsPage: React.FC<{ role: UserRole }> = ({ role }) => {
  const { currentUser } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();
  const navigate = useNavigate();

  const roleNotifications: AppNotification[] = notifications.filter((n) => {
    if (role === 'admin') return n.role === 'admin';
    return n.userId === currentUser?.id || (role === 'student' && n.role === 'student');
  });

  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const content = (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">Notifications</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {unreadCount} notification{unreadCount > 1 ? 's' : ''} non lue
            {unreadCount > 1 ? 's' : ''}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<CheckCheck className="w-4 h-4" />}
            onClick={markAllNotificationsRead}
          >
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {roleNotifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-6 h-6" />}
          title="Aucune notification"
          description="Tu es à jour ! Les nouvelles alertes concernant ton activité apparaîtront ici."
        />
      ) : (
        <div className="space-y-3">
          {roleNotifications.map((notif) => (
            <Card
              key={notif.id}
              tinted={!notif.read}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#A5B4FC]/60 text-[#6366F1] flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#312E81]">{notif.title}</span>
                    {!notif.read && <Badge tone="primary">Nouveau</Badge>}
                    <span className="text-xs text-slate-400">{notif.createdAt}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{notif.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!notif.read && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => markNotificationRead(notif.id)}
                  >
                    Marquer lu
                  </Button>
                )}
                {notif.targetPath && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      markNotificationRead(notif.id);
                      navigate(notif.targetPath!);
                    }}
                  >
                    Ouvrir
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  if (role === 'student') {
    return <StudentLayout breadcrumbCurrent="Notifications">{content}</StudentLayout>;
  }
  if (role === 'hr') {
    return <HrLayout breadcrumbCurrent="Notifications">{content}</HrLayout>;
  }
  return <AdminLayout breadcrumbCurrent="Notifications">{content}</AdminLayout>;
};
