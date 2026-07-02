# -*- coding: utf-8 -*-
"""
API Flask - Broflovski's (projet NoSQL / MongoDB)
Base : broflovskis  |  Collections : categories, produits, avis

Chaque endpoint correspond a l'une des 15 requetes du sujet.
La correspondance requete <-> route est rappelee dans chaque docstring.
"""
import os
from datetime import datetime

from bson import ObjectId
from bson.errors import InvalidId
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import ASCENDING, DESCENDING, MongoClient

# ---------- Configuration ----------
load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME", "broflovskis")

if not MONGO_URI:
    raise RuntimeError(
        "Variable MONGO_URI absente. Copiez .env.example en .env "
        "et renseignez votre chaine de connexion Atlas."
    )

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
produits = db["produits"]
categories = db["categories"]
avis = db["avis"]

app = Flask(__name__)
CORS(app)  # autorise le front (CART-MAN) a appeler l'API


# ---------- Utilitaires ----------
def serialiser(doc):
    """Rend un document MongoDB serialisable en JSON (ObjectId -> str, dates -> ISO)."""
    if doc is None:
        return None
    out = {}
    for cle, val in doc.items():
        if isinstance(val, ObjectId):
            out[cle] = str(val)
        elif isinstance(val, datetime):
            out[cle] = val.isoformat()
        elif isinstance(val, list):
            out[cle] = [serialiser(v) if isinstance(v, dict) else
                        (str(v) if isinstance(v, ObjectId) else v) for v in val]
        elif isinstance(val, dict):
            out[cle] = serialiser(val)
        else:
            out[cle] = val
    return out


def liste(curseur):
    return jsonify([serialiser(d) for d in curseur])


def oid(valeur):
    """Convertit une chaine en ObjectId ou leve une 400 propre."""
    try:
        return ObjectId(valeur)
    except (InvalidId, TypeError):
        return None


@app.errorhandler(404)
def _404(_):
    return jsonify({"erreur": "Ressource introuvable"}), 404


# ---------- Accueil / sante ----------
@app.get("/")
def accueil():
    return jsonify({
        "api": "Broflovski's",
        "base": DB_NAME,
        "collections": {
            "categories": categories.estimated_document_count(),
            "produits": produits.estimated_document_count(),
            "avis": avis.estimated_document_count(),
        },
        "endpoints": "voir README.md (15 requetes)",
    })


# ---------- Helper : lister les categories (pour recuperer les _id) ----------
@app.get("/api/categories")
def get_categories():
    """Liste des categories (utile pour connaitre les categorie_id a passer)."""
    return liste(categories.find())


# =====================================================================
#  LES 15 REQUETES
# =====================================================================

# --- Requete 1 : produits d'une categorie, tries par prix croissant ---
@app.get("/api/produits/categorie/<categorie_id>")
def r1_produits_par_categorie(categorie_id):
    """1. db.produits.find({categorie_id}).sort({prix: 1})
    ?tri=asc|desc pour choisir le sens (asc par defaut)."""
    cid = oid(categorie_id)
    if cid is None:
        return jsonify({"erreur": "categorie_id invalide"}), 400
    sens = ASCENDING if request.args.get("tri", "asc") == "asc" else DESCENDING
    return liste(produits.find({"categorie_id": cid}).sort("prix", sens))


# --- Requete 2 : produits les mieux notes ---
@app.get("/api/produits/mieux-notes")
def r2_mieux_notes():
    """2. db.produits.find().sort({note_moyenne: -1})"""
    limite = int(request.args.get("limite", 20))
    return liste(produits.find().sort("note_moyenne", DESCENDING).limit(limite))


# --- Requete 3 : fourchette de prix ---
@app.get("/api/produits/fourchette-prix")
def r3_fourchette_prix():
    """3. db.produits.find({prix: {$gte: min, $lte: max}})
    Params : ?min=0&max=100"""
    pmin = float(request.args.get("min", 0))
    pmax = float(request.args.get("max", 1e12))
    return liste(produits.find({"prix": {"$gte": pmin, "$lte": pmax}}).sort("prix", ASCENDING))


