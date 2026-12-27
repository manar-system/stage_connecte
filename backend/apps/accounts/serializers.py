from apps.core.utils import compact, iso_date

from .models import Role


def serialiser_entreprise(e):
    return compact(
        {
            "id": str(e.id),
            "name": e.nom,
            "sector": e.secteur_activite,
            "address": e.adresse,
            "city": e.ville,
            "website": e.site_web or None,
            "phone": e.telephone,
            "email": e.email,
            "description": e.description,
            "verified": e.verifiee,
            "proofDocumentName": e.justificatif or None,
        }
    )


def serialiser_utilisateur(u):
    donnees = {
        "id": str(u.id),
        "fullName": u.nom_complet,
        "email": u.email,
        "role": u.role,
        "status": u.statut_compte,
        "createdAt": iso_date(u.date_creation),
        "avatarInitials": u.initiales,
    }
    if u.role == Role.ETUDIANT:
        e = u.etudiant
        donnees["studentProfile"] = compact(
            {
                "phone": u.telephone,
                "address": e.adresse,
                "university": e.universite,
                "specialty": e.specialite,
                "studyLevel": e.niveau_etude,
                "defaultCvName": e.cv or None,
            }
        )
    elif u.role == Role.RH:
        donnees["companyId"] = str(u.responsablerh.entreprise_id)
    return donnees
