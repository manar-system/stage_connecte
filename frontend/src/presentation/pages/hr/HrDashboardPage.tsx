import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { formatFrenchDate, useHrWorkspace } from '@/domain';
import {
  ApplicationStatusBadge,
  Badge,
  Button,
  Card,
  KpiCard,
} from '@/presentation/components/ui';
import { HrLayout } from '@/presentation/components/layout/HrLayout';

export const HrDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { company, companyApplications, myNotifications, stats } = useHrWorkspace();

  return (
    <HrLayout breadcrumbCurrent="Dashboard">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-[#312E81]">Tableau de bord</h1>
              {company?.verified && (
                <Badge tone="tint">
                  <ShieldCheck className="w-3 h-3" /> Entreprise vérifiée
                </Badge>
              )}
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              Suis tes offres et les candidatures reçues pour{' '}
              <span className="font-semibold text-[#312E81]">
                {company?.name || 'ton entreprise'}
              </span>
              .
            </p>
          </div>
          <Link to="/rh/publier">
            <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
              Publier une offre
            </Button>
          </Link>
        </div>

        {/* 4 KPIs fidèles à la capture */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label="Offres approuvées"
            value={stats.approved}
            subtitle="Visibles par les étudiants"
            icon={<CheckCircle2 className="w-4 h-4" />}
            accent="primary"
          />
          <KpiCard
            label="En attente"
            value={stats.pending}
            subtitle="Validation administrateur"
            icon={<Clock className="w-4 h-4" />}
          />
          <KpiCard
            label="Refusées"
            value={stats.refused}
            subtitle="À corriger et resoumettre"
            icon={<XCircle className="w-4 h-4" />}
          />
          <KpiCard
            label="Candidatures reçues"
            value={stats.totalApplications}
            subtitle="Sur tes offres publiées"
            icon={<Users className="w-4 h-4" />}
            accent="dark"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Aperçu Candidatures reçues */}
          <Card className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#312E81]">Candidatures reçues</h2>
              <Link
                to="/rh/candidatures"
                className="text-xs font-semibold text-[#6366F1] hover:underline"
              >
                Voir tout →
              </Link>
            </div>

            {companyApplications.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                Aucune candidature reçue pour le moment.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {companyApplications.slice(0, 5).map((app) => (
                  <div
                    key={app.id}
                    onClick={() => navigate('/rh/candidatures')}
                    className="py-3 px-2 rounded-xl hover:bg-[#EEF2FF]/45 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#312E81] truncate">
                        {app.studentName}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {app.offerTitleSnapshot} · {formatFrenchDate(app.submittedAt)}
                      </div>
                    </div>
                    <ApplicationStatusBadge status={app.status} hrView />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Aperçu Notifications */}
          <Card className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#312E81]">Notifications</h2>
              <Link
                to="/rh/notifications"
                className="text-xs font-semibold text-[#6366F1] hover:underline"
              >
                Tout voir →
              </Link>
            </div>

            {myNotifications.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">Aucune notification.</p>
            ) : (
              <div className="space-y-2.5">
                {myNotifications.slice(0, 4).map((notif) => (
                  <div
                    key={notif.id}
                    className="rounded-xl border border-slate-100 bg-[#EEF2FF]/45 p-3 flex items-start gap-2.5"
                  >
                    <Bell className="w-4 h-4 text-[#6366F1] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#312E81]">{notif.title}</span>
                        <span className="text-[11px] text-slate-400">{notif.createdAt}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{notif.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </HrLayout>
  );
};
