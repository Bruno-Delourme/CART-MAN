import { useState } from "react";
import { Package, Sparkles, Flame } from "lucide-react";
import { TOKENS, FONTS, RADIUS, SHADOW } from "../tokens";
import { getNomCategorie } from "../data/categories";
import EtiquettePrix from "./ui/EtiquettePrix";
import Etoiles from "./ui/Etoiles";
import StockBadge from "./ui/StockBadge";

export default function ProductCard({ produit, onOpen }) {
  const [survole, setSurvole] = useState(false);

  return (
    <button
      onClick={() => onOpen(produit)}
      onMouseEnter={() => setSurvole(true)}
      onMouseLeave={() => setSurvole(false)}
      className="flex flex-col items-stretch text-left bg-white overflow-hidden transition-all duration-200 ease-out w-full"
      style={{
        borderRadius: RADIUS.md,
        border: `1px solid ${survole ? TOKENS.borderStrong : TOKENS.border}`,
        boxShadow: survole ? SHADOW.hover : SHADOW.card,
        transform: survole ? "translateY(-3px)" : "translateY(0)",
      }}
    >
      <div
        className="h-32 flex items-center justify-center relative overflow-hidden"
        style={{ background: `linear-gradient(160deg, ${TOKENS.surface}, #E3E6DC)` }}
      >
        <Package
          size={34}
          color={TOKENS.textMuted}
          strokeWidth={1.2}
          style={{ transform: survole ? "scale(1.08)" : "scale(1)", transition: "transform 0.2s ease-out" }}
        />
        {produit.nouveau && (
          <span
            className="absolute top-2 left-2 text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 flex items-center gap-1"
            style={{ backgroundColor: TOKENS.ink, color: "white", borderRadius: RADIUS.full }}
          >
            <Sparkles size={10} /> Nouveau
          </span>
        )}
        {produit.promo && (
          <span
            className="absolute top-2 right-2 text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 flex items-center gap-1"
            style={{ backgroundColor: TOKENS.rust, color: "white", borderRadius: RADIUS.full }}
          >
            <Flame size={10} /> Promo
          </span>
        )}
      </div>

      <div className="p-3.5 flex-1 flex flex-col">
        <p className="text-[11px] uppercase tracking-wide mb-1" style={{ color: TOKENS.brassDark, fontFamily: FONTS.mono }}>
          {getNomCategorie(produit.cat)}
        </p>
        <h3 className="text-base leading-snug mb-1.5 line-clamp-2" style={{ fontFamily: FONTS.display, color: TOKENS.ink }}>
          {produit.nom}
        </h3>
        <Etoiles note={produit.note_moyenne} />
        <div className="mt-auto">
          <div className="flex items-center justify-between mt-2.5">
            <EtiquettePrix prix={produit.prix} promo={produit.promo} />
          </div>
          <div className="mt-2.5">
            <StockBadge stock={produit.stock} />
          </div>
        </div>
      </div>
    </button>
  );
}
