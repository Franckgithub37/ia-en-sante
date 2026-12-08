#!/bin/sh
# Sauvegarde de la base (pg_dump compressé) et des médias. Appelé chaque jour par le service backup.
set -eu
d=$(date +%Y%m%d-%H%M)
mkdir -p /backups
pg_dump -h db -U iaensante -d iaensante -Fc -f "/backups/base-$d.dump"
tar -czf "/backups/medias-$d.tar.gz" -C /media .
find /backups -type f -mtime +"${KEEP_DAYS:-14}" -delete
echo "Sauvegarde $d terminée"
