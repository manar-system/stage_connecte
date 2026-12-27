export const REFUSAL_REASON_OPTIONS = [
  'Description insuffisante',
  'Rémunération non conforme',
  'Informations incomplètes ou incohérentes',
  'Contenu inapproprié ou non conforme aux CGU',
  'Doublon d’une offre existante',
] as const;

export function validateRefusalInput(reason: string, details: string): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!reason.trim()) {
    errors.reason = 'Veuillez sélectionner un motif de refus.';
  }
  if (!details.trim() || details.trim().length < 8) {
    errors.details = 'Veuillez fournir des précisions pour le responsable RH (min. 8 caractères).';
  }
  return errors;
}
