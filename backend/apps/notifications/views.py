from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import serialiser_notification
from .services import NotificationService


class NotificationListView(APIView):
    def get(self, request):
        notifications = NotificationService.lister(request.user).select_related("utilisateur")
        return Response([serialiser_notification(n) for n in notifications])


class NotificationLueView(APIView):
    def post(self, request, pk):
        NotificationService.marquer_lue(request.user, pk)
        return Response(status=status.HTTP_204_NO_CONTENT)


class NotificationToutLuView(APIView):
    def post(self, request):
        NotificationService.tout_marquer_lu(request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)
