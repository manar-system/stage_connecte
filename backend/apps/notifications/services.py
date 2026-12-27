from apps.core.errors import ServiceError

from .models import Notification


class NotificationService:
    @staticmethod
    def notifier(utilisateur, titre, description="", type_="info", chemin=""):
        if utilisateur is None:
            return None
        return Notification.objects.create(
            utilisateur=utilisateur,
            titre=titre,
            description=description,
            type=type_,
            chemin_cible=chemin,
        )

    @staticmethod
    def notifier_administrateurs(titre, description="", type_="info", chemin=""):
        from apps.accounts.models import Role, Utilisateur

        admins = Utilisateur.objects.filter(role=Role.ADMIN, is_active=True)
        Notification.objects.bulk_create(
            [
                Notification(
                    utilisateur=a,
                    titre=titre,
                    description=description,
                    type=type_,
                    chemin_cible=chemin,
                )
                for a in admins
            ]
        )

    @staticmethod
    def lister(utilisateur):
        return Notification.objects.filter(utilisateur=utilisateur)

    @staticmethod
    def marquer_lue(utilisateur, notification_id):
        mises_a_jour = Notification.objects.filter(
            pk=notification_id, utilisateur=utilisateur
        ).update(lue=True)
        if not mises_a_jour:
            raise ServiceError("Notification introuvable.", 404)

    @staticmethod
    def tout_marquer_lu(utilisateur):
        Notification.objects.filter(utilisateur=utilisateur, lue=False).update(lue=True)
