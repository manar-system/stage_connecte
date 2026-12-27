# Stage-Connect — Backend (Django + PostgreSQL) — Sprints 1 et 2

API REST Django (Django REST Framework) qui remplace le faux backend `localStorage` du frontend.
Architecture alignée sur les diagrammes UML du Sprint 1 : **contrôleurs** (`views.py`) →
**services** (`services.py`) → **modèles / base de données** (`models.py`).

## Installation

Prérequis : Python 3.11+, PostgreSQL 14+.

```bash
# 1. Créer l'utilisateur et la base PostgreSQL (une seule fois)
psql -U postgres -f setup_postgres.sql

# 2. Installer et initialiser (Linux/macOS)
./setup.sh
```

Équivalent manuel (Windows : `.venv\Scripts\activate` à la place de `source .venv/bin/activate`) :

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # puis adapter DB_USER / DB_PASSWORD si besoin
python manage.py makemigrations accounts offers candidatures notifications
python manage.py migrate
python manage.py seed_demo      # comptes et données de démonstration
python manage.py runserver      # http://127.0.0.1:8000
```

Les migrations ne sont volontairement pas pré-générées : `makemigrations` les crée à partir des modèles.

### Comptes de démonstration
| Rôle | E-mail | Mot de passe |
|---|---|---|
| Étudiant | `ines.simon@example.com` | `Password123!` |
| Responsable RH (Studio Noroît) | `maelle.durand@example.com` | `Password123!` |
| Administrateur | `admin@stage-connect.fr` | `AdminPassword123!` |

`python manage.py seed_demo --reset` réinitialise toutes les données. Pour accéder à l'admin Django
(`/admin/`) : `python manage.py createsuperuser`.

### Tests
```bash
python manage.py test                    # nécessite le droit CREATEDB (accordé par setup_postgres.sql)
DB_ENGINE=sqlite python manage.py test   # alternative sans PostgreSQL
```

## Correspondance avec les diagrammes

### Diagramme de classes
| Diagramme | Code |
|---|---|
| `Utilisateur` (abstraite) : id, nom, prenom, email, motDePasse, telephone | `accounts.Utilisateur` (`password` = `motDePasse`, **haché**). Héritage multi-tables ; `createsuperuser` crée un `Administrateur` |
| `Etudiant` : niveauEtude, specialite, cv | `accounts.Etudiant` (+ `universite`, `adresse` requis par le frontend) |
| `ResponsableRH` : poste ; *travaille pour* → Entreprise | `accounts.ResponsableRH` (FK `entreprise`) |
| `Administrateur` | `accounts.Administrateur` |
| `Entreprise` : nom, adresse, secteurActivite, description | `accounts.Entreprise` (+ ville, site_web, telephone, email, verifiee, justificatif) |
| `Offre` : titre, description, typeStage, competencesRequises, datePublication, dateLimite, statut | `offers.Offre` — *propose* (`entreprise`), *publie* (`responsable`), *modère* (`moderee_par`) |
| `StatutOffre` : EN_ATTENTE, VALIDEE, REFUSEE | `offers.StatutOffre` (+ BROUILLON, CLOTUREE, SUPPRIMEE pour les écrans existants). Une offre `VALIDEE` est publiée et visible des étudiants |
| `ModificationOffre` : dateModification, ancienneDescription, nouvelleDescription, statut | `offers.ModificationOffre` — *historique* (composition, `offre`), *demande* (`demandee_par`), *examine* (`examinee_par`) ; + snapshots JSON avant/après pour l'écran de comparaison |
| `Candidature` : dateCandidature, cv, lettreMotivation, statut | `candidatures.Candidature` — *effectue* (`etudiant`), *reçoit* (`offre`), *traite* (`traitee_par`) ; contrainte d'unicité (étudiant, offre) |
| `StatutCandidature` : EN_ATTENTE, ACCEPTEE, REFUSEE | `candidatures.StatutCandidature` (+ EN_COURS_EXAMEN pour l'écran RH) |

Opérations : `Offre.publier()/modifier()`, `ModificationOffre.accepter()/refuser()/soumettre_modification()`,
`Candidature.postuler()/accepter()/refuser()`.

### Diagrammes de séquence
| Séquence | Contrôleur → Service |
|---|---|
| Inscription / authentification | `accounts/views.py` (AuthController) → `AuthService.verifier_donnees → rechercher_email → inscrire_* ` ; `authentifier → ouvrir_session` |
| Consultation et candidature | `OffreListCreateView`/`OffreDetailView` → `OffreService.rechercher_offres_validees / consulter_details` ; `CandidatureListCreateView` → `CandidatureService.creer_candidature → verifier_candidature_existante` (409 si doublon) |
| Publication et modération | `OffreListCreateView.post` → `OffreService.creer_offre` (statut EN_ATTENTE) ; `OffreApprouverView/OffreRefuserView` → `OffreService.moderer_offre` → `changer_statut(VALIDEE/REFUSEE)` |

### Diagramme de cas d'utilisation
Chaque cas passe par « S'authentifier » (jeton `Authorization: Token …`) et les permissions
`IsEtudiant` / `IsResponsableRH` / `IsAdministrateur` (`apps/core/permissions.py`).

## Principales routes (`/api/…`)
| Route | Rôle | Action |
|---|---|---|
| `POST auth/register/student/`, `auth/register/hr/` | public | inscription |
| `POST auth/login/`, `auth/logout/`, `GET auth/me/` | — | session |
| `GET offers/` | tous | étudiant : offres validées ; RH : ses offres ; admin : toutes |
| `POST offers/` · `PUT offers/<id>/` | RH | créer / modifier une offre non publiée |
| `POST offers/<id>/modification-requests/` | RH | demande de modification d'une offre publiée |
| `PATCH offers/<id>/status/` | RH | clôturer / réactiver / supprimer |
| `POST offers/<id>/approve/ · refuse/ · remove/` | admin | modération |
| `GET modification-requests/` · `POST …/<id>/approve/ · refuse/` | RH / admin | modifications |
| `GET/POST applications/` · `PATCH applications/<id>/status/` · `DELETE applications/<id>/` | étudiant / RH | candidatures |
| `GET users/` · `PATCH users/<id>/status/` | admin | gestion des comptes |
| `GET/PATCH companies/…` · `PUT users/me/student-profile/` | RH / étudiant | profils |
| `GET favorites/` · `POST favorites/<id>/toggle/` | étudiant | favoris |
| `GET notifications/` · `POST notifications/<id>/read/`, `notifications/read-all/` | tous | notifications |

Les erreurs sont renvoyées sous la forme `{"message": "..."}` (affiché tel quel par le frontend).

## Règles métier appliquées côté serveur
- Une offre créée est `EN_ATTENTE` ; seul un administrateur la valide ou la refuse (motif obligatoire).
- Seules les offres validées sont visibles des étudiants.
- Un RH ne voit et ne modifie que les offres/candidatures de **son** entreprise.
- Une offre publiée ne se modifie que par **demande de modification** validée par l'admin ; l'offre reste inchangée tant que la demande est en attente ou refusée.
- Un étudiant ne peut postuler qu'une fois par offre (CV PDF et message de motivation ≥ 15 caractères obligatoires).
- Supprimer une offre la passe en `SUPPRIMEE` : l'historique des candidatures est conservé.
- Un compte `suspended` ou `pending` ne peut pas se connecter.

## Points d'attention
- **Mot de passe oublié** : l'ancien frontend changeait le mot de passe sans aucune preuve de propriété de l'e-mail
  (faille). Le backend exige un jeton. En `PASSWORD_RESET_DEMO_MODE=True` (développement) il est renvoyé dans la
  réponse, ce qui permet au parcours existant de fonctionner ; en production, mettre `False` (envoi par e-mail) et
  ajouter un champ « code reçu » au frontend.
- `DEMO_MODE=True` active la connexion démo et le bouton « réinitialiser » ; **à désactiver en production**.
- Les CV / lettres de motivation : seuls les **noms de fichiers** sont enregistrés (comme dans le frontend, qui
  n'envoie pas les fichiers).
- Jetons d'API sans expiration (simple pour un projet académique) ; à remplacer par JWT si nécessaire.

## Sprint 2

### Mise à jour depuis le Sprint 1 (base de données existante)
Deux modèles changent (`Candidature.etudiant` devient nullable, l'énumération `StatutOffre` perd `PUBLIEE`).
Conservez vos fichiers de migration existants, puis :
```bash
python manage.py makemigrations accounts offers candidatures notifications
python manage.py migrate
```

### Correspondance avec les diagrammes du Sprint 2
| Diagramme | Code |
|---|---|
| `Utilisateur.consulterProfil()` / `modifierProfil()` / `recupererMotDePasse()` | `GET` / `PATCH /api/auth/me/` (`AuthService.modifier_profil`) ; `POST /api/auth/password-reset/request/` + `confirm/` |
| `Etudiant.ajouterFavori()` / `supprimerFavori()` — séquence **US17** | `FavoriService.ajouter_favori` : `POST /api/favorites/ {offerId}` → 201, ou **409 « déjà dans vos favoris »** (branche « Favori déjà existant ») ; `DELETE /api/favorites/<offerId>/` (US18). `Favori.ajouter()/supprimer()`, `dateAjout` |
| `Etudiant.suivreCandidature()` (US21) | `GET /api/stats/student/` → total, en attente, en cours, acceptées, refusées |
| `Offre.rechercher()` / `filtrer()` (US15, US16) | `GET /api/offers/?search=&domain=&workMode=&city=&companyId=` (`OffreService.rechercher/filtrer`) |
| `Offre.supprimer()` (US26) | `PATCH /api/offers/<id>/status/ {status:"deleted"}` → suppression logique |
| `Candidature.consulter()` / `compterCandidatures()` | méthodes du modèle `Candidature` |
| `StatistiqueService` (US31, US33, US34, US35) | `apps/core/services.py` : `GET /api/stats/admin/` → `totalApplications`, `availableOffers`, `publishedOffers` ; `GET /api/stats/hr/` → `receivedApplications` (**0** si aucune candidature, séquence US35) |
| `Administrateur.consulterEtudiants()` / `consulterResponsablesRH()` (US37, US38) | `GET /api/users/?role=student` / `?role=hr` |
| `Administrateur.consulterDetailsEtudiant()` / `consulterDetailsRH()` (US39, US40) | `GET /api/users/<id>/` (pour un RH : inclut `company`) |
| `Administrateur.supprimerEtudiant()` (US41) | `DELETE /api/users/<id>/` : seuls les comptes étudiants ; favoris et notifications supprimés, **candidatures conservées** (clé étudiant mise à `NULL`, nom/e-mail/CV copiés dans la candidature) |
| Examiner / accepter / refuser une modification (US51, US52) | déjà couverts au Sprint 1 (`/api/modification-requests/…`) |

Choix de lecture des diagrammes :
- **US35** compte les candidatures reçues sur les offres publiées **par ce responsable RH** (`compterCandidaturesParRH`).
  L'écran RH du frontend affiche, lui, toutes les candidatures de l'**entreprise** : les deux chiffres sont identiques
  tant qu'il n'y a qu'un responsable RH par entreprise.
- **US34** « offres publiées » = offres ayant été validées au moins une fois (même clôturées ou retirées ensuite) ;
  **US33** « offres disponibles » = offres actuellement validées.
- Les endpoints `/api/stats/*` et `/api/users/<id>/` existent côté API ; les écrans du frontend calculent déjà ces chiffres
  à partir des listes et n'ont pas été modifiés pour les appeler.
