#!/usr/bin/env bash
# Installation du backend (Linux / macOS). Sous Windows : voir README.md (commandes équivalentes).
set -euo pipefail
cd "$(dirname "$0")"

python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

[ -f .env ] || cp .env.example .env

python manage.py makemigrations accounts offers candidatures notifications
python manage.py migrate
python manage.py seed_demo

echo
echo "Backend prêt. Démarrage : source .venv/bin/activate && python manage.py runserver"
