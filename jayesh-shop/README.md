# Jayesh Shop – demo clothing shop (Flask + Vercel)

Animated store with a Python (Flask) API. Prices are in £. "Buy now" just empties the cart (nothing is charged or stored).

- `api/index.py` – Flask API (`/api/products`, `/api/checkout`)
- `public/` – frontend (HTML/CSS/JS, product art is generated SVG)

## Deploy
1. Push this folder to a new GitHub repo.
2. On vercel.com: **Add New → Project → Import** the repo → **Deploy** (no settings needed).

## Run locally
```
pip install -r requirements.txt
python api/index.py     # http://localhost:5000
```
