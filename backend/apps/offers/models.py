"""Diagramme de classes : Offre, ModificationOffre (+ énumérations StatutOffre /
StatutModification). Favori est un ajout nécessaire au frontend."""
from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.accounts.models import Administrateur, Entreprise, ResponsableRH


class StatutOffre(models.TextChoices):
    # Valeurs du diagramme
    EN_ATTENTE = "EN_ATTENTE", "En attente"
    VALIDEE = "VALIDEE", "Validée"  # offre validée = publiée et visible des étudiants
    REFUSEE = "REFUSEE", "Refusée"
    # Valeurs ajoutées pour couvrir les écrans existants (brouillon, clôture, suppression)
    BROUILLON = "BROUILLON", "Brouillon"
    CLOTUREE = "CLOTUREE", "Clôturée"
    SUPPRIMEE = "SUPPRIMEE", "Supprimée"


# Offres visibles par les étudiants
STATUTS_VISIBLES = (StatutOffre.VALIDEE,)


class StatutModification(models.TextChoices):
    EN_ATTENTE = "EN_ATTENTE", "En attente"
    ACCEPTEE = "ACCEPTEE", "Acceptée"
    REFUSEE = "REFUSEE", "Refusée"


class Offre(models.Model):
    titre = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    type_stage = models.CharField(max_length=100)  # domaine du stage (Design, Data, Tech...)
    competences_requises = models.TextField(blank=True)  # liste séparée par des virgules
    date_publication = models.DateField(null=True, blank=True)
    date_limite = models.DateField(null=True, blank=True)
    statut = models.CharField(
        max_length=12, choices=StatutOffre.choices, default=StatutOffre.BROUILLON
    )

    # Champs complémentaires utilisés par le frontend
    mode_travail = models.CharField(max_length=30)
    ville = models.CharField(max_length=100)
    duree = models.CharField(max_length=100, blank=True)
    date_debut = models.CharField(max_length=100, blank=True)  # texte libre ("Février 2027")
    remuneration = models.CharField(max_length=100, blank=True)
    missions = models.JSONField(default=list, blank=True)
    profil_recherche = models.TextField(blank=True)
    motif_refus = models.CharField(max_length=255, blank=True)
    details_refus = models.TextField(blank=True)
    signalee = models.BooleanField(default=False)
    motif_signalement = models.CharField(max_length=255, blank=True)
    date_creation = models.DateTimeField(default=timezone.now)
    date_mise_a_jour = models.DateTimeField(auto_now=True)

    # « propose » : Entreprise 1 -> 0..* Offre
    entreprise = models.ForeignKey(Entreprise, on_delete=models.PROTECT, related_name="offres")
    # « publie » : ResponsableRH 1 -> 0..* Offre
    responsable = models.ForeignKey(ResponsableRH, on_delete=models.PROTECT, related_name="offres")
    # « modère » : Administrateur 1 -> 0..* Offre
    moderee_par = models.ForeignKey(
        Administrateur, null=True, blank=True, on_delete=models.SET_NULL, related_name="offres_moderees"
    )

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return f"{self.titre} ({self.statut})"

    @property
    def est_visible(self):
        return self.statut in STATUTS_VISIBLES

    # -- snapshot (OfferSnapshot du frontend) ------------------------------------
    def competences_liste(self):
        return [c.strip() for c in self.competences_requises.split(",") if c.strip()]

    def snapshot(self):
        return {
            "title": self.titre,
            "domain": self.type_stage,
            "workMode": self.mode_travail,
            "city": self.ville,
            "duration": self.duree,
            "startDate": self.date_debut,
            "compensation": self.remuneration,
            "about": self.description,
            "missions": list(self.missions or []),
            "profileRequired": self.profil_recherche,
            "skills": self.competences_liste(),
        }

    def appliquer_snapshot(self, donnees):
        self.titre = donnees["title"]
        self.type_stage = donnees["domain"]
        self.mode_travail = donnees["workMode"]
        self.ville = donnees["city"]
        self.duree = donnees["duration"]
        self.date_debut = donnees["startDate"]
        self.remuneration = donnees["compensation"]
        self.description = donnees["about"]
        self.missions = list(donnees["missions"])
        self.profil_recherche = donnees["profileRequired"]
        self.competences_requises = ", ".join(donnees["skills"])

    # -- opérations du diagramme --------------------------------------------------
    def changer_statut(self, statut):
        self.statut = statut
        self.save()

    def publier(self):
        """publier() : soumet l'offre à la modération (statut EN_ATTENTE)."""
        self.motif_refus = ""
        self.details_refus = ""
        self.changer_statut(StatutOffre.EN_ATTENTE)

    def modifier(self, donnees):
        """modifier() : applique de nouvelles données (hors offre publiée)."""
        self.appliquer_snapshot(donnees)
        self.save()

    def supprimer(self):
        """supprimer() : suppression logique (les candidatures restent dans l'historique)."""
        self.changer_statut(StatutOffre.SUPPRIMEE)


