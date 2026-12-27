"""StatistiqueService (diagramme de classes Sprint 2 : dépend de Candidature et Offre)."""
from apps.candidatures.models import Candidature, StatutCandidature
from apps.offers.models import Offre, STATUTS_VISIBLES


class StatistiqueService:
    @staticmethod
    def nombre_total_candidatures():
        """US31 : nombre total de candidatures sur la plateforme."""
        return Candidature.compter_candidatures()

    @staticmethod
    def statut_candidatures_etudiant(etudiant):
        """US21 : répartition des candidatures d'un étudiant par statut."""
        filtres = {"etudiant": etudiant}
        return {
            "total": Candidature.compter_candidatures(**filtres),
            "pending": Candidature.compter_candidatures(statut=StatutCandidature.EN_ATTENTE, **filtres),
            "in_review": Candidature.compter_candidatures(
                statut=StatutCandidature.EN_COURS_EXAMEN, **filtres
            ),
            "accepted": Candidature.compter_candidatures(statut=StatutCandidature.ACCEPTEE, **filtres),
            "refused": Candidature.compter_candidatures(statut=StatutCandidature.REFUSEE, **filtres),
        }

    @staticmethod
    def nombre_offres_disponibles():
        """US33 : offres actuellement ouvertes aux candidatures (validées)."""
        return Offre.objects.filter(statut__in=STATUTS_VISIBLES).count()

    @staticmethod
    def nombre_offres_publiees():
        """US34 : nombre total d'offres publiées depuis le début (même clôturées ou retirées
        ensuite) = offres ayant une date de publication."""
        return Offre.objects.filter(date_publication__isnull=False).count()

    @staticmethod
    def nombre_candidatures_recues(responsable):
        """US35 : candidatures reçues sur les offres publiées par ce responsable RH
        (compterCandidaturesParRH). Retourne 0 s'il n'y en a aucune."""
        return Candidature.compter_candidatures(offre__responsable=responsable)
