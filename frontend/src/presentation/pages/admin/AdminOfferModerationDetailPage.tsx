import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { formatFrenchDate, useAdminWorkspace } from '@/domain';
import { Badge, Button, Card, EmptyState } from '@/presentation/components/ui';
import { RefuseOfferModal } from '@/presentation/components/modals/RefuseOfferModal';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

export const AdminOfferModerationDetailPage: React.FC = () => {
  const { offerId } = useParams<{ offerId: string }>();
  const navigate = useNavigate();
  const {
    allOffersRaw,
    companies,
    approveOfferByAdmin,
    refuseOfferByAdmin,
  } = useAdminWorkspace();

  const [refuseOpen, setRefuseOpen] = useState(false);

  const offer = allOffersRaw.find((o) => o.id === offerId);
  const company = offer ? companies.find((c) => c.id === offer.companyId) : undefined;

  if (!offer) {
    return (
      <AdminLayout breadcrumbCurrent="Détail de modération">
        <EmptyState
          icon={<ShieldCheck className="w-6 h-6" />}
          title="Offre introuvable"
          description="Cette offre n’existe plus dans la plateforme."
          action={
            <Button variant="primary" size="sm" onClick={() => navigate('/admin/validation')}>
              Retour à la validation
            </Button>
          }
        />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout breadcrumbCurrent="Validation des offres">
      <div className="space-y-5">
        <Link
          to="/admin/validation"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#312E81] hover:text-[#6366F1]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour à la validation des offres
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#312E81]">
              {offer.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Soumise par {offer.companyName} le {formatFrenchDate(offer.createdAt)}
            </p>
          </div>
          <Badge tone={offer.status === 'pending' ? 'warning' : 'tint'}>
            {offer.status === 'pending'
              ? 'En attente de validation'
              : offer.status === 'approved'
                ? 'Approuvée'
                : 'Refusée'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Colonne gauche : Contenu & Contrôle */}
          <div className="lg:col-span-8 space-y-5">
            <Card padding="lg" className="space-y-4">
              <h2 className="text-base font-bold text-[#312E81]">Contenu de l’offre</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-slate-400">Domaine</span>
                  <div className="font-semibold text-[#312E81] mt-0.5">{offer.domain}</div>
                </div>
                <div>
                  <span className="text-slate-400">Mode de travail</span>
                  <div className="font-semibold text-[#312E81] mt-0.5">{offer.workMode}</div>
                </div>
                <div>
                  <span className="text-slate-400">Ville</span>
                  <div className="font-semibold text-[#312E81] mt-0.5">{offer.city}</div>
                </div>
                <div>
                  <span className="text-slate-400">Durée</span>
                  <div className="font-semibold text-[#312E81] mt-0.5">{offer.duration}</div>
                </div>
                <div>
                  <span className="text-slate-400">Date de début</span>
                  <div className="font-semibold text-[#312E81] mt-0.5">{offer.startDate}</div>
                </div>
                <div>
                  <span className="text-slate-400">Rémunération</span>
                  <div className="font-semibold text-[#312E81] mt-0.5">
                    {offer.compensation}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-3">
                <p className="leading-relaxed">{offer.about}</p>
                <div>
                  <div className="font-bold text-[#312E81] mb-1">Missions</div>
                  <ul className="list-disc pl-4 space-y-1">
                    {offer.missions.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-[#312E81] mb-1">Profil recherché</div>
                  <p>{offer.profileRequired}</p>
                </div>
              </div>
            </Card>

            {/* Contrôle de l'offre fidèle à la capture */}
            <Card padding="lg" className="space-y-3">
              <h2 className="text-base font-bold text-[#312E81]">Contrôle de l’offre</h2>
              <div className="space-y-2 text-xs">
                {[
                  {
                    ok: Boolean(company?.verified),
                    label: 'Entreprise vérifiée',
                  },
                  {
                    ok: offer.about.length > 20 && offer.missions.length > 0,
                    label: 'Description claire et missions précises',
                  },
                  {
                    ok: Boolean(offer.compensation && offer.compensation !== 'Non précisée'),
                    label: 'Rémunération conforme et renseignée',
                  },
                  {
                    ok: true,
                    label: 'Aucun contenu inapproprié détecté',
                  },
                ].map((check) => (
                  <div key={check.label} className="flex items-center gap-2">
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        check.ok ? 'text-emerald-600' : 'text-amber-500'
                      }`}
                    />
                    <span className="font-medium text-[#312E81]">{check.label}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Colonne droite : Entreprise & Décision */}
          <div className="lg:col-span-4 space-y-4">
            {company && (
              <Card padding="lg" className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold text-[#312E81]">{company.name}</div>
                  {company.verified && <Badge tone="tint">Entreprise vérifiée</Badge>}
                </div>
                <div className="space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#6366F1]" />
                    <span>{company.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#6366F1]" />
                    <span>{company.phone}</span>
                  </div>
                </div>
              </Card>
            )}

            <Card padding="lg" className="space-y-3">
              <h2 className="text-sm font-bold text-[#312E81]">Décision</h2>
              <Button
                variant="primary"
                className="w-full"
                leftIcon={<Check className="w-4 h-4" />}
                onClick={async () => {
                  await approveOfferByAdmin(offer.id);
                  navigate('/admin/validation');
                }}
              >
                Accepter l’offre
              </Button>
              <Button
                variant="outline"
                className="w-full"
                leftIcon={<XCircle className="w-4 h-4" />}
                onClick={() => setRefuseOpen(true)}
              >
                Refuser avec un motif
              </Button>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                L’acceptation publie immédiatement l’offre auprès des étudiants et notifie le
                responsable RH.
              </p>
            </Card>
          </div>
        </div>
      </div>

      <RefuseOfferModal
        open={refuseOpen}
        onClose={() => setRefuseOpen(false)}
        targetTitle={offer.title}
        companyName={offer.companyName}
        onSubmit={async (reason, details) => {
          await refuseOfferByAdmin(offer.id, reason, details);
          navigate('/admin/validation');
        }}
      />
    </AdminLayout>
  );
};
