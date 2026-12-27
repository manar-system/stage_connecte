from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .demo import charger_donnees_demo
from .errors import ServiceError
from .permissions import IsAdministrateur, IsEtudiant, IsResponsableRH
from .services import StatistiqueService


class HealthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"status": "ok"})


class ReinitialiserDemoView(APIView):
    """Réinitialise les données de démonstration (bouton du tableau de bord admin)."""

    permission_classes = [IsAdministrateur]

    def post(self, request):
        if not settings.DEMO_MODE:
            raise ServiceError("La réinitialisation des données est désactivée.", 403)
        charger_donnees_demo(reset=True)
        return Response(status=status.HTTP_204_NO_CONTENT)


class StatistiquesAdminView(APIView):
    """Consulter les statistiques (admin) : US31, US33, US34."""

    permission_classes = [IsAdministrateur]

    def get(self, request):
        return Response(
            {
                "totalApplications": StatistiqueService.nombre_total_candidatures(),
                "availableOffers": StatistiqueService.nombre_offres_disponibles(),
                "publishedOffers": StatistiqueService.nombre_offres_publiees(),
            }
        )


class StatistiquesRHView(APIView):
    """US35 : compterCandidaturesRecues(idRH)."""

    permission_classes = [IsResponsableRH]

    def get(self, request):
        total = StatistiqueService.nombre_candidatures_recues(request.user.responsablerh)
        return Response({"receivedApplications": total})


class StatistiquesEtudiantView(APIView):
    """US21 : suivre le statut de ses candidatures."""

    permission_classes = [IsEtudiant]

    def get(self, request):
        return Response(StatistiqueService.statut_candidatures_etudiant(request.user))
