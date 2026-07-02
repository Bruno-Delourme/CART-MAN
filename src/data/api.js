// Point d'entrée UNIQUE pour toutes les lectures de données.
// Chaque fonction appelle un endpoint de l'API Flask (dossier ../api) qui
// exécute l'une des 15 requêtes MongoDB du projet. Aucune donnée n'est codée
// en dur côté front. Le numéro de requête est indiqué en commentaire.
//
// URL de l'API : variable VITE_API_URL (.env), sinon http://localhost:5000.

import { setCategories } from "./categories";
import { traduireCategorie, traduireSousCategorie, traduireProduit, motCleRecherche } from "./traductions";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Bornes du curseur de prix (doivent correspondre à FiltersPanel).
export const PRIX_MIN_DEF = 10;
export const PRIX_MAX_DEF = 2000;

async function j(chemin) {
  const res = await fetch(`${API}${chemin}`);
  if (!res.ok) throw new Error(`API ${res.status} sur ${chemin}`);
  return res.json();
}

// --- Adaptateurs : document MongoDB -> forme attendue par les composants ---
function estNouveau(dateAjout) {
  if (!dateAjout) return false;
  const jours = (Date.now() - new Date(dateAjout).getTime()) / 86400000;
  return jours <= 45;
}

function adaptProduit(d) {
  return {
    id: d._id,
    nom: traduireProduit(d.nom),
    cat: d.categorie_id,
    prix: d.prix ?? 0,
    stock: d.stock ?? 0,
    note_moyenne: d.note_moyenne ?? null,
    attributs: d.attributs || {},
    promo: (d.remise_pct ?? 0) > 0,
    remise_pct: d.remise_pct ?? 0,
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

// --- Catégories (utilitaire) : alimente le cache pour getNomCategorie() ---
export async function chargerCategories() {
  const cats = (await j("/api/categories")).map((c) => ({
    id: c._id,
    nom: traduireCategorie(c.nom),
    sous: (c.sous_categories || []).map(traduireSousCategorie),
  }));
  setCategories(cats);
  return cats;
}

// Requête 13 : sous-catégories d'une catégorie
export async function getSousCategories(categorieId) {
  const d = await j(`/api/categories/${categorieId}/sous-categories`);
  return (d.sous_categories || []).map(traduireSousCategorie);
}

// Requête 10 : produits d'une catégorie groupés par marque
export async function getMarques(categorieId) {
  return j(`/api/produits/marques?categorie_id=${categorieId}`);
}

// Requête 11 : vêtements filtrés par taille et couleur
export async function getVetements({ categorieId, taille, couleur }) {
  const p = new URLSearchParams();
  if (categorieId) p.set("categorie_id", categorieId);
  if (taille) p.set("taille", taille);
  if (couleur) p.set("couleur", couleur);
  return (await j(`/api/produits/vetements?${p}`)).map(adaptProduit);
}

// Requête 4 : stock d'un produit (vérification avant achat)
export async function getStock(produitId) {
  const d = await j(`/api/produits/${produitId}/stock`);
  return d.stock;
}

// Requête 12 : note moyenne seule d'un produit
export async function getNoteMoyenne(produitId) {
  const d = await j(`/api/produits/${produitId}/note-moyenne`);
  return d.note_moyenne;
}

// Requête 6 : avis d'un produit (triés du plus récent au plus ancien par l'API)
export async function getAvis(produitId) {
  return (await j(`/api/produits/${produitId}/avis`)).map(adaptAvis);
}

// Requête 7 : produits similaires (même catégorie, produit courant exclu)
export async function getProduitsSimilaires(produitId, limite = 3) {
  return (await j(`/api/produits/${produitId}/similaires?limite=${limite}`)).map(adaptProduit);
}

const TRIEURS = {
  prix_asc: (a, b) => a.prix - b.prix,
  prix_desc: (a, b) => b.prix - a.prix,
  note_desc: (a, b) => (b.note_moyenne ?? 0) - (a.note_moyenne ?? 0),
  nouveaute: (a, b) => b._dateAjout - a._dateAjout,
  populaire: (a, b) => b._nbAvis - a._nbAvis,
};

// Catalogue principal. Selon les contrôles actifs, appelle la requête la plus
// adaptée, puis affine côté client (stock, promo, marque) et trie.
//   - recherche ............ req. 5
//   - catégorie + taille/couleur .. req. 11
//   - catégorie ............ req. 1
//   - fourchette min & max .. req. 3
//   - seuil (max abaissé) ... req. 9
//   - tri mieux notés ...... req. 2
//   - tri populaires ....... req. 14
//   - tri nouveautés ....... req. 8
//   - tri prix (défaut) .... req. 15
export async function getProduits({
  recherche,
  categorie,
  prixMin = PRIX_MIN_DEF,
  prixMax = PRIX_MAX_DEF,
  enStockUniquement,
  promoUniquement,
  marque,
  taille,
  couleur,
  tri,
}) {
  let chemin;
  if (recherche && recherche.trim()) {
    chemin = `/api/recherche?q=${encodeURIComponent(motCleRecherche(recherche.trim()))}`; // req. 5
  } else if (categorie && (taille || couleur)) {
    return filtrerEtTrier(
      await getVetements({ categorieId: categorie, taille, couleur }), // req. 11
      { prixMin, prixMax, enStockUniquement, promoUniquement, marque, tri }
    );
  } else if (categorie) {
    const sens = tri === "prix_desc" ? "desc" : "asc";
    chemin = `/api/produits/categorie/${categorie}?tri=${sens}`; // req. 1
  } else if (prixMin > PRIX_MIN_DEF && prixMax < PRIX_MAX_DEF) {
    chemin = `/api/produits/fourchette-prix?min=${prixMin}&max=${prixMax}`; // req. 3
  } else if (prixMax < PRIX_MAX_DEF) {
    chemin = `/api/produits/promotions?seuil=${prixMax}`; // req. 9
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

  const brut = (await j(chemin)).map(adaptProduit);
  return filtrerEtTrier(brut, { prixMin, prixMax, enStockUniquement, promoUniquement, marque, tri });
}

function filtrerEtTrier(liste, { prixMin, prixMax, enStockUniquement, promoUniquement, marque, tri }) {
  let res = liste.filter((p) => {
    if (p.prix < prixMin || p.prix > prixMax) return false;
    if (enStockUniquement && p.stock <= 0) return false;
    if (promoUniquement && !p.promo) return false;
    if (marque && p.attributs.marque !== marque) return false;
    return true;
  });
  if (TRIEURS[tri]) res = [...res].sort(TRIEURS[tri]);
  return res;
}
