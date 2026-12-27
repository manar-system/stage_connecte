import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  Layers,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useStudentWorkspace } from '@/domain';
import {
  ApplicationStatusBadge,
  Badge,
  Button,
  Card,
  EmptyState,
} from '@/presentation/components/ui';
import { ApplyOfferModal } from '@/presentation/components/modals/ApplyOfferModal';
import { StudentLayout } from '@/presentation/components/layout/StudentLayout';

export const OfferDetailPage: React.FC = () => {
  const { offerId } = useParams<{ offerId: string }>();
  const navigate = useNavigate();
  const {
    student,
    publishedOffers,
    favorites,
    toggleFavorite,
    getApplicationForOffer,
    getCompanyForOffer,
    submitApplication,
  } = useStudentWorkspace();

  const [applyOpen, setApplyOpen] = useState(false);

  const offer = publishedOffers.find((o) => o.id === offerId);

  if (!offer) {
    return (
      <StudentLayout breadcrumbCurrent="Détail de l’offre">
        <EmptyState
          icon={<Layers className="w-6 h-6" />}
          title="Offre introuvable ou indisponible"
          description="Cette offre n’est plus publiée ou a été clôturée."
          action={
            <Button variant="primary" size="sm" onClick={() => navigate('/etudiant/offres')}>
              Retour aux offres
            </Button>
          }
        />
      </StudentLayout>
    );
  }

  const company = getCompanyForOffer(offer.companyId);
  const existingApplication = getApplicationForOffer(offer.id);
  const isFav = favorites.includes(offer.id);

  return (
    <StudentLayout breadcrumbCurrent="Détail de l’offre">
      <div className="space-y-5">
        <Link
          to="/etudiant/offres"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#312E81] hover:text-[#6366F1]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour aux offres
        </Link>

        {/* En-tête de l'offre */}
        <Card padding="lg" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center border border-[#A5B4FC]/50">
                <Layers className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-[#312E81]">{offer.companyName}</span>
              {offer.companyVerified && (
                <Badge tone="tint">
                  <ShieldCheck className="w-3 h-3" /> Entreprise vérifiée
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="tint">Offre approuvée</Badge>
              <Badge tone="primary">{offer.domain}</Badge>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#312E81]">{offer.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#6366F1]" /> {offer.city} · {offer.workMode}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#6366F1]" /> {offer.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#6366F1]" /> Début : {offer.startDate}
            </span>
            <span className="font-semibold text-[#312E81]">{offer.compensation}</span>
          </div>
        </Card>

        {/* Contenu principal + Colonne droite */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card padding="lg" className="lg:col-span-8 space-y-6">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#312E81]">À propos du stage</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{offer.about}</p>
            </section>

            <section className="space-y-2.5 pt-4 border-t border-slate-100">
              <h2 className="text-base font-bold text-[#312E81]">Tes missions</h2>
              <ul className="space-y-2">
                {offer.missions.map((mission, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] mt-2 shrink-0" />
                    <span>{mission}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-2 pt-4 border-t border-slate-100">
              <h2 className="text-base font-bold text-[#312E81]">Profil recherché</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{offer.profileRequired}</p>
            </section>

            <section className="space-y-2.5 pt-4 border-t border-slate-100">
              <h2 className="text-base font-bold text-[#312E81]">Compétences demandées</h2>
              <div className="flex flex-wrap gap-2">
                {offer.skills.map((skill) => (
                  <Badge key={skill} tone="tint">
                    {skill}
                  </Badge>
                ))}
              </div>
            </section>
          </Card>

          <div className="lg:col-span-4 space-y-4">
            {/* Carte Postuler (US19 - Blocage doublon) */}
            <Card padding="lg" className="space-y-4">
              <h2 className="text-base font-bold text-[#312E81]">Postuler à cette offre</h2>

              {existingApplication ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#312E81]">
                        <CheckCircle2 className="w-4 h-4 text-[#6366F1]" />
                        Candidature déjà envoyée
                      </span>
                      <ApplicationStatusBadge status={existingApplication.status} />
                    </div>
                    <p className="text-xs text-slate-600">
                      Référence :{' '}
                      <span className="font-semibold text-[#312E81]">
                        {existingApplication.reference}
                      </span>
                      . Les candidatures en doublon sur une même offre ne sont pas autorisées.
                    </p>
                  </div>
                  <Button
                    variant="dark"
                    className="w-full"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => navigate('/etudiant/candidatures')}
                  >
                    Voir ma candidature
                  </Button>
                </div>
              ) : (
                <>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Complète ton dossier en 3 étapes. Tes informations de profil sont préremplies
                    pour un envoi rapide.
                  </p>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => setApplyOpen(true)}
                  >
                    Postuler
                  </Button>
                </>
              )}

              <Button
                variant="outline"
                size="md"
                className="w-full"
                leftIcon={<Heart className={`w-4 h-4 ${isFav ? 'fill-[#6366F1] text-[#6366F1]' : ''}`} />}
                onClick={() => toggleFavorite(offer.id)}
              >
                {isFav ? 'Dans mes favoris' : 'Ajouter aux favoris'}
              </Button>
            </Card>

            {/* Bloc À propos de l'entreprise */}
            {company && (
              <Card padding="lg" className="space-y-3">
                <h2 className="text-sm font-bold text-[#312E81]">À propos de l’entreprise</h2>
                <p className="text-xs text-slate-500 leading-relaxed">{company.description}</p>
                <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-[#6366F1]" />
                    <span>{company.sector}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#6366F1]" />
                    <span>{company.address}</span>
                  </div>
                  {company.website && (
                    <div className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-[#6366F1]" />
                      <span>{company.website}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#6366F1]" />
                    <span>{company.phone}</span>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {student && (
        <ApplyOfferModal
          open={applyOpen}
          onClose={() => setApplyOpen(false)}
          offer={offer}
          student={student}
          onSubmitApplication={submitApplication}
          onGoToApplications={() => navigate('/etudiant/candidatures')}
        />
      )}
    </StudentLayout>
  );
};
