# API Broflovski's — Flask + MongoDB Atlas

API REST qui expose les 15 requêtes du projet NoSQL. Base `broflovskis`, trois
collections : `categories`, `produits`, `avis`.

## Installation

```bash
cd api
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

## Configuration

La chaîne de connexion Atlas est lue depuis un fichier `.env` (jamais en dur
dans le code). Copiez le modèle et renseignez vos identifiants :

```bash
cp .env.example .env
```

```
MONGO_URI=mongodb+srv://UTILISATEUR:MOTDEPASSE@cluster.xxxxx.mongodb.net/?appName=NoSQL
DB_NAME=broflovskis
```

## Lancement

```bash
python app.py
```

L'API démarre sur `http://localhost:5000`. La page racine `/` renvoie le nombre
de documents par collection (test rapide de la connexion).

## Les 15 endpoints

Chaque route correspond au besoin utilisateur de même numéro dans le sujet.

| # | Besoin | Méthode & route |
|---|--------|-----------------|
| 1 | Produits d'une catégorie triés par prix | `GET /api/produits/categorie/<id>?tri=asc\|desc` |
| 2 | Produits les mieux notés | `GET /api/produits/mieux-notes?limite=20` |
| 3 | Fourchette de prix | `GET /api/produits/fourchette-prix?min=0&max=100` |
| 4 | Stock d'un produit | `GET /api/produits/<id>/stock` |
| 5 | Recherche par mot-clé | `GET /api/recherche?q=camera` |
| 6 | Avis d'un produit (récents d'abord) | `GET /api/produits/<id>/avis` |
| 7 | Produits similaires | `GET /api/produits/<id>/similaires?limite=6` |
| 8 | Nouveautés récentes | `GET /api/produits/nouveautes?limite=10` |
| 9 | Produits en promotion | `GET /api/produits/promotions?seuil=50` |
| 10 | Produits électroniques par marque | `GET /api/produits/marques?categorie_id=<id>` |
| 11 | Vêtements par taille et couleur | `GET /api/produits/vetements?taille=M&couleur=Noir` |
| 12 | Note moyenne d'un produit | `GET /api/produits/<id>/note-moyenne` |
| 13 | Sous-catégories d'une catégorie | `GET /api/categories/<id>/sous-categories` |
| 14 | Produits les plus commentés | `GET /api/produits/populaires?limite=10` |
| 15 | Tri dynamique par prix | `GET /api/produits?tri=prix_asc\|prix_desc` |

Route utilitaire : `GET /api/categories` liste les catégories avec leurs `_id`
(pratique pour récupérer un `categorie_id` à passer aux requêtes 1, 10, 11, 13).

## Exemples

```bash
# état de la base
curl http://localhost:5000/

# récupérer les id de catégories
curl http://localhost:5000/api/categories

# recherche
curl "http://localhost:5000/api/recherche?q=camera"

# produits d'une catégorie, prix décroissant
curl "http://localhost:5000/api/produits/categorie/<id>?tri=desc"

# les 10 produits les plus commentés
curl "http://localhost:5000/api/produits/populaires?limite=10"
```

## Notes sur les données

Le jeu de données Kaggle importé ne fournit pas de marque/taille/couleur pour
tous les produits ; ces attributs valent souvent `Generique`. Les requêtes 10
et 11 restent fonctionnelles mais renverront surtout ces valeurs par défaut
selon le contenu réel de la base.

## Lien avec le front

Le front `CART-MAN` consomme ces endpoints depuis `src/data/api.js`. CORS est
activé côté Flask, il suffit de remplacer les fonctions en mémoire par des
`fetch()` vers `http://localhost:5000`.
