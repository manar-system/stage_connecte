from rest_framework.permissions import BasePermission

from apps.accounts.models import Role


class _RolePermission(BasePermission):
    role = None
    message = "Accès refusé pour votre rôle."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.role == self.role)


class IsEtudiant(_RolePermission):
    role = Role.ETUDIANT


class IsResponsableRH(_RolePermission):
    role = Role.RH


class IsAdministrateur(_RolePermission):
    role = Role.ADMIN