# --- Requete 4 : stock d'un produit ---
@app.get("/api/produits/<produit_id>/stock")
def r4_stock(produit_id):
    """4. db.produits.findOne({_id}, {stock: 1})"""
    pid = oid(produit_id)
    if pid is None:
        return jsonify({"erreur": "produit_id invalide"}), 400
    doc = produits.find_one({"_id": pid}, {"stock": 1, "nom": 1})
    if not doc:
        return jsonify({"erreur": "Produit introuvable"}), 404
    return jsonify(serialiser(doc))


# --- Requete 5 : recherche par mot-cle (nom ou description) ---
@app.get("/api/recherche")
def r5_recherche():
    """5. find({$or: [{nom: regex}, {description: regex}]})
    Param : ?q=mot"""
    q = request.args.get("q", "").strip()
    if not q:
        return jsonify({"erreur": "parametre q requis"}), 400
    filtre = {"$or": [
        {"nom": {"$regex": q, "$options": "i"}},
        {"description": {"$regex": q, "$options": "i"}},
    ]}
    return liste(produits.find(filtre).limit(100))


# --- Requete 6 : avis d'un produit, du plus recent au plus ancien ---
@app.get("/api/produits/<produit_id>/avis")
def r6_avis_produit(produit_id):
    """6. db.avis.find({produit_id}).sort({date: -1})"""
    pid = oid(produit_id)
    if pid is None:
        return jsonify({"erreur": "produit_id invalide"}), 400
    return liste(avis.find({"produit_id": pid}).sort("date", DESCENDING))


# --- Requete 7 : produits similaires (meme categorie, produit exclu) ---
@app.get("/api/produits/<produit_id>/similaires")
def r7_similaires(produit_id):
    """7. find({categorie_id, _id: {$ne: prodId}}).limit(6)"""
    pid = oid(produit_id)
    if pid is None:
        return jsonify({"erreur": "produit_id invalide"}), 400
    ref = produits.find_one({"_id": pid}, {"categorie_id": 1})
    if not ref:
        return jsonify({"erreur": "Produit introuvable"}), 404
    limite = int(request.args.get("limite", 6))
    curseur = produits.find(
        {"categorie_id": ref["categorie_id"], "_id": {"$ne": pid}}
    ).limit(limite)
    return liste(curseur)


# --- Requete 8 : nouveautes recentes ---
@app.get("/api/produits/nouveautes")
def r8_nouveautes():
    """8. db.produits.find().sort({date_ajout: -1}).limit(10)"""
    limite = int(request.args.get("limite", 10))
    return liste(produits.find().sort("date_ajout", DESCENDING).limit(limite))


# --- Requete 9 : produits en promotion (prix sous un seuil) ---
@app.get("/api/produits/promotions")
def r9_promotions():
    """9. db.produits.find({prix: {$lt: seuil}})
    Param : ?seuil=50"""
    seuil = float(request.args.get("seuil", 50))
    return liste(produits.find({"prix": {"$lt": seuil}}).sort("prix", ASCENDING))


# --- Requete 10 : produits electroniques groupes par marque ---
@app.get("/api/produits/marques")
def r10_marques():
    """10. aggregate([{$match: categorie}, {$group: {_id: '$attributs.marque', total}}])
    Param optionnel : ?categorie_id=... (sinon detecte la categorie 'Electronique')."""
    cid_param = request.args.get("categorie_id")
    if cid_param:
        cid = oid(cid_param)
        if cid is None:
            return jsonify({"erreur": "categorie_id invalide"}), 400
    else:
        cat = categories.find_one({"nom": {"$regex": "electro", "$options": "i"}})
        if not cat:
            return jsonify({"erreur": "categorie Electronique introuvable"}), 404
        cid = cat["_id"]
    pipeline = [
        {"$match": {"categorie_id": cid}},
        {"$group": {"_id": "$attributs.marque", "total": {"$sum": 1}}},
        {"$sort": {"total": -1}},
    ]
    res = [{"marque": d["_id"], "total": d["total"]} for d in produits.aggregate(pipeline)]
    return jsonify(res)


