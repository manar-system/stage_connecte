import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Application } from '@/services';
import { formatFrenchDate, useStudentWorkspace } from '@/domain';
import {
  ApplicationStatusBadge,
  Button,
  Card,
  EmptyState,
  KpiCard,
  Modal,
  Tabs,
} from '@/presentation/components/ui';
import { StudentLayout } from '@/presentation/components/layout/StudentLayout';

type FilterTab = 'all' | 'pending' | 'accepted' | 'refused';

export const StudentApplicationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { myApplications, stats, withdrawApplication } = useStudentWorkspace();

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  const filtered = useMemo(() => {
    switch (activeTab) {
      case 'pending':
        return myApplications.filter(
          (a) => a.status === 'pending' || a.status === 'in_review',
        );
      case 'accepted':
        return myApplications.filter((a) => a.status === 'accepted');
      case 'refused':
        return myApplications.filter((a) => a.status === 'refused');
      default:
        return myApplications;
    }
  }, [myApplications, activeTab]);

  return (
    <StudentLayout breadcrumbCurrent="Mes candidatures">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">Mes candidatures</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Retrouve les stages auxquels tu as postulé et suis les réponses des entreprises.
          </p>
        </div>

        {/* KPIs fidèles à la capture page 3 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label="Candidatures envoyées"
            value={stats.total}
            subtitle="Tous statuts confondus"
            icon={<FileText className="w-4 h-4" />}
          />
          <KpiCard
            label="En attente"
            value={stats.pending}
            subtitle="En attente d’une décision"
            icon={<Clock className="w-4 h-4" />}
          />
          <KpiCard
            label="Acceptée"
            value={stats.accepted}
            subtitle="Réponse positive reçue"
            icon={<CheckCircle2 className="w-4 h-4" />}
            accent="primary"
          />
          <KpiCard
            label="Refusée"
            value={stats.refused}
            subtitle="Candidatures non retenues"
            icon={<XCircle className="w-4 h-4" />}
          />
        </div>

        <Tabs<FilterTab>
          variant="underline"
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'all', label: 'Toutes', count: stats.total },
            { id: 'pending', label: 'En attente', count: stats.pending },
            { id: 'accepted', label: 'Acceptée', count: stats.accepted },
            { id: 'refused', label: 'Refusée', count: stats.refused },
          ]}
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="Aucune candidature dans cette catégorie"
            description="Explore les offres de stage disponibles et envoie ta première candidature."
            action={
              <Button variant="primary" size="sm" onClick={() => navigate('/etudiant/offres')}>
                Explorer les stages
              </Button>
            }
          />
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-5">Offre / Entreprise</th>
                    <th className="py-3.5 px-4">Référence</th>
                    <th className="py-3.5 px-4">Date d’envoi</th>
                    <th className="py-3.5 px-4">Statut</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((app) => (
                    <tr key={app.id} className="hover:bg-[#EEF2FF]/35 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-[#312E81]">{app.offerTitleSnapshot}</div>
                        <div className="text-xs text-slate-500">{app.companyNameSnapshot}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-slate-500">
                        {app.reference}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {formatFrenchDate(app.submittedAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <ApplicationStatusBadge status={app.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#312E81] hover:text-[#6366F1] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Voir le détail
                          </button>
                          {app.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => withdrawApplication(app.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Retirer
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>
                {filtered.length} candidature{filtered.length > 1 ? 's' : ''}
              </span>
              <span>Page 1</span>
            </div>
          </Card>
        )}
      </div>

      {/* Modale détail de candidature */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.offerTitleSnapshot}
        subtitle={
          selectedApp
            ? `${selectedApp.companyNameSnapshot} · Réf. ${selectedApp.reference}`
            : undefined
        }
      >
        {selectedApp && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 p-3.5">
              <span className="font-semibold text-[#312E81]">Statut actuel</span>
              <ApplicationStatusBadge status={selectedApp.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-3.5">
              <div>
                <span className="text-slate-400">Envoyée le</span>
                <div className="font-semibold text-[#312E81] mt-0.5">
                  {formatFrenchDate(selectedApp.submittedAt)}
                </div>
              </div>
              <div>
                <span className="text-slate-400">CV transmis</span>
                <div className="font-semibold text-[#312E81] mt-0.5">
                  {selectedApp.cvFileName} ({selectedApp.cvFileSizeLabel})
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="font-bold text-[#312E81] mb-1">Message de motivation</div>
              <p className="text-slate-600 leading-relaxed">{selectedApp.motivationMessage}</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const offerId = selectedApp.offerId;
                  setSelectedApp(null);
                  navigate(`/etudiant/offres/${offerId}`);
                }}
              >
                Voir l’offre
              </Button>
              <Button variant="primary" size="sm" onClick={() => setSelectedApp(null)}>
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </StudentLayout>
  );
};
