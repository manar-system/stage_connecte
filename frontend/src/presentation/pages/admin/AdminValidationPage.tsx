import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  Eye,
  GitCompare,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Offer, OfferModificationRequest } from '@/services';
import { formatFrenchDate, useAdminWorkspace } from '@/domain';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ModificationStatusBadge,
  OfferStatusBadge,
  Tabs,
} from '@/presentation/components/ui';
import { RefuseOfferModal } from '@/presentation/components/modals/RefuseOfferModal';
import { OfferDiffModal } from '@/presentation/components/modals/OfferDiffModal';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

type ValidationTab = 'pending' | 'modifications' | 'history';

export const AdminValidationPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab =
    searchParams.get('tab') === 'modifications' ? 'modifications' : 'pending';

  const {
    offers,
    pendingOffers,
    pendingModificationRequests,
    modificationRequests,
    approveOfferByAdmin,
    refuseOfferByAdmin,
    approveModificationRequest,
    refuseModificationRequest,
  } = useAdminWorkspace();

  const [tab, setTab] = useState<ValidationTab>(initialTab);
  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');

  const [refuseOfferTarget, setRefuseOfferTarget] = useState<Offer | null>(null);
  const [diffTarget, setDiffTarget] = useState<OfferModificationRequest | null>(null);
  const [refuseModTarget, setRefuseModTarget] = useState<OfferModificationRequest | null>(
    null,
  );

  const filteredPending = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pendingOffers.filter((o) => {
      if (domainFilter !== 'all' && o.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) || o.companyName.toLowerCase().includes(q)
      );
    });
  }, [pendingOffers, query, domainFilter]);

  const historyOffers = useMemo(
    () => offers.filter((o) => o.status === 'approved' || o.status === 'refused'),
    [offers],
  );

  return (
    <AdminLayout breadcrumbCurrent="Validation des offres">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">Validation des offres</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Contrôle les nouvelles publications (US50) et les demandes de modification sur
            offres publiées (US51 & US52).
          </p>
        </div>

        <Tabs<ValidationTab>
          variant="underline"
          activeId={tab}
          onChange={setTab}
          items={[
            { id: 'pending', label: 'En attente', count: pendingOffers.length },
            {
              id: 'modifications',
              label: 'Modifications demandées',
              count: pendingModificationRequests.length,
            },
            { id: 'history', label: 'Historique', count: historyOffers.length },
          ]}
        />

        {/* ONGLET 1 : Nouvelles offres à valider (US50) */}
        {tab === 'pending' && (
          <>
            <Card padding="sm">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Rechercher un titre ou une entreprise"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A5B4FC]"
                  />
                </div>
                <select
                  value={domainFilter}
                  onChange={(e) => setDomainFilter(e.target.value)}
                  aria-label="Domaine"
                  className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-[#312E81] bg-white"
                >
                  <option value="all">Tous les domaines</option>
                  <option value="Design">Design</option>
                  <option value="Data">Data</option>
                  <option value="Tech">Tech</option>
                  <option value="Marketing">Marketing</option>
                  <option value="RH">RH</option>
                </select>
              </div>
            </Card>

            {filteredPending.length === 0 ? (
              <EmptyState
                icon={<ShieldCheck className="w-6 h-6" />}
                title="Aucune nouvelle offre en attente"
                description="Toutes les offres soumises par les responsables RH ont été contrôlées."
              />
            ) : (
              <Card padding="none" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="py-3.5 px-5">Titre du stage</th>
                        <th className="py-3.5 px-4">Entreprise</th>
                        <th className="py-3.5 px-4">Domaine</th>
                        <th className="py-3.5 px-4">Soumise le</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredPending.map((offer) => (
                        <tr key={offer.id} className="hover:bg-[#EEF2FF]/35">
                          <td className="py-3.5 px-5">
                            <div className="font-bold text-[#312E81]">{offer.title}</div>
                            <div className="text-xs text-slate-500">
                              {offer.city} · {offer.workMode} · {offer.duration}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-medium text-[#312E81]">
                            {offer.companyName}
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge tone="tint">{offer.domain}</Badge>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500">
                            {formatFrenchDate(offer.createdAt)}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<Eye className="w-3.5 h-3.5" />}
                                onClick={() => navigate(`/admin/validation/${offer.id}`)}
                              >
                                Consulter
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                leftIcon={<Check className="w-3.5 h-3.5" />}
                                onClick={() => approveOfferByAdmin(offer.id)}
                              >
                                Accepter
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<X className="w-3.5 h-3.5" />}
                                onClick={() => setRefuseOfferTarget(offer)}
                              >
                                Refuser
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </>
        )}

        {/* ONGLET 2 : Demandes de modification d'offres publiées (US51 & US52) */}
        {tab === 'modifications' && (
          <>
            {modificationRequests.length === 0 ? (
              <EmptyState
                icon={<GitCompare className="w-6 h-6" />}
                title="Aucune demande de modification"
                description="Lorsqu’un responsable RH modifie une offre déjà publiée, sa demande apparaît ici pour comparaison Avant / Après."
              />
            ) : (
              <Card padding="none" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="py-3.5 px-5">Offre publiée</th>
                        <th className="py-3.5 px-4">Entreprise / RH</th>
                        <th className="py-3.5 px-4">Soumise le</th>
                        <th className="py-3.5 px-4">Statut</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {modificationRequests.map((req) => (
                        <tr key={req.id} className="hover:bg-[#EEF2FF]/35">
                          <td className="py-3.5 px-5">
                            <div className="font-bold text-[#312E81]">
                              {req.originalData.title}
                            </div>
                            {req.status === 'refused' && req.refusalReason && (
                              <div className="text-xs text-red-600 mt-0.5">
                                Refus : {req.refusalReason}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            <div className="font-semibold text-[#312E81]">{req.companyName}</div>
                            <div className="text-slate-500">{req.hrName}</div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500">
                            {formatFrenchDate(req.submittedAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <ModificationStatusBadge status={req.status} />
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<GitCompare className="w-3.5 h-3.5" />}
                                onClick={() => setDiffTarget(req)}
                              >
                                Comparer
                              </Button>
                              {req.status === 'pending' && (
                                <>
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    leftIcon={<Check className="w-3.5 h-3.5" />}
                                    onClick={() => approveModificationRequest(req.id)}
                                  >
                                    Accepter
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    leftIcon={<X className="w-3.5 h-3.5" />}
                                    onClick={() => setRefuseModTarget(req)}
                                  >
                                    Refuser
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </>
        )}

        {/* ONGLET 3 : Historique des décisions */}
        {tab === 'history' && (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-5">Titre du stage</th>
                    <th className="py-3.5 px-4">Entreprise</th>
                    <th className="py-3.5 px-4">Décision</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-5">Motif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {historyOffers.map((offer) => (
                    <tr key={offer.id} className="hover:bg-[#EEF2FF]/35">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-[#312E81]">{offer.title}</div>
                        <div className="text-xs text-slate-500">{offer.domain}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-[#312E81]">
                        {offer.companyName}
                      </td>
                      <td className="py-3.5 px-4">
                        <OfferStatusBadge status={offer.status} />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {formatFrenchDate(offer.updatedAt)}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-500 max-w-xs">
                        {offer.status === 'refused'
                          ? offer.refusalDetails || offer.refusalReason || '—'
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Modale Refus d'une nouvelle offre (US50) */}
      <RefuseOfferModal
        open={Boolean(refuseOfferTarget)}
        onClose={() => setRefuseOfferTarget(null)}
        targetTitle={refuseOfferTarget?.title || ''}
        companyName={refuseOfferTarget?.companyName || ''}
        onSubmit={async (reason, details) => {
          if (refuseOfferTarget) {
            await refuseOfferByAdmin(refuseOfferTarget.id, reason, details);
          }
        }}
      />

      {/* Modale Comparaison Avant / Après (US51 & US52) */}
      <OfferDiffModal
        open={Boolean(diffTarget)}
        onClose={() => setDiffTarget(null)}
        request={diffTarget}
        onApprove={async (req) => {
          await approveModificationRequest(req.id);
          setDiffTarget(null);
        }}
        onRefuse={(req) => {
          setDiffTarget(null);
          setRefuseModTarget(req);
        }}
      />

      {/* Modale Refus d'une modification (US52) */}
      <RefuseOfferModal
        open={Boolean(refuseModTarget)}
        onClose={() => setRefuseModTarget(null)}
        targetTitle={refuseModTarget?.originalData.title || ''}
        companyName={refuseModTarget?.companyName || ''}
        modalTitle="Refuser la modification d’offre"
        helperText="L’offre d’origine actuellement publiée restera intacte en ligne."
        submitLabel="Refuser la modification"
        onSubmit={async (reason, details) => {
          if (refuseModTarget) {
            await refuseModificationRequest(refuseModTarget.id, reason, details);
          }
        }}
      />
    </AdminLayout>
  );
};
