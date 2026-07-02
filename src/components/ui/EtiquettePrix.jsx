import { TOKENS, FONTS } from "../../tokens";

export default function EtiquettePrix({ prix, promo }) {
  return (
    <div className="relative inline-flex items-center" style={{ fontFamily: FONTS.mono }}>
      <svg width="14" height="26" viewBox="0 0 14 26" className="shrink-0">
        <path d="M0 6 L8 0 L14 4 L14 22 L0 26 Z" fill={promo ? TOKENS.rust : TOKENS.ink} />
        <circle cx="6.5" cy="7" r="1.6" fill={TOKENS.paper} />
      </svg>
      <div
        className="pl-2 pr-3 py-1 text-sm font-semibold text-white -ml-px"
        style={{ backgroundColor: promo ? TOKENS.rust : TOKENS.ink }}
      >
        {prix.toFixed(2)} €
      </div>
    </div>
  );
}
