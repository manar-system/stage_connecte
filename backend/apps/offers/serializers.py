from apps.core.utils import compact, iso_date

from .models import StatutModification, StatutOffre

STATUT_OFFRE_API = {
    StatutOffre.BROUILLON: "draft",
    StatutOffre.EN_ATTENTE: "pending",
    StatutOffre.VALIDEE: "approved",
    StatutOffre.REFUSEE: "refused",
    StatutOffre.CLOTUREE: "closed",
    StatutOffre.SUPPRIMEE: "deleted",
}

STATUT_MODIFICATION_API = {
    StatutModification.EN_ATTENTE: "pending",
    StatutModification.ACCEPTEE: "approved",
    StatutModification.REFUSEE: "refused",
}


def serialiser_offre(o):
    return compact(
        {
            "id": str(o.id),
            "title": o.titre,
            "companyId": str(o.entreprise_id),
            "companyName": o.entreprise.nom,
            "companyVerified": o.entreprise.verifiee,
            "domain": o.type_stage,
            "workMode": o.mode_travail,
            "city": o.ville,
            "duration": o.duree,
            "startDate": o.date_debut,
            "compensation": o.remuneration,
            "about": o.description,
            "missions": list(o.missions or []),
            "profileRequired": o.profil_recherche,
            "skills": o.competences_liste(),
            "status": STATUT_OFFRE_API[o.statut],
            "refusalReason": o.motif_refus or None,
            "refusalDetails": o.details_refus or None,
            "reported": o.signalee or None,
            "reportReason": o.motif_signalement or None,
            "createdAt": iso_date(o.date_creation),
            "updatedAt": iso_date(o.date_mise_a_jour),
            "publishedAt": iso_date(o.date_publication),
            "createdByHrId": str(o.responsable_id),
        }
    )


def serialiser_modification(m):
    return compact(
        {
            "id": str(m.id),
            "offerId": str(m.offre_id),
            "companyId": str(m.offre.entreprise_id),
            "companyName": m.offre.entreprise.nom,
            "hrUserId": str(m.demandee_par_id),
            "hrName": m.demandee_par.nom_complet,
            "originalData": m.donnees_originales,
            "proposedData": m.donnees_proposees,
            "status": STATUT_MODIFICATION_API[m.statut],
            "refusalReason": m.motif_refus or None,
            "refusalDetails": m.details_refus or None,
            "submittedAt": iso_date(m.date_modification),
            "reviewedAt": iso_date(m.date_examen),
        }
    )
