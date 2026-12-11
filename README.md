# Jayesh Shop – demo store (Flask + Vercel)

Amazon-inspired shop with a Python (Flask) API, an About page and a Contact form. Prices are in £.
"Proceed to checkout" just empties the basket (nothing is charged or stored).

- `api/index.py` – Flask API (`/api/products`, `/api/checkout`)
- `public/` – frontend (HTML/CSS/JS). Product photos load from Unsplash, with a keyword photo and drawn art as fallbacks.
- `public/products.json` – backup copy of the product list, used if the API doesn't answer.

## Deploy
Push to GitHub, then on vercel.com choose **Add New → Project → Import** the repo.

## Run locally
```
pip install -r requirements.txt
python api/index.py     # http://localhost:5000
```
After editing `PRODUCTS`, refresh the backup copy:
`python -c "import json,sys; sys.path.insert(0,'api'); import index; json.dump(index.PRODUCTS, open('public/products.json','w'), indent=1)"`
