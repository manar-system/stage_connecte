import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  XCircle,
} from 'lucide-react';
import { formatFrenchDate, useStudentWorkspace } from '@/domain';
import {
  ApplicationStatusBadge,
  Badge,
  Button,
  Card,
  KpiCard,
} from '@/presentation/components/ui';
import { StudentLayout } from '@/presentation/components/layout/StudentLayout';

export const StudentDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { student, publishedOffers, myApplications, myNotifications, stats } =
    useStudentWorkspace();

  const firstName = student?.fullName.split(' ')[0] || 'Étudiant';
  const maxStat = Math.max(1, stats.total);

  return (
    <StudentLayout breadcrumbCurrent="Tableau de bord">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#312E81]">Bonjour {firstName}</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Voici un aperçu de ton activité sur Stage-Connect.
            </p>
          </div>
          <Link to="/etudiant/offres">
            <Button variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Explorer les offres
            </Button>
          </Link>
        </div>

        {/* 5 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <KpiCard
            label="Candidatures"
            value={stats.total}
            subtitle="Total envoyées ce mois"
            icon={<FileText className="w-4 h-4" />}
          />
          <KpiCard
            label="En attente"
            value={stats.pending}
            subtitle="En attente d’une décision"
            icon={<Clock className="w-4 h-4" />}
          />
          <KpiCard
            label="Acceptées"
            value={stats.accepted}
            subtitle="Réponse positive"
            icon={<CheckCircle2 className="w-4 h-4" />}
            accent="primary"
          />
          <KpiCard
            label="Refusées"
            value={stats.refused}
            subtitle="Réponse négative"
            icon={<XCircle className="w-4 h-4" />}
          />
          <KpiCard
            label="Offres disponibles"
            value={stats.availableOffers}
            subtitle="Dans le catalogue"
            icon={<Briefcase className="w-4 h-4" />}
            accent="dark"
          />
        </div>

        {/* Statistiques + Dernières offres */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#312E81]">
                Statistiques des candidatures
              </h2>
              <p className="text-xs text-slate-400">
                Répartition de tes {stats.total} candidatures par statut
              </p>
            </div>

            <div className="space-y-3.5 pt-1">
              {[
                {
                  label: 'En attente',
                  count: stats.pending,
                  color: 'bg-[#A5B4FC]',
                },
                {
                  label: 'Acceptées',
                  count: stats.accepted,
                  color: 'bg-[#6366F1]',
                },
                {
                  label: 'Refusées',
                  count: stats.refused,
                  color: 'bg-slate-400',
                },
              ].map((bar) => (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">{bar.label}</span>
                    <span className="font-bold text-[#312E81]">{bar.count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#EEF2FF] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${bar.color} transition-all duration-300`}
                      style={{ width: `${(bar.count / maxStat) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
              <span>{stats.total} candidatures enregistrées</span>
              <Link
                to="/etudiant/candidatures"
                className="font-semibold text-[#6366F1] hover:underline"
              >
                Voir tout →
              </Link>
            </div>
          </Card>

          <Card className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#312E81]">
                  Dernières offres disponibles
                </h2>
                <p className="text-xs text-slate-400">Offres validées et publiées</p>
              </div>
              <Link
                to="/etudiant/offres"
                className="text-xs font-semibold text-[#6366F1] hover:underline"
              >
                Tout voir →
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {publishedOffers.slice(0, 3).map((offer) => (
                <div
                  key={offer.id}
                  onClick={() => navigate(`/etudiant/offres/${offer.id}`)}
                  className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#EEF2FF]/40 px-2 rounded-xl transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#312E81] truncate">
                      {offer.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {offer.companyName} · {offer.city} · {offer.duration}
                    </div>
                  </div>
                  <Badge tone="tint">{offer.domain}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Dernières candidatures + Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#312E81]">Dernières candidatures</h2>
              <Link
                to="/etudiant/candidatures"
                className="text-xs font-semibold text-[#6366F1] hover:underline"
              >
                Voir tout →
              </Link>
            </div>

            {myApplications.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                Tu n’as pas encore envoyé de candidature.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myApplications.slice(0, 4).map((app) => (
                  <div
                    key={app.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#312E81] truncate">
                        {app.offerTitleSnapshot}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {app.companyNameSnapshot} · {formatFrenchDate(app.submittedAt)}
                      </div>
                    </div>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#312E81]">Notifications récentes</h2>
              <Link
                to="/etudiant/notifications"
                className="text-xs font-semibold text-[#6366F1] hover:underline"
              >
                Tout voir →
              </Link>
            </div>

            {myNotifications.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">Aucune notification.</p>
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
    </StudentLayout>
  );
};
