// Palette et constantes visuelles partagées par tous les composants.
// Centraliser ici évite de dupliquer des couleurs en dur un peu partout.

export const TOKENS = {
  ink: "#17301F",         // vert forêt profond — fond du bandeau, texte principal
  inkLight: "#1F3D28",    // variante hover/active sur fond sombre
  paper: "#F4F6F2",        // fond de page
  card: "#FFFFFF",         // fond des cartes produit
  surface: "#EDEFE9",      // fonds secondaires (visuels produit, zones neutres)
  brass: "#B8912E",        // accent laiton — onglets actifs, icônes
  brassDark: "#8F6E1F",    // variante plus sombre (texte sur fond clair)
  brassSoft: "#F6EDD8",    // fond doux pour badges/hover laiton
  rust: "#A8412F",         // promo / rupture de stock
  rustSoft: "#F7E7E3",     // fond doux pour badges rouille
  success: "#3E7A4F",
  successSoft: "#E6F0E8",  // fond doux pour badges succès
  textMuted: "#5B6B5E",    // texte secondaire
  border: "#E4E4DC",
  borderStrong: "#D2D7C9",
};

export const FONTS = {
  display: "'Fraunces', serif",
  body: "'Inter', sans-serif",
  mono: "'IBM Plex Mono', monospace",
};

// Échelle d'angles et d'ombres partagée pour garder une profondeur cohérente
// entre cartes, contrôles et surfaces flottantes (menus, modale).
export const RADIUS = {
  sm: "6px",
  md: "10px",
  lg: "18px",
  full: "999px",
};

export const SHADOW = {
  card: "0 1px 2px rgba(23,48,31,0.05), 0 1px 1px rgba(23,48,31,0.04)",
  hover: "0 16px 32px -12px rgba(23,48,31,0.28)",
  control: "0 1px 2px rgba(23,48,31,0.04)",
  popover: "0 10px 30px -8px rgba(23,48,31,0.20)",
  modal: "0 30px 70px -15px rgba(15,31,20,0.45)",
};

export const GOOGLE_FONTS_IMPORT = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
  * { font-family: ${FONTS.body}; }
`;
