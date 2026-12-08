#!/bin/sh
# Branche le forum sur les comptes du site (DiscourseConnect) et pose les réglages de départ.
# Usage, sur le serveur, après le premier « ./launcher rebuild app » :
#   DISCOURSE_CONNECT_SECRET=... sh configurer-sso.sh
# Le secret est le même que celui du fichier /opt/ia-en-sante/.env. Il n'est écrit nulle part ailleurs.
set -eu
: "${DISCOURSE_CONNECT_SECRET:?Renseigner DISCOURSE_CONNECT_SECRET}"
SITE="${SITE_URL:-https://ia-en-sante.fr}"
docker exec -e DCS="$DISCOURSE_CONNECT_SECRET" -e RAILS_ENV=production -u discourse -w /var/www/discourse app \
  bundle exec rails runner "
SiteSetting.title = \"Forum IA en santé\"
SiteSetting.default_locale = \"fr\"
SiteSetting.login_required = false
SiteSetting.discourse_connect_url = \"$SITE/forum/sso\"
SiteSetting.discourse_connect_secret = ENV.fetch(\"DCS\")
SiteSetting.enable_discourse_connect = true
SiteSetting.discourse_connect_overrides_email = true
SiteSetting.discourse_connect_overrides_name = true
SiteSetting.discourse_connect_overrides_username = true
SiteSetting.logout_redirect = \"$SITE/mon-compte\"
SiteSetting.contact_email = \"contact@ia-en-sante.fr\"
puts \"DiscourseConnect activé\"
"
