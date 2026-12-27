from django.urls import path

from . import views

urlpatterns = [
    path("offers/", views.OffreListCreateView.as_view()),
    path("offers/<int:pk>/", views.OffreDetailView.as_view()),
    path("offers/<int:pk>/modification-requests/", views.OffreModificationDemandeView.as_view()),
    path("offers/<int:pk>/status/", views.OffreStatutRHView.as_view()),
    path("offers/<int:pk>/approve/", views.OffreApprouverView.as_view()),
    path("offers/<int:pk>/refuse/", views.OffreRefuserView.as_view()),
    path("offers/<int:pk>/remove/", views.OffreRetirerView.as_view()),
    path("modification-requests/", views.ModificationListView.as_view()),
    path("modification-requests/<int:pk>/approve/", views.ModificationApprouverView.as_view()),
    path("modification-requests/<int:pk>/refuse/", views.ModificationRefuserView.as_view()),
    path("favorites/", views.FavoriListView.as_view()),
    path("favorites/<int:pk>/", views.FavoriSupprimerView.as_view()),
    path("favorites/<int:pk>/toggle/", views.FavoriBasculerView.as_view()),
]
