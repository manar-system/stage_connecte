import datetime

from django.utils import timezone

MOIS_FR = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]


def iso_date(value):
    """datetime/date -> 'YYYY-MM-DD' (None reste None)."""
    if value is None:
        return None
    if isinstance(value, datetime.datetime):
        if timezone.is_aware(value):
            value = timezone.localtime(value)
        return value.date().isoformat()
    return value.isoformat()


def libelle_relatif(value):
    """Format d'affichage des notifications ("Il y a 2 h", "Hier", ...)."""
    delta = timezone.now() - value
    secondes = int(delta.total_seconds())
    if secondes < 60:
        return "À l’instant"
    if secondes < 3600:
        return f"Il y a {secondes // 60} min"
    if secondes < 86400:
        return f"Il y a {secondes // 3600} h"
    if secondes < 172800:
        return "Hier"
    if secondes < 7 * 86400:
        return f"Il y a {secondes // 86400} j"
    local = timezone.localtime(value)
    return f"{local.day:02d} {MOIS_FR[local.month - 1]} {local.year}"


def separer_nom_complet(nom_complet):
    """'Inès Simon' -> ('Inès', 'Simon') ; un seul mot -> ('', mot)."""
    parties = (nom_complet or "").strip().split()
    if not parties:
        return "", ""
    if len(parties) == 1:
        return "", parties[0]
    return parties[0], " ".join(parties[1:])


def compact(donnees):
    """Retire les clés à None (champs optionnels du frontend)."""
    return {k: v for k, v in donnees.items() if v is not None}


def texte(donnees, cle, defaut=""):
    valeur = donnees.get(cle, defaut)
    if valeur is None:
        return defaut
    return str(valeur).strip()
