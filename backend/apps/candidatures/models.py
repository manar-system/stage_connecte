"""Diagramme de classes : Candidature (+ énumération StatutCandidature)."""
from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.accounts.models import ResponsableRH
from apps.offers.models import Offre


class StatutCandidature(models.TextChoices):
    EN_ATTENTE = "EN_ATTENTE", "En attente"
    ACCEPTEE = "ACCEPTEE", "Acceptée"
    REFUSEE = "REFUSEE", "Refusée"
    # Valeur ajoutée pour l'écran RH « en cours d'examen »
    EN_COURS_EXAMEN = "EN_COURS_EXAMEN", "En cours d'examen"


class Candidature(models.Model):
    reference = models.CharField(max_length=30, unique=True)
    date_candidature = models.DateTimeField(default=timezone.now)
    cv = models.CharField(max_length=255)  # nom du fichier PDF
    cv_taille = models.CharField(max_length=30, blank=True)
    lettre_motivation = models.CharField(max_length=255, blank=True)  # nom du fichier
    message_motivation = models.TextField(blank=True)
    statut = models.CharField(
        max_length=20, choices=StatutCandidature.choices, default=StatutCandidature.EN_ATTENTE
    )
    date_mise_a_jour = models.DateTimeField(auto_now=True)

    # « effectue » : Etudiant 1 -> 0..* Candidature
    # SET_NULL : la suppression d'un étudiant conserve l'historique des candidatures
    # (les informations de l'étudiant sont déjà copiées dans les champs *_etudiant).
    etudiant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="candidatures",
    )
    # « reçoit » : Offre 1 -> 0..* Candidature
    offre = models.ForeignKey(Offre, on_delete=models.PROTECT, related_name="candidatures")
    # « traite » : ResponsableRH 1 -> 0..* Candidature
    traitee_par = models.ForeignKey(
        ResponsableRH, null=True, blank=True, on_delete=models.SET_NULL, related_name="candidatures_traitees"
    )

    # Instantanés conservés même si l'offre est retirée (historique des candidatures)
    titre_offre = models.CharField(max_length=200)
    nom_entreprise = models.CharField(max_length=200)
    nom_etudiant = models.CharField(max_length=200)
    email_etudiant = models.EmailField()
    telephone_etudiant = models.CharField(max_length=30, blank=True)
    adresse_etudiant = models.CharField(max_length=300, blank=True)
    universite_etudiant = models.CharField(max_length=200, blank=True)
    specialite_etudiant = models.CharField(max_length=150, blank=True)
    niveau_etudiant = models.CharField(max_length=100, blank=True)

    class Meta:
        ordering = ["-id"]
        constraints = [
            # Un étudiant ne peut postuler qu'une seule fois à une même offre
            models.UniqueConstraint(fields=["etudiant", "offre"], name="candidature_unique")
        ]

    def __str__(self):
        return f"{self.reference} ({self.statut})"

    def consulter(self):
        """consulter() : candidature avec ses relations chargées."""
        return Candidature.objects.select_related("offre", "offre__entreprise", "etudiant").get(
            pk=self.pk
        )

    @classmethod
    def compter_candidatures(cls, **filtres):
        """compterCandidatures() : nombre de candidatures correspondant aux filtres."""
        return cls.objects.filter(**filtres).count()

    def postuler(self):
        """postuler() : la candidature est enregistrée avec le statut EN_ATTENTE."""
        self.statut = StatutCandidature.EN_ATTENTE
        self.save()

    def accepter(self, responsable):
        self.statut = StatutCandidature.ACCEPTEE
        self.traitee_par = responsable
        self.save()

    def refuser(self, responsable):
        self.statut = StatutCandidature.REFUSEE
        self.traitee_par = responsable
        self.save()
