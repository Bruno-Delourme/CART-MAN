import { Tag } from "lucide-react";
import { TOKENS, FONTS, RADIUS } from "../tokens";
import { CATEGORIES } from "../data/categories";

export default function Header({ categorie, onChangeCategorie }) {
  return (
    <header
      className="sticky top-0 z-30 py-5 px-5"
      style={{ backgroundColor: TOKENS.ink, boxShadow: "0 1px 0 rgba(184,145,46,0.35)" }}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 shrink-0 flex items-center justify-center"
            style={{ backgroundColor: "rgba(184,145,46,0.12)", borderRadius: RADIUS.sm, border: `1px solid rgba(184,145,46,0.35)` }}
          >
            <Tag size={18} color={TOKENS.brass} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl leading-none tracking-tight" style={{ fontFamily: FONTS.display, color: "white" }}>
              Cart Man
            </h1>
            <p className="text-[11px] uppercase tracking-[0.2em] mt-1" style={{ color: TOKENS.brass }}>
               Électronique · Mode · Maison
            </p>
          </div>
        </div>
      </div>

      <nav className="max-w-6xl mx-auto mt-5 -mb-1 flex gap-2 flex-nowrap overflow-x-auto scrollbar-none">
        <OngletCategorie
          actif={categorie === null}
          onClick={() => onChangeCategorie(null)}
          label="Tout le magasin"
        />
        {CATEGORIES.map((c) => (
          <OngletCategorie
            key={c.id}
            actif={categorie === c.id}
            onClick={() => onChangeCategorie(c.id)}
            label={c.nom}
          />
        ))}
      </nav>
    </header>
  );
}

function OngletCategorie({ actif, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className="px-3.5 py-1.5 text-xs uppercase tracking-wide whitespace-nowrap transition-all duration-150"
      style={{
        backgroundColor: actif ? TOKENS.brass : "transparent",
        color: actif ? TOKENS.ink : "#C9D2CB",
        border: `1px solid ${actif ? TOKENS.brass : "rgba(201,210,203,0.3)"}`,
        borderRadius: RADIUS.full,
        fontWeight: actif ? 600 : 400,
      }}
      onMouseEnter={(e) => {
        if (!actif) e.currentTarget.style.borderColor = TOKENS.brass;
      }}
      onMouseLeave={(e) => {
        if (!actif) e.currentTarget.style.borderColor = "rgba(201,210,203,0.3)";
      }}
    >
      {label}
    </button>
  );
}
