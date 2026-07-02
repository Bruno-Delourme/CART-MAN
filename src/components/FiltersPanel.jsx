import { Flame, PackageCheck, Tag as TagIcon, Shirt } from "lucide-react";
import { TOKENS, FONTS, RADIUS, SHADOW } from "../tokens";
import { PRIX_MIN_DEF, PRIX_MAX_DEF } from "../data/api";

const TAILLES = ["S", "M", "L", "XL", "42"];
const COULEURS = ["Noir", "Blanc", "Bleu", "Rouge", "Vert", "Beige"];

export default function FiltersPanel({
  prixMin,
  onPrixMin,
  prixMax,
  onPrixMax,
  enStockUniquement,
  onEnStock,
  promoUniquement,
  onPromo,
  facetteMarque,
  marquesDispo = [],
  marque,
  onMarque,
  facetteTaille,
  taille,
  onTaille,
  couleur,
  onCouleur,
}) {
  const prog = (v) => ((v - PRIX_MIN_DEF) / (PRIX_MAX_DEF - PRIX_MIN_DEF)) * 100;

  return (
    <div className="max-w-6xl mx-auto px-5 pb-5 animate-panel-in">
      <div
        className="flex flex-col gap-4 px-5 py-4 bg-white"
        style={{ borderRadius: RADIUS.md, border: `1px solid ${TOKENS.border}`, boxShadow: SHADOW.control }}
      >
        <div className="flex flex-wrap gap-x-8 gap-y-4 items-center">
          {/* Prix min & max -> requêtes 3 (fourchette) et 9 (seuil) */}
          <label className="flex items-center gap-3 text-sm" style={{ color: TOKENS.ink }}>
            <span className="font-medium">Prix min</span>
            <input
              type="range" min={PRIX_MIN_DEF} max={PRIX_MAX_DEF} step="10"
              value={prixMin}
              onChange={(e) => onPrixMin(Math.min(Number(e.target.value), prixMax))}
              style={{ "--range-progress": `${prog(prixMin)}%`, width: "120px" }}
            />
            <span className="text-xs px-2 py-1 tabular-nums" style={pill()}>{prixMin} €</span>
          </label>

          <label className="flex items-center gap-3 text-sm" style={{ color: TOKENS.ink }}>
            <span className="font-medium">Prix max</span>
            <input
              type="range" min={PRIX_MIN_DEF} max={PRIX_MAX_DEF} step="10"
              value={prixMax}
              onChange={(e) => onPrixMax(Math.max(Number(e.target.value), prixMin))}
              style={{ "--range-progress": `${prog(prixMax)}%`, width: "120px" }}
            />
            <span className="text-xs px-2 py-1 tabular-nums" style={pill()}>{prixMax} €</span>
          </label>

          <div className="h-5 w-px hidden sm:block" style={{ backgroundColor: TOKENS.border }} />

          <ToggleFiltre
            actif={enStockUniquement}
            onClick={() => onEnStock(!enStockUniquement)}
            icon={<PackageCheck size={13} />}
            label="En stock uniquement"
          />
          <ToggleFiltre
            actif={promoUniquement}
            onClick={() => onPromo(!promoUniquement)}
            icon={<Flame size={13} />}
            label="Promotions"
            accent={TOKENS.rust}
            accentSoft={TOKENS.rustSoft}
          />
        </div>

        {/* Facette marque (requête 10) — catégories électroniques */}
        {facetteMarque && marquesDispo.length > 0 && (
          <div className="flex items-center gap-2.5 flex-wrap pt-1">
            <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide" style={{ color: TOKENS.brassDark, fontFamily: FONTS.mono }}>
              <TagIcon size={13} /> Marque
            </span>
            <Chip actif={!marque} onClick={() => onMarque(null)} label="Toutes" />
            {marquesDispo.map((m) => (
              <Chip
                key={m.marque ?? "—"}
                actif={marque === m.marque}
                onClick={() => onMarque(m.marque)}
                label={`${m.marque ?? "—"} (${m.total})`}
              />
            ))}
          </div>
        )}

        {/* Facette taille / couleur (requête 11) — catégories mode */}
        {facetteTaille && (
          <div className="flex items-center gap-3 flex-wrap pt-1">
            <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide" style={{ color: TOKENS.brassDark, fontFamily: FONTS.mono }}>
              <Shirt size={13} /> Taille & couleur
            </span>
            <Select valeur={taille} onChange={onTaille} options={TAILLES} placeholder="Toutes tailles" />
            <Select valeur={couleur} onChange={onCouleur} options={COULEURS} placeholder="Toutes couleurs" />
          </div>
        )}
      </div>
    </div>
  );
}

function pill() {
  return { fontFamily: FONTS.mono, color: TOKENS.brassDark, backgroundColor: TOKENS.brassSoft, borderRadius: RADIUS.sm };
}

function Chip({ actif, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className="text-xs px-2.5 py-1 transition-colors duration-150"
      style={{
        borderRadius: RADIUS.full,
        border: `1px solid ${actif ? TOKENS.brass : TOKENS.border}`,
        backgroundColor: actif ? TOKENS.brassSoft : "transparent",
        color: actif ? TOKENS.brassDark : TOKENS.textMuted,
        fontWeight: actif ? 600 : 400,
      }}
    >
      {label}
    </button>
  );
}

function Select({ valeur, onChange, options, placeholder }) {
  return (
    <select
      value={valeur}
      onChange={(e) => onChange(e.target.value)}
      className="text-sm px-2.5 py-1.5 outline-none"
      style={{ borderRadius: RADIUS.sm, border: `1px solid ${TOKENS.border}`, backgroundColor: "white", color: TOKENS.ink }}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}

function ToggleFiltre({ actif, onClick, icon, label, accent = TOKENS.ink, accentSoft = TOKENS.surface }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 text-sm px-3 py-1.5 transition-colors duration-150"
      style={{
        borderRadius: RADIUS.full,
        border: `1px solid ${actif ? accent : TOKENS.border}`,
        backgroundColor: actif ? accentSoft : "transparent",
        color: actif ? accent : TOKENS.textMuted,
        fontWeight: actif ? 600 : 400,
      }}
    >
      {icon} {label}
    </button>
  );
}
