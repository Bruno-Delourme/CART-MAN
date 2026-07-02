import { PackageSearch } from "lucide-react";
import { TOKENS, FONTS, RADIUS } from "../tokens";
import ProductCard from "./ProductCard";

export default function ProductGrid({ produits, onOpen, chargement }) {
  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-5 pb-20">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs" style={{ color: TOKENS.textMuted }}>
          {chargement ? "Chargement…" : `${produits.length} produit${produits.length > 1 ? "s" : ""}`}
        </p>
      </div>

      {produits.length === 0 ? (
        <div className="py-24 text-center flex flex-col items-center">
          <div
            className="w-14 h-14 flex items-center justify-center mb-4"
            style={{ backgroundColor: TOKENS.surface, borderRadius: RADIUS.full }}
          >
            <PackageSearch size={24} color={TOKENS.textMuted} strokeWidth={1.3} />
          </div>
          <p className="text-sm font-medium mb-1" style={{ color: TOKENS.ink, fontFamily: FONTS.display }}>
            Aucun produit ne correspond
          </p>
          <p className="text-xs" style={{ color: TOKENS.textMuted }}>
            Essayez d'élargir votre recherche ou vos filtres.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {produits.map((p) => (
            <ProductCard key={p.id} produit={p} onOpen={onOpen} />
          ))}
        </div>
      )}
    </main>
  );
}
