"""Chargement des données de démonstration (reprend les données du faux backend du
frontend : fixtures/demo_data.json)."""
import datetime
import json
from pathlib import Path

from django.db import transaction
from django.utils import timezone

from apps.accounts.models import (
    Administrateur,
    Entreprise,
    Etudiant,
    ResponsableRH,
    Utilisateur,
)
from apps.candidatures.models import Candidature
from apps.candidatures.serializers import API_VERS_STATUT
from apps.notifications.models import Notification
from apps.offers.models import Favori, ModificationOffre, Offre, StatutModification, StatutOffre


from .utils import MOIS_FR, separer_nom_complet

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "demo_data.json"

API_VERS_STATUT_OFFRE = {
    "draft": StatutOffre.BROUILLON,
    "pending": StatutOffre.EN_ATTENTE,
    "approved": StatutOffre.VALIDEE,
    "refused": StatutOffre.REFUSEE,
    "closed": StatutOffre.CLOTUREE,
    "deleted": StatutOffre.SUPPRIMEE,
}


def _dt(texte_date):
    """'2026-11-25' -> datetime aware (09:00, fuseau local)."""
    if not texte_date:
        return None
    jour = datetime.date.fromisoformat(texte_date)
    return timezone.make_aware(datetime.datetime.combine(jour, datetime.time(9, 0)))


def _date_notification(libelle, index):
    """Convertit « Il y a 2 h », « Hier », « 02 déc. 2026 »... en datetime."""
    maintenant = timezone.now()
    base = libelle.strip()
    parties = base.split()
    try:
        if base.startswith("Il y a") and len(parties) >= 4:
            n, unite = int(parties[2]), parties[3]
            delta = {"min": datetime.timedelta(minutes=n), "h": datetime.timedelta(hours=n),
                     "j": datetime.timedelta(days=n)}[unite]
            return maintenant - delta
        if base == "Hier":
            return maintenant - datetime.timedelta(hours=30)
        if base.startswith("Aujourd"):
            return maintenant - datetime.timedelta(hours=3)
        if len(parties) == 3 and parties[1] in MOIS_FR:
            return timezone.make_aware(
                datetime.datetime(int(parties[2]), MOIS_FR.index(parties[1]) + 1, int(parties[0]), 9)
            )
    except (ValueError, KeyError):
        pass
    return maintenant - datetime.timedelta(minutes=index)


def vider_donnees():
    Candidature.objects.all().delete()
    ModificationOffre.objects.all().delete()
    Favori.objects.all().delete()
    Notification.objects.all().delete()
    Offre.objects.all().delete()
    Utilisateur.objects.all().delete()  # supprime aussi Etudiant / ResponsableRH / Administrateur / jetons
    Entreprise.objects.all().delete()


