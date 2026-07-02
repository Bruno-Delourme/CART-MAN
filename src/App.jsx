import { useEffect, useState } from "react";
import { TOKENS, GOOGLE_FONTS_IMPORT } from "./tokens";
import { getProduits, chargerCategories } from "./data/api";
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
  const [prixMax, setPrixMax] = useState(2000);
  const [enStockUniquement, setEnStockUniquement] = useState(false);
  const [promoUniquement, setPromoUniquement] = useState(false);
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [produitOuvert, setProduitOuvert] = useState(null);

  const [categories, setCategoriesState] = useState([]);
  const [produits, setProduits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  // Chargement des catégories une fois au démarrage.
  useEffect(() => {
    chargerCategories()
      .then(setCategoriesState)
      .catch((e) => setErreur(e.message));
  }, []);

  // Rechargement des produits à chaque changement de filtre (appel API).
  useEffect(() => {
    let annule = false;
    setChargement(true);
    setErreur(null);
    // petit délai pour éviter une requête à chaque frappe dans la recherche
    const t = setTimeout(() => {
      getProduits({ recherche, categorie, prixMax, enStockUniquement, promoUniquement, tri })
        .then((res) => {
          if (!annule) setProduits(res);
        })
        .catch((e) => {
          if (!annule) setErreur(e.message);
        })
        .finally(() => {
          if (!annule) setChargement(false);
        });
    }, recherche ? 300 : 0);
    return () => {
      annule = true;
      clearTimeout(t);
    };
  }, [recherche, categorie, prixMax, enStockUniquement, promoUniquement, tri]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: TOKENS.paper }}>
      <style>{GOOGLE_FONTS_IMPORT}</style>

      <Header categorie={categorie} onChangeCategorie={setCategorie} categories={categories} />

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

      {erreur ? (
        <div className="max-w-6xl mx-auto w-full px-5 py-10 text-center text-sm" style={{ color: TOKENS.rust }}>
          Impossible de contacter l'API ({erreur}).<br />
          Vérifiez que le serveur Flask tourne sur {import.meta.env.VITE_API_URL || "http://localhost:5000"}.
        </div>
      ) : (
        <ProductGrid produits={produits} onOpen={setProduitOuvert} chargement={chargement} />
      )}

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
