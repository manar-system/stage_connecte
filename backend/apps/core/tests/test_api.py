"""Tests de bout en bout de l'API (lancer : python manage.py test)."""
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Administrateur, Entreprise, Etudiant, ResponsableRH, StatutCompte
from apps.core.demo import charger_donnees_demo

MOT_DE_PASSE = "Password123!"

PAYLOAD_OFFRE = {
    "title": "Stage Développeur Python",
    "domain": "Tech",
    "workMode": "Hybride",
    "city": "Lyon",
    "duration": "6 mois",
    "startDate": "Mars 2027",
    "compensation": "900 € / mois",
    "about": "Rejoindre l'équipe backend.",
    "missions": ["Développer des API REST"],
    "profileRequired": "Étudiant en informatique",
    "skills": ["Python", "Django"],
}

PAYLOAD_CANDIDATURE = {
    "studentName": "Ines Simon",
    "studentEmail": "ines@example.com",
    "studentPhone": "0600000000",
    "studentAddress": "1 rue X",
    "studentUniversity": "Univ",
    "studentSpecialty": "Info",
    "studentLevel": "Master 2",
    "cvFileName": "cv.pdf",
    "cvFileSizeLabel": "100 Ko",
    "motivationMessage": "Je suis très motivée par ce stage.",
}


class ApiTestCase(TestCase):
    def setUp(self):
        self.entreprise = Entreprise.objects.create(nom="Acme", verifiee=True)
        self.autre_entreprise = Entreprise.objects.create(nom="Autre", verifiee=True)
        self.rh = self._creer(ResponsableRH, "rh@acme.fr", prenom="Rita", nom="Haut", entreprise=self.entreprise)
        self.rh2 = self._creer(ResponsableRH, "rh@autre.fr", prenom="Paul", nom="Autre", entreprise=self.autre_entreprise)
        self.etudiant = self._creer(Etudiant, "etu@univ.fr", prenom="Ines", nom="Simon")
        self.admin = self._creer(Administrateur, "admin@sc.fr", prenom="Ad", nom="Min")

    def _creer(self, modele, email, **champs):
        utilisateur = modele(email=email, **champs)
        utilisateur.set_password(MOT_DE_PASSE)
        utilisateur.save()
        return utilisateur

    def client_de(self, email):
        client = APIClient()
        reponse = client.post("/api/auth/login/", {"email": email, "password": MOT_DE_PASSE}, format="json")
        self.assertEqual(reponse.status_code, 200, reponse.content)
        client.credentials(HTTP_AUTHORIZATION="Token " + reponse.data["token"])
        return client

    def creer_offre_validee(self):
        rh = self.client_de("rh@acme.fr")
        offre = rh.post("/api/offers/", {**PAYLOAD_OFFRE, "asDraft": False}, format="json").data
        admin = self.client_de("admin@sc.fr")
        reponse = admin.post(f"/api/offers/{offre['id']}/approve/")
        self.assertEqual(reponse.status_code, 200, reponse.content)
        return offre["id"]


class AuthTests(ApiTestCase):
    def test_inscription_etudiant_puis_connexion(self):
        client = APIClient()
        donnees = {
            "fullName": "Camille Roux", "phone": "0601020304", "email": "camille@univ.fr",
            "password": "Secret123!", "university": "Univ", "specialty": "Info", "studyLevel": "Licence 3",
        }
        self.assertEqual(client.post("/api/auth/register/student/", donnees, format="json").status_code, 201)
        # e-mail déjà utilisé
        doublon = client.post("/api/auth/register/student/", donnees, format="json")
        self.assertEqual(doublon.status_code, 409)
        identifiants = {"email": "camille@univ.fr", "password": "Secret123!"}
        # compte en attente : connexion refusée tant que l'administrateur ne l'a pas activé
        self.assertEqual(client.post("/api/auth/login/", identifiants, format="json").status_code, 403)
        admin = self.client_de("admin@sc.fr")
        nouveau = [u for u in admin.get("/api/users/").data if u["email"] == "camille@univ.fr"][0]
        self.assertEqual(nouveau["status"], "pending")
        self.assertFalse(Etudiant.objects.get(email="camille@univ.fr").is_active)
        self.assertEqual(admin.patch(f"/api/users/{nouveau['id']}/status/", {"status": "active"}, format="json").status_code, 200)
        reponse = client.post("/api/auth/login/", identifiants, format="json")
        self.assertEqual(reponse.status_code, 200)
        self.assertTrue(Etudiant.objects.get(email="camille@univ.fr").is_active)
        self.assertEqual(reponse.data["user"]["role"], "student")
        self.assertEqual(reponse.data["user"]["fullName"], "Camille Roux")
        self.assertNotIn("password", reponse.data["user"])

    def test_identifiants_invalides_et_role_attendu(self):
        client = APIClient()
        mauvais = client.post("/api/auth/login/", {"email": "etu@univ.fr", "password": "faux"}, format="json")
        self.assertEqual(mauvais.status_code, 401)
        role = client.post(
            "/api/auth/login/",
            {"email": "etu@univ.fr", "password": MOT_DE_PASSE, "expectedRole": "admin"},
            format="json",
        )
        self.assertEqual(role.status_code, 403)

    def test_compte_suspendu_refuse(self):
        self.etudiant.statut_compte = StatutCompte.SUSPENDU
        self.etudiant.save()
        reponse = APIClient().post("/api/auth/login/", {"email": "etu@univ.fr", "password": MOT_DE_PASSE}, format="json")
        self.assertEqual(reponse.status_code, 403)

    def test_route_protegee_sans_jeton(self):
        self.assertEqual(APIClient().get("/api/offers/").status_code, 401)


