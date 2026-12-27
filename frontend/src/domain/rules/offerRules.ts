import { Offer, OfferModificationRequest, OfferSnapshot, SaveOfferPayload } from '@/services';

export function isOfferPubliclyVisible(offer: Offer): boolean {
  return offer.status === 'approved';
}

export function isOfferOwnedByCompany(offer: Offer, companyId?: string): boolean {
  return Boolean(companyId && offer.companyId === companyId);
}

export interface OfferFormValues {
  title: string;
  domain: string;
  workMode: string;
  city: string;
  duration: string;
  startDate: string;
  compensation: string;
  about: string;
  missionsText: string;
  profileRequired: string;
  skillsText: string;
}

export function validateOfferForm(
  values: OfferFormValues,
  isDraft: boolean,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.title.trim()) errors.title = 'L’intitulé du stage est obligatoire.';
  if (!values.domain) errors.domain = 'Le domaine est obligatoire.';
  if (!values.workMode) errors.workMode = 'Le mode de travail est obligatoire.';
  if (!values.city.trim()) errors.city = 'La ville est obligatoire.';

  if (!isDraft) {
    if (!values.duration.trim()) errors.duration = 'La durée est obligatoire.';
    if (!values.startDate.trim()) errors.startDate = 'La date de début est obligatoire.';
    if (!values.about.trim()) errors.about = 'La description du stage est obligatoire.';
    if (!values.missionsText.trim()) errors.missionsText = 'Veuillez préciser au moins une mission.';
    if (!values.profileRequired.trim()) errors.profileRequired = 'Le profil recherché est obligatoire.';
  }
  return errors;
}

export function toOfferPayload(values: OfferFormValues): SaveOfferPayload {
  const missions = values.missionsText
    .split('\n')
    .map((m) => m.trim().replace(/^[-•]\s*/, ''))
    .filter(Boolean);

  const skills = values.skillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    title: values.title.trim(),
    domain: values.domain as SaveOfferPayload['domain'],
    workMode: values.workMode as SaveOfferPayload['workMode'],
    city: values.city.trim(),
    duration: values.duration.trim() || 'À définir',
    startDate: values.startDate.trim() || 'À définir',
    compensation: values.compensation.trim() || 'Gratification légale',
    about: values.about.trim(),
    missions: missions.length > 0 ? missions : ['Missions à préciser'],
    profileRequired: values.profileRequired.trim(),
    skills: skills.length > 0 ? skills : ['Adaptabilité', 'Travail en équipe'],
  };
}

export interface OfferDiffField {
  label: string;
  before: string;
  after: string;
  changed: boolean;
}

export function buildOfferModificationDiff(req: OfferModificationRequest): OfferDiffField[] {
  const fields: Array<{ key: keyof OfferSnapshot; label: string }> = [
    { key: 'title', label: 'Intitulé du stage' },
    { key: 'domain', label: 'Domaine' },
    { key: 'workMode', label: 'Mode de travail' },
    { key: 'city', label: 'Ville' },
    { key: 'duration', label: 'Durée' },
    { key: 'startDate', label: 'Date de début' },
    { key: 'compensation', label: 'Rémunération' },
    { key: 'about', label: 'À propos du stage' },
    { key: 'missions', label: 'Missions' },
    { key: 'profileRequired', label: 'Profil recherché' },
    { key: 'skills', label: 'Compétences demandées' },
  ];

  return fields.map(({ key, label }) => {
    const rawBefore = req.originalData[key];
    const rawAfter = req.proposedData[key];
    const before = Array.isArray(rawBefore) ? rawBefore.join(' · ') : String(rawBefore);
    const after = Array.isArray(rawAfter) ? rawAfter.join(' · ') : String(rawAfter);
    return {
      label,
      before,
      after,
      changed: before !== after,
    };
  });
}
