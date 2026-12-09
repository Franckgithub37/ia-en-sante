# IA en santé

Site de la communauté francophone de l'IA en santé : bancs d'essai d'outils, forum, vidéos d'astuces, actualités, masterclass, podcast, pages par métier. Animé par Elliacare.

- **Site et administration** : Next.js 16 + Payload CMS 3 (administration en français sur `/admin`), base PostgreSQL 16.
- **Forum** : Discourse auto-hébergé sur le même serveur, connecté aux comptes du site (DiscourseConnect).
- **Automatisation** : n8n publie les actualités validées dans Notion (voir [docs/automatisation-n8n.md](docs/automatisation-n8n.md)).
- **CRM** : chaque inscription part dans HubSpot (formulaire ou application privée).
- **Mesure** : Google Tag Manager / GA4 et HubSpot, chargés seulement après accord (bandeau conforme CNIL). Suivi individuel des membres uniquement s'ils l'acceptent, purgé après 13 mois.

## Ce que permet l'administration

| Rubrique | Ce qu'on y fait |
|---|---|
| Tableau de bord | Membres, actifs du jour, rétention à J+7 et J+30, temps moyen par jour, inscriptions et actifs par jour sur 30 jours, répartition par métier, pages les plus lues, export CSV filtré (métier, région, date, abonnés) |
| Actualités | Brouillons, relecture, publication programmée, sources obligatoires, encadré « Ce que ça change », galerie, métiers concernés, réception depuis n8n |
| Bancs d'essai | Fiche outil, tâches testées, notes sur 5 critères (note globale calculée), points forts, limites, liens d'intérêt obligatoires |
| Vidéos d'astuces | Fichier vidéo ou lien YouTube / Vimeo (lecteur sans cookie), étapes, transcription, réservé aux membres ou non |
| Masterclass | Date, intervenant, programme, lien d'inscription, replay réservé aux membres |
| Podcast | Épisodes, fichier audio ou lien, notes, transcription |
| Pages métier | Cas d'usage, FAQ, lien vers la catégorie du forum |
| Pages | Charte, règles du forum, mentions légales, confidentialité, cookies |
| Membres | Fiche, statut (actif / suspendu), note de modération, consentements, synchronisation HubSpot |
| Activité des membres | Pages vues et temps passé, par personne et par jour (membres consentants) |
| Équipe | Rôles : administrateur, éditeur, testeur, modérateur, automatisation (clé d'API) |
| Réglages | Page d'accueil (accroche, chiffres, FAQ, à la une), réglages du site (éditeur, contact, réseaux) |

Les membres peuvent télécharger leurs données et supprimer leur compte depuis **Mon compte**.

## Développement local

Prérequis : Node.js 22, PostgreSQL 16.

```sh
cp .env.example .env          # puis renseigner PAYLOAD_SECRET (openssl rand -hex 32)
npm ci
npm run seed                  # crée l'administrateur (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD) et les contenus de départ
npm run dev                   # http://localhost:3000, administration sur /admin
```

En développement, la base suit le schéma automatiquement. Après un changement de collection :

```sh
npm run payload migrate:create nom-du-changement   # migration appliquée seule au prochain démarrage en production
npm run generate:types
```

## Mise en ligne

Serveur cible : VPS Hostinger KVM 2 (Ubuntu 24.04 avec Docker et Traefik), dédié au site et au forum.

### 1. Image

Chaque envoi sur `main` construit l'image et la publie sur `ghcr.io/franckgithub37/ia-en-sante` ([workflow](.github/workflows/deploy.yml)).
Variables du dépôt (Settings > Secrets and variables > Actions > Variables, valeurs publiques) : `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FORUM_URL`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_HUBSPOT_PORTAL_ID`, `NEXT_PUBLIC_HUBSPOT_SCRIPT_HOST`.
Secrets du dépôt, pour le déploiement automatique : `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`.

### 2. Serveur

```sh
docker login ghcr.io -u Franckgithub37        # coller le jeton GitHub read:packages à l'invite
# Projet Docker « ia-en-sante » créé depuis hPanel (gestionnaire Docker) ou par l'API Hostinger :
# contenu = deploy/docker-compose.yml, variables = deploy/.env.example rempli (aucun secret dedans)
```

Au premier démarrage (`SEED_ON_INIT=true`), le site applique les migrations et crée les contenus de départ. Sans `SEED_ADMIN_*`, ouvrir `/admin` dès la mise en ligne pour créer le premier administrateur (le premier arrivé le devient). Repasser ensuite `SEED_ON_INIT=false`.

### 3. Forum

```sh
git clone https://github.com/discourse/discourse_docker.git /var/discourse
cp deploy/discourse/app.yml /var/discourse/containers/app.yml   # compléter les valeurs <...>
cd /var/discourse && ./launcher rebuild app
sh deploy/discourse/configurer-sso.sh          # lit le secret généré sur le serveur
```

### 4. Noms de domaine (GoDaddy)

| Enregistrement | Valeur |
|---|---|
| `ia-en-sante.fr` A | adresse IP du VPS |
| `www.ia-en-sante.fr` CNAME | `ia-en-sante.fr` |
| `forum.ia-en-sante.fr` A | adresse IP du VPS |
| `ia-en-sante.com` et `www` | même IP : redirection permanente vers `ia-en-sante.fr` (gérée par Traefik) |
| Messagerie `contact@ia-en-sante.fr` | MX, SPF, DKIM et DMARC du service de messagerie retenu, plus le DKIM HubSpot |

### 5. Avant d'ouvrir à Google

- Faire valider les pages légales (elles sont marquées « À faire valider ») par le DPO.
- Renseigner GTM / GA4, `GOOGLE_SITE_VERIFICATION`, déclarer le site et `sitemap.xml` dans la Search Console.
- Passer `SITE_INDEXABLE=true` (sinon `robots.txt` bloque tout).

### Sauvegardes

Le service `backup` fait chaque jour un `pg_dump` et une archive des médias dans le dossier `backups/` du projet (`/docker/ia-en-sante/backups`, 14 jours gardés). Les secrets sont générés sur le serveur au premier lancement (volume `ia-en-sante_secrets`). Copie hors serveur à prévoir vers le VPS n8n (rsync par clé SSH dédiée).

Restauration : `docker compose exec -T db pg_restore -U iaensante -d iaensante --clean < backups/base-AAAAMMJJ-HHMM.dump`

## Variables d'environnement

La liste complète, commentée, est dans [deploy/.env.example](deploy/.env.example). Aucun secret dans le dépôt ni dans `.env` : ils sont générés sur le serveur.
