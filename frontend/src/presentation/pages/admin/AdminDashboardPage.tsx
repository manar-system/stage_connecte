import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  FileText,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAdminWorkspace } from '@/domain';
import { Button, Card, KpiCard } from '@/presentation/components/ui';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

const MONTHLY_CHART = [
  { month: 'Juil.', count: 112 },
  { month: 'Août', count: 165 },
  { month: 'Sept.', count: 220 },
  { month: 'Oct.', count: 254 },
  { month: 'Nov.', count: 316 },
];

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    stats,
    myNotifications,
    pendingOffers,
    pendingModificationRequests,
    resetDemoData,
  } = useAdminWorkspace();

  const maxChart = 340;

  return (
    <AdminLayout breadcrumbCurrent="Dashboard">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#312E81]">Tableau de bord</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Vue d’ensemble de la plateforme et éléments nécessitant ton intervention.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            onClick={resetDemoData}
          >
            Réinitialiser démo
          </Button>
        </div>

        {/* 3 KPIs Admin */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <KpiCard
            label="Offres & modifs à valider"
            value={stats.pendingOffers + stats.pendingModifications}
            subtitle={`${stats.pendingOffers} offres · ${stats.pendingModifications} modifications`}
            icon={<ShieldCheck className="w-4 h-4" />}
            accent="primary"
          />
          <KpiCard
            label="Utilisateurs actifs"
            value={stats.activeUsers}
            subtitle={`${stats.studentsCount} étudiants · ${stats.hrCount} comptes RH`}
            icon={<Users className="w-4 h-4" />}
          />
          <KpiCard
            label="Candidatures"
            value={stats.totalApplications}
            subtitle="Enregistrées dans la plateforme"
            icon={<FileText className="w-4 h-4" />}
            accent="dark"
          />
        </div>

        {/* À traiter en priorité + Notifications récentes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-bold text-[#312E81]">À traiter en priorité</h2>
            <div className="space-y-2.5">
              <div className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#312E81]">
                    {stats.pendingOffers} offre{stats.pendingOffers > 1 ? 's' : ''} à valider
                  </div>
                  <div className="text-xs text-slate-500">
                    Soumises par les responsables RH avant publication
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  onClick={() => navigate('/admin/validation')}
                >
                  Ouvrir
                </Button>
              </div>

              <div className="rounded-xl border border-[#A5B4FC]/60 bg-[#EEF2FF]/60 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#312E81]">
                    {stats.pendingModifications} demande
                    {stats.pendingModifications > 1 ? 's' : ''} de modification d’offre
                  </div>
                  <div className="text-xs text-slate-600">
                    Offres déjà publiées avec modifications à comparer (Avant / Après)
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  onClick={() => navigate('/admin/validation?tab=modifications')}
                >
                  Comparer
                </Button>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#312E81]">Notifications récentes</h2>
              <Link
                to="/admin/notifications"
                className="text-xs font-semibold text-[#6366F1] hover:underline"
              >
                Tout voir →
              </Link>
            </div>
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
          </Card>
        </div>

        {/* Graphique d'évolution fidèle à la capture page 7 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#312E81]">Candidatures envoyées</h2>
              <p className="text-xs text-slate-400">Juillet à novembre 2026</p>
            </div>
            <div className="h-52 flex items-end justify-between gap-3 pt-4 px-2 border-b border-slate-100">
              {MONTHLY_CHART.map((bar, idx) => {
                const isLast = idx === MONTHLY_CHART.length - 1;
                const heightPct = Math.round((bar.count / maxChart) * 100);
                return (
                  <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-xs font-bold text-[#312E81]">{bar.count}</span>
                    <div
                      className={`w-full max-w-[68px] rounded-t-xl transition-all ${
                        isLast ? 'bg-[#6366F1]' : 'bg-[#A5B4FC]/85'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-xs font-medium text-slate-500 pb-2">{bar.month}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="lg:col-span-5 space-y-4">
            <h2 className="text-base font-bold text-[#312E81]">Dossiers récents en attente</h2>
            <div className="divide-y divide-slate-100 text-xs">
              {pendingOffers.slice(0, 3).map((off) => (
                <div key={off.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#312E81]">{off.title}</div>
                    <div className="text-slate-500">{off.companyName} · Nouvelle offre</div>
                  </div>
                  <Link
                    to={`/admin/validation/${off.id}`}
                    className="font-semibold text-[#6366F1] hover:underline"
                  >
                    Examiner
                  </Link>
                </div>
              ))}
              {pendingModificationRequests.slice(0, 2).map((mod) => (
                <div key={mod.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#312E81]">{mod.originalData.title}</div>
                    <div className="text-slate-500">{mod.companyName} · Modification</div>
                  </div>
                  <Link
                    to="/admin/validation?tab=modifications"
                    className="font-semibold text-[#6366F1] hover:underline"
                  >
                    Comparer
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};
