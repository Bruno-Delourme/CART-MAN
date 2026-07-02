import os
from datetime import datetime

from bson import ObjectId
from dotenv import load_dotenv
from flask import Flask, jsonify, request, render_template
from flask_cors import CORS
from pymongo import MongoClient

load_dotenv()

app = Flask(__name__)
CORS(app)
app.json.ensure_ascii = False

mongo_uri = os.getenv("MONGODB_URI")
db_name = os.getenv("MONGODB_DB")

client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
db = client[db_name]


def convertir_json(valeur):
    """Transforme les données MongoDB en données lisibles dans une réponse JSON."""
    if isinstance(valeur, ObjectId):
        return str(valeur)

    if isinstance(valeur, datetime):
        return valeur.isoformat()

    if isinstance(valeur, list):
        return [convertir_json(element) for element in valeur]

    if isinstance(valeur, dict):
        return {
            cle: convertir_json(element)
            for cle, element in valeur.items()
        }

    return valeur


@app.route("/")
def accueil():
    return render_template("index.html")
    


@app.route("/api/test-connexion")
def test_connexion():
    try:
        client.admin.command("ping")

        return jsonify({
            "status": "ok",
            "message": "Connexion à MongoDB Atlas réussie"
        })

    except Exception as erreur:
        return jsonify({
            "status": "erreur",
            "message": str(erreur)
        }), 500


@app.route("/api/produits")
def obtenir_produits():
    produits = list(db.produits.find().sort("nom", 1))

    return jsonify([
        convertir_json(produit)
        for produit in produits
    ])


@app.route("/api/categories")
def obtenir_categories():
    categories = list(db.categories.find().sort("nom", 1))

    return jsonify([
        convertir_json(categorie)
        for categorie in categories
    ])


@app.route("/api/produits/recherche")
def rechercher_produits():
    mot_cle = request.args.get("q", "").strip()

    if not mot_cle:
        return jsonify({
            "message": "Ajoute un mot-clé dans l'URL.",
            "exemple": "/api/produits/recherche?q=casque"
        }), 400

    filtre = {
        "$or": [
            {"nom": {"$regex": mot_cle, "$options": "i"}},
            {"description": {"$regex": mot_cle, "$options": "i"}}
        ]
    }

    produits = list(db.produits.find(filtre).sort("nom", 1))

    return jsonify([
        convertir_json(produit)
        for produit in produits
    ])


@app.route("/api/produits/prix")
def produits_par_prix():
    try:
        prix_minimum = float(request.args.get("min", 0))
        prix_maximum = float(request.args.get("max", 999999))
    except ValueError:
        return jsonify({
            "message": "Les paramètres min et max doivent être des nombres."
        }), 400

    produits = list(
        db.produits.find({
            "prix": {
                "$gte": prix_minimum,
                "$lte": prix_maximum
            }
        }).sort("prix", 1)
    )

    return jsonify([
        convertir_json(produit)
        for produit in produits
    ])


@app.route("/api/produits/nouveautes")
def produits_nouveautes():
    produits = list(
        db.produits.find()
        .sort("date_ajout", -1)
        .limit(10)
    )

    return jsonify([
        convertir_json(produit)
        for produit in produits
    ])


@app.route("/api/produits/promotion")
def produits_promotion():
    produits = list(
        db.produits.find({
            "attributs.promotion": True
        }).sort("prix", 1)
    )

    return jsonify([
        convertir_json(produit)
        for produit in produits
    ])


@app.route("/api/produits/mieux-notes")
def produits_mieux_notes():
    produits = list(
        db.produits.find()
        .sort("note_moyenne", -1)
    )

    return jsonify([
        convertir_json(produit)
        for produit in produits
    ])


@app.route("/api/produits/<produit_id>")
def obtenir_produit(produit_id):
    try:
        produit = db.produits.find_one({
            "_id": ObjectId(produit_id)
        })
    except Exception:
        return jsonify({
            "message": "Identifiant produit invalide."
        }), 400

    if produit is None:
        return jsonify({
            "message": "Produit introuvable."
        }), 404

    return jsonify(convertir_json(produit))


@app.route("/api/produits/<produit_id>/stock")
def obtenir_stock(produit_id):
    try:
        produit = db.produits.find_one(
            {"_id": ObjectId(produit_id)},
            {"nom": 1, "stock": 1}
        )
    except Exception:
        return jsonify({"message": "Identifiant produit invalide."}), 400

    if produit is None:
        return jsonify({"message": "Produit introuvable."}), 404

    return jsonify(convertir_json(produit))