@transaction.atomic
def charger_donnees_demo(reset=False):
    if reset:
        vider_donnees()
    donnees = json.loads(FIXTURE.read_text(encoding="utf-8"))

    entreprises = {}
    for c in donnees["companies"]:
        entreprises[c["id"]] = Entreprise.objects.create(
            nom=c["name"],
            secteur_activite=c["sector"],
            adresse=c["address"],
            ville=c.get("city", ""),
            site_web=c.get("website", ""),
            telephone=c.get("phone", ""),
            email=c.get("email", ""),
            description=c.get("description", ""),
            verifiee=c.get("verified", False),
            justificatif=c.get("proofDocumentName", ""),
        )

    utilisateurs = {}
    for u in donnees["users"]:
        prenom, nom = separer_nom_complet(u["fullName"])
        commun = dict(
            email=u["email"].lower(),
            nom=nom,
            prenom=prenom,
            statut_compte=u["status"],
            date_creation=_dt(u["createdAt"]) or timezone.now(),
        )
        if u["role"] == "student":
            p = u.get("studentProfile", {})
            obj = Etudiant(
                telephone=p.get("phone", ""),
                adresse=p.get("address", ""),
                universite=p.get("university", ""),
                specialite=p.get("specialty", ""),
                niveau_etude=p.get("studyLevel", ""),
                cv=p.get("defaultCvName", ""),
                **commun,
            )
        elif u["role"] == "hr":
            entreprise = entreprises[u["companyId"]]
            obj = ResponsableRH(
                telephone=entreprise.telephone,
                poste="Responsable RH",
                entreprise=entreprise,
                **commun,
            )
        else:
            obj = Administrateur(is_staff=False, **commun)
        obj.set_password(u["password"])
        obj.save()
        utilisateurs[u["id"]] = obj

    offres = {}
    for o in donnees["offers"]:
        offre = Offre(
            entreprise=entreprises[o["companyId"]],
            responsable=utilisateurs[o["createdByHrId"]],
            statut=API_VERS_STATUT_OFFRE[o["status"]],
            date_publication=datetime.date.fromisoformat(o["publishedAt"]) if o.get("publishedAt") else None,
            motif_refus=o.get("refusalReason", ""),
            details_refus=o.get("refusalDetails", ""),
            signalee=o.get("reported", False),
            motif_signalement=o.get("reportReason", ""),
            date_creation=_dt(o["createdAt"]),
        )
        offre.appliquer_snapshot(o)
        offre.save()
        Offre.objects.filter(pk=offre.pk).update(date_mise_a_jour=_dt(o["updatedAt"]))
        offres[o["id"]] = offre

    for m in donnees["modificationRequests"]:
        ModificationOffre.objects.create(
            offre=offres[m["offerId"]],
            demandee_par=utilisateurs[m["hrUserId"]],
            ancienne_description=m["originalData"]["about"],
            nouvelle_description=m["proposedData"]["about"],
            donnees_originales=m["originalData"],
            donnees_proposees=m["proposedData"],
            statut={"pending": StatutModification.EN_ATTENTE,
                    "approved": StatutModification.ACCEPTEE,
                    "refused": StatutModification.REFUSEE}[m["status"]],
            motif_refus=m.get("refusalReason", ""),
            details_refus=m.get("refusalDetails", ""),
            date_modification=_dt(m["submittedAt"]),
            date_examen=_dt(m.get("reviewedAt")),
        )

    for a in donnees["applications"]:
        candidature = Candidature.objects.create(
            reference=a["reference"],
            etudiant=utilisateurs[a["studentId"]],
            offre=offres[a["offerId"]],
            cv=a["cvFileName"],
            cv_taille=a.get("cvFileSizeLabel", ""),
            lettre_motivation=a.get("coverLetterFileName", ""),
            message_motivation=a["motivationMessage"],
            statut=API_VERS_STATUT[a["status"]],
            date_candidature=_dt(a["submittedAt"]),
            titre_offre=a["offerTitleSnapshot"],
            nom_entreprise=a["companyNameSnapshot"],
            nom_etudiant=a["studentName"],
            email_etudiant=a["studentEmail"],
            telephone_etudiant=a["studentPhone"],
            adresse_etudiant=a["studentAddress"],
            universite_etudiant=a["studentUniversity"],
            specialite_etudiant=a["studentSpecialty"],
            niveau_etudiant=a["studentLevel"],
        )
        Candidature.objects.filter(pk=candidature.pk).update(date_mise_a_jour=_dt(a["updatedAt"]))

    for index, n in enumerate(donnees["notifications"]):
        Notification.objects.create(
            utilisateur=utilisateurs[n["userId"]],
            titre=n["title"],
            description=n.get("description", ""),
            type=n.get("type", "info"),
            lue=n.get("read", False),
            chemin_cible=n.get("targetPath", ""),
            date_creation=_date_notification(n["createdAt"], index),
        )

    for etudiant_id, offre_ids in donnees["favoriteOfferIdsByStudent"].items():
        for offre_id in offre_ids:
            Favori.objects.create(etudiant=utilisateurs[etudiant_id], offre=offres[offre_id])
