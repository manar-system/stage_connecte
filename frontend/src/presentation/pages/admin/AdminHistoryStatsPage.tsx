import React from 'react';
import { BarChart3, CheckCircle2, FileText, History, Users } from 'lucide-react';
import { formatFrenchDate, useAdminWorkspace } from '@/domain';
import {
  ApplicationStatusBadge,
  Badge,
  Card,
  KpiCard,
} from '@/presentation/components/ui';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

export const AdminHistoryStatsPage: React.FC<{ mode: 'history' | 'stats' }> = ({
  mode,
}) => {
  const { applications, allOffersRaw, stats } = useAdminWorkspace();

  const domainDistribution = ['Design', 'Data', 'Tech', 'Marketing', 'RH', 'Gestion de projet'].map(
    (domain) => ({
      domain,
      count: allOffersRaw.filter((o) => o.domain === domain && o.status !== 'deleted').length,
    }),
  );

  return (
    <AdminLayout
      breadcrumbCurrent={
        mode === 'history' ? 'Historique des candidatures' : 'Statistiques'
      }
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">
            {mode === 'history'
              ? 'Historique des candidatures'
              : 'Statistiques de la plateforme'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {mode === 'history'
              ? 'Journal complet des candidatures conservées, y compris si une offre a été clôturée ou supprimée (US49).'
              : 'Indicateurs clés d’activité des étudiants, entreprises et offres.'}
          </p>
        </div>

        {mode === 'stats' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard
                label="Utilisateurs inscrits"
                value={stats.totalUsers}
                subtitle={`${stats.activeUsers} actifs`}
                icon={<Users className="w-4 h-4" />}
              />
              <KpiCard
                label="Offres approuvées"
                value={stats.approvedOffers}
                subtitle="Visibles côté étudiant"
                icon={<CheckCircle2 className="w-4 h-4" />}
                accent="primary"
              />
              <KpiCard
                label="Candidatures totales"
                value={stats.totalApplications}
                subtitle="Conservées dans l’historique"
                icon={<FileText className="w-4 h-4" />}
                accent="dark"
              />
              <KpiCard
                label="Taux d’acceptation"
                value={`${Math.round(
                  (applications.filter((a) => a.status === 'accepted').length /
                    Math.max(1, applications.length)) *
                    100,
                )} %`}
                subtitle="Sur les candidatures traitées"
                icon={<BarChart3 className="w-4 h-4" />}
              />
            </div>

            <Card padding="lg" className="space-y-4">
              <h2 className="text-base font-bold text-[#312E81]">Répartition des offres par domaine</h2>
              <div className="space-y-3">
                {domainDistribution.map((item) => (
                  <div key={item.domain} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#312E81]">{item.domain}</span>
                      <span className="font-bold text-[#6366F1]">{item.count} offre(s)</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#EEF2FF] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#6366F1]"
                        style={{
                          width: `${Math.min(100, item.count * 18)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}

        <Card padding="none" className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <History className="w-4 h-4 text-[#6366F1]" />
            <span className="text-sm font-bold text-[#312E81]">
              Historique complet des candidatures ({applications.length})
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-5">Référence</th>
                  <th className="py-3 px-4">Étudiant</th>
                  <th className="py-3 px-4">Offre / Entreprise</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-5">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {applications.map((app) => {
                  const linkedOffer = allOffersRaw.find((o) => o.id === app.offerId);
                  return (
                    <tr key={app.id} className="hover:bg-[#EEF2FF]/35">
                      <td className="py-3.5 px-5 text-xs font-mono text-slate-500">
                        {app.reference}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#312E81]">{app.studentName}</div>
                        <div className="text-xs text-slate-500">{app.studentEmail}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#312E81]">
                            {app.offerTitleSnapshot}
                          </span>
                          {linkedOffer?.status === 'deleted' && (
                            <Badge tone="danger">Offre supprimée</Badge>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{app.companyNameSnapshot}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {formatFrenchDate(app.submittedAt)}
                      </td>
                      <td className="py-3.5 px-5">
                        <ApplicationStatusBadge status={app.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};