# --- Requete 11 : vetements filtres par taille et couleur ---
@app.get("/api/produits/vetements")
def r11_vetements():
    """11. find({categorie_id, 'attributs.taille': t, 'attributs.couleur': c})
    Params : ?categorie_id=...&taille=M&couleur=Noir (categorie detectee si absente)."""
    cid_param = request.args.get("categorie_id")
    if cid_param:
        cid = oid(cid_param)
        if cid is None:
            return jsonify({"erreur": "categorie_id invalide"}), 400
    else:
        cat = categories.find_one({"nom": {"$regex": "mode|apparel|vetem", "$options": "i"}})
        cid = cat["_id"] if cat else None
    filtre = {}
    if cid:
        filtre["categorie_id"] = cid
    if request.args.get("taille"):
        filtre["attributs.taille"] = request.args["taille"]
    if request.args.get("couleur"):
        filtre["attributs.couleur"] = request.args["couleur"]
    return liste(produits.find(filtre).limit(100))


# --- Requete 12 : note moyenne seule d'un produit ---
@app.get("/api/produits/<produit_id>/note-moyenne")
def r12_note_moyenne(produit_id):
    """12. db.produits.findOne({_id}, {note_moyenne: 1, nom: 1})"""
    pid = oid(produit_id)
    if pid is None:
        return jsonify({"erreur": "produit_id invalide"}), 400
    doc = produits.find_one({"_id": pid}, {"note_moyenne": 1, "nom": 1})
    if not doc:
        return jsonify({"erreur": "Produit introuvable"}), 404
    return jsonify(serialiser(doc))


# --- Requete 13 : sous-categories d'une categorie ---
@app.get("/api/categories/<categorie_id>/sous-categories")
def r13_sous_categories(categorie_id):
    """13. db.categories.findOne({_id}, {sous_categories: 1})"""
    cid = oid(categorie_id)
    if cid is None:
        return jsonify({"erreur": "categorie_id invalide"}), 400
    doc = categories.find_one({"_id": cid}, {"sous_categories": 1, "nom": 1})
    if not doc:
        return jsonify({"erreur": "Categorie introuvable"}), 404
    return jsonify(serialiser(doc))


# --- Requete 14 : produits les plus commentes (populaires) ---
@app.get("/api/produits/populaires")
def r14_populaires():
    """14. avis.aggregate([{$group: {_id: '$produit_id', nb_avis}}, {$sort}, {$limit}])
    Renvoie aussi le nom du produit (via $lookup)."""
    limite = int(request.args.get("limite", 10))
    pipeline = [
        {"$group": {"_id": "$produit_id", "nb_avis": {"$sum": 1}}},
        {"$sort": {"nb_avis": -1}},
        {"$limit": limite},
        {"$lookup": {
            "from": "produits", "localField": "_id",
            "foreignField": "_id", "as": "produit",
        }},
        {"$unwind": "$produit"},
        {"$project": {
            "_id": "$produit._id",
            "nom": "$produit.nom",
            "prix": "$produit.prix",
            "stock": "$produit.stock",
            "note_moyenne": "$produit.note_moyenne",
            "categorie_id": "$produit.categorie_id",
            "attributs": "$produit.attributs",
            "date_ajout": "$produit.date_ajout",
            "remise_pct": "$produit.remise_pct",
            "nb_avis": 1,
        }},
    ]
    return liste(avis.aggregate(pipeline))


# --- Requete 15 : tri dynamique par prix (croissant / decroissant) ---
@app.get("/api/produits")
def r15_produits_tries():
    """15. db.produits.find().sort({prix: direction})
    Param : ?tri=prix_asc|prix_desc (+ ?limite=). Endpoint general du catalogue."""
    tri = request.args.get("tri", "prix_asc")
    sens = DESCENDING if tri == "prix_desc" else ASCENDING
    limite = int(request.args.get("limite", 50))
    return liste(produits.find().sort("prix", sens).limit(limite))


if __name__ == "__main__":
    app.run(debug=True, port=5000)
