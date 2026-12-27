from apps.core.utils import compact, iso_date

from .models import StatutCandidature

STATUT_CANDIDATURE_API = {
    StatutCandidature.EN_ATTENTE: "pending",
    StatutCandidature.EN_COURS_EXAMEN: "in_review",
    StatutCandidature.ACCEPTEE: "accepted",
    StatutCandidature.REFUSEE: "refused",
}
API_VERS_STATUT = {v: k for k, v in STATUT_CANDIDATURE_API.items()}


def serialiser_candidature(c):
    return compact(
        {
            "id": str(c.id),
            "reference": c.reference,
            "offerId": str(c.offre_id),
            "offerTitleSnapshot": c.titre_offre,
            "companyId": str(c.offre.entreprise_id),
            "companyNameSnapshot": c.nom_entreprise,
            "studentId": str(c.etudiant_id) if c.etudiant_id else "",
            "studentName": c.nom_etudiant,
            "studentEmail": c.email_etudiant,
            "studentPhone": c.telephone_etudiant,
            "studentAddress": c.adresse_etudiant,
            "studentUniversity": c.universite_etudiant,
            "studentSpecialty": c.specialite_etudiant,
            "studentLevel": c.niveau_etudiant,
            "cvFileName": c.cv,
            "cvFileSizeLabel": c.cv_taille,
            "coverLetterFileName": c.lettre_motivation or None,
            "motivationMessage": c.message_motivation,
            "status": STATUT_CANDIDATURE_API[c.statut],
            "submittedAt": iso_date(c.date_candidature),
            "updatedAt": iso_date(c.date_mise_a_jour),
        }
    )
