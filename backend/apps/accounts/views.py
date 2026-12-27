"""Contrôleurs d'authentification (AuthController) et de gestion des comptes."""
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.errors import ServiceError
from apps.core.permissions import IsAdministrateur, IsEtudiant, IsResponsableRH

from .models import Entreprise, Role, Utilisateur
from .serializers import serialiser_entreprise, serialiser_utilisateur
from .services import AuthService


def _reponse_session(utilisateur):
    return {
        "token": AuthService.ouvrir_session(utilisateur),
        "user": serialiser_utilisateur(utilisateur),
    }


class InscriptionEtudiantView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):  # inscrire(donnees)
        etudiant = AuthService.inscrire_etudiant(request.data)
        return Response(
            {"user": serialiser_utilisateur(etudiant)}, status=status.HTTP_201_CREATED
        )


class InscriptionRHView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        rh, entreprise = AuthService.inscrire_rh(request.data)
        return Response(
            {"user": serialiser_utilisateur(rh), "company": serialiser_entreprise(entreprise)},
            status=status.HTTP_201_CREATED,
        )


class ConnexionView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):  # connecter(email, motDePasse)
        role = request.data.get("expectedRole") or None
        if role and role not in Role.values:
            raise ServiceError("Rôle invalide.")
        utilisateur = AuthService.authentifier(
            request.data.get("email"), request.data.get("password"), role
        )
        return Response(_reponse_session(utilisateur))


class ConnexionDemoView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        role = request.data.get("role")
        if role not in Role.values:
            raise ServiceError("Rôle invalide.")
        return Response(_reponse_session(AuthService.connexion_demo(role)))


class DeconnexionView(APIView):  # seDeconnecter()
    def post(self, request):
        AuthService.fermer_session(request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


class MoiView(APIView):
    def get(self, request):  # consulterProfil()
        return Response(serialiser_utilisateur(request.user))

    def patch(self, request):  # modifierProfil()
        utilisateur = AuthService.modifier_profil(request.user, request.data)
        return Response(serialiser_utilisateur(utilisateur))


class DemandeReinitialisationView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        jeton = AuthService.demander_reinitialisation(request.data.get("email"))
        return Response({"resetToken": jeton} if jeton else {"sent": True})


class ConfirmationReinitialisationView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        AuthService.reinitialiser_mot_de_passe(
            request.data.get("email"),
            request.data.get("resetToken"),
            request.data.get("newPassword"),
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


class UtilisateurListView(APIView):
    """Liste des comptes : réservée à l'administrateur (les autres rôles reçoivent []).
    Filtre optionnel : ?role=student (US37) ou ?role=hr (US38)."""

    def get(self, request):
        if request.user.role != Role.ADMIN:
            return Response([])
        role = request.query_params.get("role") or None
        if role and role not in Role.values:
            raise ServiceError("Rôle invalide.")
        utilisateurs = AuthService.consulter_utilisateurs(role)
        return Response([serialiser_utilisateur(u) for u in utilisateurs])


class UtilisateurDetailView(APIView):
    permission_classes = [IsAdministrateur]

    def get(self, request, pk):  # US39 / US40
        utilisateur = AuthService.consulter_details(pk)
        donnees = serialiser_utilisateur(utilisateur)
        if utilisateur.role == Role.RH:
            donnees["company"] = serialiser_entreprise(utilisateur.responsablerh.entreprise)
        return Response(donnees)

    def delete(self, request, pk):  # US41 : seuls les comptes étudiants peuvent être supprimés
        AuthService.supprimer_etudiant(pk)
        return Response(status=status.HTTP_204_NO_CONTENT)


class UtilisateurStatutView(APIView):
    permission_classes = [IsAdministrateur]

    def patch(self, request, pk):
        utilisateur = AuthService.changer_statut_compte(
            request.user, pk, request.data.get("status")
        )
        return Response(serialiser_utilisateur(utilisateur))


class ProfilEtudiantView(APIView):
    permission_classes = [IsEtudiant]

    def put(self, request):
        profil = request.data.get("profile")
        if not isinstance(profil, dict):
            raise ServiceError("Profil invalide.")
        AuthService.mettre_a_jour_profil_etudiant(
            request.user, request.data.get("fullName"), profil
        )
        utilisateur = Utilisateur.objects.get(pk=request.user.pk)
        return Response(serialiser_utilisateur(utilisateur))


class EntrepriseListView(APIView):
    def get(self, request):
        if request.user.role == Role.ADMIN:
            entreprises = Entreprise.objects.all()
        elif request.user.role == Role.RH:
            entreprises = Entreprise.objects.filter(pk=request.user.responsablerh.entreprise_id)
        else:
            entreprises = Entreprise.objects.filter(verifiee=True)
        return Response([serialiser_entreprise(e) for e in entreprises])


class EntrepriseDetailView(APIView):
    permission_classes = [IsResponsableRH]

    def patch(self, request, pk):
        entreprise = AuthService.mettre_a_jour_entreprise(request.user, pk, request.data)
        return Response(serialiser_entreprise(entreprise))
