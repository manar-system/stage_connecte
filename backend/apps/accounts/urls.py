from django.urls import path

from . import views

urlpatterns = [
    path("auth/register/student/", views.InscriptionEtudiantView.as_view()),
    path("auth/register/hr/", views.InscriptionRHView.as_view()),
    path("auth/login/", views.ConnexionView.as_view()),
    path("auth/demo-login/", views.ConnexionDemoView.as_view()),
    path("auth/logout/", views.DeconnexionView.as_view()),
    path("auth/me/", views.MoiView.as_view()),
    path("auth/password-reset/request/", views.DemandeReinitialisationView.as_view()),
    path("auth/password-reset/confirm/", views.ConfirmationReinitialisationView.as_view()),
    path("users/", views.UtilisateurListView.as_view()),
    path("users/me/student-profile/", views.ProfilEtudiantView.as_view()),
    path("users/<int:pk>/", views.UtilisateurDetailView.as_view()),
    path("users/<int:pk>/status/", views.UtilisateurStatutView.as_view()),
    path("companies/", views.EntrepriseListView.as_view()),
    path("companies/<int:pk>/", views.EntrepriseDetailView.as_view()),
]
