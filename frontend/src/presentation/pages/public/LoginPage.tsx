import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { UserRole } from '@/services';
import { getHomeRouteForRole, isValidEmail, useAuth } from '@/domain';
import { Button, ErrorBanner, Input } from '@/presentation/components/ui';
import { AuthLayout } from '@/presentation/components/layout/AuthLayout';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, loginDemo, isLoading } = useAuth();

  const initialRoleParam = searchParams.get('role') as UserRole | null;
  const [selectedPortal, setSelectedPortal] = useState<'any' | UserRole>(
    initialRoleParam && ['student', 'hr', 'admin'].includes(initialRoleParam)
      ? initialRoleParam
      : 'any',
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isValidEmail(email)) {
      setErrorMsg('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (!password) {
      setErrorMsg('Veuillez saisir votre mot de passe.');
      return;
    }

    try {
      const user = await login({
        email,
        password,
        rememberMe,
        expectedRole: selectedPortal === 'any' ? undefined : selectedPortal,
      });
      navigate(getHomeRouteForRole(user.role), { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Connexion impossible.');
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setErrorMsg(null);
    try {
      const user = await loginDemo(role);
      navigate(getHomeRouteForRole(user.role), { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Connexion démo impossible.');
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#312E81]">
            Bon retour parmi nous
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Connecte-toi pour accéder à ton espace Stage-Connect.
          </p>
        </div>

        {/* Sélecteur d'espace (permet de tester US36 : accès admin strictement réservé aux admins) */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EEF2FF]/80 border border-[#A5B4FC]/50">
          {[
            { id: 'any' as const, label: 'Tous espaces' },
            { id: 'student' as const, label: 'Étudiant' },
            { id: 'hr' as const, label: 'Responsable RH' },
            { id: 'admin' as const, label: 'Administration' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSelectedPortal(tab.id);
                setErrorMsg(null);
              }}
              className={`flex-1 min-w-[90px] py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedPortal === tab.id
                  ? 'bg-white text-[#312E81] shadow-sm border border-[#A5B4FC]/60'
                  : 'text-slate-600 hover:text-[#312E81]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <ErrorBanner title="Connexion impossible" message={errorMsg} variant="error" />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Adresse e-mail"
            requiredMark
            type="email"
            placeholder="prenom.nom@exemple.fr"
            leftIcon={<Mail className="w-4 h-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Mot de passe"
            requiredMark
            type={showPassword ? 'text' : 'password'}
            placeholder="Ton mot de passe"
            leftIcon={<Lock className="w-4 h-4" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="text-slate-400 hover:text-[#312E81] cursor-pointer"
                aria-label="Afficher ou masquer le mot de passe"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
          />

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#6366F1] focus:ring-[#A5B4FC]"
              />
              <span>Se souvenir de moi</span>
            </label>
            <Link
              to="/mot-de-passe-oublie"
              className="font-semibold text-[#6366F1] hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={isLoading}
            className="w-full"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Se connecter
          </Button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Pas encore de compte ?{' '}
          <Link to="/inscription" className="font-semibold text-[#6366F1] hover:underline">
            Créer un compte
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};
