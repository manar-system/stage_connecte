from django.contrib import admin

from .models import Administrateur, Entreprise, Etudiant, ResponsableRH

admin.site.register(Entreprise)
admin.site.register(Etudiant)
admin.site.register(ResponsableRH)
admin.site.register(Administrateur)
