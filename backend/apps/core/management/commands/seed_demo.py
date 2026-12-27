from django.core.management.base import BaseCommand

from apps.accounts.models import Utilisateur
from apps.core.demo import charger_donnees_demo


class Command(BaseCommand):
    help = "Charge les données de démonstration (comptes, entreprises, offres, candidatures)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Supprime toutes les données existantes avant le chargement.",
        )

    def handle(self, *args, **options):
        if not options["reset"] and Utilisateur.objects.exists():
            self.stdout.write(
                self.style.WARNING(
                    "La base contient déjà des utilisateurs : rien n'a été chargé. "
                    "Utilisez --reset pour tout réinitialiser."
                )
            )
            return
        charger_donnees_demo(reset=options["reset"])
        self.stdout.write(self.style.SUCCESS("Données de démonstration chargées."))
        self.stdout.write("  Étudiant : ines.simon@example.com / Password123!")
        self.stdout.write("  RH       : maelle.durand@example.com / Password123!")
        self.stdout.write("  Admin    : admin@stage-connect.fr / AdminPassword123!")
