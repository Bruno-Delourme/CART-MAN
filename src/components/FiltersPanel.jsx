import { Flame, PackageCheck } from "lucide-react";
import { TOKENS, FONTS, RADIUS, SHADOW } from "../tokens";

export default function FiltersPanel({ prixMax, onPrixMax, enStockUniquement, onEnStock, promoUniquement, onPromo }) {
  const PRIX_MIN = 10;
  const PRIX_MAX = 2000;
  const progression = ((prixMax - PRIX_MIN) / (PRIX_MAX - PRIX_MIN)) * 100;

  return (
    <div className="max-w-6xl mx-auto px-5 pb-5 animate-panel-in">
      <div
        className="flex flex-wrap gap-x-8 gap-y-4 items-center px-5 py-4 bg-white"
        style={{ borderRadius: RADIUS.md, border: `1px solid ${TOKENS.border}`, boxShadow: SHADOW.control }}
      >
        <label className="flex items-center gap-3 text-sm" style={{ color: TOKENS.ink }}>
          <span className="font-medium">Prix max</span>
          <input
            type="range" min="10" max="2000" step="10"
            value={prixMax}
            onChange={(e) => onPrixMax(Number(e.target.value))}
            style={{ "--range-progress": `${progression}%`, width: "140px" }}
          />
          <span
            className="text-xs px-2 py-1 tabular-nums"
            style={{ fontFamily: FONTS.mono, color: TOKENS.brassDark, backgroundColor: TOKENS.brassSoft, borderRadius: RADIUS.sm }}
          >
            {prixMax} €
          </span>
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
    </div>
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
