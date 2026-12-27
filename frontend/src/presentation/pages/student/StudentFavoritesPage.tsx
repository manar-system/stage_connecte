import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Heart, MapPin } from 'lucide-react';
import { useStudentWorkspace } from '@/domain';
import { Badge, Button, Card, EmptyState } from '@/presentation/components/ui';
import { StudentLayout } from '@/presentation/components/layout/StudentLayout';

export const StudentFavoritesPage: React.FC = () => {
  const navigate = useNavigate();
  const { favoriteOffers, toggleFavorite } = useStudentWorkspace();

  return (
    <StudentLayout breadcrumbCurrent="Mes favoris">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">Mes favoris</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Retrouve rapidement les offres de stage que tu as sauvegardées.
          </p>
        </div>

        {favoriteOffers.length === 0 ? (
          <EmptyState
            icon={<Heart className="w-6 h-6" />}
            title="Aucune offre en favori"
            description="Clique sur le cœur d’une offre pendant ton exploration pour la retrouver facilement ici."
            action={
              <Button variant="primary" size="sm" onClick={() => navigate('/etudiant/offres')}>
                Explorer les stages
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {favoriteOffers.map((offer) => (
              <Card key={offer.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge tone="tint">{offer.domain}</Badge>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(offer.id)}
                      className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#6366F1] border border-[#6366F1] flex items-center justify-center cursor-pointer"
                      aria-label="Retirer des favoris"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-[#312E81]">{offer.title}</h3>
                  <p className="text-xs text-slate-500">{offer.companyName}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {offer.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {offer.duration}
                    </span>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">{offer.workMode}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    onClick={() => navigate(`/etudiant/offres/${offer.id}`)}
                  >
                    Voir l’offre
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
};
