"""CandidatureController."""
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsEtudiant, IsResponsableRH

from .serializers import serialiser_candidature
from .services import CandidatureService


class CandidatureListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == "POST":
            return [IsEtudiant()]
        return super().get_permissions()

    def get(self, request):
        candidatures = CandidatureService.lister_pour(request.user)
        return Response([serialiser_candidature(c) for c in candidatures])

    def post(self, request):  # envoyerCandidature(donnees)
        candidature = CandidatureService.creer_candidature(request.user, request.data)
        return Response(serialiser_candidature(candidature), status=status.HTTP_201_CREATED)


class CandidatureDetailView(APIView):
    permission_classes = [IsEtudiant]

    def delete(self, request, pk):
        CandidatureService.retirer(request.user, pk)
        return Response(status=status.HTTP_204_NO_CONTENT)


class CandidatureStatutView(APIView):
    permission_classes = [IsResponsableRH]

    def patch(self, request, pk):  # traiterCandidature()
        candidature = CandidatureService.traiter_candidature(
            request.user, pk, request.data.get("status")
        )
        return Response(serialiser_candidature(candidature))