class ModificationOffre(models.Model):
    date_modification = models.DateTimeField(default=timezone.now)
    ancienne_description = models.TextField(blank=True)
    nouvelle_description = models.TextField(blank=True)
    # Versions complètes avant / après (écran de comparaison du frontend)
    donnees_originales = models.JSONField(default=dict)
    donnees_proposees = models.JSONField(default=dict)
    statut = models.CharField(
        max_length=12, choices=StatutModification.choices, default=StatutModification.EN_ATTENTE
    )
    motif_refus = models.CharField(max_length=255, blank=True)
    details_refus = models.TextField(blank=True)
    date_examen = models.DateTimeField(null=True, blank=True)

    # « historique » : composition Offre 1 -> 0..* ModificationOffre
    offre = models.ForeignKey(Offre, on_delete=models.CASCADE, related_name="historique")
    # « demande » : ResponsableRH 1 -> 0..* ModificationOffre
    demandee_par = models.ForeignKey(
        ResponsableRH, on_delete=models.PROTECT, related_name="modifications_demandees"
    )
    # « examine » : Administrateur 1 -> 0..* ModificationOffre
    examinee_par = models.ForeignKey(
        Administrateur,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="modifications_examinees",
    )

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return f"Modification #{self.pk} de l'offre {self.offre_id} ({self.statut})"

    def soumettre_modification(self):
        self.statut = StatutModification.EN_ATTENTE
        self.save()

    def accepter(self, administrateur):
        """accepter() : la nouvelle version remplace l'offre publiée."""
        self.offre.appliquer_snapshot(self.donnees_proposees)
        self.offre.save()
        self.statut = StatutModification.ACCEPTEE
        self.examinee_par = administrateur
        self.date_examen = timezone.now()
        self.save()

    def refuser(self, administrateur, motif, details=""):
        """refuser() : l'offre publiée reste intacte."""
        self.statut = StatutModification.REFUSEE
        self.motif_refus = motif
        self.details_refus = details
        self.examinee_par = administrateur
        self.date_examen = timezone.now()
        self.save()


class Favori(models.Model):
    etudiant = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="favoris"
    )
    offre = models.ForeignKey(Offre, on_delete=models.CASCADE, related_name="favoris")
    date_creation = models.DateTimeField(default=timezone.now)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["etudiant", "offre"], name="favori_unique")
        ]
        ordering = ["-id"]

    @property
    def date_ajout(self):
        """Attribut `dateAjout` du diagramme (stocké dans date_creation)."""
        return self.date_creation

    @classmethod
    def ajouter(cls, etudiant, offre):
        """ajouter() -> (favori, créé). `créé` vaut False si le favori existait déjà."""
        return cls.objects.get_or_create(etudiant=etudiant, offre=offre)

    def supprimer(self):
        """supprimer()"""
        self.delete()
