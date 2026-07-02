// Point d'entrée UNIQUE pour toutes les lectures de données.
// Les fonctions ci-dessous appellent l'API Flask (dossier ../api) qui interroge
// MongoDB Atlas. Plus aucune donnée n'est codée en dur côté front.
//
// URL de l'API : variable d'environnement VITE_API_URL (voir .env), sinon
// http://localhost:5000 par défaut.

import { setCategories } from "./categories";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function j(chemin) {
  const res = await fetch(`${API}${chemin}`);
  if (!res.ok) throw new Error(`API ${res.status} sur ${chemin}`);
  return res.json();
}

// --- Adaptateurs : document MongoDB -> forme attendue par les composants ---
function estNouveau(dateAjout) {
  if (!dateAjout) return false;
  const d = new Date(dateAjout);
  const jours = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
  return jours <= 45;
}

function adaptProduit(d) {
  return {
    id: d._id,
    nom: d.nom,
    cat: d.categorie_id, // identifiant de catégorie (référence)
    prix: d.prix ?? 0,
    stock: d.stock ?? 0,
    note_moyenne: d.note_moyenne ?? null,
    attributs: d.attributs || {},
    promo: (d.remise_pct ?? 0) > 0,
    nouveau: estNouveau(d.date_ajout),
    description: d.description,
    _dateAjout: d.date_ajout ? new Date(d.date_ajout).getTime() : 0,
    _nbAvis: d.nb_avis ?? 0,
  };
}

function adaptAvis(d) {
  return {
    id: d._id,
    utilisateur: d.utilisateur_nom,
    note: d.note,
    commentaire: d.commentaire,
    date: d.date,
  };
}

// --- Catégories (requête utilitaire) ---
// Alimente le cache partagé (data/categories.js) pour getNomCategorie().
export async function chargerCategories() {
  const cats = (await j("/api/categories")).map((c) => ({
    id: c._id,
    nom: c.nom,
    sous: c.sous_categories || [],
  }));
  setCategories(cats);
  return cats;
}

const TRIEURS = {
  prix_asc: (a, b) => a.prix - b.prix,
  prix_desc: (a, b) => b.prix - a.prix,
  note_desc: (a, b) => (b.note_moyenne ?? 0) - (a.note_moyenne ?? 0),
  nouveaute: (a, b) => b._dateAjout - a._dateAjout,
  populaire: (a, b) => b._nbAvis - a._nbAvis,
};

// Requêtes 1, 2, 3, 5, 8, 9, 14, 15 selon le contexte (recherche / catégorie / tri).
// Les filtres interactifs (prix max, stock, promo) sont appliqués côté client
// sur le lot renvoyé par l'API.
export async function getProduits({
  recherche,
  categorie,
  prixMin = 0,
  prixMax = Infinity,
  enStockUniquement,
  promoUniquement,
  tri,
}) {
  let chemin;
  if (recherche && recherche.trim()) {
    chemin = `/api/recherche?q=${encodeURIComponent(recherche.trim())}`; // req. 5
  } else if (categorie) {
    const sens = tri === "prix_desc" ? "desc" : "asc";
    chemin = `/api/produits/categorie/${categorie}?tri=${sens}`; // req. 1
  } else if (tri === "note_desc") {
    chemin = `/api/produits/mieux-notes?limite=200`; // req. 2
  } else if (tri === "populaire") {
    chemin = `/api/produits/populaires?limite=60`; // req. 14
  } else if (tri === "nouveaute") {
    chemin = `/api/produits/nouveautes?limite=200`; // req. 8
  } else {
    const t = tri === "prix_desc" ? "prix_desc" : "prix_asc";
    chemin = `/api/produits?tri=${t}&limite=200`; // req. 15
  }

  let res = (await j(chemin)).map(adaptProduit);

  res = res.filter((p) => {
    if (p.prix < prixMin || p.prix > prixMax) return false;
    if (enStockUniquement && p.stock <= 0) return false;
    if (promoUniquement && !p.promo) return false;
    return true;
  });

  if (TRIEURS[tri]) res = [...res].sort(TRIEURS[tri]);
  return res;
}

// Requête 7 : produits similaires (même catégorie, produit courant exclu)
export async function getProduitsSimilaires(produitId, limite = 3) {
  const res = await j(`/api/produits/${produitId}/similaires?limite=${limite}`);
  return res.map(adaptProduit);
}

// Requête 6 : avis d'un produit (déjà triés du plus récent au plus ancien par l'API)
export async function getAvis(produitId) {
  const res = await j(`/api/produits/${produitId}/avis`);
  return res.map(adaptAvis);
}

// Requête 12 : note moyenne seule d'un produit
export async function getNoteMoyenne(produitId) {
  const d = await j(`/api/produits/${produitId}/note-moyenne`);
  return d.note_moyenne;
}
