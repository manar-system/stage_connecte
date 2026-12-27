from django.urls import path

from . import views

urlpatterns = [
    path("applications/", views.CandidatureListCreateView.as_view()),
    path("applications/<int:pk>/", views.CandidatureDetailView.as_view()),
    path("applications/<int:pk>/status/", views.CandidatureStatutView.as_view()),
]
