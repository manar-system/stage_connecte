"""CandidatureService (diagramme de séquence « Consultation et candidature »)."""
import random
import uuid

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.accounts.models import Role
from apps.core.errors import ServiceError
from apps.core.utils import texte
from apps.notifications.services import NotificationService
from apps.offers.models import Offre, STATUTS_VISIBLES

from .models import Candidature, StatutCandidature
from .serializers import API_VERS_STATUT


def _generer_reference():
    annee = timezone.now().year
    for _ in range(20):
        reference = f"CAND-{annee}-{random.randint(1000, 9999)}"
        if not Candidature.objects.filter(reference=reference).exists():
            return reference
    return f"CAND-{annee}-{uuid.uuid4().hex[:8].upper()}"


class CandidatureService:
    @staticmethod
    def lister_pour(utilisateur):
        candidatures = Candidature.objects.select_related("offre")
        if utilisateur.role == Role.ADMIN:
            return candidatures
        if utilisateur.role == Role.RH:
            return candidatures.filter(offre__entreprise_id=utilisateur.responsablerh.entreprise_id)
        return candidatures.filter(etudiant_id=utilisateur.pk)

    @staticmethod
    def verifier_candidature_existante(etudiant, offre_id):
        """vérifierCandidatureExistante()"""
        return Candidature.objects.filter(etudiant=etudiant, offre_id=offre_id).exists()

    @classmethod
    @transaction.atomic
    def creer_candidature(cls, etudiant, donnees):
        """creerCandidature(donnees) -> enregistrerCandidature()"""
        try:
            offre = Offre.objects.select_related("entreprise", "responsable").get(
                pk=int(donnees.get("offerId")), statut__in=STATUTS_VISIBLES
            )
        except (Offre.DoesNotExist, TypeError, ValueError):
            raise ServiceError("Cette offre n’est plus disponible pour candidater.", 404)

        if offre.date_limite and offre.date_limite < timezone.localdate():
            raise ServiceError("La date limite de candidature est dépassée.", 409)

        if cls.verifier_candidature_existante(etudiant, offre.pk):  # alt [déjà existante]
            raise ServiceError(
                "Vous avez déjà postulé à cette offre. Les doublons sont bloqués.", 409
            )

        profil = etudiant.etudiant
        cv = texte(donnees, "cvFileName")
        if not cv:
            raise ServiceError("Le CV au format PDF est obligatoire.")
        if not cv.lower().endswith(".pdf"):
            raise ServiceError("Format non valide : seuls les fichiers PDF sont acceptés.")
        message = texte(donnees, "motivationMessage")
        if len(message) < 15:
            raise ServiceError("Le message de motivation est obligatoire (au moins 15 caractères).")

        try:
            candidature = Candidature(
                reference=_generer_reference(),
                etudiant=etudiant,
                offre=offre,
                cv=cv,
                cv_taille=texte(donnees, "cvFileSizeLabel"),
                lettre_motivation=texte(donnees, "coverLetterFileName"),
                message_motivation=message,
                titre_offre=offre.titre,
                nom_entreprise=offre.entreprise.nom,
                nom_etudiant=texte(donnees, "studentName") or etudiant.nom_complet,
                email_etudiant=texte(donnees, "studentEmail") or etudiant.email,
                telephone_etudiant=texte(donnees, "studentPhone") or etudiant.telephone,
                adresse_etudiant=texte(donnees, "studentAddress") or profil.adresse,
                universite_etudiant=texte(donnees, "studentUniversity") or profil.universite,
                specialite_etudiant=texte(donnees, "studentSpecialty") or profil.specialite,
                niveau_etudiant=texte(donnees, "studentLevel") or profil.niveau_etude,
            )
            with transaction.atomic():
                candidature.postuler()
        except IntegrityError:
            raise ServiceError(
                "Vous avez déjà postulé à cette offre. Les doublons sont bloqués.", 409
            )

        NotificationService.notifier(
            etudiant,
            "Candidature envoyée",
            f"{offre.titre} · {offre.entreprise.nom}",
            "success",
            "/etudiant/candidatures",
        )
        NotificationService.notifier(
            offre.responsable,
            "Nouvelle candidature reçue",
            f"{candidature.nom_etudiant} a postulé à {offre.titre}.",
            "info",
            "/rh/candidatures",
        )
        return candidature

    @staticmethod
    @transaction.atomic
    def traiter_candidature(rh, candidature_id, statut_api):
        statut = API_VERS_STATUT.get(statut_api)
        if statut is None:
            raise ServiceError("Statut de candidature invalide.")
        try:
            candidature = Candidature.objects.select_related("offre", "etudiant").get(
                pk=candidature_id, offre__entreprise_id=rh.responsablerh.entreprise_id
            )
        except Candidature.DoesNotExist:
            raise ServiceError(
                "Candidature introuvable ou n’appartenant pas à votre entreprise.", 404
            )

        responsable = rh.responsablerh
        if statut == StatutCandidature.ACCEPTEE:
            candidature.accepter(responsable)
        elif statut == StatutCandidature.REFUSEE:
            candidature.refuser(responsable)
        else:
            candidature.statut = statut
            candidature.traitee_par = responsable
            candidature.save()

        if statut in (StatutCandidature.ACCEPTEE, StatutCandidature.REFUSEE):
            accepte = statut == StatutCandidature.ACCEPTEE
            NotificationService.notifier(
                candidature.etudiant,
                "Candidature acceptée" if accepte else "Réponse à votre candidature",
                (
                    f"{candidature.nom_entreprise} a accepté ta candidature pour {candidature.titre_offre}."
                    if accepte
                    else f"{candidature.nom_entreprise} n’a pas retenu ta candidature pour {candidature.titre_offre}."
                ),
                "success" if accepte else "warning",
                "/etudiant/candidatures",
            )
        return candidature

    @staticmethod
    def retirer(etudiant, candidature_id):
        supprimees, _ = Candidature.objects.filter(
            pk=candidature_id, etudiant=etudiant, statut=StatutCandidature.EN_ATTENTE
        ).delete()
        if not supprimees:
            raise ServiceError("Seule une candidature en attente peut être retirée.", 409)
