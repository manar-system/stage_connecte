"""Diagramme de classes : Utilisateur (abstraite) et ses spécialisations, Entreprise."""
from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.contrib.auth.models import PermissionsMixin
from django.db import models
from django.utils import timezone


class Role(models.TextChoices):
    ETUDIANT = "student", "Étudiant"
    RH = "hr", "Responsable RH"
    ADMIN = "admin", "Administrateur"


class StatutCompte(models.TextChoices):
    ACTIF = "active", "Actif"
    EN_ATTENTE = "pending", "En attente de validation"
    SUSPENDU = "suspended", "Suspendu"


class UtilisateurManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("L'adresse e-mail est obligatoire.")
        user = self.model(email=self.normalize_email(email).lower(), **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        """`createsuperuser` crée toujours un Administrateur (Utilisateur est abstraite)."""
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("statut_compte", StatutCompte.ACTIF)
        admin = Administrateur(email=self.normalize_email(email).lower(), **extra_fields)
        admin.set_password(password)
        admin.save(using=self._db)
        return admin


class Utilisateur(AbstractBaseUser, PermissionsMixin):
    """Classe abstraite du diagramme (jamais instanciée seule : voir Etudiant,
    ResponsableRH, Administrateur). Le champ `password` correspond à `motDePasse`
    (stocké haché)."""

    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100, blank=True)
    email = models.EmailField(unique=True)
    telephone = models.CharField(max_length=30, blank=True)
    role = models.CharField(max_length=10, choices=Role.choices)
    statut_compte = models.CharField(
        max_length=10, choices=StatutCompte.choices, default=StatutCompte.ACTIF
    )
    date_creation = models.DateTimeField(default=timezone.now)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = UtilisateurManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["nom", "prenom"]

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return f"{self.nom_complet} <{self.email}>"

    def save(self, *args, **kwargs):
        # is_active est synchronisé avec le statut : seul un compte ACTIF (validé par
        # l'administrateur) peut s'authentifier ; en attente ou suspendu => is_active = False.
        self.is_active = self.statut_compte == StatutCompte.ACTIF
        super().save(*args, **kwargs)

    @property
    def nom_complet(self):
        return f"{self.prenom} {self.nom}".strip()

    @property
    def initiales(self):
        parties = self.nom_complet.split()
        if not parties:
            return ""
        if len(parties) == 1:
            return parties[0][:2].upper()
        return (parties[0][0] + parties[-1][0]).upper()

    @property
    def profil(self):
        """Instance de la classe fille correspondant au rôle."""
        if self.role == Role.ETUDIANT:
            return self.etudiant
        if self.role == Role.RH:
            return self.responsablerh
        if self.role == Role.ADMIN:
            return self.administrateur
        return self


class Entreprise(models.Model):
    nom = models.CharField(max_length=200)
    adresse = models.CharField(max_length=300, blank=True)
    secteur_activite = models.CharField(max_length=150, blank=True)
    description = models.TextField(blank=True)
    # Informations complémentaires affichées par le frontend
    ville = models.CharField(max_length=100, blank=True)
    site_web = models.CharField(max_length=200, blank=True)
    telephone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    verifiee = models.BooleanField(default=False)
    justificatif = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return self.nom


class Etudiant(Utilisateur):
    niveau_etude = models.CharField(max_length=100, blank=True)
    specialite = models.CharField(max_length=150, blank=True)
    cv = models.CharField(max_length=255, blank=True)
    universite = models.CharField(max_length=200, blank=True)
    adresse = models.CharField(max_length=300, blank=True)

    def save(self, *args, **kwargs):
        self.role = Role.ETUDIANT
        super().save(*args, **kwargs)


class ResponsableRH(Utilisateur):
    poste = models.CharField(max_length=150, blank=True)
    # « travaille pour » : 0..* responsables -> 1 entreprise
    entreprise = models.ForeignKey(
        Entreprise, on_delete=models.PROTECT, related_name="responsables"
    )

    def save(self, *args, **kwargs):
        self.role = Role.RH
        super().save(*args, **kwargs)


class Administrateur(Utilisateur):
    def save(self, *args, **kwargs):
        self.role = Role.ADMIN
        super().save(*args, **kwargs)
