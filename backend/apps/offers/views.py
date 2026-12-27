"""OffreController et contrôleurs associés."""
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsAdministrateur, IsEtudiant, IsResponsableRH

from .models import StatutModification, StatutOffre
from .serializers import serialiser_modification, serialiser_offre
from .services import FavoriService, OffreService


class OffreListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == "POST":
            return [IsResponsableRH()]
        return super().get_permissions()

    def get(self, request):  # obtenirOffres() / obtenirOffresEnAttente() / rechercher() / filtrer()
        offres = OffreService.lister_filtre(request.user, request.query_params)
        return Response([serialiser_offre(o) for o in offres])

    def post(self, request):  # creerOffre(donnees)
        brouillon = bool(request.data.get("asDraft"))
        offre = OffreService.creer_offre(request.user, request.data, brouillon)
        return Response(serialiser_offre(offre), status=status.HTTP_201_CREATED)


class OffreDetailView(APIView):
    def get_permissions(self):
        if self.request.method == "PUT":
            return [IsResponsableRH()]
        return super().get_permissions()

    def get(self, request, pk):  # consulterDetails(idOffre)
        return Response(serialiser_offre(OffreService.consulter_details(request.user, pk)))

    def put(self, request, pk):
        offre = OffreService.mettre_a_jour_non_publiee(
            request.user, pk, request.data, bool(request.data.get("submitForValidation"))
        )
        return Response(serialiser_offre(offre))


class OffreModificationDemandeView(APIView):
    permission_classes = [IsResponsableRH]

    def post(self, request, pk):
        modification = OffreService.soumettre_modification(request.user, pk, request.data)
        return Response(serialiser_modification(modification), status=status.HTTP_201_CREATED)


class OffreStatutRHView(APIView):
    permission_classes = [IsResponsableRH]

    def patch(self, request, pk):
        offre = OffreService.changer_statut_par_rh(request.user, pk, request.data.get("status"))
        return Response(serialiser_offre(offre))


class OffreApprouverView(APIView):
    permission_classes = [IsAdministrateur]

    def post(self, request, pk):  # traiterOffre(id, VALIDEE)
        offre = OffreService.moderer_offre(request.user, pk, StatutOffre.VALIDEE)
        return Response(serialiser_offre(offre))


class OffreRefuserView(APIView):
    permission_classes = [IsAdministrateur]

    def post(self, request, pk):  # traiterOffre(id, REFUSEE)
        offre = OffreService.moderer_offre(
            request.user,
            pk,
            StatutOffre.REFUSEE,
            request.data.get("reason", ""),
            request.data.get("details", ""),
        )
        return Response(serialiser_offre(offre))


class OffreRetirerView(APIView):
    permission_classes = [IsAdministrateur]

    def post(self, request, pk):
        offre = OffreService.retirer_offre(request.user, pk, request.data.get("reason", ""))
        return Response(serialiser_offre(offre))


class ModificationListView(APIView):
    def get(self, request):
        modifications = OffreService.lister_modifications_pour(request.user)
        return Response([serialiser_modification(m) for m in modifications])


class ModificationApprouverView(APIView):
    permission_classes = [IsAdministrateur]

    def post(self, request, pk):
        m = OffreService.traiter_modification(request.user, pk, StatutModification.ACCEPTEE)
        return Response(serialiser_modification(m))


class ModificationRefuserView(APIView):
    permission_classes = [IsAdministrateur]

    def post(self, request, pk):
        m = OffreService.traiter_modification(
            request.user,
            pk,
            StatutModification.REFUSEE,
            request.data.get("reason", ""),
            request.data.get("details", ""),
        )
        return Response(serialiser_modification(m))


class FavoriListView(APIView):
    permission_classes = [IsEtudiant]

    def get(self, request):
        return Response(FavoriService.lister(request.user))

    def post(self, request):  # ajouterFavori(idEtudiant, idOffre) — idEtudiant déduit du jeton
        liste = FavoriService.ajouter_favori(request.user, request.data.get("offerId"))
        return Response(liste, status=status.HTTP_201_CREATED)


class FavoriSupprimerView(APIView):
    permission_classes = [IsEtudiant]

    def delete(self, request, pk):  # supprimerFavori (US18)
        return Response(FavoriService.supprimer_favori(request.user, pk))


class FavoriBasculerView(APIView):
    permission_classes = [IsEtudiant]

    def post(self, request, pk):
        return Response(FavoriService.basculer(request.user, pk))
