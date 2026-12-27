import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Heart,
  Layers,
  MapPin,
  Search,
} from 'lucide-react';
import { useStudentWorkspace } from '@/domain';
import {
  Badge,
  Button,
  Card,
  EmptyState,
} from '@/presentation/components/ui';
import { StudentLayout } from '@/presentation/components/layout/StudentLayout';

export const ExploreOffersPage: React.FC = () => {
  const navigate = useNavigate();
  const { publishedOffers, favorites, toggleFavorite, getApplicationForOffer } =
    useStudentWorkspace();

  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [domainFilter, setDomainFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');

  const cities = useMemo(
    () => Array.from(new Set(publishedOffers.map((o) => o.city))).sort(),
    [publishedOffers],
  );
  const domains = useMemo(
    () => Array.from(new Set(publishedOffers.map((o) => o.domain))).sort(),
    [publishedOffers],
  );

  const filteredOffers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedOffers.filter((offer) => {
      if (cityFilter !== 'all' && offer.city !== cityFilter) return false;
      if (domainFilter !== 'all' && offer.domain !== domainFilter) return false;
      if (modeFilter !== 'all' && offer.workMode !== modeFilter) return false;
      if (!q) return true;
      return (
        offer.title.toLowerCase().includes(q) ||
        offer.companyName.toLowerCase().includes(q) ||
        offer.domain.toLowerCase().includes(q) ||
        offer.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [publishedOffers, query, cityFilter, domainFilter, modeFilter]);

  const resetFilters = () => {
    setQuery('');
    setCityFilter('all');
    setDomainFilter('all');
    setModeFilter('all');
  };

  return (
    <StudentLayout breadcrumbCurrent="Explorer les stages">
      <div className="space-y-6">
        {/* Hero Banner fidèle à la capture page 1 */}
        <div className="rounded-2xl bg-[#312E81] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="max-w-xl space-y-2 relative z-10">
            <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#A5B4FC]">
              STAGE-CONNECT / ESPACE ÉTUDIANT
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Trouve le stage qui te correspond
            </h1>
            <p className="text-sm text-[#EEF2FF]/80">
              Explore les offres vérifiées, compare les missions et postule à celles qui te
              plaisent.
            </p>
          </div>
          {/* Illustration graphique discrète */}
          <svg
            viewBox="0 0 180 96"
            className="w-44 h-24 shrink-0 hidden md:block text-[#A5B4FC]/60"
            fill="none"
          >
            <path d="M10 80H170M10 56H170M10 32H170" stroke="currentColor" strokeOpacity="0.2" />
            <path
              d="M16 74L60 74L98 50L138 30L164 30"
              stroke="#A5B4FC"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="60" cy="74" r="4" fill="#EEF2FF" />
            <circle cx="98" cy="50" r="4" fill="#EEF2FF" />
            <circle cx="138" cy="30" r="10" fill="#6366F1" />
            <path
              d="M134 30L137 33L143 27"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Barre de recherche et filtres */}
        <Card padding="sm">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Intitulé, entreprise ou mot-clé"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A5B4FC] focus:border-[#6366F1]"
              />
            </div>

            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              aria-label="Filtrer par ville"
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-[#312E81] bg-white focus:outline-none focus:ring-2 focus:ring-[#A5B4FC]"
            >
              <option value="all">Toutes les villes</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              aria-label="Filtrer par domaine"
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-[#312E81] bg-white focus:outline-none focus:ring-2 focus:ring-[#A5B4FC]"
            >
              <option value="all">Tous les domaines</option>
              {domains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              aria-label="Filtrer par modalité"
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-[#312E81] bg-white focus:outline-none focus:ring-2 focus:ring-[#A5B4FC]"
            >
              <option value="all">Toutes modalités</option>
              <option value="Hybride">Hybride</option>
              <option value="Sur site">Sur site</option>
              <option value="Télétravail">Télétravail</option>
            </select>

            {(query || cityFilter !== 'all' || domainFilter !== 'all' || modeFilter !== 'all') && (
              <Button variant="outline" size="md" onClick={resetFilters}>
                Réinitialiser
              </Button>
            )}
          </div>
        </Card>

        {/* Compteur */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#312E81]">
            {filteredOffers.length} offre{filteredOffers.length > 1 ? 's' : ''} de stage
          </h2>
          <span className="text-xs text-slate-400">Offres approuvées · Les plus récentes</span>
        </div>

        {/* Liste des offres ou État vide (US13) */}
        {filteredOffers.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title="Aucune offre de stage disponible pour ces critères"
            description="Aucune offre publiée ne correspond à ta recherche actuelle. Essaie de modifier tes filtres ou réinitialise la recherche."
            action={
              <Button variant="primary" size="sm" onClick={resetFilters}>
                Afficher toutes les offres
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredOffers.map((offer) => {
              const isFav = favorites.includes(offer.id);
              const existingApp = getApplicationForOffer(offer.id);

              return (
                <Card
                  key={offer.id}
                  className="flex flex-col justify-between gap-4 hover:border-[#A5B4FC] hover:shadow-md transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center border border-[#A5B4FC]/40">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone="tint">{offer.domain}</Badge>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(offer.id)}
                          aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
                            isFav
                              ? 'bg-[#EEF2FF] border-[#6366F1] text-[#6366F1]'
                              : 'border-slate-200 text-slate-400 hover:text-[#6366F1]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3
                        onClick={() => navigate(`/etudiant/offres/${offer.id}`)}
                        className="text-base font-bold text-[#312E81] hover:text-[#6366F1] transition-colors cursor-pointer"
                      >
                        {offer.title}
                      </h3>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        {offer.companyName}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {offer.city}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> {offer.duration}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">{offer.workMode}</span>
                    {existingApp ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/etudiant/offres/${offer.id}`)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Déjà postulé
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate(`/etudiant/offres/${offer.id}`)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#312E81] hover:text-[#6366F1] cursor-pointer"
                      >
                        Voir l’offre <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  );
};
