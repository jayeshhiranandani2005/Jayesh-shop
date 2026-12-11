import os
import uuid
from flask import Flask, jsonify, request

app = Flask(__name__)

TOPS = ["S", "M", "L", "XL"]
WAIST = ["28", "30", "32", "34", "36"]
SHOES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]
ONE = ["One size"]


# Photo links. The number after pexels( ) is the photo id from the end of its pexels.com page address.
# The website adds the width it needs, so only the id changes from product to product.
def unsplash(photo):
    return f"https://images.unsplash.com/{photo}?auto=format&fit=crop&w=800&q=75"


def pexels(photo_id):
    return f"https://images.pexels.com/photos/{photo_id}/pexels-photo-{photo_id}.jpeg?auto=compress&cs=tinysrgb&w=800"


def item(i, name, cat, price, was, rating, reviews, img, art, c, a, sizes, desc, badge=""):
    # img = photo link (see above). art/c/a = the drawn picture shown if the photo ever fails to load.
    return dict(id=i, name=name, cat=cat, price=price, was=was, rating=rating, reviews=reviews,
                img=img, art=art, c=c, a=a, sizes=sizes, desc=desc, badge=badge)


# The list is ordered in rounds (one product from each category per round),
# so the "All" view and the "Featured" sort show a mix of everything.
PRODUCTS = [
    # Round 1
    item(1, "Classic Crew Neck Cotton T-Shirt", "Shirts", 14.99, 19.99, 4.5, 2184, unsplash("photo-1521572163474-6864f9cf17ab"), "tee", "#e5e7eb", "#2563eb", TOPS,
         "A soft, mid-weight cotton tee with a ribbed crew neck. Easy to wear on its own or under a hoodie.", "Best seller"),
    item(4, "Cloud Fleece Pullover Hoodie", "Hoodies", 34.99, 44.99, 4.6, 3127, unsplash("photo-1556821840-3a63f95609a7"), "hoodie", "#2563eb", "#e0f2fe", TOPS,
         "Brushed fleece lining, a roomy hood and a front pocket. The one you reach for first when it turns cold.", "Jayesh's Choice"),
    item(18, "Denim Trucker Jacket", "Jackets", 54.99, 69.99, 4.6, 1877, pexels(6968739), "jacket", "#3b6ea5", "#e5e7eb", TOPS,
         "A classic trucker jacket in mid-blue denim with chest pockets and metal buttons. It softens the more you wear it.", "Best seller"),
    item(24, "Classic Blue Jeans", "Trousers", 36.00, 45.00, 4.5, 4120, pexels(1082529), "pants", "#3b5b92", "#e5e7eb", WAIST,
         "Mid-wash blue jeans with a straight fit through the hip and thigh. Stretch denim that moves with you."),
    item(6, "AirGlide Running Trainers", "Shoes", 59.99, 79.99, 4.4, 5210, unsplash("photo-1542291026-7eec264c27ff"), "shoe", "#ef4444", "#ffffff", SHOES,
         "Light mesh trainers with a cushioned sole for runs, walks and long days on your feet.", "Limited deal"),
    item(10, "Everyday Commuter Backpack 25L", "Accessories", 29.99, 39.99, 4.7, 8841, unsplash("photo-1553062407-98eeb64c6a62"), "bag", "#14b8a6", "#ffffff", ONE,
         "A 25 litre backpack with a padded laptop sleeve, a water-resistant shell and two side pockets.", "Best seller"),

    # Round 2
    item(11, "Oxford Button-Down Shirt", "Shirts", 27.99, 34.99, 4.4, 764, pexels(7651366), "tee", "#dbeafe", "#1d4ed8", TOPS,
         "A crisp cotton Oxford with a button-down collar. Smart enough for work, easy enough for the weekend."),
    item(5, "Everyday Zip-Up Hoodie", "Hoodies", 39.00, 0, 4.5, 947, unsplash("photo-1620799140408-edc6dcb6d633"), "hoodie", "#16a34a", "#bbf7d0", TOPS,
         "A full-length zip hoodie with two side pockets. Easy to layer over a tee or under a jacket."),
    item(19, "Quilted Puffer Jacket", "Jackets", 69.00, 89.00, 4.7, 3340, pexels(15902988), "jacket", "#1f2937", "#9ca3af", TOPS,
         "Lightweight quilted insulation, a high collar and zip pockets. Packs in warmth without the bulk."),
    item(25, "Light Wash Jeans", "Trousers", 34.00, 0, 4.3, 903, pexels(4109760), "pants", "#7aa2d6", "#e5e7eb", WAIST,
         "A lighter, faded wash with a regular fit and a classic five-pocket cut."),
    item(7, "Court Classic Leather Trainers", "Shoes", 49.50, 0, 4.3, 1782, unsplash("photo-1549298916-b41d501d3772"), "shoe", "#0ea5e9", "#fde047", SHOES,
         "Clean leather uppers on a flat court sole. Wipe clean and wear with almost anything."),
    item(33, "Chunky Knit Beanie", "Accessories", 9.99, 0, 4.4, 1672, pexels(37484033), "cap", "#b45309", "#fde68a", ONE,
         "A thick ribbed knit beanie with a turn-up cuff. Soft, warm and stretchy."),

    # Round 3
    item(3, "Weekend Relaxed Fit T-Shirt", "Shirts", 17.50, 22.00, 4.4, 1320, unsplash("photo-1583743814966-8936f5b7be1a"), "tee", "#f97316", "#fde047", TOPS,
         "Loose through the body with a dropped shoulder. Washed cotton that feels broken in from day one."),
    item(14, "Oversized Heavyweight Hoodie", "Hoodies", 42.00, 0, 4.6, 1486, pexels(16982868), "hoodie", "#92400e", "#fde68a", TOPS,
         "A boxy, heavyweight hoodie with a drop shoulder and thick cotton fleece. Roomy by design, so size down for a closer fit.", "New"),
    item(20, "Waterproof Rain Jacket", "Jackets", 49.99, 0, 4.5, 2215, pexels(1686861), "jacket", "#eab308", "#1f2937", TOPS,
         "A waterproof shell with an adjustable hood and zip pockets. Built for a wet walk to work.", "Rain-ready"),
    item(28, "Stretch Cotton Chinos", "Trousers", 32.00, 0, 4.4, 1058, pexels(15369434), "pants", "#a8896c", "#e5e7eb", WAIST,
         "Smooth stretch cotton chinos with a tapered leg. Smart enough for the office, easy for every day."),
    item(30, "Suede Chelsea Boots", "Shoes", 74.99, 95.00, 4.6, 1902, pexels(40140191), "shoe", "#b08968", "#3f2a1d", SHOES,
         "Soft suede Chelsea boots with elastic side panels and a pull tab. A grippy rubber sole for wet pavements."),
    item(9, "Street Snapback Cap", "Accessories", 12.99, 0, 4.2, 402, unsplash("photo-1588850561407-ed78c282e89b"), "cap", "#eab308", "#15803d", ONE,
         "A flat-peak cotton cap with an adjustable snap back. One size fits most heads."),

    # Round 4
    item(12, "Checked Flannel Shirt", "Shirts", 24.50, 0, 4.5, 1203, pexels(15835597), "tee", "#b91c1c", "#1f2937", TOPS,
         "Brushed cotton flannel in a classic check. Wear it buttoned up or open over a tee."),
    item(15, "Black Essential Hoodie", "Hoodies", 32.99, 39.99, 4.5, 2052, pexels(776292), "hoodie", "#111827", "#6b7280", TOPS,
         "A midweight pullover in solid black with a kangaroo pocket. Goes with everything in your wardrobe."),
    item(21, "Khaki Bomber Jacket", "Jackets", 59.00, 75.00, 4.4, 826, pexels(18843992), "jacket", "#6b705c", "#d4d4aa", TOPS,
         "A smooth khaki bomber with ribbed cuffs and hem and a zip front. A light layer for cool days."),
    item(26, "Straight Leg Jeans", "Trousers", 38.50, 0, 4.4, 1267, pexels(10133276), "pants", "#35507a", "#e5e7eb", WAIST,
         "Straight from hip to hem in rigid cotton denim. Fits true to size."),
    item(8, "Street High-Top Sneakers", "Shoes", 64.00, 80.00, 4.5, 633, unsplash("photo-1491553895911-0055eca6402d"), "shoe", "#f5f5f5", "#ef4444", SHOES,
         "Padded high-tops with a grippy sole and a cushioned collar. Built for city streets."),
    item(34, "Knitted Scarf", "Accessories", 14.99, 19.99, 4.5, 988, pexels(2267985), "scarf", "#e11d48", "#fbbf24", ONE,
         "A long, soft knitted scarf in a bright pattern. Wraps twice for extra warmth."),

    # Round 5
    item(2, "Essential Slim Fit Tee", "Shirts", 12.99, 0, 4.3, 861, unsplash("photo-1576566588028-4147f3842f27"), "tee", "#1f2937", "#f59e0b", TOPS,
         "A close, clean fit in a stretchy cotton blend. A plain tee that goes with everything."),
    item(16, "Crew Neck Sweatshirt", "Hoodies", 28.00, 0, 4.4, 719, pexels(20359830), "hoodie", "#d1d5db", "#6b7280", TOPS,
         "A plain crew neck in soft loopback cotton with ribbed cuffs and hem. Warm without feeling bulky."),
    item(22, "Leather Biker Jacket", "Jackets", 99.00, 129.00, 4.6, 512, pexels(6044143), "jacket", "#111827", "#9ca3af", TOPS,
         "A black biker jacket with an asymmetric zip, zip pockets and a fitted cut."),
    item(27, "Black Slim Fit Jeans", "Trousers", 35.00, 42.00, 4.5, 2371, pexels(16069737), "pants", "#1f2937", "#9ca3af", WAIST,
         "Slim through the leg in black stretch denim. Keeps its colour wash after wash."),
    item(31, "Minimal White Sneakers", "Shoes", 44.99, 0, 4.5, 3018, pexels(6050912), "shoe", "#f8fafc", "#94a3b8", SHOES,
         "Low-profile white sneakers with a plain upper and a cushioned insole."),
    item(35, "Classic Analogue Watch", "Accessories", 49.00, 65.00, 4.4, 742, pexels(1401847), "watch", "#f8fafc", "#475569", ONE,
         "A simple analogue watch with a clear dial and a comfortable strap."),

    # Round 6
    item(13, "Classic Piqué Polo Shirt", "Shirts", 19.99, 26.00, 4.3, 598, pexels(2096476), "tee", "#f8fafc", "#0f172a", TOPS,
         "Textured piqué cotton with a two-button placket and ribbed collar. Holds its shape through the wash."),
    item(17, "Heather Grey Pullover Hoodie", "Hoodies", 31.50, 38.00, 4.5, 1134, pexels(10816575), "hoodie", "#9ca3af", "#f3f4f6", TOPS,
         "A marl grey hoodie in a soft cotton blend with a lined hood and ribbed cuffs."),
    item(23, "Wool Blend Overcoat", "Jackets", 119.00, 0, 4.7, 389, pexels(19454627), "jacket", "#6b5b4b", "#d6c7b5", TOPS,
         "A long wool-blend overcoat with a notch lapel and two front pockets. Dresses up jeans and a jumper."),
    item(29, "Tailored Trousers", "Trousers", 44.00, 55.00, 4.3, 316, pexels(16154368), "pants", "#374151", "#9ca3af", WAIST,
         "Pressed-front tailored trousers with a mid rise and a clean straight leg."),
    item(32, "Waterproof Walking Boots", "Shoes", 79.00, 99.00, 4.7, 2640, pexels(10433248), "shoe", "#78350f", "#fcd34d", SHOES,
         "Ankle-supporting walking boots with a waterproof upper and a deep tread. Good for the Downs, the Gorge and wherever else.", "New"),
    item(36, "Leather Bifold Wallet", "Accessories", 22.00, 0, 4.6, 1355, pexels(12444594), "bag", "#7c4a2d", "#f5deb3", ONE,
         "A slim bifold wallet in brown leather with six card slots and a note pocket."),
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
