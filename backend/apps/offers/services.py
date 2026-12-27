"""OffreService (diagramme de séquence « Publication et modération d'une offre »
et « Consultation »)."""
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from apps.accounts.models import Role
from apps.core.errors import ServiceError
from apps.core.utils import texte
from apps.notifications.services import NotificationService

from .models import (
    Favori,
    ModificationOffre,
    Offre,
    STATUTS_VISIBLES,
    StatutModification,
    StatutOffre,
)

DOMAINES = ["Design", "Data", "Tech", "Marketing", "RH", "Gestion de projet", "Commerce"]
MODES_TRAVAIL = ["Hybride", "Sur site", "Télétravail"]

STATUTS_HR_API = {
    "closed": StatutOffre.CLOTUREE,
    "approved": StatutOffre.VALIDEE,
    "deleted": StatutOffre.SUPPRIMEE,
}


def _liste_de_textes(valeur):
    if not isinstance(valeur, list):
        return []
    return [str(v).strip() for v in valeur if str(v).strip()]


class OffreService:
    # ------------------------------------------------------------------ validation
    @staticmethod
    def valider_donnees(payload, brouillon):
        if not isinstance(payload, dict):
            raise ServiceError("Données de l'offre invalides.")
        donnees = {
            "title": texte(payload, "title"),
            "domain": texte(payload, "domain"),
            "workMode": texte(payload, "workMode"),
            "city": texte(payload, "city"),
            "duration": texte(payload, "duration"),
            "startDate": texte(payload, "startDate"),
            "compensation": texte(payload, "compensation"),
            "about": texte(payload, "about"),
            "missions": _liste_de_textes(payload.get("missions")),
            "profileRequired": texte(payload, "profileRequired"),
            "skills": _liste_de_textes(payload.get("skills")),
        }
        if not donnees["title"]:
            raise ServiceError("L’intitulé du stage est obligatoire.")
        if len(donnees["title"]) > 200:
            raise ServiceError("L’intitulé du stage est trop long (200 caractères maximum).")
        if donnees["domain"] not in DOMAINES:
            raise ServiceError("Le domaine est obligatoire ou invalide.")
        if donnees["workMode"] not in MODES_TRAVAIL:
            raise ServiceError("Le mode de travail est obligatoire ou invalide.")
        if not donnees["city"]:
            raise ServiceError("La ville est obligatoire.")
        if not brouillon:
            if not donnees["about"]:
                raise ServiceError("La description du stage est obligatoire.")
            if not donnees["profileRequired"]:
                raise ServiceError("Le profil recherché est obligatoire.")
            if not donnees["missions"]:
                raise ServiceError("Veuillez préciser au moins une mission.")
        return donnees

    # ------------------------------------------------------------------ lecture
    @staticmethod
    def rechercher_offres_validees():
        """rechercherOffresValidees()"""
        return Offre.objects.select_related("entreprise").filter(statut__in=STATUTS_VISIBLES)

    @staticmethod
    def rechercher_offres_en_attente():
        """rechercherOffresEnAttente() / récupérerOffres()"""
        return Offre.objects.select_related("entreprise").filter(statut=StatutOffre.EN_ATTENTE)

    @staticmethod
    def lister_pour(utilisateur):
        offres = Offre.objects.select_related("entreprise")
        if utilisateur.role == Role.ADMIN:
            return offres
        if utilisateur.role == Role.RH:
            return offres.filter(entreprise_id=utilisateur.responsablerh.entreprise_id)
        # Étudiant : offres validées + celles liées à ses candidatures / favoris
        return offres.filter(
            Q(statut__in=STATUTS_VISIBLES)
            | Q(candidatures__etudiant_id=utilisateur.pk)
            | Q(favoris__etudiant_id=utilisateur.pk)
        ).distinct()

    @staticmethod
    def rechercher(offres, terme):
        """rechercher() : recherche texte (titre, description, entreprise, ville, compétences)."""
        terme = (terme or "").strip()
        if not terme:
            return offres
        return offres.filter(
            Q(titre__icontains=terme)
            | Q(description__icontains=terme)
            | Q(entreprise__nom__icontains=terme)
            | Q(ville__icontains=terme)
            | Q(competences_requises__icontains=terme)
            | Q(type_stage__icontains=terme)
        )

    @staticmethod
    def filtrer(offres, domaine="", mode_travail="", ville="", entreprise_id=""):
        """filtrer() : filtres par domaine, mode de travail, ville, entreprise."""
        if domaine:
            offres = offres.filter(type_stage=domaine)
        if mode_travail:
            offres = offres.filter(mode_travail=mode_travail)
        if ville:
            offres = offres.filter(ville__icontains=ville)
        if str(entreprise_id).isdigit():
            offres = offres.filter(entreprise_id=int(entreprise_id))
        return offres

    @classmethod
    def lister_filtre(cls, utilisateur, params):
        """Liste des offres visibles par l'utilisateur, avec ?search= &domain= &workMode= &city= &companyId="""
        offres = cls.lister_pour(utilisateur)
        offres = cls.rechercher(offres, params.get("search"))
        return cls.filtrer(
            offres,
            params.get("domain", ""),
            params.get("workMode", ""),
            params.get("city", ""),
            params.get("companyId", ""),
        )

    @classmethod
    def consulter_details(cls, utilisateur, offre_id):
        """consulterDetails(idOffre) -> rechercherOffre(idOffre)"""
        try:
            return cls.lister_pour(utilisateur).get(pk=offre_id)
        except Offre.DoesNotExist:
            raise ServiceError("Offre introuvable.", 404)

    # ------------------------------------------------------------------ Responsable RH
    @staticmethod
    def _offre_de_entreprise(rh, offre_id):
        try:
            return Offre.objects.select_related("entreprise").get(
                pk=offre_id, entreprise_id=rh.responsablerh.entreprise_id
            )
        except Offre.DoesNotExist:
            raise ServiceError("Offre introuvable ou non autorisée pour votre entreprise.", 404)

    @classmethod
    @transaction.atomic
    def creer_offre(cls, rh, payload, brouillon):
        """creerOffre(donnees) -> enregistrerOffre(donnees) -> sauvegarderOffre()"""
        donnees = cls.valider_donnees(payload, brouillon)
        responsable = rh.responsablerh
        offre = Offre(
            entreprise_id=responsable.entreprise_id,
            responsable=responsable,
            statut=StatutOffre.BROUILLON,
        )
        offre.appliquer_snapshot(donnees)
        offre.save()
        if not brouillon:
            offre.publier()  # statut EN_ATTENTE : « offre en attente »
            NotificationService.notifier_administrateurs(
                "Nouvelle offre à valider",
                f"{offre.titre} · {offre.entreprise.nom}",
                "info",
                "/admin/validation",
            )
        return offre

    @classmethod
    @transaction.atomic
    def mettre_a_jour_non_publiee(cls, rh, offre_id, payload, soumettre):
        offre = cls._offre_de_entreprise(rh, offre_id)
        if offre.est_visible:
            raise ServiceError(
                "Une offre publiée ne peut être modifiée que via une demande de modification.", 409
            )
        if offre.statut == StatutOffre.SUPPRIMEE:
            raise ServiceError("Cette offre a été supprimée.", 409)
        donnees = cls.valider_donnees(payload, brouillon=not soumettre)
        offre.appliquer_snapshot(donnees)
        if soumettre:
            offre.publier()
            NotificationService.notifier_administrateurs(
                "Offre resoumise pour validation",
                f"{offre.titre} · {offre.entreprise.nom}",
                "info",
                "/admin/validation",
            )
        else:
            if offre.statut == StatutOffre.REFUSEE:
                offre.statut = StatutOffre.BROUILLON
            offre.save()
        return offre

    @classmethod
    @transaction.atomic
    def soumettre_modification(cls, rh, offre_id, payload):
        """ModificationOffre.soumettreModification() : l'offre publiée reste en ligne."""
        offre = cls._offre_de_entreprise(rh, offre_id)
        if not offre.est_visible:
            raise ServiceError(
                "Seule une offre publiée peut faire l'objet d'une demande de modification.", 409
            )
        if offre.historique.filter(statut=StatutModification.EN_ATTENTE).exists():
            raise ServiceError(
                "Une demande de modification est déjà en attente pour cette offre.", 409
            )
        donnees = cls.valider_donnees(payload, brouillon=False)
        modification = ModificationOffre.objects.create(
            offre=offre,
            demandee_par=rh.responsablerh,
            ancienne_description=offre.description,
            nouvelle_description=donnees["about"],
            donnees_originales=offre.snapshot(),
            donnees_proposees=donnees,
        )
        NotificationService.notifier_administrateurs(
            "Demande de modification soumise",
            f"{offre.titre} ({offre.entreprise.nom}) attend votre validation.",
            "warning",
            "/admin/validation",
        )
        return modification

    @classmethod
    @transaction.atomic
    def changer_statut_par_rh(cls, rh, offre_id, statut_api):
        statut = STATUTS_HR_API.get(statut_api)
        if statut is None:
            raise ServiceError("Statut invalide.")
        offre = cls._offre_de_entreprise(rh, offre_id)
        if statut == StatutOffre.CLOTUREE and not offre.est_visible:
            raise ServiceError("Seule une offre publiée peut être clôturée.", 409)
        if statut == StatutOffre.VALIDEE and offre.statut != StatutOffre.CLOTUREE:
            raise ServiceError("Seule une offre clôturée peut être réactivée.", 409)
        if statut == StatutOffre.SUPPRIMEE and offre.statut == StatutOffre.SUPPRIMEE:
            raise ServiceError("Cette offre est déjà supprimée.", 409)
        offre.changer_statut(statut)
        return offre

    # ------------------------------------------------------------------ Administrateur
    @classmethod
    @transaction.atomic
    def moderer_offre(cls, admin, offre_id, decision, motif="", details=""):
        """modererOffre(id, decision) -> changerStatut(VALIDEE | REFUSEE)"""
        try:
            offre = Offre.objects.select_related("entreprise", "responsable").get(pk=offre_id)
        except Offre.DoesNotExist:
            raise ServiceError("Offre introuvable.", 404)
        if offre.statut != StatutOffre.EN_ATTENTE:
            raise ServiceError("Seule une offre en attente peut être modérée.", 409)

        offre.moderee_par = admin.administrateur
        if decision == StatutOffre.VALIDEE:
            if offre.date_publication is None:
                offre.date_publication = timezone.localdate()
            offre.motif_refus = ""
            offre.details_refus = ""
            offre.changer_statut(StatutOffre.VALIDEE)
            NotificationService.notifier(
                offre.responsable,
                "Offre approuvée",
                f"{offre.titre} est désormais publiée et visible par les étudiants.",
                "success",
                "/rh/offres",
            )
        elif decision == StatutOffre.REFUSEE:
            if not texte({"m": motif}, "m"):
                raise ServiceError("Le motif de refus est obligatoire.")
            offre.motif_refus = texte({"m": motif}, "m")
            offre.details_refus = texte({"d": details}, "d")
            offre.changer_statut(StatutOffre.REFUSEE)
            NotificationService.notifier(
                offre.responsable,
                "Offre refusée",
                f"{offre.titre} · Motif : {offre.motif_refus}.",
                "error",
                "/rh/offres",
            )
        else:
            raise ServiceError("Décision invalide.")
        return offre

    @staticmethod
    @transaction.atomic
    def retirer_offre(admin, offre_id, motif=""):
        try:
            offre = Offre.objects.select_related("entreprise", "responsable").get(pk=offre_id)
        except Offre.DoesNotExist:
            raise ServiceError("Offre introuvable.", 404)
        if offre.statut == StatutOffre.SUPPRIMEE:
            raise ServiceError("Cette offre est déjà supprimée.", 409)
        motif = texte({"m": motif}, "m")
        offre.motif_refus = motif or "Supprimée par modération administrateur"
        offre.moderee_par = admin.administrateur
        offre.changer_statut(StatutOffre.SUPPRIMEE)  # les candidatures sont conservées
        NotificationService.notifier(
            offre.responsable,
            "Offre retirée par l’administration",
            f"{offre.titre} a été retirée des offres disponibles."
            + (f" Motif : {motif}" if motif else ""),
            "warning",
            "/rh/offres",
        )
        return offre

    # ------------------------------------------------------------------ modifications
    @staticmethod
    def lister_modifications_pour(utilisateur):
        modifications = ModificationOffre.objects.select_related(
            "offre", "offre__entreprise", "demandee_par"
        )
        if utilisateur.role == Role.ADMIN:
            return modifications
        if utilisateur.role == Role.RH:
            return modifications.filter(
                offre__entreprise_id=utilisateur.responsablerh.entreprise_id
            )
        return modifications.none()

    @staticmethod
    @transaction.atomic
    def traiter_modification(admin, modification_id, decision, motif="", details=""):
        try:
            modification = ModificationOffre.objects.select_related(
                "offre", "offre__entreprise", "demandee_par"
            ).get(pk=modification_id)
        except ModificationOffre.DoesNotExist:
            raise ServiceError("Demande de modification introuvable.", 404)
        if modification.statut != StatutModification.EN_ATTENTE:
            raise ServiceError("Cette demande a déjà été traitée.", 409)

        administrateur = admin.administrateur
        offre = modification.offre
        if decision == StatutModification.ACCEPTEE:
            if offre.statut == StatutOffre.SUPPRIMEE:
                raise ServiceError("L'offre associée a été supprimée.", 409)
            modification.accepter(administrateur)
            NotificationService.notifier(
                modification.demandee_par,
                "Modification d’offre acceptée",
                f"Les modifications sur {offre.titre} sont désormais en ligne.",
                "success",
                "/rh/offres",
            )
        elif decision == StatutModification.REFUSEE:
            motif = texte({"m": motif}, "m")
            if not motif:
                raise ServiceError("Le motif de refus est obligatoire.")
            modification.refuser(administrateur, motif, texte({"d": details}, "d"))
            NotificationService.notifier(
                modification.demandee_par,
                "Modification d’offre refusée",
                f"La modification de {offre.titre} a été refusée ({motif}). "
                "La version d’origine reste en ligne.",
                "error",
                "/rh/offres",
            )
        else:
            raise ServiceError("Décision invalide.")
        return modification


