// Reflète la collection MongoDB `categories`.
// Quand l'API sera prête : remplacer par un fetch('/api/categories').

export const CATEGORIES = [
  { id: "electronique", nom: "Électronique", sous: ["Audio", "Informatique", "Téléphonie", "Image & Son"] },
  { id: "mode", nom: "Mode", sous: ["Hauts", "Bas", "Chaussures", "Accessoires"] },
  { id: "maison", nom: "Maison", sous: ["Décoration", "Rangement", "Luminaire", "Textile"] },
];

export function getNomCategorie(id) {
  return CATEGORIES.find((c) => c.id === id)?.nom ?? id;
}
