from django.urls import include, path

from . import views

urlpatterns = [
    path("health/", views.HealthView.as_view()),
    path("admin/reset-demo/", views.ReinitialiserDemoView.as_view()),
    path("stats/admin/", views.StatistiquesAdminView.as_view()),
    path("stats/hr/", views.StatistiquesRHView.as_view()),
    path("stats/student/", views.StatistiquesEtudiantView.as_view()),
    path("", include("apps.accounts.urls")),
    path("", include("apps.offers.urls")),
    path("", include("apps.candidatures.urls")),
    path("", include("apps.notifications.urls")),
]
