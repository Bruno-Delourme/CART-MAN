# Broflovski's — Front React

## Organisation

```
src/
├── App.jsx                 # Composant racine : état global + assemblage des blocs
├── tokens.js                # Palette, polices — le "design system" du projet
├── data/
│   ├── categories.js        # Reflète la collection MongoDB `categories`
│   ├── produits.js          # Reflète la collection MongoDB `produits` (mock)
│   ├── avis.js               # Reflète la collection MongoDB `avis` + génère des avis factices
│   └── api.js                # ⭐ SEUL fichier à modifier pour brancher l'API Flask
├── components/
│   ├── Header.jsx            # Bandeau nom du magasin + onglets catégories
│   ├── SearchSortBar.jsx     # Barre de recherche + tri + bouton filtres
│   ├── FiltersPanel.jsx      # Filtres avancés (prix, stock, promo)
│   ├── ProductGrid.jsx       # Grille de résultats
│   ├── ProductCard.jsx       # Une carte produit
│   ├── ProductDetail.jsx     # Modale fiche produit (attributs, avis, similaires)
│   ├── Footer.jsx
│   └── ui/                   # Petits composants réutilisables (pas de logique métier)
│       ├── EtiquettePrix.jsx
│       ├── Etoiles.jsx
│       ├── StockBadge.jsx
│       └── AttributsList.jsx
```

## Comment brancher l'API Flask plus tard

Toute la logique de lecture de données passe par **`src/data/api.js`**.
C'est le seul fichier à modifier : remplacer le corps de `getProduits()` et
`getProduitsSimilaires()` par des appels `fetch()` vers les endpoints Flask.
Aucun composant n'a besoin de changer.

Exemple :

```js
export async function getProduits(filtres) {
  const params = new URLSearchParams(filtres);
  const res = await fetch(`/api/produits?${params}`);
  return res.json();
}
```

Il faudra alors adapter `App.jsx` pour gérer l'aspect asynchrone (état de
chargement le temps que le fetch réponde), avec un `useEffect` par exemple.

## Correspondance avec les 15 requêtes du projet

| Besoin utilisateur (doc projet) | Où c'est géré dans le code |
|---|---|
| Tri prix / note / nouveauté / popularité (1, 2, 8, 15) | `data/api.js` → `TRIEURS` |
| Filtrage prix, stock, promo (3, 4, 9) | `data/api.js` → `getProduits` |
| Recherche par mot-clé (5) | `data/api.js` → `getProduits` |
| Avis d'un produit (6) | `components/ProductDetail.jsx` |
| Produits similaires (7) | `data/api.js` → `getProduitsSimilaires` |
| Filtres marque / taille / couleur (10, 11) | `attributs` dans `data/produits.js`, à exposer en filtre UI si besoin |
| Note moyenne seule (12) | `data/api.js` → `getNoteMoyenne` |
| Sous-catégories (13) | `data/categories.js` |
| Produits les plus commentés (14) | `data/api.js` → `TRIEURS.populaire` |