class FavoriService:
    """FavoriController (US17 : ajouter aux favoris, US18 : supprimer des favoris)."""

    @staticmethod
    def lister(etudiant):
        return [str(i) for i in Favori.objects.filter(etudiant=etudiant).values_list("offre_id", flat=True)]

    @classmethod
    def ajouter_favori(cls, etudiant, offre_id):
        """ajouterFavori(idEtudiant, idOffre) : vérifie si le favori existe, sinon l'enregistre."""
        try:
            offre = Offre.objects.get(pk=offre_id, statut__in=STATUTS_VISIBLES)
        except (Offre.DoesNotExist, ValueError, TypeError):
            raise ServiceError("Offre introuvable.", 404)
        _, cree = Favori.ajouter(etudiant, offre)
        if not cree:  # alt [Favori déjà existant]
            raise ServiceError("Cette offre est déjà dans vos favoris.", 409)
        return cls.lister(etudiant)

    @classmethod
    def supprimer_favori(cls, etudiant, offre_id):
        favori = Favori.objects.filter(etudiant=etudiant, offre_id=offre_id).first()
        if favori is None:
            raise ServiceError("Ce favori n'existe pas.", 404)
        favori.supprimer()
        return cls.lister(etudiant)

    @classmethod
    def basculer(cls, etudiant, offre_id):
        """Raccourci utilisé par le frontend (bouton cœur) : ajoute ou retire."""
        if Favori.objects.filter(etudiant=etudiant, offre_id=offre_id).exists():
            return cls.supprimer_favori(etudiant, offre_id)
        return cls.ajouter_favori(etudiant, offre_id)