class OffreTests(ApiTestCase):
    def test_publication_moderation_et_visibilite(self):
        rh = self.client_de("rh@acme.fr")
        etu = self.client_de("etu@univ.fr")
        admin = self.client_de("admin@sc.fr")

        creee = rh.post("/api/offers/", {**PAYLOAD_OFFRE, "asDraft": False}, format="json")
        self.assertEqual(creee.status_code, 201, creee.content)
        self.assertEqual(creee.data["status"], "pending")
        offre_id = creee.data["id"]

        self.assertEqual(etu.get("/api/offers/").data, [])  # pas encore validée
        self.assertEqual(len(admin.get("/api/offers/").data), 1)

        # un étudiant ne peut pas modérer
        self.assertEqual(etu.post(f"/api/offers/{offre_id}/approve/").status_code, 403)

        approuvee = admin.post(f"/api/offers/{offre_id}/approve/")
        self.assertEqual(approuvee.data["status"], "approved")
        self.assertEqual(len(etu.get("/api/offers/").data), 1)
        # le RH est notifié
        titres = [n["title"] for n in rh.get("/api/notifications/").data]
        self.assertIn("Offre approuvée", titres)

    def test_refus_exige_un_motif(self):
        rh = self.client_de("rh@acme.fr")
        admin = self.client_de("admin@sc.fr")
        offre_id = rh.post("/api/offers/", {**PAYLOAD_OFFRE, "asDraft": False}, format="json").data["id"]
        self.assertEqual(admin.post(f"/api/offers/{offre_id}/refuse/", {"reason": ""}, format="json").status_code, 400)
        refusee = admin.post(
            f"/api/offers/{offre_id}/refuse/",
            {"reason": "Description insuffisante", "details": "Merci de détailler."},
            format="json",
        )
        self.assertEqual(refusee.data["status"], "refused")
        self.assertEqual(refusee.data["refusalReason"], "Description insuffisante")

    def test_brouillon_non_visible_et_non_approuvable_par_rh(self):
        rh = self.client_de("rh@acme.fr")
        brouillon = rh.post("/api/offers/", {**PAYLOAD_OFFRE, "asDraft": True}, format="json").data
        self.assertEqual(brouillon["status"], "draft")
        # le RH ne peut pas contourner la modération
        reponse = rh.patch(f"/api/offers/{brouillon['id']}/status/", {"status": "approved"}, format="json")
        self.assertEqual(reponse.status_code, 409)

    def test_isolation_entre_entreprises(self):
        rh = self.client_de("rh@acme.fr")
        offre_id = rh.post("/api/offers/", {**PAYLOAD_OFFRE, "asDraft": True}, format="json").data["id"]
        autre = self.client_de("rh@autre.fr")
        self.assertEqual(autre.get("/api/offers/").data, [])
        reponse = autre.patch(f"/api/offers/{offre_id}/status/", {"status": "deleted"}, format="json")
        self.assertEqual(reponse.status_code, 404)

    def test_modification_d_une_offre_publiee(self):
        offre_id = self.creer_offre_validee()
        rh = self.client_de("rh@acme.fr")
        admin = self.client_de("admin@sc.fr")

        # une offre publiée ne se modifie pas directement
        direct = rh.put(f"/api/offers/{offre_id}/", {**PAYLOAD_OFFRE, "submitForValidation": False}, format="json")
        self.assertEqual(direct.status_code, 409)

        nouvelle = {**PAYLOAD_OFFRE, "compensation": "1 100 € / mois"}
        demande = rh.post(f"/api/offers/{offre_id}/modification-requests/", nouvelle, format="json")
        self.assertEqual(demande.status_code, 201, demande.content)
        self.assertEqual(demande.data["status"], "pending")
        self.assertEqual(demande.data["originalData"]["compensation"], "900 € / mois")

        # l'offre en ligne reste inchangée tant que l'admin n'a pas validé
        en_ligne = [o for o in rh.get("/api/offers/").data if o["id"] == offre_id][0]
        self.assertEqual(en_ligne["compensation"], "900 € / mois")

        # une seule demande en attente à la fois
        self.assertEqual(rh.post(f"/api/offers/{offre_id}/modification-requests/", nouvelle, format="json").status_code, 409)

        accepte = admin.post(f"/api/modification-requests/{demande.data['id']}/approve/")
        self.assertEqual(accepte.data["status"], "approved")
        en_ligne = [o for o in rh.get("/api/offers/").data if o["id"] == offre_id][0]
        self.assertEqual(en_ligne["compensation"], "1 100 € / mois")

    def test_refus_de_modification_conserve_l_offre(self):
        offre_id = self.creer_offre_validee()
        rh = self.client_de("rh@acme.fr")
        admin = self.client_de("admin@sc.fr")
        demande = rh.post(
            f"/api/offers/{offre_id}/modification-requests/",
            {**PAYLOAD_OFFRE, "title": "Autre titre"},
            format="json",
        )
        refus = admin.post(
            f"/api/modification-requests/{demande.data['id']}/refuse/",
            {"reason": "Contenu incohérent", "details": "Précisions"},
            format="json",
        )
        self.assertEqual(refus.data["status"], "refused")
        en_ligne = [o for o in rh.get("/api/offers/").data if o["id"] == offre_id][0]
        self.assertEqual(en_ligne["title"], PAYLOAD_OFFRE["title"])


