import { Tag, Database } from "lucide-react";
import { TOKENS, FONTS } from "../tokens";

export default function Footer() {
  return (
    <footer className="mt-auto py-8 px-5" style={{ backgroundColor: TOKENS.ink }}>
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Tag size={15} color={TOKENS.brass} strokeWidth={1.5} />
          <span className="text-sm" style={{ fontFamily: FONTS.display, color: "white" }}>Cart Man</span>
        </div>
        <p className="text-xs text-center" style={{ color: "#9AA79E" }}>
          Vitrine Cart Man
        </p>
        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wide" style={{ color: TOKENS.brass, fontFamily: FONTS.mono }}>
          <Database size={12} /> Projet NoSQL
        </span>
      </div>
    </footer>
  );
}
