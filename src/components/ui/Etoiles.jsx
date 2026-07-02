import { Star } from "lucide-react";
import { TOKENS } from "../../tokens";

export default function Etoiles({ note, taille = 14 }) {
  if (note === null || note === undefined) {
    return <span className="text-xs" style={{ color: TOKENS.textMuted }}>Pas encore d'avis</span>;
  }
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={taille}
          fill={i <= Math.round(note) ? TOKENS.brass : "none"}
          color={TOKENS.brass}
          strokeWidth={1.5}
        />
      ))}
      <span className="text-xs ml-1" style={{ color: TOKENS.textMuted }}>{note.toFixed(1)}</span>
    </div>
  );
}
