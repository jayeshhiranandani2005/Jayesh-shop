import os
import uuid
from flask import Flask, jsonify, request

app = Flask(__name__)

TOPS = ["S", "M", "L", "XL"]
SHOES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]
ONE = ["One size"]


def item(i, name, cat, price, was, rating, reviews, img, kw, art, c, a, sizes, badge=""):
    # img = Unsplash photo id, kw = backup photo keyword, art/c/a = drawn fallback if no photo loads
    return dict(id=i, name=name, cat=cat, price=price, was=was, rating=rating, reviews=reviews,
                img=img, kw=kw, art=art, c=c, a=a, sizes=sizes, badge=badge)


PRODUCTS = [
    item(1, "Classic Crew Neck Cotton T-Shirt", "Shirts", 14.99, 19.99, 4.5, 2184, "photo-1521572163474-6864f9cf17ab", "tshirt", "tee", "#e5e7eb", "#2563eb", TOPS, "Best seller"),
    item(2, "Essential Slim Fit Tee", "Shirts", 12.99, 0, 4.3, 861, "photo-1576566588028-4147f3842f27", "tshirt", "tee", "#1f2937", "#f59e0b", TOPS),
    item(3, "Weekend Relaxed Fit T-Shirt", "Shirts", 17.50, 22.00, 4.4, 1320, "photo-1583743814966-8936f5b7be1a", "tshirt", "tee", "#f97316", "#fde047", TOPS),
    item(4, "Cloud Fleece Pullover Hoodie", "Hoodies", 34.99, 44.99, 4.6, 3127, "photo-1556821840-3a63f95609a7", "hoodie", "hoodie", "#2563eb", "#e0f2fe", TOPS, "Jayesh's Choice"),
    item(5, "Everyday Zip-Up Hoodie", "Hoodies", 39.00, 0, 4.5, 947, "photo-1620799140408-edc6dcb6d633", "hoodie", "hoodie", "#16a34a", "#bbf7d0", TOPS),
    item(6, "AirGlide Running Trainers", "Shoes", 59.99, 79.99, 4.4, 5210, "photo-1542291026-7eec264c27ff", "sneakers", "shoe", "#ef4444", "#ffffff", SHOES, "Limited deal"),
    item(7, "Court Classic Leather Trainers", "Shoes", 49.50, 0, 4.3, 1782, "photo-1549298916-b41d501d3772", "sneakers", "shoe", "#0ea5e9", "#fde047", SHOES),
    item(8, "Street High-Top Sneakers", "Shoes", 64.00, 80.00, 4.5, 633, "photo-1491553895911-0055eca6402d", "sneakers", "shoe", "#f5f5f5", "#ef4444", SHOES),
    item(9, "Street Snapback Cap", "Accessories", 12.99, 0, 4.2, 402, "photo-1588850561407-ed78c282e89b", "cap", "cap", "#eab308", "#15803d", ONE),
    item(10, "Everyday Commuter Backpack 25L", "Accessories", 29.99, 39.99, 4.7, 8841, "photo-1553062407-98eeb64c6a62", "backpack", "bag", "#14b8a6", "#ffffff", ONE, "Best seller"),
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
        return jsonify(ok=False, error="Basket is empty"), 400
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