class CandidatureTests(ApiTestCase):
    def test_candidature_unique_et_traitement(self):
        offre_id = self.creer_offre_validee()
        etu = self.client_de("etu@univ.fr")
        rh = self.client_de("rh@acme.fr")

        creee = etu.post("/api/applications/", {**PAYLOAD_CANDIDATURE, "offerId": offre_id}, format="json")
        self.assertEqual(creee.status_code, 201, creee.content)
        self.assertEqual(creee.data["status"], "pending")
        self.assertTrue(creee.data["reference"].startswith("CAND-"))

        doublon = etu.post("/api/applications/", {**PAYLOAD_CANDIDATURE, "offerId": offre_id}, format="json")
        self.assertEqual(doublon.status_code, 409)

        # le RH de l'entreprise voit la candidature, pas l'autre RH
        self.assertEqual(len(rh.get("/api/applications/").data), 1)
        self.assertEqual(self.client_de("rh@autre.fr").get("/api/applications/").data, [])
        refus_autre = self.client_de("rh@autre.fr").patch(
            f"/api/applications/{creee.data['id']}/status/", {"status": "accepted"}, format="json"
        )
        self.assertEqual(refus_autre.status_code, 404)

        accepte = rh.patch(f"/api/applications/{creee.data['id']}/status/", {"status": "accepted"}, format="json")
        self.assertEqual(accepte.data["status"], "accepted")
        titres = [n["title"] for n in etu.get("/api/notifications/").data]
        self.assertIn("Candidature acceptée", titres)

        # une candidature traitée ne peut plus être retirée
        self.assertEqual(etu.delete(f"/api/applications/{creee.data['id']}/").status_code, 409)

    def test_candidature_refusee_si_offre_non_validee(self):
        rh = self.client_de("rh@acme.fr")
        offre_id = rh.post("/api/offers/", {**PAYLOAD_OFFRE, "asDraft": False}, format="json").data["id"]
        etu = self.client_de("etu@univ.fr")
        reponse = etu.post("/api/applications/", {**PAYLOAD_CANDIDATURE, "offerId": offre_id}, format="json")
        self.assertEqual(reponse.status_code, 404)

    def test_cv_pdf_obligatoire_et_retrait(self):
        offre_id = self.creer_offre_validee()
        etu = self.client_de("etu@univ.fr")
        mauvais = etu.post(
            "/api/applications/", {**PAYLOAD_CANDIDATURE, "offerId": offre_id, "cvFileName": "cv.docx"}, format="json"
        )
        self.assertEqual(mauvais.status_code, 400)
        creee = etu.post("/api/applications/", {**PAYLOAD_CANDIDATURE, "offerId": offre_id}, format="json")
        self.assertEqual(etu.delete(f"/api/applications/{creee.data['id']}/").status_code, 204)
        self.assertEqual(etu.get("/api/applications/").data, [])

    def test_favoris(self):
        offre_id = self.creer_offre_validee()
        etu = self.client_de("etu@univ.fr")
        self.assertEqual(etu.post(f"/api/favorites/{offre_id}/toggle/").data, [offre_id])
        self.assertEqual(etu.get("/api/favorites/").data, [offre_id])
        self.assertEqual(etu.post(f"/api/favorites/{offre_id}/toggle/").data, [])


