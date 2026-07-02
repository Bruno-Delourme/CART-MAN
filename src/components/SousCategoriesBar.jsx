import { Layers } from "lucide-react";
import { TOKENS, FONTS, RADIUS } from "../tokens";

// Affiche les sous-catégories de la catégorie sélectionnée (requête 13).
export default function SousCategoriesBar({ nom, sousCategories = [] }) {
  if (!sousCategories.length) return null;
  return (
    <div className="max-w-6xl mx-auto w-full px-5 pt-4">
      <div
        className="flex items-center gap-2.5 flex-wrap px-4 py-2.5"
        style={{ backgroundColor: TOKENS.surface, borderRadius: RADIUS.md, border: `1px solid ${TOKENS.border}` }}
      >
        <span
          className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide"
          style={{ color: TOKENS.brassDark, fontFamily: FONTS.mono }}
        >
          <Layers size={13} /> {nom}
        </span>
        {sousCategories.map((s) => (
          <span
            key={s}
            className="text-xs px-2.5 py-1"
            style={{
              backgroundColor: "white",
              color: TOKENS.ink,
              borderRadius: RADIUS.full,
              border: `1px solid ${TOKENS.border}`,
            }}
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
