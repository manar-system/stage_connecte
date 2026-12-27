import { UserRole } from '@/services';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export interface PasswordStrength {
  minLength: boolean;
  hasUppercaseAndLowercase: boolean;
  hasDigit: boolean;
  isValid: boolean;
}

export function checkPasswordStrength(password: string): PasswordStrength {
  const minLength = password.length >= 8;
  const hasUppercaseAndLowercase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  return {
    minLength,
    hasUppercaseAndLowercase,
    hasDigit,
    isValid: minLength && hasUppercaseAndLowercase && hasDigit,
  };
}

export function getHomeRouteForRole(role: UserRole): string {
  switch (role) {
    case 'student':
      return '/etudiant/tableau-de-bord';
    case 'hr':
      return '/rh/tableau-de-bord';
    case 'admin':
      return '/admin/tableau-de-bord';
  }
}

export interface StudentRegFormValues {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  university: string;
  specialty: string;
  studyLevel: string;
  acceptTerms: boolean;
}

export function validateStudentRegistration(
  values: StudentRegFormValues,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.fullName.trim()) errors.fullName = 'Le nom et prénom sont obligatoires.';
  if (!values.phone.trim()) errors.phone = 'Le numéro de téléphone est obligatoire.';
  if (!values.email.trim()) {
    errors.email = 'L’adresse e-mail est obligatoire.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Format d’adresse e-mail invalide.';
  }
  if (!values.password) {
    errors.password = 'Le mot de passe est obligatoire.';
  } else if (values.password.length < 8) {
    errors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Les mots de passe ne correspondent pas.';
  }
  if (!values.university.trim()) errors.university = 'L’établissement universitaire est obligatoire.';
  if (!values.specialty.trim()) errors.specialty = 'La spécialité est obligatoire.';
  if (!values.studyLevel) errors.studyLevel = 'Le niveau d’études est obligatoire.';
  if (!values.acceptTerms) errors.acceptTerms = 'Vous devez accepter les conditions d’utilisation.';
  return errors;
}

export interface HrRegFormValues {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  sector: string;
  website: string;
  password: string;
  confirmPassword: string;
  proofDocumentName: string;
  acceptTerms: boolean;
}

export function validateHrRegistration(values: HrRegFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.fullName.trim()) errors.fullName = 'Le nom et prénom du responsable sont obligatoires.';
  if (!values.companyName.trim()) errors.companyName = 'Le nom de l’entreprise est obligatoire.';
  if (!values.email.trim()) {
    errors.email = 'L’adresse e-mail professionnelle est obligatoire.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Format d’adresse e-mail invalide.';
  }
  if (!values.phone.trim()) errors.phone = 'Le numéro de téléphone est obligatoire.';
  if (!values.address.trim()) errors.address = 'L’adresse de l’entreprise est obligatoire.';
  if (!values.sector) errors.sector = 'Le secteur d’activité est obligatoire.';
  if (!values.password) {
    errors.password = 'Le mot de passe est obligatoire.';
  } else if (values.password.length < 8) {
    errors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Les mots de passe ne correspondent pas.';
  }
  if (!values.proofDocumentName) {
    errors.proofDocumentName = 'Le justificatif de l’entreprise est obligatoire.';
  }
  if (!values.acceptTerms) errors.acceptTerms = 'Vous devez accepter les conditions d’utilisation.';
  return errors;
}
