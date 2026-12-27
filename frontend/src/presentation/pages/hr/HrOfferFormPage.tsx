import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Info,
  Save,
  ShieldCheck,
} from 'lucide-react';
import {
  OfferFormValues,
  toOfferPayload,
  useHrWorkspace,
  validateOfferForm,
} from '@/domain';
import {
  Button,
  Card,
  ErrorBanner,
  Input,
  Select,
  Textarea,
} from '@/presentation/components/ui';
import { HrLayout } from '@/presentation/components/layout/HrLayout';

const EMPTY_FORM: OfferFormValues = {
  title: '',
  domain: '',
  workMode: '',
  city: '',
  duration: '',
  startDate: '',
  compensation: '',
  about: '',
  missionsText: '',
  profileRequired: '',
  skillsText: '',
};

export const HrOfferFormPage: React.FC = () => {
  const { offerId } = useParams<{ offerId: string }>();
  const navigate = useNavigate();
  const { companyOffers, createOffer, updateOffer } = useHrWorkspace();

  const existingOffer = offerId ? companyOffers.find((o) => o.id === offerId) : undefined;
  const isEditing = Boolean(existingOffer);
  const isModifyingPublished = existingOffer?.status === 'approved';

  const [values, setValues] = useState<OfferFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existingOffer) {
      setValues({
        title: existingOffer.title,
        domain: existingOffer.domain,
        workMode: existingOffer.workMode,
        city: existingOffer.city,
        duration: existingOffer.duration,
        startDate: existingOffer.startDate,
        compensation: existingOffer.compensation,
        about: existingOffer.about,
        missionsText: existingOffer.missions.join('\n'),
        profileRequired: existingOffer.profileRequired,
        skillsText: existingOffer.skills.join(', '),
      });
    }
  }, [existingOffer]);

  const handleSave = async (asDraft: boolean) => {
    const val = validateOfferForm(values, asDraft);
    setErrors(val);
    if (Object.keys(val).length > 0) return;

    setSubmitting(true);
    try {
      const payload = toOfferPayload(values);
      if (existingOffer) {
        await updateOffer(existingOffer, payload, !asDraft);
      } else {
        await createOffer(payload, asDraft);
      }
      navigate('/rh/offres');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <HrLayout breadcrumbCurrent={isEditing ? 'Modifier une offre' : 'Publier une offre'}>
      <div className="space-y-5">
        <Link
          to="/rh/offres"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#312E81] hover:text-[#6366F1]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour à mes offres
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#312E81]">
              {isEditing
                ? `Modifier : ${existingOffer?.title}`
                : 'Publier une offre'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Renseigne les informations du stage. L’offre est vérifiée avant publication.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {!isModifyingPublished && (
              <Button
                variant="outline"
                size="md"
                loading={submitting}
                leftIcon={<Save className="w-4 h-4" />}
                onClick={() => handleSave(true)}
              >
                Enregistrer le brouillon
              </Button>
            )}
            <Button
              variant="primary"
              size="md"
              loading={submitting}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => handleSave(false)}
            >
              {isModifyingPublished
                ? 'Soumettre la modification'
                : existingOffer?.status === 'refused'
                  ? 'Corriger et resoumettre'
                  : 'Soumettre pour validation'}
            </Button>
          </div>
        </div>

        {/* Motif de refus si on corrige une offre refusée */}
        {existingOffer?.status === 'refused' && existingOffer.refusalDetails && (
          <ErrorBanner
            variant="error"
            title={`Motif du refus communiqué par l’administrateur (${existingOffer.refusalReason})`}
            message={existingOffer.refusalDetails}
          />
        )}

        {/* Info si on modifie une offre déjà publiée (US51 / US52) */}
        {isModifyingPublished && (
          <ErrorBanner
            variant="info"
            title="Modification d’une offre publiée (US51 / US52)"
            message="Cette offre est actuellement en ligne. Tes changements seront soumis comme demande de modification à l’administrateur : la version publiée actuelle reste intacte jusqu’à son acceptation."
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card padding="lg" className="lg:col-span-8 space-y-5">
            <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 p-3.5 flex items-start gap-2.5 text-xs text-[#312E81]">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#6366F1]" />
              <div>
                <div className="font-bold">Validation obligatoire</div>
                <div className="text-slate-600 mt-0.5">
                  Les offres ne sont pas publiées directement : l’administrateur doit les approuver
                  avant qu’elles ne soient visibles par les étudiants.
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Input
                label="Intitulé du stage"
                requiredMark
                placeholder="Ex. Stage Product Designer"
                value={values.title}
                onChange={(e) => setValues({ ...values, title: e.target.value })}
                error={errors.title}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Domaine"
                  requiredMark
                  value={values.domain}
                  onChange={(e) => setValues({ ...values, domain: e.target.value })}
                  error={errors.domain}
                >
                  <option value="">Sélectionner</option>
                  <option value="Design">Design</option>
                  <option value="Data">Data</option>
                  <option value="Tech">Tech</option>
                  <option value="Marketing">Marketing</option>
                  <option value="RH">RH</option>
                  <option value="Gestion de projet">Gestion de projet</option>
                  <option value="Commerce">Commerce</option>
                </Select>

                <Select
                  label="Mode de travail"
                  requiredMark
                  value={values.workMode}
                  onChange={(e) => setValues({ ...values, workMode: e.target.value })}
                  error={errors.workMode}
                >
                  <option value="">Sélectionner</option>
                  <option value="Hybride">Hybride</option>
                  <option value="Sur site">Sur site</option>
                  <option value="Télétravail">Télétravail</option>
                </Select>

                <Input
                  label="Ville"
                  requiredMark
                  placeholder="Ex. Paris"
                  value={values.city}
                  onChange={(e) => setValues({ ...values, city: e.target.value })}
                  error={errors.city}
                />

                <Input
                  label="Durée"
                  requiredMark
                  placeholder="Ex. 6 mois"
                  value={values.duration}
                  onChange={(e) => setValues({ ...values, duration: e.target.value })}
                  error={errors.duration}
                />

                <Input
                  label="Date de début"
                  requiredMark
                  placeholder="Ex. Février 2027 ou 01/03/2027"
                  value={values.startDate}
                  onChange={(e) => setValues({ ...values, startDate: e.target.value })}
                  error={errors.startDate}
                />

                <Input
                  label="Rémunération"
                  placeholder="Ex. 950 € / mois"
                  value={values.compensation}
                  onChange={(e) => setValues({ ...values, compensation: e.target.value })}
                />
              </div>

              <Textarea
                label="Description et contexte du stage"
                requiredMark
                rows={3}
                placeholder="Décris le contexte de l’équipe, le produit et les objectifs du stage…"
                value={values.about}
                onChange={(e) => setValues({ ...values, about: e.target.value })}
                error={errors.about}
              />

              <Textarea
                label="Missions principales (une mission par ligne)"
                requiredMark
                rows={4}
                placeholder={'Mener des entretiens utilisateurs\nCréer des prototypes interactifs dans Figma\nDocumenter les décisions'}
                value={values.missionsText}
                onChange={(e) => setValues({ ...values, missionsText: e.target.value })}
                error={errors.missionsText}
              />

              <Textarea
                label="Profil recherché"
                requiredMark
                rows={3}
                placeholder="Indique les formations ou expériences attendues…"
                value={values.profileRequired}
                onChange={(e) => setValues({ ...values, profileRequired: e.target.value })}
                error={errors.profileRequired}
              />

              <Input
                label="Compétences demandées (séparées par des virgules)"
                placeholder="Ex. Figma, Recherche utilisateur, Prototypage"
                value={values.skillsText}
                onChange={(e) => setValues({ ...values, skillsText: e.target.value })}
              />
            </div>

            {Object.keys(errors).length > 0 && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Certains champs obligatoires doivent être complétés avant soumission.</span>
              </div>
            )}
          </Card>

          <Card padding="lg" className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[#6366F1]" />
              <h2 className="text-sm font-bold text-[#312E81]">Comment ça marche ?</h2>
            </div>

            <ol className="space-y-3 text-xs">
              {[
                {
                  n: '1',
                  title: 'Tu soumets ton offre',
                  desc: 'Elle est enregistrée en attente de validation.',
                },
                {
                  n: '2',
                  title: 'L’administrateur la vérifie',
                  desc: 'Il contrôle sa conformité et l’approuve ou la refuse avec un motif.',
                },
                {
                  n: '3',
                  title: 'Décision notifiée',
                  desc: 'Approuvée : elle est publiée. Refusée : tu peux la corriger et la resoumettre.',
                },
                {
                  n: '4',
                  title: 'Visible par les étudiants',
                  desc: 'Seules les offres approuvées apparaissent dans le catalogue étudiant.',
                },
              ].map((item) => (
                <li key={item.n} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EEF2FF] text-[#312E81] font-bold flex items-center justify-center shrink-0 text-[11px] border border-[#A5B4FC]/60">
                    {item.n}
                  </span>
                  <div>
                    <div className="font-bold text-[#312E81]">{item.title}</div>
                    <div className="text-slate-500 mt-0.5 leading-relaxed">{item.desc}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </HrLayout>
  );
};
