import { useEffect, useRef, useState } from "react";
import {
  Search,
  ChevronDown,
  SlidersHorizontal,
  X,
  Sparkles,
  ArrowUpNarrowWide,
  ArrowDownNarrowWide,
  Star,
  MessageSquareText,
  Check,
} from "lucide-react";
import { TOKENS, FONTS, RADIUS, SHADOW } from "../tokens";

const OPTIONS_TRI = [
  { value: "nouveaute", label: "Nouveautés", icon: Sparkles },
  { value: "prix_asc", label: "Prix croissant", icon: ArrowUpNarrowWide },
  { value: "prix_desc", label: "Prix décroissant", icon: ArrowDownNarrowWide },
  { value: "note_desc", label: "Mieux notés", icon: Star },
  { value: "populaire", label: "Plus commentés", icon: MessageSquareText },
];

export default function SearchSortBar({ recherche, onRecherche, tri, onTri, filtresOuverts, onToggleFiltres }) {
  const [rechercheFocus, setRechercheFocus] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap gap-2.5 items-center">
      <div
        className="flex items-center gap-2 flex-1 min-w-[220px] bg-white px-3.5 py-2.5 transition-shadow duration-150"
        style={{
          borderRadius: RADIUS.sm,
          border: `1px solid ${rechercheFocus ? TOKENS.brass : TOKENS.border}`,
          boxShadow: rechercheFocus ? `0 0 0 3px ${TOKENS.brassSoft}` : SHADOW.control,
        }}
      >
        <Search size={16} color={rechercheFocus ? TOKENS.brassDark : TOKENS.textMuted} className="shrink-0" />
        <input
          value={recherche}
          onChange={(e) => onRecherche(e.target.value)}
          onFocus={() => setRechercheFocus(true)}
          onBlur={() => setRechercheFocus(false)}
          placeholder="Rechercher un produit…"
          className="flex-1 text-sm outline-none bg-transparent"
          style={{ color: TOKENS.ink }}
        />
        {recherche && (
          <button
            onClick={() => onRecherche("")}
            aria-label="Effacer la recherche"
            className="shrink-0 p-0.5 rounded-full transition-colors"
            style={{ color: TOKENS.textMuted }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      <SelectTri tri={tri} onTri={onTri} />

      <button
        onClick={onToggleFiltres}
        className="flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium transition-colors duration-150"
        style={{
          borderRadius: RADIUS.sm,
          border: `1px solid ${filtresOuverts ? TOKENS.ink : TOKENS.border}`,
          color: filtresOuverts ? "white" : TOKENS.ink,
          backgroundColor: filtresOuverts ? TOKENS.ink : "white",
          boxShadow: SHADOW.control,
        }}
      >
        <SlidersHorizontal size={14} /> Filtres
      </button>
    </div>
  );
}

function SelectTri({ tri, onTri }) {
  const [ouvert, setOuvert] = useState(false);
  const conteneurRef = useRef(null);
  const actuel = OPTIONS_TRI.find((o) => o.value === tri) ?? OPTIONS_TRI[0];
  const IconActuel = actuel.icon;

  useEffect(() => {
    if (!ouvert) return;
    const surClicExterieur = (e) => {
      if (conteneurRef.current && !conteneurRef.current.contains(e.target)) setOuvert(false);
    };
    const surEchap = (e) => {
      if (e.key === "Escape") setOuvert(false);
    };
    document.addEventListener("mousedown", surClicExterieur);
    document.addEventListener("keydown", surEchap);
    return () => {
      document.removeEventListener("mousedown", surClicExterieur);
      document.removeEventListener("keydown", surEchap);
    };
  }, [ouvert]);

  return (
    <div className="relative" ref={conteneurRef}>
      <button
        onClick={() => setOuvert((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        className="flex items-center gap-2 pl-3.5 pr-2.5 py-2.5 text-sm transition-shadow duration-150"
        style={{
          borderRadius: RADIUS.sm,
          border: `1px solid ${ouvert ? TOKENS.brass : TOKENS.border}`,
          backgroundColor: "white",
          color: TOKENS.ink,
          boxShadow: ouvert ? `0 0 0 3px ${TOKENS.brassSoft}` : SHADOW.control,
        }}
      >
        <IconActuel size={14} color={TOKENS.brassDark} />
        <span className="whitespace-nowrap">{actuel.label}</span>
        <ChevronDown
          size={14}
          color={TOKENS.textMuted}
          className="transition-transform duration-150"
          style={{ transform: ouvert ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>

      {ouvert && (
        <div
          role="listbox"
          className="absolute right-0 sm:left-0 top-[calc(100%+6px)] z-40 w-56 py-1.5 bg-white animate-panel-in"
          style={{ borderRadius: RADIUS.md, border: `1px solid ${TOKENS.border}`, boxShadow: SHADOW.popover }}
        >
          {OPTIONS_TRI.map((o) => {
            const actif = o.value === tri;
            const Icon = o.icon;
            return (
              <button
                key={o.value}
                role="option"
                aria-selected={actif}
                onClick={() => {
                  onTri(o.value);
                  setOuvert(false);
                }}
                className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-left transition-colors duration-100"
                style={{
                  fontFamily: FONTS.body,
                  color: actif ? TOKENS.brassDark : TOKENS.ink,
                  backgroundColor: actif ? TOKENS.brassSoft : "transparent",
                  fontWeight: actif ? 600 : 400,
                }}
                onMouseEnter={(e) => {
                  if (!actif) e.currentTarget.style.backgroundColor = TOKENS.surface;
                }}
                onMouseLeave={(e) => {
                  if (!actif) e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <Icon size={14} color={actif ? TOKENS.brassDark : TOKENS.textMuted} className="shrink-0" />
                <span className="flex-1">{o.label}</span>
                {actif && <Check size={14} color={TOKENS.brassDark} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
