import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Logo } from '@/presentation/components/ui';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      {/* Colonne gauche violet foncé #312E81 fidèle aux captures */}
      <aside className="lg:w-[36%] xl:w-[34%] bg-[#312E81] text-white p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
        {/* Formes décoratives subtiles */}
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#6366F1]/20 pointer-events-none" />
        <div className="absolute -bottom-10 right-[-60px] w-52 h-52 rounded-full bg-[#A5B4FC]/15 pointer-events-none" />

        <div className="relative z-10">
          <Link to="/" className="inline-block">
            <Logo inverted />
          </Link>
        </div>

        <div className="relative z-10 my-10 lg:my-0">
          <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#A5B4FC]">
            STAGE-CONNECT / PLATEFORME DE STAGES
          </span>
          <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight mt-3">
            Le stage idéal commence ici.
          </h1>
          <p className="text-sm text-[#EEF2FF]/80 mt-4 leading-relaxed max-w-sm">
            Étudiants, entreprises et administrateurs : une seule plateforme pour rechercher,
            publier et suivre les stages.
          </p>

          <ul className="mt-7 space-y-3">
            {[
              'Comptes vérifiés par l’administrateur',
              'Offres validées avant publication',
              'Suivi des candidatures en temps réel',
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-[#EEF2FF]">
                <span className="w-5 h-5 rounded-full bg-[#6366F1]/40 border border-[#A5B4FC]/50 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#A5B4FC]" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 text-xs text-[#A5B4FC]/80">
          © 2026 Stage-Connect · Plateforme de stages
        </div>
      </aside>

      {/* Colonne droite formulaire */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-white overflow-y-auto">
        <div className="w-full max-w-xl">{children}</div>
      </main>
    </div>
  );
};
