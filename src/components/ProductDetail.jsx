import { useEffect, useState } from "react";
import { X, Package, MessageSquare, Sparkles } from "lucide-react";
import { TOKENS, FONTS, RADIUS, SHADOW } from "../tokens";
import { getNomCategorie } from "../data/categories";
import { getProduitsSimilaires, getAvis, getStock, getNoteMoyenne } from "../data/api";
import EtiquettePrix from "./ui/EtiquettePrix";
import Etoiles from "./ui/Etoiles";
import StockBadge from "./ui/StockBadge";
import AttributsList from "./ui/AttributsList";

export default function ProductDetail({ produit, onClose, onOpen }) {
  const [similaires, setSimilaires] = useState([]);
  const [avis, setAvis] = useState([]);
  const [stock, setStock] = useState(produit.stock);
  const [note, setNote] = useState(produit.note_moyenne);

  // Chargés depuis l'API à l'ouverture de la fiche :
  //  - avis (req. 6), similaires (req. 7), stock à jour (req. 4), note moyenne (req. 12)
  useEffect(() => {
    let annule = false;
    setStock(produit.stock);
    setNote(produit.note_moyenne);
    getProduitsSimilaires(produit.id).then((r) => !annule && setSimilaires(r)).catch(() => {});
    getAvis(produit.id).then((r) => !annule && setAvis(r)).catch(() => {});
    getStock(produit.id).then((s) => !annule && s != null && setStock(s)).catch(() => {});
    getNoteMoyenne(produit.id).then((n) => !annule && setNote(n)).catch(() => {});
    return () => {
      annule = true;
    };
  }, [produit.id]);

  useEffect(() => {
    const surEchap = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", surEchap);
    const overflowOrigine = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", surEchap);
      document.body.style.overflow = overflowOrigine;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 animate-fade-in"
      style={{ backgroundColor: "rgba(15,26,18,0.55)", backdropFilter: "blur(2px)" }}
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-xl max-h-[92vh] overflow-y-auto animate-sheet-in"
        style={{ borderRadius: `${RADIUS.lg} ${RADIUS.lg} 0 0`, boxShadow: SHADOW.modal }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-white/95 backdrop-blur-sm"
          style={{ borderBottom: `1px solid ${TOKENS.border}` }}
        >
          <span className="text-[11px] uppercase tracking-wide" style={{ color: TOKENS.brassDark, fontFamily: FONTS.mono }}>
            Fiche produit
          </span>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="p-1.5 transition-colors"
            style={{ borderRadius: RADIUS.full, color: TOKENS.ink, backgroundColor: "transparent" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = TOKENS.surface)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div
            className="h-44 flex items-center justify-center mb-5 relative overflow-hidden"
            style={{ background: `linear-gradient(160deg, ${TOKENS.surface}, #E3E6DC)`, borderRadius: RADIUS.md }}
          >
            <Package size={48} color={TOKENS.textMuted} strokeWidth={1.2} />
            {produit.nouveau && (
              <span
                className="absolute top-3 left-3 text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 flex items-center gap-1"
                style={{ backgroundColor: TOKENS.ink, color: "white", borderRadius: RADIUS.full }}
              >
                <Sparkles size={10} /> Nouveau
              </span>
            )}
          </div>

          <p className="text-[11px] uppercase tracking-wide mb-1" style={{ color: TOKENS.brassDark, fontFamily: FONTS.mono }}>
            {getNomCategorie(produit.cat)}
          </p>
          <h2 className="text-2xl sm:text-3xl mb-2 leading-tight" style={{ fontFamily: FONTS.display, color: TOKENS.ink }}>{produit.nom}</h2>

          <div className="flex items-center justify-between mb-4">
            <EtiquettePrix prix={produit.prix} promo={produit.promo} />
            <Etoiles note={note} taille={16} />
          </div>

          <StockBadge stock={stock} />

          <Separateur />

          <SectionTitre>Caractéristiques</SectionTitre>
          <AttributsList attributs={produit.attributs} />

          <Separateur />

          <SectionTitre icon={<MessageSquare size={13} />}>
            Avis clients ({avis.length})
          </SectionTitre>
          <ListeAvis avis={avis} />

          {similaires.length > 0 && (
            <>
              <Separateur />
              <SectionTitre>Produits similaires</SectionTitre>
              <div className="grid grid-cols-3 gap-2.5">
                {similaires.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onOpen(s)}
                    className="text-left p-2.5 transition-all duration-150 hover:-translate-y-0.5"
                    style={{ border: `1px solid ${TOKENS.border}`, borderRadius: RADIUS.sm, boxShadow: SHADOW.card }}
                  >
                    <p className="text-xs leading-snug mb-1 line-clamp-2" style={{ color: TOKENS.ink, fontFamily: FONTS.display }}>{s.nom}</p>
                    <p className="text-xs" style={{ fontFamily: FONTS.mono, color: TOKENS.brassDark }}>{s.prix.toFixed(2)} €</p>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Separateur() {
  return <div className="h-px my-4" style={{ backgroundColor: TOKENS.border }} />;
}

function SectionTitre({ children, icon }) {
  return (
    <p className="text-[11px] uppercase tracking-wide mb-2.5 flex items-center gap-1.5" style={{ color: TOKENS.textMuted }}>
      {icon} {children}
    </p>
  );
}

function ListeAvis({ avis }) {
  if (avis.length === 0) {
    return <p className="text-sm" style={{ color: TOKENS.textMuted }}>Aucun avis pour le moment.</p>;
  }
  return (
    <div className="space-y-3.5">
      {[...avis].sort((a, b) => new Date(b.date) - new Date(a.date)).map((a) => (
        <div key={a.id} className="text-sm pb-3.5" style={{ borderBottom: `1px solid ${TOKENS.border}` }}>
          <div className="flex items-center justify-between mb-0.5">
            <span style={{ color: TOKENS.ink }} className="font-medium">{a.utilisateur}</span>
            <Etoiles note={a.note} taille={12} />
          </div>
          <p style={{ color: TOKENS.textMuted }}>{a.commentaire}</p>
        </div>
      ))}
    </div>
  );
}
