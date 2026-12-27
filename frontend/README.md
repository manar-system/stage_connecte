# Stage-Connect — Frontend React (Architecture 3 tiers)

Interface frontend complète pour les trois espaces de **Stage-Connect** (**Étudiant**, **Responsable RH**, **Administrateur**), construite avec **React 19**, **TypeScript**, **Vite** et **Tailwind CSS v4**.

## Palette officielle
- `#312E81` — Primaire foncé (sidebar, titres, navigation active)
- `#6366F1` — Primaire principal (boutons primaires, badges actifs, actions clés)
- `#A5B4FC` — Accent clair / bordures / survols
- `#EEF2FF` — Surface teintée / fonds secondaires
- `#FFFFFF` — Fond principal / cartes

## Architecture 3 tiers côté client

1. **Tiers 1 — `src/presentation/` (Couche Présentation)**
   - `components/ui/` : Design system réutilisable (`Button`, `Badge`, `Card`, `Input`, `Modal`, `KpiCard`, `Tabs`, `EmptyState`, `ErrorBanner`, `ToastContainer`).
   - `components/layout/` : Layouts par rôle (`DashboardLayout`, `StudentLayout`, `HrLayout`, `AdminLayout`, `AuthLayout`).
   - `components/modals/` : Modales métier (`ApplyOfferModal` en 3 étapes, `ConfirmDeleteModal`, `RefuseOfferModal`, `OfferDiffModal`, `LogoutModal`).
   - `pages/` : Écrans classés par espace (`public/`, `student/`, `hr/`, `admin/`).
   - `router/AppRouter.tsx` : Routage complet protégé par les gardes du domaine.

2. **Tiers 2 — `src/domain/` (Couche Métier & État applicatif)**
   - `rules/` : Règles pures (`authRules.ts`, `offerRules.ts`, `applicationRules.ts`, `moderationRules.ts`) — validation des formulaires, blocage des doublons de candidature, motif de refus obligatoire, diff Avant/Après des offres publiées, isolation par entreprise.
   - `context/` : `AuthContext` et `AppDataContext`.
   - `hooks/` : `useAuth`, `useStudentWorkspace`, `useHrWorkspace`, `useAdminWorkspace`.
   - `guards/RouteGuards.tsx` : `ProtectedRoute` (contrôle de rôle strict et interdiction de revenir sur une page protégée via le bouton « Retour » après déconnexion) et `GuestOnlyRoute`.

3. **Tiers 3 — `src/services/` (Couche Accès aux données & Services)**
   - `types/models.ts` : Modèles TypeScript (`User`, `CompanyInfo`, `Offer`, `OfferModificationRequest`, `Application`, `AppNotification`).
   - `api/` : Services typés (`authService`, `offerService`, `applicationService`, `userService`, `notificationService`).
   - `storage/storageAdapter.ts` & `mocks/mockDatabase.ts` : Simulateur de base de données persistante (`localStorage`).

## Où brancher votre backend réel ?
Remplacez uniquement les implémentations des fichiers dans `src/services/api/*.ts` par des appels HTTP (`fetch` ou `axios`) vers vos endpoints REST/GraphQL, sans modifier les composants `src/presentation/` ni les règles métier `src/domain/`.

## Lancer en local
```bash
npm install
npm run dev
```

## Comptes de démonstration
- **Étudiant** : `ines.simon@example.com` / `Password123!`
- **Responsable RH (Studio Noroît)** : `maelle.durand@example.com` / `Password123!`
- **Administrateur** : `admin@stage-connect.fr` / `AdminPassword123!`

## Sprint 2 — fonctionnalités frontend

| Fonctionnalité demandée | Écran / implémentation frontend |
|---|---|
| Consultation et modification du profil étudiant | `StudentProfilePage.tsx` (`/etudiant/profil`) |
| Consultation et modification du profil RH / entreprise | `HrCompanyProfilePage.tsx` (`/rh/profil-entreprise`) |
| Déconnexion étudiant, RH et administrateur | `DashboardLayout.tsx` + `AuthContext.logout()` |
| Récupération du mot de passe | `ForgotPasswordPage.tsx` (`/mot-de-passe-oublie`) |
| Recherche et filtrage des offres | `ExploreOffersPage.tsx` (mot-clé, ville, domaine, modalité) |
| Consultation des candidatures reçues | `HrApplicationsPage.tsx` (`/rh/candidatures`) |
| Suivi du statut des candidatures étudiant | `StudentApplicationsPage.tsx` + `StudentDashboardPage.tsx` |
| Suppression d'une offre | `HrOffersPage.tsx` (RH) et `AdminAllOffersPage.tsx` (admin) |
| Accepter / refuser une modification d'offre publiée | `AdminValidationPage.tsx` + `offerService.ts` |
| Ajouter / supprimer des favoris | `ExploreOffersPage.tsx`, `OfferDetailPage.tsx`, `StudentFavoritesPage.tsx` |
| Statistiques candidatures et offres | Dashboards étudiant, RH et admin |

Les écrans utilisent actuellement un jeu de données de démonstration persistant dans `localStorage`. Les actions et validations sont donc simulées côté frontend. Pour la version connectée, ton amie doit remplacer les fonctions dans `src/services/api/` par les appels vers son backend et conserver les mêmes modèles/types autant que possible.

### Lancement
```bash
npm install
npm run dev
```

### Important pour l'intégration backend
- `authService.ts` : inscription, connexion, session, déconnexion et reset password.
- `userService.ts` : profils, statuts de compte et favoris.
- `offerService.ts` : recherche/liste d'offres, suppression, soumission et modération des modifications.
- `applicationService.ts` : candidatures et changement de statut.
- `notificationService.ts` : notifications.

Le formulaire « mot de passe oublié » est une simulation frontend : il ne délivre pas de véritable e-mail ou token sécurisé tant que le backend n'implémente pas l'envoi et la validation d'un lien de réinitialisation.
