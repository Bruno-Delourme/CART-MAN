import { useState, useMemo } from "react";
import { TOKENS, GOOGLE_FONTS_IMPORT } from "./tokens";
import { getProduits } from "./data/api";
import Header from "./components/Header";
import SearchSortBar from "./components/SearchSortBar";
import FiltersPanel from "./components/FiltersPanel";
import ProductGrid from "./components/ProductGrid";
import ProductDetail from "./components/ProductDetail";
import Footer from "./components/Footer";

export default function App() {
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState(null);
  const [tri, setTri] = useState("nouveaute");
  const [prixMax, setPrixMax] = useState(200);
  const [enStockUniquement, setEnStockUniquement] = useState(false);
  const [promoUniquement, setPromoUniquement] = useState(false);
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [produitOuvert, setProduitOuvert] = useState(null);

  const produits = useMemo(
    () => getProduits({ recherche, categorie, prixMax, enStockUniquement, promoUniquement, tri }),
    [recherche, categorie, prixMax, enStockUniquement, promoUniquement, tri]
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: TOKENS.paper }}>
      <style>{GOOGLE_FONTS_IMPORT}</style>

      <Header categorie={categorie} onChangeCategorie={setCategorie} />

      <SearchSortBar
        recherche={recherche}
        onRecherche={setRecherche}
        tri={tri}
        onTri={setTri}
        filtresOuverts={filtresOuverts}
        onToggleFiltres={() => setFiltresOuverts((v) => !v)}
      />

      {filtresOuverts && (
        <FiltersPanel
          prixMax={prixMax}
          onPrixMax={setPrixMax}
          enStockUniquement={enStockUniquement}
          onEnStock={setEnStockUniquement}
          promoUniquement={promoUniquement}
          onPromo={setPromoUniquement}
        />
      )}

      <ProductGrid produits={produits} onOpen={setProduitOuvert} />

      <Footer />

      {produitOuvert && (
        <ProductDetail
          produit={produitOuvert}
          onClose={() => setProduitOuvert(null)}
          onOpen={setProduitOuvert}
        />
      )}
    </div>
  );
}
