import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  GraduationCap,
  Info,
  Upload,
} from 'lucide-react';
import {
  useAuth,
  validateHrRegistration,
  validateStudentRegistration,
} from '@/domain';
import { Button, ErrorBanner, Input, Select } from '@/presentation/components/ui';
import { AuthLayout } from '@/presentation/components/layout/AuthLayout';

type AccountChoice = 'student' | 'hr';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { registerStudent, registerHr, isLoading } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [accountType, setAccountType] = useState<AccountChoice>('student');
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Formulaire Étudiant (US01)
  const [stuForm, setStuForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    university: '',
    specialty: '',
    studyLevel: '',
    acceptTerms: false,
  });

  // Formulaire Responsable RH (US02)
  const [hrForm, setHrForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    address: '',
    sector: '',
    website: '',
    password: '',
    confirmPassword: '',
    proofDocumentName: '',
    acceptTerms: false,
  });

  const proofRef = useRef<HTMLInputElement>(null);

  const handleSubmitStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const val = validateStudentRegistration(stuForm);
    setErrors(val);
    if (Object.keys(val).length > 0) return;

    try {
      await registerStudent({
        fullName: stuForm.fullName,
        phone: stuForm.phone,
        email: stuForm.email,
        password: stuForm.password,
        university: stuForm.university,
        specialty: stuForm.specialty,
        studyLevel: stuForm.studyLevel,
      });
      setStep(3);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Erreur lors de la création du compte.');
    }
  };

  const handleSubmitHr = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const val = validateHrRegistration(hrForm);
    setErrors(val);
    if (Object.keys(val).length > 0) return;

    try {
      await registerHr({
        fullName: hrForm.fullName,
        companyName: hrForm.companyName,
        email: hrForm.email,
        phone: hrForm.phone,
        address: hrForm.address,
        sector: hrForm.sector,
        website: hrForm.website,
        password: hrForm.password,
        proofDocumentName: hrForm.proofDocumentName,
      });
      setStep(3);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Erreur lors de la création du compte.');
    }
  };

  return (
    <AuthLayout>
      {/* Confirmation création de compte */}
      {step === 3 && (
        <div className="space-y-5 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#312E81]">Demande d’inscription envoyée !</h2>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
              {accountType === 'student'
                ? `Bienvenue ${stuForm.fullName}. Ta demande d’inscription (${stuForm.email}) a bien été enregistrée. Un administrateur doit activer ton compte avant ta première connexion.`
                : `Bienvenue ${hrForm.fullName}. Le compte entreprise ${hrForm.companyName} (${hrForm.email}) a bien été enregistré. Un administrateur doit l’activer avant que tu puisses te connecter et publier des offres.`}
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={() => navigate('/connexion')}
          >
            Aller à la connexion
          </Button>
        </div>
      )}

      {/* Étape 1 & 2 */}
      {step !== 3 && (
        <div className="space-y-6">
          {/* Stepper */}
          <div className="flex items-center gap-3 text-xs">
            {step === 2 && (
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setErrors({});
                  setServerError(null);
                }}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-[#312E81] font-medium mr-2 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Changer de type
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  step === 1 ? 'bg-[#6366F1] text-white' : 'bg-[#312E81] text-white'
                }`}
              >
                {step > 1 ? <Check className="w-3 h-3" /> : '1'}
              </span>
              <span className={step === 1 ? 'font-bold text-[#312E81]' : 'text-slate-400'}>
                Type de compte
              </span>
            </div>
            <div className="w-8 h-px bg-slate-200" />
            <div className="flex items-center gap-1.5">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  step === 2
                    ? 'bg-[#6366F1] text-white'
                    : 'bg-[#EEF2FF] text-[#312E81] border border-[#A5B4FC]'
                }`}
              >
                2
              </span>
              <span className={step === 2 ? 'font-bold text-[#312E81]' : 'text-slate-400'}>
                Informations
              </span>
            </div>
          </div>

          {step === 1 && (
            <>
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#312E81]">
                  Créer un compte
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Choisis ton profil pour commencer sur Stage-Connect.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    id: 'student' as const,
                    title: 'Étudiant',
                    desc: 'Recherche des stages, postule aux offres et suis tes candidatures.',
                    icon: <GraduationCap className="w-5 h-5" />,
                  },
                  {
                    id: 'hr' as const,
                    title: 'Responsable RH (Entreprise)',
                    desc: 'Publie des offres de stage et gère les candidatures reçues.',
                    icon: <Building2 className="w-5 h-5" />,
                  },
                ].map((opt) => {
                  const selected = accountType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAccountType(opt.id)}
                      className={`w-full rounded-2xl border p-4 text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${
                        selected
                          ? 'border-[#6366F1] bg-[#EEF2FF]/60 ring-2 ring-[#A5B4FC]/40'
                          : 'border-slate-200 hover:border-[#A5B4FC]'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center shrink-0 border border-[#A5B4FC]/50">
                          {opt.icon}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#312E81]">{opt.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? 'border-[#6366F1]' : 'border-slate-300'
                        }`}
                      >
                        {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#6366F1]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => setStep(2)}
              >
                Continuer
              </Button>

              <p className="text-center text-xs text-slate-500">
                Tu as déjà un compte ?{' '}
                <Link to="/connexion" className="font-semibold text-[#6366F1] hover:underline">
                  Se connecter
                </Link>
              </p>
            </>
          )}

          {step === 2 && accountType === 'student' && (
            <>
              <div>
                <h2 className="text-2xl font-extrabold text-[#312E81]">Inscription étudiant</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Renseigne tes informations académiques pour accéder aux offres de stage.
                </p>
              </div>

              {serverError && <ErrorBanner message={serverError} variant="error" />}

              <form onSubmit={handleSubmitStudent} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Input
                    label="Nom et prénom"
                    requiredMark
                    placeholder="Ex. Inès Simon"
                    value={stuForm.fullName}
                    onChange={(e) => setStuForm({ ...stuForm, fullName: e.target.value })}
                    error={errors.fullName}
                  />
                  <Input
                    label="Téléphone"
                    requiredMark
                    placeholder="06 12 34 56 78"
                    value={stuForm.phone}
                    onChange={(e) => setStuForm({ ...stuForm, phone: e.target.value })}
                    error={errors.phone}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label="Adresse e-mail"
                      requiredMark
                      type="email"
                      placeholder="prenom.nom@universite.fr"
                      value={stuForm.email}
                      onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })}
                      error={errors.email}
                    />
                  </div>
                  <Input
                    label="Mot de passe"
                    requiredMark
                    type="password"
                    placeholder="8 caractères minimum"
                    value={stuForm.password}
                    onChange={(e) => setStuForm({ ...stuForm, password: e.target.value })}
                    error={errors.password}
                  />
                  <Input
                    label="Confirmation du mot de passe"
                    requiredMark
                    type="password"
                    placeholder="Répète ton mot de passe"
                    value={stuForm.confirmPassword}
                    onChange={(e) => setStuForm({ ...stuForm, confirmPassword: e.target.value })}
                    error={errors.confirmPassword}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label="Établissement universitaire"
                      requiredMark
                      placeholder="Ex. Université Lumière Lyon 2"
                      value={stuForm.university}
                      onChange={(e) => setStuForm({ ...stuForm, university: e.target.value })}
                      error={errors.university}
                    />
                  </div>
                  <Input
                    label="Spécialité"
                    requiredMark
                    placeholder="Ex. Design d’interaction, Data…"
                    value={stuForm.specialty}
                    onChange={(e) => setStuForm({ ...stuForm, specialty: e.target.value })}
                    error={errors.specialty}
                  />
                  <Select
                    label="Niveau d'études"
                    requiredMark
                    value={stuForm.studyLevel}
                    onChange={(e) => setStuForm({ ...stuForm, studyLevel: e.target.value })}
                    error={errors.studyLevel}
                  >
                    <option value="">Sélectionner</option>
                    <option value="Licence 3">Licence 3</option>
                    <option value="Bac+3">Bac+3 / BUT</option>
                    <option value="Master 1">Master 1</option>
                    <option value="Master 2">Master 2</option>
                    <option value="École d'ingénieur">École d’ingénieur</option>
                  </Select>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={stuForm.acceptTerms}
                    onChange={(e) => setStuForm({ ...stuForm, acceptTerms: e.target.checked })}
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-[#6366F1]"
                  />
                  <span>J’accepte les conditions d’utilisation et la politique de confidentialité.</span>
                </label>
                {errors.acceptTerms && (
                  <p className="text-xs font-medium text-red-600">{errors.acceptTerms}</p>
                )}

                <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 p-3 flex items-start gap-2.5 text-xs text-[#312E81]">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#6366F1]" />
                  <div>
                    <span className="font-bold">Validation du compte : </span>
                    Ton profil sera immédiatement enregistré et contrôlé par l’administration.
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isLoading}
                  className="w-full"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Créer mon compte
                </Button>
              </form>
            </>
          )}

          {step === 2 && accountType === 'hr' && (
            <>
              <div>
                <h2 className="text-2xl font-extrabold text-[#312E81]">
                  Inscription responsable RH
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Renseigne les informations de ton entreprise pour publier tes offres de stage.
                </p>
              </div>

              {serverError && <ErrorBanner message={serverError} variant="error" />}

              <form onSubmit={handleSubmitHr} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Input
                    label="Nom et prénom du responsable"
                    requiredMark
                    placeholder="Ex. Maëlle Durand"
                    value={hrForm.fullName}
                    onChange={(e) => setHrForm({ ...hrForm, fullName: e.target.value })}
                    error={errors.fullName}
                  />
                  <Input
                    label="Nom de l'entreprise"
                    requiredMark
                    placeholder="Ex. Studio Noroît"
                    value={hrForm.companyName}
                    onChange={(e) => setHrForm({ ...hrForm, companyName: e.target.value })}
                    error={errors.companyName}
                  />
                  <Input
                    label="Adresse e-mail professionnelle"
                    requiredMark
                    type="email"
                    placeholder="rh@entreprise.fr"
                    value={hrForm.email}
                    onChange={(e) => setHrForm({ ...hrForm, email: e.target.value })}
                    error={errors.email}
                  />
                  <Input
                    label="Téléphone"
                    requiredMark
                    placeholder="01 44 55 12 34"
                    value={hrForm.phone}
                    onChange={(e) => setHrForm({ ...hrForm, phone: e.target.value })}
                    error={errors.phone}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label="Adresse de l'entreprise"
                      requiredMark
                      placeholder="18 rue des Archives, 75004 Paris"
                      value={hrForm.address}
                      onChange={(e) => setHrForm({ ...hrForm, address: e.target.value })}
                      error={errors.address}
                    />
                  </div>
                  <Select
                    label="Secteur d'activité"
                    requiredMark
                    value={hrForm.sector}
                    onChange={(e) => setHrForm({ ...hrForm, sector: e.target.value })}
                    error={errors.sector}
                  >
                    <option value="">Sélectionner</option>
                    <option value="Design & Numérique">Design & Numérique</option>
                    <option value="Tech & Développement Web">Tech & Développement Web</option>
                    <option value="Data & Analytics">Data & Analytics</option>
                    <option value="Marketing & Communication">Marketing & Communication</option>
                    <option value="Ressources Humaines & Conseil">Ressources Humaines & Conseil</option>
                    <option value="Commerce & Finance">Commerce & Finance</option>
                  </Select>
                  <Input
                    label="Site web (facultatif)"
                    placeholder="https://entreprise.fr"
                    value={hrForm.website}
                    onChange={(e) => setHrForm({ ...hrForm, website: e.target.value })}
                  />
                  <Input
                    label="Mot de passe"
                    requiredMark
                    type="password"
                    placeholder="8 caractères minimum"
                    value={hrForm.password}
                    onChange={(e) => setHrForm({ ...hrForm, password: e.target.value })}
                    error={errors.password}
                  />
                  <Input
                    label="Confirmation du mot de passe"
                    requiredMark
                    type="password"
                    placeholder="Répète ton mot de passe"
                    value={hrForm.confirmPassword}
                    onChange={(e) => setHrForm({ ...hrForm, confirmPassword: e.target.value })}
                    error={errors.confirmPassword}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#312E81] mb-1.5">
                    Justificatif de l’entreprise <span className="text-[#6366F1]">*</span>
                  </label>
                  <input
                    ref={proofRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setHrForm({ ...hrForm, proofDocumentName: f.name });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => proofRef.current?.click()}
                    className="w-full rounded-xl border border-dashed border-[#A5B4FC] bg-[#EEF2FF]/45 hover:bg-[#EEF2FF] p-3.5 flex flex-col items-center gap-1 text-xs cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-[#6366F1]" />
                    <span className="font-semibold text-[#312E81]">
                      {hrForm.proofDocumentName
                        ? `Fichier joint : ${hrForm.proofDocumentName}`
                        : 'Déposer un justificatif (Kbis, registre ou attestation)'}
                    </span>
                    <span className="text-[11px] text-slate-500">PDF, PNG ou JPG · 5 Mo max</span>
                  </button>
                  {errors.proofDocumentName && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.proofDocumentName}
                    </p>
                  )}
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={hrForm.acceptTerms}
                    onChange={(e) => setHrForm({ ...hrForm, acceptTerms: e.target.checked })}
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-[#6366F1]"
                  />
                  <span>J’accepte les conditions d’utilisation et la politique de confidentialité.</span>
                </label>
                {errors.acceptTerms && (
                  <p className="text-xs font-medium text-red-600">{errors.acceptTerms}</p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isLoading}
                  className="w-full"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Créer mon compte entreprise
                </Button>
              </form>
            </>
          )}
        </div>
      )}
    </AuthLayout>
  );
};
