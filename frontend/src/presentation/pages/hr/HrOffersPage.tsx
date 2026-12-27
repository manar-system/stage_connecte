import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Edit2,
  Eye,
  FileText,
  Info,
  Plus,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import { Offer } from '@/services';
import { formatFrenchDate, useHrWorkspace } from '@/domain';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  KpiCard,
  Modal,
  OfferStatusBadge,
  Tabs,
} from '@/presentation/components/ui';
import { ConfirmDeleteModal } from '@/presentation/components/modals/ConfirmDeleteModal';
import { HrLayout } from '@/presentation/components/layout/HrLayout';

type HrOfferTab = 'all' | 'approved' | 'pending' | 'refused' | 'draft' | 'closed';

export const HrOffersPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    company,
    companyOffers,
    stats,
    getApplicationsCountForOffer,
    getPendingModificationForOffer,
    setOfferStatusByHr,
  } = useHrWorkspace();

  const [activeTab, setActiveTab] = useState<HrOfferTab>('all');
  const [previewOffer, setPreviewOffer] = useState<Offer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Offer | null>(null);

  const filteredOffers = useMemo(() => {
    if (activeTab === 'all') return companyOffers;
    return companyOffers.filter((o) => o.status === activeTab);
  }, [companyOffers, activeTab]);

  return (
    <HrLayout breadcrumbCurrent="Mes offres">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#312E81]">Mes offres de stage</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Consulte et gère les offres publiées par{' '}
              <span className="font-semibold text-[#312E81]">{company?.name}</span>.
            </p>
          </div>
          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => navigate('/rh/publier')}
          >
            Publier une offre
          </Button>
        </div>

        {/* 3 KPIs fidèles à la capture page 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard
            label="Offres actives"
            value={stats.approved}
            subtitle="Actuellement visibles"
            icon={<Briefcase className="w-4 h-4" />}
            accent="primary"
          />
          <KpiCard
            label="Brouillons & en attente"
            value={stats.drafts + stats.pending}
            subtitle="À finaliser ou en validation"
            icon={<FileText className="w-4 h-4" />}
          />
          <KpiCard
            label="Candidatures reçues"
            value={stats.totalApplications}
            subtitle="Pour les offres de ton entreprise"
            icon={<Users className="w-4 h-4" />}
            accent="dark"
          />
        </div>

        <Tabs<HrOfferTab>
          variant="underline"
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'all', label: 'Toutes', count: companyOffers.length },
            { id: 'approved', label: 'Approuvées', count: stats.approved },
            { id: 'pending', label: 'En attente', count: stats.pending },
            { id: 'refused', label: 'Refusées', count: stats.refused },
            { id: 'draft', label: 'Brouillons', count: stats.drafts },
            { id: 'closed', label: 'Clôturées', count: stats.closed },
          ]}
        />

        {/* Bannière "Offre à corriger" si onglet Refusées ou si offres refusées présentes */}
        {(activeTab === 'refused' || (activeTab === 'all' && stats.refused > 0)) && (
          <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC] p-4 flex items-start gap-3 text-xs text-[#312E81]">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#6366F1]" />
            <div>
              <div className="font-bold">Offre à corriger</div>
              <p className="mt-0.5 text-slate-600">
                Modifie ton offre refusée en tenant compte du motif indiqué par l’administrateur,
                puis soumets-la à nouveau pour validation.
              </p>
            </div>
          </div>
        )}

        {filteredOffers.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title="Aucune offre dans cette catégorie"
            description="Crée une nouvelle offre de stage ou change d’onglet pour consulter tes offres existantes."
            action={
              <Button variant="primary" size="sm" onClick={() => navigate('/rh/publier')}>
                Publier une offre
              </Button>
            }
          />
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-5">Intitulé du stage</th>
                    <th className="py-3.5 px-4">Créée le</th>
                    <th className="py-3.5 px-4">Candidatures</th>
                    <th className="py-3.5 px-4">Statut</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredOffers.map((offer) => {
                    const appsCount = getApplicationsCountForOffer(offer.id);
                    const pendingMod = getPendingModificationForOffer(offer.id);

                    return (
                      <tr key={offer.id} className="hover:bg-[#EEF2FF]/35 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-[#312E81]">{offer.title}</div>
                          <div className="text-xs text-slate-500">
                            {offer.city} · {offer.workMode} · {offer.duration}
                          </div>
                          {offer.status === 'refused' && offer.refusalDetails && (
                            <div className="mt-1.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                              <span className="font-bold">Motif ({offer.refusalReason}) :</span>{' '}
                              {offer.refusalDetails}
                            </div>
                          )}
                          {pendingMod && (
                            <div className="mt-1.5">
                              <Badge tone="warning">
                                <Clock className="w-3 h-3" /> Demande de modification en attente
                              </Badge>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500">
                          {formatFrenchDate(offer.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-[#312E81]">
                          {appsCount > 0 ? appsCount : '—'}
                        </td>
                        <td className="py-3.5 px-4">
                          <OfferStatusBadge status={offer.status} />
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-2.5 text-xs">
                            <button
                              type="button"
                              onClick={() => setPreviewOffer(offer)}
                              className="inline-flex items-center gap-1 font-semibold text-[#312E81] hover:text-[#6366F1] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> Voir
                            </button>

                            {offer.status === 'refused' ? (
                              <button
                                type="button"
                                onClick={() => navigate(`/rh/offres/${offer.id}/modifier`)}
                                className="inline-flex items-center gap-1 font-bold text-[#6366F1] hover:underline cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" /> Corriger et resoumettre
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => navigate(`/rh/offres/${offer.id}/modifier`)}
                                className="inline-flex items-center gap-1 font-semibold text-[#312E81] hover:text-[#6366F1] cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" /> Modifier
                              </button>
                            )}

                            {offer.status === 'approved' && (
                              <button
                                type="button"
                                onClick={() => setOfferStatusByHr(offer.id, 'closed')}
                                className="font-medium text-slate-500 hover:text-[#312E81] cursor-pointer"
                              >
                                Clôturer
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(offer)}
                              className="inline-flex items-center gap-1 font-medium text-red-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>
                {filteredOffers.length} offre{filteredOffers.length > 1 ? 's' : ''}
              </span>
              <span>Entreprise : {company?.name}</span>
            </div>
          </Card>
        )}
      </div>

      {/* Modale Aperçu de l'offre */}
      <Modal
        open={Boolean(previewOffer)}
        onClose={() => setPreviewOffer(null)}
        title={previewOffer?.title}
        subtitle={
          previewOffer
            ? `${previewOffer.companyName} · ${previewOffer.city} · ${previewOffer.duration}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {previewOffer && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <Badge tone="tint">{previewOffer.domain}</Badge>
              <OfferStatusBadge status={previewOffer.status} />
            </div>
            <div>
              <div className="font-bold text-[#312E81] mb-1">À propos du stage</div>
              <p className="text-slate-600 leading-relaxed">{previewOffer.about}</p>
            </div>
            <div>
              <div className="font-bold text-[#312E81] mb-1">Missions</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                {previewOffer.missions.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-bold text-[#312E81] mb-1">Profil recherché</div>
              <p className="text-slate-600">{previewOffer.profileRequired}</p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const id = previewOffer.id;
                  setPreviewOffer(null);
                  navigate(`/rh/offres/${id}/modifier`);
                }}
              >
                Modifier
              </Button>
              <Button variant="primary" size="sm" onClick={() => setPreviewOffer(null)}>
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modale confirmation suppression fidèle à la capture */}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        offerTitle={deleteTarget?.title || ''}
        offerMeta={deleteTarget ? `${deleteTarget.city} · ${deleteTarget.workMode} · ${deleteTarget.duration}` : ''}
        applicationsCount={deleteTarget ? getApplicationsCountForOffer(deleteTarget.id) : 0}
        onConfirm={async () => {
          if (deleteTarget) {
            await setOfferStatusByHr(deleteTarget.id, 'deleted');
            setDeleteTarget(null);
          }
        }}
      />
    </HrLayout>
  );
};
export { CheckCircle2 };
