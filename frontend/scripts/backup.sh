#!/bin/bash

BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/atelier_backup_$TIMESTAMP.sqlite"

mkdir -p $BACKUP_DIR

# Sauvegarde de la base de données
if docker-compose exec -T backend test -f /app/data/atelier.db; then
    docker-compose exec -T backend cat /app/data/atelier.db > $BACKUP_FILE
    echo "✅ Backup créé: $BACKUP_FILE"
    
    # Garder seulement les 10 derniers backups
    ls -t $BACKUP_DIR/atelier_backup_*.sqlite | tail -n +11 | xargs rm -f
else
    echo "⚠️  Base de données non trouvée"
fi