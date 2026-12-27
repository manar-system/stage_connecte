import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  FileText,
  GraduationCap,
  Info,
  Mail,
  Phone,
  Users,
  X,
} from 'lucide-react';
import { formatFrenchDate, useHrWorkspace } from '@/domain';
import {
  ApplicationStatusBadge,
  Button,
  Card,
  EmptyState,
  Modal,
  Tabs,
} from '@/presentation/components/ui';
import { HrLayout } from '@/presentation/components/layout/HrLayout';

type AppTab = 'all' | 'pending' | 'in_review' | 'accepted' | 'refused';

export const HrApplicationsPage: React.FC = () => {
  const { companyOffers, companyApplications, updateApplicationStatusByHr } =
    useHrWorkspace();

  const [tab, setTab] = useState<AppTab>('all');
  const [offerFilter, setOfferFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    companyApplications[0]?.id ?? null,
  );
  const [cvModalOpen, setCvModalOpen] = useState(false);

  const counts = useMemo(() => {
    return {
      all: companyApplications.length,
      pending: companyApplications.filter((a) => a.status === 'pending').length,
      in_review: companyApplications.filter((a) => a.status === 'in_review').length,
      accepted: companyApplications.filter((a) => a.status === 'accepted').length,
      refused: companyApplications.filter((a) => a.status === 'refused').length,
    };
  }, [companyApplications]);

  const filtered = useMemo(() => {
    return companyApplications.filter((app) => {
      if (tab !== 'all' && app.status !== tab) return false;
      if (offerFilter !== 'all' && app.offerId !== offerFilter) return false;
      return true;
    });
  }, [companyApplications, tab, offerFilter]);

  const selectedApp =
    filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null;

  return (
    <HrLayout breadcrumbCurrent="Candidatures reçues">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#312E81]">Candidatures reçues</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Examine les profils reçus pour les offres approuvées de ton entreprise et prends
              une décision.
            </p>
          </div>

          <select
            value={offerFilter}
            onChange={(e) => setOfferFilter(e.target.value)}
            aria-label="Filtrer par offre"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#312E81] focus:outline-none focus:ring-2 focus:ring-[#A5B4FC]"
          >
            <option value="all">Toutes les offres de l’entreprise</option>
            {companyOffers.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
        </div>

        <Tabs<AppTab>
          variant="underline"
          activeId={tab}
          onChange={setTab}
          items={[
            { id: 'all', label: 'Toutes', count: counts.all },
            { id: 'pending', label: 'Nouvelles (En attente)', count: counts.pending },
            { id: 'in_review', label: 'En cours', count: counts.in_review },
            { id: 'accepted', label: 'Acceptées', count: counts.accepted },
            { id: 'refused', label: 'Refusées', count: counts.refused },
          ]}
        />

        <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 px-4 py-3 flex items-start gap-2.5 text-xs text-[#312E81]">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#6366F1]" />
          <div>
            <span className="font-bold">Isolation par entreprise : </span>
            Seules les candidatures adressées aux offres approuvées de votre entreprise sont
            affichées ici.
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6" />}
            title="Aucune candidature correspondante"
            description="Aucune candidature ne correspond aux filtres sélectionnés pour le moment."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Liste gauche fidèle à la capture page 6 */}
            <Card padding="md" className="lg:col-span-6 space-y-3">
              <div>
                <div className="text-sm font-bold text-[#312E81]">
                  {filtered.length} candidature{filtered.length > 1 ? 's' : ''}
                </div>
                <div className="text-xs text-slate-400">
                  Clique sur un candidat pour examiner son dossier
                </div>
              </div>

              <div className="space-y-2.5">
                {filtered.map((app) => {
                  const isSelected = selectedApp?.id === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setSelectedId(app.id)}
                      className={`w-full text-left rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#EEF2FF] border-[#6366F1]'
                          : 'bg-white border-slate-200 hover:border-[#A5B4FC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#312E81] truncate">
                          {app.studentName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          {app.offerTitleSnapshot} · {formatFrenchDate(app.submittedAt)}
                        </div>
                      </div>
                      <ApplicationStatusBadge status={app.status} hrView />
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Panneau détail droite fidèle à la capture page 6 (US28, US29, US30) */}
            {selectedApp && (
              <Card padding="lg" className="lg:col-span-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#312E81]">
                      {selectedApp.studentName}
                    </h2>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {selectedApp.studentSpecialty} · {selectedApp.studentLevel}
                    </p>
                  </div>
                  <ApplicationStatusBadge status={selectedApp.status} hrView />
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2 text-xs">
                  <div className="font-bold text-[#312E81]">
                    Offre concernée : {selectedApp.offerTitleSnapshot}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-[#6366F1]" />
                      {selectedApp.studentUniversity}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#6366F1]" />
                      {selectedApp.studentEmail}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#6366F1]" />
                      {selectedApp.studentPhone}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Message de motivation
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {selectedApp.motivationMessage}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<FileText className="w-4 h-4 text-[#6366F1]" />}
                    onClick={() => setCvModalOpen(true)}
                  >
                    Consulter le CV ({selectedApp.cvFileName})
                  </Button>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                  {selectedApp.status === 'pending' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Clock className="w-3.5 h-3.5" />}
                      onClick={() =>
                        updateApplicationStatusByHr(selectedApp.id, 'in_review')
                      }
                    >
                      Marquer « En cours »
                    </Button>
                  )}

                  <div className="flex items-center gap-2.5 ml-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={selectedApp.status === 'refused'}
                      leftIcon={<X className="w-3.5 h-3.5" />}
                      onClick={() => updateApplicationStatusByHr(selectedApp.id, 'refused')}
                    >
                      Refuser
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={selectedApp.status === 'accepted'}
                      leftIcon={<Check className="w-3.5 h-3.5" />}
                      onClick={() => updateApplicationStatusByHr(selectedApp.id, 'accepted')}
                    >
                      Accepter
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Modale aperçu CV PDF simulé */}
      <Modal
        open={cvModalOpen}
        onClose={() => setCvModalOpen(false)}
        title={`CV — ${selectedApp?.studentName}`}
        subtitle={`${selectedApp?.cvFileName} · ${selectedApp?.cvFileSizeLabel}`}
        maxWidthClass="max-w-lg"
      >
        {selectedApp && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#A5B4FC]/60 bg-[#EEF2FF]/50 p-5 space-y-3">
              <div className="border-b border-[#A5B4FC]/40 pb-3">
                <div className="text-base font-extrabold text-[#312E81]">
                  {selectedApp.studentName}
                </div>
                <div className="text-[#6366F1] font-semibold">
                  {selectedApp.studentSpecialty} ({selectedApp.studentLevel})
                </div>
                <div className="text-slate-500 mt-1">
                  {selectedApp.studentEmail} · {selectedApp.studentPhone} ·{' '}
                  {selectedApp.studentAddress}
                </div>
              </div>
              <div>
                <div className="font-bold text-[#312E81] uppercase text-[10px] tracking-wider">
                  Formation
                </div>
                <div className="text-slate-700 mt-1">
                  {selectedApp.studentUniversity} — {selectedApp.studentSpecialty}
                </div>
              </div>
              <div>
                <div className="font-bold text-[#312E81] uppercase text-[10px] tracking-wider">
                  Note de candidature
                </div>
                <div className="text-slate-600 mt-1 leading-relaxed">
                  {selectedApp.motivationMessage}
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setCvModalOpen(false)}>
                Fermer l’aperçu
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </HrLayout>
  );
};
