// Reflète la collection MongoDB `produits`.
// ⚠️ Données en mémoire pour la démo front. Une fois l'API Flask prête,
// ce fichier n'exportera plus PRODUITS directement : voir src/data/api.js
// pour l'endroit où brancher les vrais appels réseau.

import { fabriquerAvis, noteMoyenne } from "./avis";

const PRODUITS_BRUTS = [
  { id: "p1", nom: "Casque Aria X2", cat: "electronique", prix: 89.99, promo: true, stock: 42,
    attributs: { marque: "SonoWave", garantie_mois: 24, autonomie_heures: 30 }, seed: 3, nouveau: true },
  { id: "p2", nom: "Enceinte Nomade S1", cat: "electronique", prix: 49.90, promo: false, stock: 0,
    attributs: { marque: "Ionix", garantie_mois: 12, autonomie_heures: 14 }, seed: 5, nouveau: false },
  { id: "p3", nom: "Clavier Mécanique Vertex", cat: "electronique", prix: 129.00, promo: false, stock: 17,
    attributs: { marque: "Vertex", garantie_mois: 24, autonomie_heures: null }, seed: 2, nouveau: false },
  { id: "p4", nom: "Écouteurs Quanta Pro", cat: "electronique", prix: 59.90, promo: true, stock: 65,
    attributs: { marque: "Quanta", garantie_mois: 12, autonomie_heures: 20 }, seed: 6, nouveau: true },
  { id: "p5", nom: "Chemise Lin Beige", cat: "mode", prix: 44.00, promo: false, stock: 23,
    attributs: { taille: "M", couleur: "Beige", matiere: "Lin" }, seed: 4, nouveau: false },
  { id: "p6", nom: "Baskets Nordica Run", cat: "mode", prix: 79.00, promo: true, stock: 8,
    attributs: { taille: "42", couleur: "Blanc", matiere: "Textile technique" }, seed: 5, nouveau: false },
  { id: "p7", nom: "Pull Col Rond Marine", cat: "mode", prix: 39.90, promo: false, stock: 0,
    attributs: { taille: "L", couleur: "Bleu marine", matiere: "Laine" }, seed: 1, nouveau: true },
  { id: "p8", nom: "Sac Cabas Bordeaux", cat: "mode", prix: 54.50, promo: false, stock: 31,
    attributs: { taille: "Unique", couleur: "Bordeaux", matiere: "Cuir végétal" }, seed: 3, nouveau: false },
  { id: "p9", nom: "Vase Céramique Ondulé", cat: "maison", prix: 34.50, promo: false, stock: 15,
    attributs: { dimensions_cm: "18x18x30", poids_kg: 1.4, materiau: "Céramique" }, seed: 6, nouveau: false },
  { id: "p10", nom: "Lampe Baladeuse Laiton", cat: "maison", prix: 68.00, promo: true, stock: 12,
    attributs: { dimensions_cm: "12x12x24", poids_kg: 0.9, materiau: "Laiton" }, seed: 5, nouveau: true },
  { id: "p11", nom: "Étagère Bois Massif", cat: "maison", prix: 149.00, promo: false, stock: 4,
    attributs: { dimensions_cm: "80x25x100", poids_kg: 12.3, materiau: "Bois massif" }, seed: 2, nouveau: false },
  { id: "p12", nom: "Plaid Texturé Rotin", cat: "maison", prix: 29.90, promo: false, stock: 0,
    attributs: { dimensions_cm: "130x170", poids_kg: 0.8, materiau: "Coton épais" }, seed: 4, nouveau: false },
];

export const PRODUITS = PRODUITS_BRUTS.map((p) => {
  const avis = fabriquerAvis(p.seed);
  return { ...p, avis, note_moyenne: noteMoyenne(avis) };
});