@app.route("/api/produits/<produit_id>/avis")
def obtenir_avis(produit_id):
    try:
        identifiant = ObjectId(produit_id)
    except Exception:
        return jsonify({"message": "Identifiant produit invalide."}), 400

    avis = list(
        db.avis.find({"produit_id": identifiant})
        .sort("date", -1)
    )

    return jsonify([
        convertir_json(avis_client)
        for avis_client in avis
    ])


@app.route("/api/produits/<produit_id>/similaires")
def produits_similaires(produit_id):
    try:
        produit = db.produits.find_one({
            "_id": ObjectId(produit_id)
        })
    except Exception:
        return jsonify({"message": "Identifiant produit invalide."}), 400

    if produit is None:
        return jsonify({"message": "Produit introuvable."}), 404

    similaires = list(
        db.produits.find({
            "categorie_id": produit["categorie_id"],
            "_id": {"$ne": produit["_id"]}
        }).limit(6)
    )

    return jsonify([
        convertir_json(produit_similaire)
        for produit_similaire in similaires
    ])


@app.route("/api/produits/populaires")
def produits_populaires():
    resultat = list(
        db.avis.aggregate([
            {
                "$group": {
                    "_id": "$produit_id",
                    "nombre_avis": {"$sum": 1}
                }
            },
            {"$sort": {"nombre_avis": -1}},
            {"$limit": 10}
        ])
    )

    reponse = []

    for element in resultat:
        produit = db.produits.find_one({
            "_id": element["_id"]
        })

        if produit is not None:
            produit["nombre_avis"] = element["nombre_avis"]
            reponse.append(convertir_json(produit))

    return jsonify(reponse)


@app.route("/api/produits/tri")
def produits_tries_par_prix():
    ordre = request.args.get("ordre", "asc").lower()

    if ordre not in ["asc", "desc"]:
        return jsonify({
            "message": "Utilise ordre=asc ou ordre=desc."
        }), 400

    direction = 1 if ordre == "asc" else -1

    produits = list(
        db.produits.find()
        .sort("prix", direction)
    )

    return jsonify([
        convertir_json(produit)
        for produit in produits
    ])


@app.route("/api/electronique/marques")
def marques_electronique():
    categorie = db.categories.find_one({
        "nom": "Électronique"
    })

    if categorie is None:
        return jsonify({
            "message": "Catégorie Électronique introuvable."
        }), 404

    marques = list(
        db.produits.aggregate([
            {
                "$match": {
                    "categorie_id": categorie["_id"]
                }
            },
            {
                "$group": {
                    "_id": "$attributs.marque",
                    "total_produits": {"$sum": 1}
                }
            },
            {"$sort": {"_id": 1}}
        ])
    )

    return jsonify([
        {
            "marque": element["_id"],
            "total_produits": element["total_produits"]
        }
        for element in marques
    ])


@app.route("/api/mode/filtrer")
def filtrer_vetements():
    taille = request.args.get("taille", "").strip()
    couleur = request.args.get("couleur", "").strip()

    if not taille or not couleur:
        return jsonify({
            "message": "Ajoute taille et couleur dans l'URL.",
            "exemple": "/api/mode/filtrer?taille=M&couleur=Noir"
        }), 400

    categorie = db.categories.find_one({
        "nom": "Mode"
    })

    if categorie is None:
        return jsonify({
            "message": "Catégorie Mode introuvable."
        }), 404

    produits = list(
        db.produits.find({
            "categorie_id": categorie["_id"],
            "attributs.taille": taille,
            "attributs.couleur": couleur
        })
    )

    return jsonify([
        convertir_json(produit)
        for produit in produits
    ])


@app.route("/api/categories/<categorie_id>/sous-categories")
def obtenir_sous_categories(categorie_id):
    try:
        categorie = db.categories.find_one(
            {"_id": ObjectId(categorie_id)},
            {"nom": 1, "sous_categories": 1}
        )
    except Exception:
        return jsonify({"message": "Identifiant catégorie invalide."}), 400

    if categorie is None:
        return jsonify({"message": "Catégorie introuvable."}), 404

    return jsonify(convertir_json(categorie))
if __name__ == "__main__":
    app.run(debug=True)