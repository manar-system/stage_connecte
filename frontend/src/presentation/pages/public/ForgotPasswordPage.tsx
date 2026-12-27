import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
} from 'lucide-react';
import { authService } from '@/services';
import { checkPasswordStrength, isValidEmail } from '@/domain';
import { Button, ErrorBanner, Input } from '@/presentation/components/ui';
import { AuthLayout } from '@/presentation/components/layout/AuthLayout';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = checkPasswordStrength(newPassword);

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    setLoading(true);
    try {
      await authService.requestPasswordReset(email);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la vérification.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!strength.isValid) {
      setError('Le mot de passe ne respecte pas les critères de sécurité.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(email, newPassword);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        {step < 4 && (
          <>
            <Link
              to="/connexion"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#312E81]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Retour à la connexion
            </Link>

            {/* Stepper 3 étapes */}
            <div className="flex items-center gap-2 text-xs">
              {[
                { num: 1, label: 'E-mail' },
                { num: 2, label: 'Lien envoyé' },
                { num: 3, label: 'Nouveau mot de passe' },
              ].map((s, idx) => (
                <React.Fragment key={s.num}>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                        step === s.num
                          ? 'bg-[#6366F1] text-white'
                          : step > s.num
                            ? 'bg-[#312E81] text-white'
                            : 'bg-[#EEF2FF] text-[#312E81]'
                      }`}
                    >
                      {step > s.num ? <Check className="w-3 h-3" /> : s.num}
                    </span>
                    <span
                      className={
                        step === s.num ? 'font-bold text-[#312E81]' : 'text-slate-400'
                      }
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < 2 && <div className="w-6 h-px bg-slate-200" />}
                </React.Fragment>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center mb-3 border border-[#A5B4FC]/50">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#312E81]">Mot de passe oublié ?</h2>
              <p className="text-sm text-slate-500 mt-1">
                Indique l’adresse e-mail de ton compte. Nous t’enverrons un lien pour définir un
                nouveau mot de passe.
              </p>
            </div>

            {error && <ErrorBanner message={error} />}

            <form onSubmit={handleSendLink} className="space-y-4">
              <Input
                label="Adresse e-mail"
                requiredMark
                type="email"
                placeholder="ines.simon@example.com"
                leftIcon={<Mail className="w-4 h-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Envoyer le lien de réinitialisation
              </Button>
            </form>
          </>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center border border-[#A5B4FC]/50">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-[#312E81]">Vérifie ta boîte mail</h2>
              <p className="text-sm text-slate-500 mt-1">
                Nous avons envoyé un lien de réinitialisation à{' '}
                <span className="font-semibold text-[#312E81]">{email}</span>. Il expire dans 30
                minutes.
              </p>
            </div>
            <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 p-3.5 text-xs text-[#312E81]">
              <div className="font-bold">Tu n’as rien reçu ?</div>
              <div className="mt-0.5 text-slate-600">
                Pense à vérifier tes courriers indésirables ou utilise le bouton ci-dessous pour
                continuer la démonstration.
              </div>
            </div>
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => setStep(3)}
            >
              Ouvrir le lien de réinitialisation
            </Button>
          </div>
        )}

        {step === 3 && (
          <>
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center mb-3 border border-[#A5B4FC]/50">
                <KeyRound className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#312E81]">Nouveau mot de passe</h2>
              <p className="text-sm text-slate-500 mt-1">
                Choisis un mot de passe sécurisé que tu n’utilises pas ailleurs.
              </p>
            </div>

            {error && <ErrorBanner message={error} />}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <Input
                label="Nouveau mot de passe"
                requiredMark
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Input
                label="Confirmer le nouveau mot de passe"
                requiredMark
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
                {[
                  { ok: strength.minLength, label: 'Au moins 8 caractères' },
                  { ok: strength.hasUppercaseAndLowercase, label: 'Une majuscule et une minuscule' },
                  { ok: strength.hasDigit, label: 'Au moins un chiffre' },
                ].map((c) => (
                  <div
                    key={c.label}
                    className={`flex items-center gap-2 ${
                      c.ok ? 'text-emerald-700 font-medium' : 'text-slate-500'
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 ${c.ok ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>{c.label}</span>
                  </div>
                ))}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full"
                rightIcon={<Check className="w-4 h-4" />}
              >
                Mettre à jour le mot de passe
              </Button>
            </form>
          </>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-[#312E81]">Mot de passe mis à jour</h2>
              <p className="text-sm text-slate-500 mt-1">
                Ton mot de passe a été modifié avec succès. Tu peux maintenant te connecter avec tes
                nouveaux identifiants.
              </p>
            </div>
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => navigate('/connexion')}
            >
              Se connecter
            </Button>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};
