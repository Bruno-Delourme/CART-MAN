import { useEffect, useState } from "react";
import { TOKENS, GOOGLE_FONTS_IMPORT } from "./tokens";
import {
  getProduits,
  chargerCategories,
  getSousCategories,
  getMarques,
  PRIX_MIN_DEF,
  PRIX_MAX_DEF,
} from "./data/api";
import Header from "./components/Header";
import SousCategoriesBar from "./components/SousCategoriesBar";
import SearchSortBar from "./components/SearchSortBar";
import FiltersPanel from "./components/FiltersPanel";
import ProductGrid from "./components/ProductGrid";
import ProductDetail from "./components/ProductDetail";
import Footer from "./components/Footer";

function estElectronique(nom = "") {
  return /electro|électro/i.test(nom);
}
function estMode(nom = "") {
  return /apparel|mode|vêtem|vetem|footwear|chaussure/i.test(nom);
}

export default function App() {
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState(null);
  const [tri, setTri] = useState("nouveaute");
  const [prixMin, setPrixMin] = useState(PRIX_MIN_DEF);
  const [prixMax, setPrixMax] = useState(PRIX_MAX_DEF);
  const [enStockUniquement, setEnStockUniquement] = useState(false);
  const [promoUniquement, setPromoUniquement] = useState(false);
  const [marque, setMarque] = useState(null);
  const [taille, setTaille] = useState("");
  const [couleur, setCouleur] = useState("");
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [produitOuvert, setProduitOuvert] = useState(null);

  const [categories, setCategoriesState] = useState([]);
  const [sousCategories, setSousCategories] = useState([]);
  const [marquesDispo, setMarquesDispo] = useState([]);
  const [produits, setProduits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  const catActive = categories.find((c) => c.id === categorie) || null;
  const facetteMarque = catActive && estElectronique(catActive.nom);
  const facetteTaille = catActive && estMode(catActive.nom);

  // Catégories au démarrage (requête utilitaire).
  useEffect(() => {
    chargerCategories().then(setCategoriesState).catch((e) => setErreur(e.message));
  }, []);

  // Au changement de catégorie : sous-catégories (req. 13) + marques (req. 10).
  useEffect(() => {
    setMarque(null);
    setTaille("");
    setCouleur("");
    if (!categorie) {
      setSousCategories([]);
      setMarquesDispo([]);
      return;
    }
    getSousCategories(categorie).then(setSousCategories).catch(() => setSousCategories([]));
    const nom = categories.find((c) => c.id === categorie)?.nom || "";
    if (estElectronique(nom)) {
      getMarques(categorie).then(setMarquesDispo).catch(() => setMarquesDispo([]));
    } else {
      setMarquesDispo([]);
    }
  }, [categorie, categories]);

  // Produits : rechargés à chaque changement de filtre (appel API).
  useEffect(() => {
    let annule = false;
    setChargement(true);
    setErreur(null);
    const t = setTimeout(() => {
      getProduits({
        recherche, categorie, prixMin, prixMax,
        enStockUniquement, promoUniquement, marque, taille, couleur, tri,
      })
        .then((res) => !annule && setProduits(res))
        .catch((e) => !annule && setErreur(e.message))
        .finally(() => !annule && setChargement(false));
    }, recherche ? 300 : 0);
    return () => {
      annule = true;
      clearTimeout(t);
    };
  }, [recherche, categorie, prixMin, prixMax, enStockUniquement, promoUniquement, marque, taille, couleur, tri]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: TOKENS.paper }}>
      <style>{GOOGLE_FONTS_IMPORT}</style>

      <Header categorie={categorie} onChangeCategorie={setCategorie} categories={categories} />

      {catActive && <SousCategoriesBar nom={catActive.nom} sousCategories={sousCategories} />}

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
          prixMin={prixMin}
          onPrixMin={setPrixMin}
          prixMax={prixMax}
          onPrixMax={setPrixMax}
          enStockUniquement={enStockUniquement}
          onEnStock={setEnStockUniquement}
          promoUniquement={promoUniquement}
          onPromo={setPromoUniquement}
          facetteMarque={facetteMarque}
          marquesDispo={marquesDispo}
          marque={marque}
          onMarque={setMarque}
          facetteTaille={facetteTaille}
          taille={taille}
          onTaille={setTaille}
          couleur={couleur}
          onCouleur={setCouleur}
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
