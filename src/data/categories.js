// Cache partagé des catégories (collection MongoDB `categories`).
// Alimenté au démarrage par chargerCategories() dans data/api.js, puis lu
// par les composants via getNomCategorie() sans avoir à refaire un appel réseau.

let _categories = [];

export function setCategories(liste) {
  _categories = liste;
}

export function getCategories() {
  return _categories;
}

export function getNomCategorie(id) {
  return _categories.find((c) => c.id === id)?.nom ?? id;
}
