// Point d'entrée UNIQUE pour toutes les lectures de données.
//
// Aujourd'hui : filtre/trie le tableau PRODUITS en mémoire (voir data/produits.js).
// Demain : chaque fonction ci-dessous n'aura qu'à faire un fetch() vers
// l'endpoint Flask correspondant, sans que les composants n'aient à changer.
//
// Exemple de bascule pour getProduits :
//   export async function getProduits(filtres) {
//     const params = new URLSearchParams(filtres);
//     const res = await fetch(`/api/produits?${params}`);
//     return res.json();
//   }

import { PRODUITS } from "./produits";

const TRIEURS = {
  prix_asc: (a, b) => a.prix - b.prix,
  prix_desc: (a, b) => b.prix - a.prix,
  note_desc: (a, b) => (b.note_moyenne ?? 0) - (a.note_moyenne ?? 0),
  nouveaute: (a, b) => (b.nouveau ? 1 : 0) - (a.nouveau ? 1 : 0),
  populaire: (a, b) => b.avis.length - a.avis.length,
};

// Requêtes 1, 2, 3, 4, 5, 8, 9, 10, 11, 14, 15 (voir doc projet)
export function getProduits({ recherche, categorie, prixMin = 0, prixMax = Infinity, enStockUniquement, promoUniquement, tri }) {
  let res = PRODUITS.filter((p) => {
    if (categorie && p.cat !== categorie) return false;
    if (recherche && !p.nom.toLowerCase().includes(recherche.toLowerCase())) return false;
    if (p.prix < prixMin || p.prix > prixMax) return false;
    if (enStockUniquement && p.stock <= 0) return false;
    if (promoUniquement && !p.promo) return false;
    return true;
  });
  if (TRIEURS[tri]) res = [...res].sort(TRIEURS[tri]);
  return res;
}

// Requête 7 : produits similaires (même catégorie, produit courant exclu)
export function getProduitsSimilaires(produit, limite = 3) {
  return PRODUITS.filter((p) => p.cat === produit.cat && p.id !== produit.id).slice(0, limite);
}

// Requête 12 : note moyenne seule (déjà calculée côté data/produits.js ici,
// mais exposée en fonction pour matcher l'API cible)
export function getNoteMoyenne(produit) {
  return produit.note_moyenne;
}
