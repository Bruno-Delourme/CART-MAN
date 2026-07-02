// Génère des avis réalistes pour la démo, à l'image du script d'import
// Python (import_data.py) qui fait la même chose côté base de données.
// Reflète la collection MongoDB `avis`.

const AVIS_POOL = {
  5: ["Excellent rapport qualité-prix.", "Conforme à la description, je recommande.", "Livraison rapide, très satisfait."],
  4: ["Très bon produit, quelques détails à améliorer.", "Solide et fiable au quotidien."],
  3: ["Correct, sans plus.", "Fait le travail, rien d'exceptionnel."],
  2: ["Un peu déçu par la finition.", "Ne correspond pas totalement à mes attentes."],
};

const UTILISATEURS = ["David L.", "Sarah B.", "Léa M.", "Nathan R.", "Emma K.", "Simon T."];

export function fabriquerAvis(seed) {
  const n = seed % 6;
  const notes = [5, 4, 5, 3, 4, 5, 2, 4].slice(0, n);
  return notes.map((note, i) => ({
    id: `${seed}-${i}`,
    utilisateur: UTILISATEURS[(seed + i) % UTILISATEURS.length],
    note,
    commentaire: AVIS_POOL[note][(seed + i) % AVIS_POOL[note].length],
    joursAvant: ((seed * 7 + i * 13) % 300) + 1,
  }));
}

export function noteMoyenne(avis) {
  if (!avis.length) return null;
  return avis.reduce((s, a) => s + a.note, 0) / avis.length;
}
