import os
import uuid
from flask import Flask, jsonify, request

app = Flask(__name__)

TOPS = ["S", "M", "L", "XL"]
SHOES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]
ONE = ["One size"]


def item(i, name, cat, price, art, c, a, sizes):
    return dict(id=i, name=name, cat=cat, price=price, art=art, c=c, a=a, sizes=sizes)


PRODUCTS = [
    item(1, "Neon Pulse Tee", "Shirts", 24.99, "tee", "#22c55e", "#ffffff", TOPS),
    item(2, "Mint Glitch Tee", "Shirts", 27.50, "tee", "#6ee7b7", "#047857", TOPS),
    item(3, "Sunset Fade Tee", "Shirts", 26.00, "tee", "#f97316", "#fde047", TOPS),
    item(4, "Cloud9 Hoodie", "Hoodies", 54.99, "hoodie", "#2563eb", "#e0f2fe", TOPS),
    item(5, "Evergreen Zip Hoodie", "Hoodies", 59.00, "hoodie", "#16a34a", "#bbf7d0", TOPS),
    item(6, "AirGlide Runner", "Shoes", 79.99, "shoe", "#ef4444", "#ffffff", SHOES),
    item(7, "Turbo High-Flyer", "Shoes", 84.50, "shoe", "#0ea5e9", "#fde047", SHOES),
    item(8, "Sage Cloud Kicks", "Shoes", 92.00, "shoe", "#86efac", "#15803d", SHOES),
    item(9, "Street Snapback", "Accessories", 19.99, "cap", "#eab308", "#15803d", ONE),
    item(10, "Orbit Backpack", "Accessories", 45.00, "bag", "#14b8a6", "#ffffff", ONE),
]
BY_ID = {p["id"]: p for p in PRODUCTS}


@app.get("/api/products")
def products():
    return jsonify(PRODUCTS)


@app.post("/api/checkout")
def checkout():
    """Demo checkout: totals are recomputed server-side, nothing is stored or charged."""
    data = request.get_json(silent=True) or {}
    total, count = 0.0, 0
    for row in data.get("items", []):
        p = BY_ID.get(row.get("id"))
        try:
            qty = max(1, min(int(row.get("qty", 1)), 99))
        except (TypeError, ValueError):
            continue
        if p:
            total += p["price"] * qty
            count += qty
    if not count:
        return jsonify(ok=False, error="Cart is empty"), 400
    return jsonify(ok=True, order="JS-" + uuid.uuid4().hex[:8].upper(), total=round(total, 2), count=count)


if __name__ == "__main__":
    # Local dev only: also serve the frontend from /public (Vercel does this itself in production)
    from flask import send_from_directory

    PUBLIC = os.path.join(os.path.dirname(__file__), "..", "public")

    @app.get("/")
    def home():
        return send_from_directory(PUBLIC, "index.html")

    @app.get("/<path:name>")
    def assets(name):
        return send_from_directory(PUBLIC, name)

    app.run(debug=True, port=5000)
