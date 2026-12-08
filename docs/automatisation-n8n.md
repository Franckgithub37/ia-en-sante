# Publier une actualité depuis Notion avec n8n

Circuit prévu : Notion (base « IA en santé - Actualités ») → n8n prépare le texte et les images → Franck relit dans Notion et coche « Validé » → n8n envoie l'article au site, qui le publie avec sa mise en page.

## 1. Le compte d'automatisation

Dans l'administration (`/admin`), menu **Équipe** :

1. Créer un membre de l'équipe, par exemple `n8n@ia-en-sante.fr`, rôle **Automatisation** uniquement.
2. Cocher **Activer la clé d'API**, puis copier la clé affichée.
3. Dans n8n, créer un identifiant de type *Header Auth* :
   - nom de l'en-tête : `Authorization`
   - valeur : `users API-Key <la clé>`

La clé ne s'écrit que dans les identifiants n8n, jamais dans un workflow exporté, un document ou un commit.
Le rôle Automatisation peut créer et modifier des actualités et des médias. Il ne peut ni supprimer, ni voir les membres.

## 2. L'appel

`POST https://ia-en-sante.fr/api/articles/ingest`, corps JSON :

```json
{
  "notionId": "id-de-la-page-notion",
  "title": "HAS et CNIL : former les équipes avant tout usage d'une IA",
  "excerpt": "Résumé de 320 caractères au plus, repris dans les listes et sur Google.",
  "markdown": "## Intertitre\n\nTexte de l'article en Markdown...",
  "whatChanges": "- Ce que ça change, point 1\n- Point 2",
  "category": "reglementation",
  "professions": ["cadres-de-sante", "infirmiers-hospitaliers"],
  "sources": [{ "label": "HAS - CNIL", "url": "https://www.has-sante.fr/...", "date": "2026-11-27" }],
  "images": [
    { "url": "https://.../illustration.png", "alt": "Description de l'image", "kind": "generated", "role": "cover" },
    { "url": "data:image/png;base64,...", "alt": "Schéma du circuit de validation", "kind": "diagram", "role": "gallery" }
  ],
  "publishedAt": "2026-12-08",
  "featured": false,
  "publish": true
}
```

- `notionId` sert de clé : renvoyer la même page met à jour l'article au lieu d'en créer un second.
- `publish: false` laisse l'article en brouillon dans l'administration (utile pour un dernier coup d'œil).
- `category` : `reglementation`, `etude`, `chiffres`, `outils`, `europe`, `pratique`, `evenement`.
- `professions` : identifiants des pages métier (`medecins-generalistes`, `medecins-specialistes`, `infirmiers-liberaux`, `infirmiers-hospitaliers`, `pharmaciens`, `kinesitherapeutes`, `cadres-de-sante`, `etudiants-en-sante`).
- Au moins une source est obligatoire : une actualité sans source n'est pas publiée (charte).
- Images : lien `https` ou image en base64, 15 Mo au plus. `kind` vaut `photo`, `generated` (illustration) ou `diagram` (schéma, affiché en couleur). La première image `cover` devient la couverture.

Réponse : `201` à la création, `200` à la mise à jour, avec `{ "created", "id", "slug", "status", "url" }`. En cas d'erreur de contenu : `422` et le message (champ manquant, catégorie inconnue, image refusée). n8n renvoie l'adresse publiée dans la page Notion.

## 3. Les images

- **Illustrations** : générées sans texte (le texte dans une image est interdit par la charte), dans les couleurs du site.
- **Schémas** : rendus depuis un modèle HTML (texte exact, pas d'image générée), puis envoyés en PNG.
- Le texte alternatif (`alt`) est obligatoire : il sert à l'accessibilité et au référencement.

## 4. Base Notion attendue

| Propriété | Type | Rôle |
|---|---|---|
| Titre | Titre | `title` |
| Résumé | Texte | `excerpt` |
| Catégorie | Sélection | `category` |
| Métiers | Multi-sélection | `professions` |
| Sources | Texte (une par ligne : libellé, lien, date) | `sources` |
| Date | Date | `publishedAt` |
| À la une | Case à cocher | `featured` |
| Validé | Case à cocher | déclenche l'envoi |
| Publié sur le site | URL | rempli par n8n avec la réponse |

Le corps de la page Notion devient le `markdown`. La section « Ce que ça change » se repère par son intertitre.
