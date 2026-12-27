import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAppData } from '@/domain';
import { Badge, Button, Card, Logo } from '@/presentation/components/ui';

export const LandingPage: React.FC = () => {
  const { offers } = useAppData();
  const approvedCount = offers.filter((o) => o.status === 'approved').length;

  return (
    <div className="min-h-screen bg-white text-[#1E1B4B] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#accueil" className="text-[#312E81] font-semibold">
              Accueil
            </a>
            <a href="#avantages" className="hover:text-[#312E81] transition-colors">
              Les avantages
            </a>
            <a href="#parcours" className="hover:text-[#312E81] transition-colors">
              Comment ça marche
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/connexion">
              <Button variant="outline" size="sm">
                Se connecter
              </Button>
            </Link>
            <Link to="/inscription">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                S’inscrire
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="accueil" className="py-12 sm:py-16 lg:py-20 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block text-[11px] font-bold tracking-[0.12em] uppercase text-[#6366F1]">
              LE POINT DE RENCONTRE DES TALENTS ET DES ENTREPRISES
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#312E81] leading-[1.12] tracking-tight">
              Trouvez le stage qui correspond à votre avenir
            </h1>
            <p className="text-base text-slate-500 leading-relaxed max-w-lg">
              Stage-Connect réunit les étudiants et les entreprises au même endroit : explorez des
              offres vérifiées, postulez en quelques clics et suivez vos candidatures.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/connexion?role=student">
                <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Trouver un stage
                </Button>
              </Link>
              <Link to="/connexion?role=hr">
                <Button variant="outline" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Publier une offre
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#EEF2FF] border border-[#A5B4FC]/60 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#312E81]">
                  APERÇU DE LA PLATEFORME
                </span>
                <span className="w-8 h-8 rounded-xl bg-white border border-[#A5B4FC]/50 flex items-center justify-center text-[#6366F1]">
                  <Search className="w-4 h-4" />
                </span>
              </div>

              <Card padding="lg" className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">Studio Noroît</span>
                  <Badge tone="tint">Offre approuvée</Badge>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#312E81]">Stage UX/UI Designer</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#6366F1]" /> Paris · Hybride
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#6366F1]" /> 6 mois
                    </span>
                  </div>
                </div>
                <div>
                  <Badge tone="tint">Design</Badge>
                </div>
                <div className="rounded-xl bg-[#312E81] text-white px-4 py-3 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#A5B4FC]" />
                    Candidature envoyée
                  </span>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/15 text-[#EEF2FF] font-semibold">
                    En attente
                  </span>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01 : Avantages */}
      <section id="avantages" className="py-14 px-5 sm:px-8 border-t border-slate-100">
        <div className="max-w-6xl mx-auto">
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#6366F1]">
            01 / LES AVANTAGES
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#312E81] mt-2">
            Une recherche de stage plus simple
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
            <Card padding="lg" className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center border border-[#A5B4FC]/50">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#312E81]">Des offres plus faciles à trouver</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Filtrez par domaine, localisation et mode de travail pour cibler les offres qui vous
                correspondent.
              </p>
            </Card>

            <Card padding="lg" className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center border border-[#A5B4FC]/50">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#312E81]">Des offres vérifiées</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chaque offre est contrôlée par un administrateur avant publication, ainsi que toute
                demande de modification.
              </p>
            </Card>

            <Card padding="lg" className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center border border-[#A5B4FC]/50">
                <BookmarkCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#312E81]">Un suivi au même endroit</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Retrouvez vos offres sauvegardées et suivez les réponses en temps réel depuis votre
                espace personnel.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Section 02 : Parcours */}
      <section id="parcours" className="py-14 px-5 sm:px-8 bg-[#EEF2FF]/65 border-y border-[#A5B4FC]/30">
        <div className="max-w-6xl mx-auto">
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#6366F1]">
            02 / LE PARCOURS
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#312E81] mt-2">
            Comment fonctionne Stage-Connect ?
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Trois étapes, de la création du compte au suivi des candidatures.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
            {[
              {
                num: '01',
                title: 'Créez votre compte',
                desc: 'Choisissez un compte étudiant pour postuler ou un compte responsable RH pour publier des stages.',
              },
              {
                num: '02',
                title: 'Trouvez ou publiez une offre',
                desc: 'Parcourez les stages disponibles et vérifiés ou proposez de nouvelles missions à valider.',
              },
              {
                num: '03',
                title: 'Suivez les candidatures',
                desc: 'Les étudiants suivent leurs réponses, les entreprises examinent les dossiers et rendent leurs décisions.',
              },
            ].map((step) => (
              <Card key={step.num} padding="lg" className="space-y-2.5">
                <span className="inline-flex px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#312E81] text-xs font-bold border border-[#A5B4FC]/60">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-[#312E81]">{step.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section 03 : En chiffres */}
      <section className="py-14 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4">
            <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#6366F1]">
              03 / EN CHIFFRES
            </span>
            <h2 className="text-2xl font-extrabold text-[#312E81] mt-2">
              Stage-Connect en chiffres
            </h2>
            <p className="text-xs text-slate-500 mt-1.5">
              Aperçu en direct du catalogue et des espaces dédiés.
            </p>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card padding="md">
              <div className="text-3xl font-extrabold text-[#312E81]">{approvedCount}</div>
              <div className="text-xs text-slate-500 mt-1">Offres actives en ligne</div>
            </Card>
            <Card padding="md">
              <div className="text-3xl font-extrabold text-[#312E81]">2</div>
              <div className="text-xs text-slate-500 mt-1">Types de comptes à l’inscription</div>
            </Card>
            <Card padding="md">
              <div className="text-3xl font-extrabold text-[#312E81]">3</div>
              <div className="text-xs text-slate-500 mt-1">Espaces dédiés selon le rôle</div>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#312E81] text-white py-6 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <Logo inverted size="sm" />
            <span className="text-[#A5B4FC]">© 2026 Stage-Connect · Plateforme de gestion des stages</span>
          </div>
          <div className="flex items-center gap-5 text-[#EEF2FF]/85">
            <Link to="/connexion?role=student" className="hover:text-white">
              Trouver un stage
            </Link>
            <Link to="/connexion?role=hr" className="hover:text-white">
              Publier une offre
            </Link>
            <Link to="/connexion" className="hover:text-white">
              Se connecter
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
