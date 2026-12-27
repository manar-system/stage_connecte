from django.conf import settings
from django.db import models
from django.utils import timezone


class Notification(models.Model):
    TYPES = [
        ("info", "Information"),
        ("success", "Succès"),
        ("warning", "Avertissement"),
        ("error", "Erreur"),
    ]

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications"
    )
    titre = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    type = models.CharField(max_length=10, choices=TYPES, default="info")
    lue = models.BooleanField(default=False)
    date_creation = models.DateTimeField(default=timezone.now)
    chemin_cible = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["-date_creation", "-id"]

    def __str__(self):
        return f"{self.titre} -> {self.utilisateur_id}"
