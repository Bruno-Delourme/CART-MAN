// Le jeu de données Kaggle importé en base utilise des libellés anglais pour
// les catégories, sous-catégories et types de produits. Ce dictionnaire les
// traduit côté affichage (la base n'est jamais modifiée). Les emprunts déjà
// courants en français (T-shirt, Jean, Smartphone…) sont conservés tels quels.

const CATEGORIES = {
  "Apparel": "Vêtements",
  "Books": "Livres",
  "Electronique": "Électronique",
  "Footwear": "Chaussures",
  "Home Appliances": "Électroménager",
};

const SOUS_CATEGORIES = {
  "General": "Général",
  "Telephonie": "Téléphonie",
};

const PRODUITS = {
  "Air Conditioner": "Climatiseur",
  "Biographies": "Biographies",
  "Blender": "Mixeur",
  "Boots": "Bottes",
  "Camera": "Appareil photo",
  "Comics": "Bandes dessinées",
  "Cookbooks": "Livres de cuisine",
  "Dishwasher": "Lave-vaisselle",
  "Dress": "Robe",
  "Fiction": "Fiction",
  "Flats": "Ballerines",
  "Formal Shoes": "Chaussures habillées",
  "Gaming Console": "Console de jeux",
  "Graphic Novels": "Romans graphiques",
  "Headphones": "Casque audio",
  "Heels": "Talons",
  "Hiking Shoes": "Chaussures de randonnée",
  "Jacket": "Veste",
  "Jeans": "Jean",
  "Laptop": "Ordinateur portable",
  "Magazines": "Magazines",
  "Microwave": "Micro-ondes",
  "Monitor": "Écran",
  "Non-Fiction": "Non-fiction",
  "Refrigerator": "Réfrigérateur",
  "Running Shoes": "Chaussures de course",
  "Sandals": "Sandales",
  "Shirt": "Chemise",
  "Shorts": "Short",
  "Skirt": "Jupe",
  "Slippers": "Chaussons",
  "Smartwatch": "Montre connectée",
  "Sneakers": "Baskets",
  "Socks": "Chaussettes",
  "Speaker": "Enceinte",
  "Sweater": "Pull",
  "Tablet": "Tablette",
  "Textbooks": "Manuels scolaires",
  "Toaster": "Grille-pain",
  "Vacuum Cleaner": "Aspirateur",
  "Washing Machine": "Lave-linge",
};

const VALEURS_ATTRIBUTS = {
  "Generique": "Générique",
};

export const traduireCategorie = (nom) => CATEGORIES[nom] || nom;
export const traduireSousCategorie = (nom) => SOUS_CATEGORIES[nom] || nom;
export const traduireProduit = (nom) => PRODUITS[nom] || nom;
export const traduireValeurAttribut = (valeur) => VALEURS_ATTRIBUTS[valeur] || valeur;

// La recherche interroge le champ `nom` (en anglais) côté API. Si l'utilisateur
// tape le libellé français exact (ex. "Mixeur"), on le résout vers son terme
// d'origine ("Blender") pour que la recherche reste pertinente.
const RECHERCHE_INVERSE = Object.fromEntries(
  [...Object.entries(CATEGORIES), ...Object.entries(PRODUITS)].map(
    ([anglais, francais]) => [francais.toLowerCase(), anglais]
  )
);

export const motCleRecherche = (q) => RECHERCHE_INVERSE[q.trim().toLowerCase()] || q;
