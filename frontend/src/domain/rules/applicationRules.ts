import { Application } from '@/services';
import { isValidEmail } from './authRules';

export function hasStudentAppliedToOffer(
  applications: Application[],
  studentId: string | undefined,
  offerId: string,
): Application | undefined {
  if (!studentId) return undefined;
  return applications.find((a) => a.studentId === studentId && a.offerId === offerId);
}

export interface ApplyStep1Values {
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentAddress: string;
  studentUniversity: string;
  studentSpecialty: string;
  studentLevel: string;
}

export function validateApplyStep1(values: ApplyStep1Values): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.studentName.trim()) errors.studentName = 'Le nom et prénom sont obligatoires.';
  if (!values.studentEmail.trim() || !isValidEmail(values.studentEmail)) {
    errors.studentEmail = 'Adresse e-mail valide obligatoire.';
  }
  if (!values.studentPhone.trim()) errors.studentPhone = 'Le numéro de téléphone est obligatoire.';
  if (!values.studentAddress.trim()) errors.studentAddress = 'L’adresse est obligatoire.';
  if (!values.studentUniversity.trim()) errors.studentUniversity = 'L’établissement est obligatoire.';
  if (!values.studentSpecialty.trim()) errors.studentSpecialty = 'La formation est obligatoire.';
  if (!values.studentLevel) errors.studentLevel = 'Le niveau d’études est obligatoire.';
  return errors;
}

export interface ApplyStep2Values {
  cvFileName: string;
  cvIsPdf: boolean;
  motivationMessage: string;
}

export function validateApplyStep2(values: ApplyStep2Values): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.cvFileName) {
    errors.cvFileName = 'Le CV au format PDF est obligatoire.';
  } else if (!values.cvIsPdf) {
    errors.cvFileName = 'Format non valide : seuls les fichiers PDF sont acceptés.';
  }
  if (!values.motivationMessage.trim() || values.motivationMessage.trim().length < 15) {
    errors.motivationMessage =
      'Le message de motivation est obligatoire (au moins 15 caractères).';
  }
  return errors;
}
