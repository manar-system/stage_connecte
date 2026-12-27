const MONTHS_FR = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

export function formatFrenchDate(isoOrString: string): string {
  if (!isoOrString) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoOrString)) return isoOrString;
  const [year, month, day] = isoOrString.split('-').map(Number);
  const monthLabel = MONTHS_FR[month - 1] ?? '';
  return `${String(day).padStart(2, '0')} ${monthLabel} ${year}`;
}
