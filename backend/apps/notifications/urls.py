from django.urls import path

from . import views

urlpatterns = [
    path("notifications/", views.NotificationListView.as_view()),
    path("notifications/read-all/", views.NotificationToutLuView.as_view()),
    path("notifications/<int:pk>/read/", views.NotificationLueView.as_view()),
]
