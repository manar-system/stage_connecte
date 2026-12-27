import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Eye, Search, Trash2 } from 'lucide-react';
import { Offer } from '@/services';
import { useAdminWorkspace } from '@/domain';
import {
  Badge,
  Card,
  EmptyState,
  OfferStatusBadge,
  Tabs,
} from '@/presentation/components/ui';
import { ConfirmDeleteModal } from '@/presentation/components/modals/ConfirmDeleteModal';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

type AdminOfferTab = 'all' | 'approved' | 'pending' | 'refused' | 'closed';

export const AdminAllOffersPage: React.FC = () => {
  const navigate = useNavigate();
  const { offers, applications, deleteOfferByAdmin } = useAdminWorkspace();

  const [tab, setTab] = useState<AdminOfferTab>('all');
  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<Offer | null>(null);

  const visibleOffers = useMemo(
    () => offers.filter((o) => o.status !== 'deleted'),
    [offers],
  );

  const counts = useMemo(
    () => ({
      all: visibleOffers.length,
      approved: visibleOffers.filter((o) => o.status === 'approved').length,
      pending: visibleOffers.filter((o) => o.status === 'pending').length,
      refused: visibleOffers.filter((o) => o.status === 'refused').length,
      closed: visibleOffers.filter((o) => o.status === 'closed').length,
    }),
    [visibleOffers],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleOffers.filter((o) => {
      if (tab !== 'all' && o.status !== tab) return false;
      if (domainFilter !== 'all' && o.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) || o.companyName.toLowerCase().includes(q)
      );
    });
  }, [visibleOffers, tab, domainFilter, query]);

  const getAppsCount = (offerId: string) =>
    applications.filter((a) => a.offerId === offerId).length;

  return (
    <AdminLayout breadcrumbCurrent="Gestion des offres">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">Gestion des offres</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Toutes les offres de la plateforme, quel que soit leur statut. Suppression
            modératrice avec conservation de l’historique (US49).
          </p>
        </div>

        <Tabs<AdminOfferTab>
          variant="underline"
          activeId={tab}
          onChange={setTab}
          items={[
            { id: 'all', label: 'Toutes', count: counts.all },
            { id: 'approved', label: 'Publiées', count: counts.approved },
            { id: 'pending', label: 'En attente', count: counts.pending },
            { id: 'refused', label: 'Refusées', count: counts.refused },
            { id: 'closed', label: 'Clôturées', count: counts.closed },
          ]}
        />

        <Card padding="sm">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher une offre ou une entreprise"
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
              <option value="Gestion de projet">Gestion de projet</option>
            </select>
          </div>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title="Aucune offre correspondante"
            description="Modifie tes filtres pour afficher les offres."
          />
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-5">Offre / Entreprise</th>
                    <th className="py-3.5 px-4">Domaine</th>
                    <th className="py-3.5 px-4">Statut</th>
                    <th className="py-3.5 px-4">Candidatures</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((offer) => {
                    const count = getAppsCount(offer.id);
                    return (
                      <tr key={offer.id} className="hover:bg-[#EEF2FF]/35">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-[#312E81]">{offer.title}</div>
                          <div className="text-xs text-slate-500">
                            {offer.companyName} · {offer.city}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge tone="tint">{offer.domain}</Badge>
                        </td>
                        <td className="py-3.5 px-4">
                          <OfferStatusBadge status={offer.status} />
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-[#312E81]">
                          {count > 0 ? count : '—'}
                        </td>
                        <td className="py-3.5 px-5 text-right text-xs">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => navigate(`/admin/validation/${offer.id}`)}
                              className="inline-flex items-center gap-1 font-semibold text-[#312E81] hover:text-[#6366F1] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> Voir
                            </button>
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
          </Card>
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Retirer et supprimer cette offre ?"
        confirmLabel="Supprimer l’offre"
        offerTitle={deleteTarget?.title || ''}
        offerMeta={
          deleteTarget
            ? `${deleteTarget.companyName} · ${deleteTarget.city} · ${deleteTarget.duration}`
            : ''
        }
        applicationsCount={deleteTarget ? getAppsCount(deleteTarget.id) : 0}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteOfferByAdmin(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </AdminLayout>
  );
};
