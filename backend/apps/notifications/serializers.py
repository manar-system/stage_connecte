from apps.core.utils import compact, libelle_relatif


def serialiser_notification(n):
    return compact(
        {
            "id": str(n.id),
            "userId": str(n.utilisateur_id),
            "role": n.utilisateur.role,
            "title": n.titre,
            "description": n.description,
            "type": n.type,
            "read": n.lue,
            "createdAt": libelle_relatif(n.date_creation),
            "targetPath": n.chemin_cible or None,
        }
    )
