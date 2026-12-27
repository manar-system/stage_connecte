"""AuthService (diagramme de séquence « Inscription et authentification »)."""

from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework.authtoken.models import Token

from apps.core.errors import ServiceError
from apps.core.utils import separer_nom_complet, texte
from apps.notifications.services import NotificationService

from .models import (
    Entreprise,
    Etudiant,
    ResponsableRH,
    Role,
    StatutCompte,
    Utilisateur,
)


class AuthService:
    # ------------------------------------------------------------------ inscription
    @staticmethod
    def rechercher_email(email):
        """rechercherEmail(email) -> Base de données."""
        return Utilisateur.objects.filter(email__iexact=email.strip()).first()

    @staticmethod
    def _verifier_mot_de_passe(mot_de_passe):
        try:
            validate_password(mot_de_passe)
        except ValidationError as exc:
            raise ServiceError(" ".join(exc.messages))

    @classmethod
    def verifier_donnees(cls, donnees, role):
        """verifierDonnees(donnees) : champs obligatoires, format, e-mail déjà utilisé."""
        champs = ["fullName", "email", "password", "phone"]
        if role == Role.ETUDIANT:
            champs += ["university", "specialty", "studyLevel"]
        else:
            champs += ["companyName", "address", "sector"]
        for champ in champs:
            if not texte(donnees, champ):
                raise ServiceError("Tous les champs obligatoires doivent être renseignés.")

        email = texte(donnees, "email").lower()
        try:
            validate_email(email)
        except ValidationError:
            raise ServiceError("Adresse e-mail invalide.")
        cls._verifier_mot_de_passe(str(donnees.get("password")))

        if cls.rechercher_email(email):  # alt [Email déjà utilisé] -> erreurEmail
            if role == Role.RH:
                raise ServiceError("Cette adresse e-mail professionnelle est déjà utilisée.", 409)
            raise ServiceError("Cette adresse e-mail est déjà associée à un compte.", 409)
        return email

    @classmethod
    def inscrire_etudiant(cls, donnees):
        email = cls.verifier_donnees(donnees, Role.ETUDIANT)
        prenom, nom = separer_nom_complet(texte(donnees, "fullName"))
        try:
            with transaction.atomic():
                etudiant = Etudiant(  # enregistrerUtilisateur()
                    email=email,
                    nom=nom,
                    prenom=prenom,
                    telephone=texte(donnees, "phone"),
                    statut_compte=StatutCompte.EN_ATTENTE,  # activé ensuite par l'administrateur
                    universite=texte(donnees, "university"),
                    specialite=texte(donnees, "specialty"),
                    niveau_etude=texte(donnees, "studyLevel"),
                    adresse="Adresse à compléter",
                )
                etudiant.set_password(str(donnees["password"]))
                etudiant.save()
        except IntegrityError:
            raise ServiceError("Cette adresse e-mail est déjà associée à un compte.", 409)

        NotificationService.notifier_administrateurs(
            "Nouvelle inscription étudiant",
            f"{etudiant.nom_complet} · {etudiant.universite}",
            "info",
            "/admin/demandes",
        )
        return etudiant

    @classmethod
    def inscrire_rh(cls, donnees):
        email = cls.verifier_donnees(donnees, Role.RH)
        prenom, nom = separer_nom_complet(texte(donnees, "fullName"))
        adresse = texte(donnees, "address")
        ville = adresse.split(",")[-1].strip().split(" ")[-1] if adresse else ""
        try:
            with transaction.atomic():
                entreprise = Entreprise.objects.create(
                    nom=texte(donnees, "companyName"),
                    secteur_activite=texte(donnees, "sector"),
                    adresse=adresse,
                    ville=ville or adresse,
                    site_web=texte(donnees, "website"),
                    telephone=texte(donnees, "phone"),
                    email=email,
                    description=f"Entreprise du secteur {texte(donnees, 'sector')} inscrite sur Stage-Connect.",
                    verifiee=False,  # vérifiée à l'activation du compte
                    justificatif=texte(donnees, "proofDocumentName"),
                )
                rh = ResponsableRH(
                    email=email,
                    nom=nom,
                    prenom=prenom,
                    telephone=texte(donnees, "phone"),
                    statut_compte=StatutCompte.EN_ATTENTE,  # activé ensuite par l'administrateur
                    poste="Responsable RH",
                    entreprise=entreprise,
                )
                rh.set_password(str(donnees["password"]))
                rh.save()
        except IntegrityError:
            raise ServiceError("Cette adresse e-mail professionnelle est déjà utilisée.", 409)

        NotificationService.notifier_administrateurs(
            "Nouvelle inscription Responsable RH",
            f"{rh.nom_complet} · {entreprise.nom}",
            "info",
            "/admin/demandes",
        )
        return rh, entreprise

    # ------------------------------------------------------------------ connexion
    @classmethod
    def authentifier(cls, email, mot_de_passe, role_attendu=None):
        """authentifier() : rechercherUtilisateur(email) puis contrôle des identifiants."""
        utilisateur = cls.rechercher_email(email or "")
        if not utilisateur or not utilisateur.check_password(mot_de_passe or ""):
            raise ServiceError(
                "Adresse e-mail ou mot de passe incorrect. Vérifie les informations fournies.", 401
            )
        if utilisateur.statut_compte == StatutCompte.SUSPENDU:
            raise ServiceError("Ce compte a été suspendu par un administrateur.", 403)
        if utilisateur.statut_compte == StatutCompte.EN_ATTENTE:
            raise ServiceError(
                "Ce compte est en attente de validation par un administrateur.", 403
            )
        if role_attendu and utilisateur.role != role_attendu:
            if role_attendu == Role.ADMIN:
                raise ServiceError(
                    "Accès refusé : cet espace est strictement réservé aux administrateurs.", 403
                )
            raise ServiceError("Ce compte ne correspond pas au rôle sélectionné.", 403)
        return utilisateur

    @staticmethod
    def ouvrir_session(utilisateur):
        """ouvrirSession() : jeton d'API associé à l'utilisateur."""
        jeton, _ = Token.objects.get_or_create(user=utilisateur)
        return jeton.key

    @staticmethod
    def fermer_session(utilisateur):
        Token.objects.filter(user=utilisateur).delete()

    @classmethod
    def connexion_demo(cls, role):
        if not settings.DEMO_MODE:
            raise ServiceError("La connexion de démonstration est désactivée.", 403)
        utilisateur = Utilisateur.objects.filter(
            role=role, statut_compte=StatutCompte.ACTIF
        ).order_by("id").first()
        if not utilisateur:
            raise ServiceError("Aucun compte de démonstration actif disponible pour ce rôle.", 404)
        return utilisateur

    # ------------------------------------------------------------------ mot de passe oublié
    @classmethod
    def demander_reinitialisation(cls, email):
        utilisateur = cls.rechercher_email(email or "")
        if not utilisateur:
            raise ServiceError("Aucun compte trouvé avec cette adresse e-mail.", 404)
        uid = urlsafe_base64_encode(force_bytes(utilisateur.pk))
        jeton = f"{uid}:{default_token_generator.make_token(utilisateur)}"
        if settings.PASSWORD_RESET_DEMO_MODE:
            return jeton
        send_mail(
            "Stage-Connect : réinitialisation du mot de passe",
            f"Votre code de réinitialisation : {jeton}",
            settings.DEFAULT_FROM_EMAIL,
            [utilisateur.email],
        )
        return None

    @classmethod
    def reinitialiser_mot_de_passe(cls, email, jeton, nouveau_mot_de_passe):
        utilisateur = cls.rechercher_email(email or "")
        invalide = ServiceError("Lien de réinitialisation invalide ou expiré.", 400)
        if not utilisateur or not jeton or ":" not in jeton:
            raise invalide
        uid, _, secret = jeton.partition(":")
        try:
            pk = force_str(urlsafe_base64_decode(uid))
        except (ValueError, TypeError, OverflowError):
            raise invalide
        if str(utilisateur.pk) != pk or not default_token_generator.check_token(utilisateur, secret):
            raise invalide
        cls._verifier_mot_de_passe(nouveau_mot_de_passe or "")
        utilisateur.set_password(nouveau_mot_de_passe)
        utilisateur.save()
        Token.objects.filter(user=utilisateur).delete()  # invalide les sessions existantes

    # ------------------------------------------------------------------ profils
    @staticmethod
    def mettre_a_jour_profil_etudiant(utilisateur, nom_complet, profil):
        etudiant = utilisateur.etudiant
        if not texte({"n": nom_complet}, "n"):
            raise ServiceError("Le nom est obligatoire.")
        etudiant.prenom, etudiant.nom = separer_nom_complet(nom_complet)
        etudiant.telephone = texte(profil, "phone")
        etudiant.adresse = texte(profil, "address")
        etudiant.universite = texte(profil, "university")
        etudiant.specialite = texte(profil, "specialty")
        etudiant.niveau_etude = texte(profil, "studyLevel")
        etudiant.cv = texte(profil, "defaultCvName")
        etudiant.save()
        return etudiant

    @staticmethod
    def modifier_profil(utilisateur, donnees):
        """modifierProfil() (US06/US08) : nom, téléphone et, pour un RH, le poste."""
        if "fullName" in donnees:
            nom_complet = texte(donnees, "fullName")
            if not nom_complet:
                raise ServiceError("Le nom est obligatoire.")
            utilisateur.prenom, utilisateur.nom = separer_nom_complet(nom_complet)
        if "phone" in donnees:
            utilisateur.telephone = texte(donnees, "phone")
        utilisateur.save()
        if utilisateur.role == Role.RH and "position" in donnees:
            rh = utilisateur.responsablerh
            rh.poste = texte(donnees, "position")
            rh.save()
        return Utilisateur.objects.get(pk=utilisateur.pk)

    @staticmethod
    def consulter_utilisateurs(role=None):
        """consulterEtudiants() (US37) / consulterResponsablesRH() (US38) / liste complète."""
        utilisateurs = Utilisateur.objects.all()
        if role:
            utilisateurs = utilisateurs.filter(role=role)
        return utilisateurs

    @staticmethod
    def consulter_details(utilisateur_id):
        """consulterDetailsEtudiant() (US39) / consulterDetailsRH() (US40)."""
        try:
            return Utilisateur.objects.get(pk=utilisateur_id)
        except Utilisateur.DoesNotExist:
            raise ServiceError("Utilisateur introuvable.", 404)

    @staticmethod
    @transaction.atomic
    def supprimer_etudiant(utilisateur_id):
        """supprimerEtudiant() (US41) : supprime le compte ; les candidatures déjà envoyées
        restent dans l'historique (clé étudiant mise à NULL, données copiées conservées)."""
        try:
            etudiant = Utilisateur.objects.get(pk=utilisateur_id, role=Role.ETUDIANT)
        except Utilisateur.DoesNotExist:
            raise ServiceError("Étudiant introuvable.", 404)
        etudiant.delete()

    @staticmethod
    def mettre_a_jour_entreprise(utilisateur, entreprise_id, donnees):
        if utilisateur.responsablerh.entreprise_id != entreprise_id:
            raise ServiceError("Vous ne pouvez modifier que le profil de votre entreprise.", 403)
        entreprise = Entreprise.objects.get(pk=entreprise_id)
        correspondance = {
            "name": "nom",
            "sector": "secteur_activite",
            "address": "adresse",
            "city": "ville",
            "website": "site_web",
            "phone": "telephone",
            "email": "email",
            "description": "description",
        }
        for cle, champ in correspondance.items():
            if cle in donnees:
                setattr(entreprise, champ, texte(donnees, cle))
        if not entreprise.nom:
            raise ServiceError("Le nom de l'entreprise est obligatoire.")
        entreprise.save()
        return entreprise

    @staticmethod
    def changer_statut_compte(admin, utilisateur_id, statut):
        if statut not in StatutCompte.values:
            raise ServiceError("Statut de compte invalide.")
        try:
            utilisateur = Utilisateur.objects.get(pk=utilisateur_id)
        except Utilisateur.DoesNotExist:
            raise ServiceError("Utilisateur introuvable.", 404)
        if utilisateur.pk == admin.pk:
            raise ServiceError("Vous ne pouvez pas modifier le statut de votre propre compte.", 403)
        utilisateur.statut_compte = statut
        utilisateur.save()
        if statut == StatutCompte.SUSPENDU:
            Token.objects.filter(user=utilisateur).delete()
        if statut == StatutCompte.ACTIF and utilisateur.role == Role.RH:
            Entreprise.objects.filter(pk=utilisateur.responsablerh.entreprise_id).update(
                verifiee=True
            )
        return utilisateur