class DemoTests(TestCase):
    def test_chargement_des_donnees_de_demo(self):
        charger_donnees_demo()
        client = APIClient()
        reponse = client.post(
            "/api/auth/login/", {"email": "ines.simon@example.com", "password": "Password123!"}, format="json"
        )
        self.assertEqual(reponse.status_code, 200, reponse.content)
        client.credentials(HTTP_AUTHORIZATION="Token " + reponse.data["token"])
        offres = client.get("/api/offers/").data
        self.assertTrue(all(o["status"] == "approved" or o["id"] for o in offres))
        self.assertTrue(len(client.get("/api/applications/").data) >= 1)

        admin = client.post(
            "/api/auth/login/", {"email": "admin@stage-connect.fr", "password": "AdminPassword123!"}, format="json"
        )
        self.assertEqual(admin.status_code, 200)


class Sprint2Tests(ApiTestCase):
    def test_recherche_et_filtres_des_offres(self):
        self.creer_offre_validee()  # "Stage Développeur Python", Tech, Hybride, Lyon
        rh = self.client_de("rh@acme.fr")
        autre = rh.post(
            "/api/offers/",
            {**PAYLOAD_OFFRE, "title": "Stage Design", "domain": "Design", "workMode": "Sur site", "city": "Paris", "skills": ["Figma"], "asDraft": False},
            format="json",
        ).data
        self.client_de("admin@sc.fr").post(f"/api/offers/{autre['id']}/approve/")
        etu = self.client_de("etu@univ.fr")

        self.assertEqual(len(etu.get("/api/offers/").data), 2)
        self.assertEqual([o["title"] for o in etu.get("/api/offers/?search=python").data], ["Stage Développeur Python"])
        self.assertEqual([o["title"] for o in etu.get("/api/offers/?domain=Design").data], ["Stage Design"])
        self.assertEqual(len(etu.get("/api/offers/?workMode=Hybride&city=lyon").data), 1)
        self.assertEqual(etu.get("/api/offers/?search=introuvable").data, [])

    def test_favoris_ajout_doublon_et_suppression(self):
        offre_id = self.creer_offre_validee()
        etu = self.client_de("etu@univ.fr")
        ajout = etu.post("/api/favorites/", {"offerId": offre_id}, format="json")
        self.assertEqual(ajout.status_code, 201)
        self.assertEqual(ajout.data, [offre_id])
        doublon = etu.post("/api/favorites/", {"offerId": offre_id}, format="json")
        self.assertEqual(doublon.status_code, 409)  # « Favori déjà existant »
        self.assertEqual(etu.delete(f"/api/favorites/{offre_id}/").data, [])
        self.assertEqual(etu.delete(f"/api/favorites/{offre_id}/").status_code, 404)
        self.assertEqual(etu.post("/api/favorites/", {"offerId": "abc"}, format="json").status_code, 404)
        # réservé aux étudiants
        self.assertEqual(self.client_de("rh@acme.fr").post("/api/favorites/", {"offerId": offre_id}, format="json").status_code, 403)

    def test_statistiques(self):
        offre_id = self.creer_offre_validee()
        etu = self.client_de("etu@univ.fr")
        rh = self.client_de("rh@acme.fr")
        admin = self.client_de("admin@sc.fr")

        self.assertEqual(rh.get("/api/stats/hr/").data, {"receivedApplications": 0})  # aucune candidature : 0
        etu.post("/api/applications/", {**PAYLOAD_CANDIDATURE, "offerId": offre_id}, format="json")

        self.assertEqual(rh.get("/api/stats/hr/").data, {"receivedApplications": 1})
        self.assertEqual(self.client_de("rh@autre.fr").get("/api/stats/hr/").data, {"receivedApplications": 0})
        self.assertEqual(
            admin.get("/api/stats/admin/").data,
            {"totalApplications": 1, "availableOffers": 1, "publishedOffers": 1},
        )
        stats = etu.get("/api/stats/student/").data
        self.assertEqual((stats["total"], stats["pending"], stats["accepted"]), (1, 1, 0))
        # contrôle d'accès
        self.assertEqual(etu.get("/api/stats/admin/").status_code, 403)
        self.assertEqual(admin.get("/api/stats/hr/").status_code, 403)

    def test_admin_consulte_etudiants_et_responsables_rh(self):
        admin = self.client_de("admin@sc.fr")
        etudiants = admin.get("/api/users/?role=student").data
        self.assertEqual([u["email"] for u in etudiants], ["etu@univ.fr"])
        self.assertEqual(len(admin.get("/api/users/?role=hr").data), 2)

        details_rh = admin.get(f"/api/users/{self.rh.pk}/").data
        self.assertEqual(details_rh["company"]["name"], "Acme")
        self.assertEqual(admin.get(f"/api/users/{self.etudiant.pk}/").data["role"], "student")
        self.assertEqual(admin.get("/api/users/999999/").status_code, 404)

        # réservé à l'administrateur
        etu = self.client_de("etu@univ.fr")
        self.assertEqual(etu.get(f"/api/users/{self.rh.pk}/").status_code, 403)
        self.assertEqual(etu.get("/api/users/?role=hr").data, [])

    def test_suppression_etudiant_conserve_l_historique(self):
        offre_id = self.creer_offre_validee()
        etu = self.client_de("etu@univ.fr")
        etu.post("/api/applications/", {**PAYLOAD_CANDIDATURE, "offerId": offre_id}, format="json")
        etu.post("/api/favorites/", {"offerId": offre_id}, format="json")
        admin = self.client_de("admin@sc.fr")

        # seuls les étudiants sont supprimables
        self.assertEqual(admin.delete(f"/api/users/{self.rh.pk}/").status_code, 404)
        self.assertEqual(self.client_de("rh@acme.fr").delete(f"/api/users/{self.etudiant.pk}/").status_code, 403)

        self.assertEqual(admin.delete(f"/api/users/{self.etudiant.pk}/").status_code, 204)
        self.assertEqual([u for u in admin.get("/api/users/").data if u["email"] == "etu@univ.fr"], [])
        # la candidature reste visible (historique) pour le RH et l'admin
        candidatures = self.client_de("rh@acme.fr").get("/api/applications/").data
        self.assertEqual(len(candidatures), 1)
        self.assertEqual(candidatures[0]["studentEmail"], "ines@example.com")
        self.assertEqual(candidatures[0]["studentId"], "")
        # le RH peut encore traiter la candidature sans erreur
        reponse = self.client_de("rh@acme.fr").patch(
            f"/api/applications/{candidatures[0]['id']}/status/", {"status": "refused"}, format="json"
        )
        self.assertEqual(reponse.status_code, 200)
        # l'ancien jeton de l'étudiant ne fonctionne plus
        self.assertEqual(etu.get("/api/offers/").status_code, 401)

    def test_modifier_profil(self):
        rh = self.client_de("rh@acme.fr")
        reponse = rh.patch("/api/auth/me/", {"fullName": "Rita Nouvelle", "phone": "0700000000", "position": "DRH"}, format="json")
        self.assertEqual(reponse.status_code, 200, reponse.content)
        self.assertEqual(reponse.data["fullName"], "Rita Nouvelle")
        self.assertEqual(ResponsableRH.objects.get(pk=self.rh.pk).poste, "DRH")
        self.assertEqual(rh.patch("/api/auth/me/", {"fullName": "  "}, format="json").status_code, 400)
