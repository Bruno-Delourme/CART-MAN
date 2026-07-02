import { TOKENS } from "../../tokens";
import { traduireValeurAttribut } from "../../data/traductions";

// Traduit les clés d'`attributs` (qui varient selon la catégorie, cf.
// modèle NoSQL du projet) en libellés lisibles.
const LABELS = {
  marque: "Marque", garantie_mois: "Garantie", autonomie_heures: "Autonomie",
  taille: "Taille", couleur: "Couleur", matiere: "Matière",
  dimensions_cm: "Dimensions", poids_kg: "Poids", materiau: "Matériau",
};

function formatValeur(cle, valeur) {
  if (cle === "garantie_mois") return `${valeur} mois`;
  if (cle === "autonomie_heures") return `${valeur} h`;
  if (cle === "poids_kg") return `${valeur} kg`;
  return traduireValeurAttribut(valeur);
}

export default function AttributsList({ attributs }) {
  const entrees = Object.entries(attributs).filter(([, v]) => v !== null && v !== undefined);
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
      {entrees.map(([cle, valeur]) => (
        <div key={cle}>
          <dt className="text-[11px] uppercase tracking-wide" style={{ color: TOKENS.textMuted }}>
            {LABELS[cle] || cle}
          </dt>
          <dd style={{ color: TOKENS.ink }}>{formatValeur(cle, valeur)}</dd>
        </div>
      ))}
    </dl>
  );
}
