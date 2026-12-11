const $ = s => document.querySelector(s), gbp = n => "£" + n.toFixed(2);
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Drawn product art, only shown if no photo can be loaded
const art = (t, c, a) => `<svg viewBox="0 0 200 200">${{
  tee: `<path d="M70 30L40 45 18 80l27 15 13-15v90h84V80l13 15 27-15-22-35-30-15q-15 18-30 18T70 30z" fill="${c}"/><path d="M70 30q15 18 30 18t30-18" fill="none" stroke="#0005" stroke-width="5"/><circle cx="100" cy="108" r="22" fill="${a}"/>`,
  hoodie: `<path d="M65 40L30 60 12 150l26 6 14-56v75h96V100l14 56 26-6-18-90-35-20z" fill="${c}"/><path d="M68 42Q100 0 132 42Q116 66 100 66T68 42z" fill="#0004"/><path d="M72 135h56l8 25H64z" fill="#0003"/><path d="M92 66v30M108 66v30" stroke="${a}" stroke-width="3"/>`,
  shoe: `<g transform="translate(0 -8)"><path d="M20 140V90q0-12 12-12h22q14 0 24 12t32 14l50 8q28 6 28 28z" fill="${c}"/><rect x="14" y="138" width="180" height="18" rx="9" fill="#e5e5e5"/><path d="M62 122q40-32 86-4" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/></g>`,
  cap: `<path d="M30 130Q30 55 102 55T174 130z" fill="${c}"/><path d="M120 130q60-14 78 4-30 14-78 0z" fill="${a}"/><circle cx="102" cy="55" r="6" fill="${a}"/>`,
  bag: `<rect x="55" y="40" width="90" height="130" rx="34" fill="${c}"/><path d="M85 40q15-26 30 0" stroke="${a}" stroke-width="6" fill="none"/><rect x="70" y="105" width="60" height="50" rx="14" fill="#0003"/>`
}[t]}</svg>`;

// Photo first, then a keyword photo, then the drawn art
const U = p => [`https://images.unsplash.com/${p.img}?auto=format&fit=crop&w=600&q=70`, `https://loremflickr.com/600/600/${p.kw}?lock=${p.id}`];
const pic = p => `<img src="${U(p)[0]}" data-n="0" data-id="${p.id}" alt="${esc(p.name)}" loading="lazy" onerror="fb(this)">`;
function fb(i) {
  const p = P.find(x => x.id == i.dataset.id), n = +i.dataset.n + 1;
  if (U(p)[n]) { i.dataset.n = n; i.src = U(p)[n]; } else i.outerHTML = art(p.art, p.c, p.a);
}

let P = [], cat = "All", q = "", sort = "f", cart = [], cur = 0;
try { cart = JSON.parse(localStorage.getItem("js") || "[]"); } catch {}
const save = () => { try { localStorage.setItem("js", JSON.stringify(cart)); } catch {} };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 });
const price = n => { const [a, b] = n.toFixed(2).split("."); return `<span class="pr"><sup>£</sup>${a}<sup>${b}</sup></span>`; };

const card = (p, i) => `<article class="card reveal" style="--i:${i % 6}" data-id="${p.id}">
<div class="ph">${p.badge ? `<em class="bd">${p.badge}</em>` : ""}${pic(p)}</div>
<h3>${p.name}</h3>
<div><span class="stars" style="--r:${p.rating * 20}%">★★★★★</span> <a>${p.reviews.toLocaleString("en-GB")}</a></div>
<div>${price(p.price)}${p.was ? ` <s>${gbp(p.was)}</s> <em class="off">-${Math.round((1 - p.price / p.was) * 100)}%</em>` : ""}</div>
<small>FREE delivery <b>tomorrow</b> on orders over £25</small>
<select aria-label="Size">${p.sizes.map(s => `<option>${s}</option>`).join("")}</select>
<button class="yb add">Add to basket</button></article>`;

function show() {
  const l = P.filter(p => (cat == "All" || p.cat == cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  if (sort == "a") l.sort((x, y) => x.price - y.price); else if (sort == "d") l.sort((x, y) => y.price - x.price); else if (sort == "r") l.sort((x, y) => y.rating - x.rating);
  $("#res").innerHTML = l.length ? `1-${l.length} of ${l.length} results${cat != "All" ? ` in <b>${cat}</b>` : ""}${q ? ` for <b>"${esc(q)}"</b>` : ""}` : "";
  $("#grid").innerHTML = l.length ? l.map(card).join("") : `<p class="err">No results${q ? ` for "${esc(q)}"` : ""}. Try different keywords or <a data-c="All">view everything</a>.</p>`;
  document.querySelectorAll(".reveal").forEach(e => io.observe(e));
}
function setCat(c) {
  cat = c; $("#scat").value = c;
  document.querySelectorAll("#navcats button").forEach(b => b.classList.toggle("on", b.dataset.c == c));
  show();
}

function renderCart() {
  cart = cart.filter(i => P.some(p => p.id == i.id));
  const n = cart.reduce((s, i) => s + i.qty, 0);
  $("#count").textContent = n;
  $("#sub").textContent = `Subtotal (${n} item${n == 1 ? "" : "s"}):`;
  $("#items").innerHTML = cart.length ? cart.map((i, k) => { const p = P.find(p => p.id == i.id); return `<div class="item"><div class="th">${pic(p)}</div><div>${p.name}<small>Size: ${i.size} · In stock</small><span class="q"><button data-k="${k}" data-d="-1" aria-label="Less">−</button> ${i.qty} <button data-k="${k}" data-d="1" aria-label="More">+</button></span></div><b>${gbp(p.price * i.qty)}</b></div>`; }).join("") : `<p class="empty">Your basket is empty. Add something from the shop.</p>`;
  $("#total").textContent = gbp(cart.reduce((s, i) => s + P.find(p => p.id == i.id).price * i.qty, 0));
  $("#buy").disabled = !cart.length;
}

const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 4000); };
const open = () => { $("#drawer").classList.add("open"); $("#veil").classList.add("open"); };
const shut = () => { $("#drawer").classList.remove("open"); $("#veil").classList.remove("open"); };

function fly(el) {
  const r = el.getBoundingClientRect(), t = $("#cartBtn").getBoundingClientRect(), f = el.cloneNode(true);
  f.classList.add("fly");
  Object.assign(f.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  document.body.append(f); void f.offsetWidth;
  Object.assign(f.style, { left: t.left + "px", top: t.top + "px", width: "30px", height: "30px", opacity: .3, transform: "rotate(360deg)" });
  setTimeout(() => { f.remove(); const c = $("#count"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }, 800);
}

function confetti() {
  const c = $("#confetti"), x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const ps = Array.from({ length: 160 }, () => ({ x: innerWidth / 2, y: innerHeight * .6, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, s: Math.random() * 8 + 4, h: Math.random() * 360, r: Math.random() * 6 }));
  let f = 0;
  (function t() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .2; x.fillStyle = `hsl(${p.h},90%,55%)`; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); x.restore(); });
    if (++f < 150) requestAnimationFrame(t); else x.clearRect(0, 0, c.width, c.height);
  })();
}

// Events
document.addEventListener("click", e => {
  const b = e.target.closest("[data-c]");
  if (b) { setCat(b.dataset.c); $("#shop").scrollIntoView({ behavior: "smooth" }); }
});
$("#search").onsubmit = e => { e.preventDefault(); q = $("#q").value.trim(); setCat($("#scat").value); $("#shop").scrollIntoView({ behavior: "smooth" }); };
$("#q").oninput = e => { q = e.target.value.trim(); show(); };
$("#scat").onchange = e => setCat(e.target.value);
$("#sort").onchange = e => { sort = e.target.value; show(); };
$("#grid").addEventListener("click", e => {
  const b = e.target.closest(".add"); if (!b) return;
  const card = b.closest(".card"), id = +card.dataset.id, size = card.querySelector("select").value, it = cart.find(i => i.id == id && i.size == size);
  it ? it.qty++ : cart.push({ id, size, qty: 1 });
  save(); renderCart(); fly(card.querySelector(".ph img, .ph svg")); toast("Added to basket");
});
$("#items").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  const i = cart[b.dataset.k]; i.qty += +b.dataset.d;
  if (i.qty < 1) cart.splice(b.dataset.k, 1);
  save(); renderCart();
};
$("#cartBtn").onclick = open; $("#close").onclick = shut; $("#veil").onclick = shut;
addEventListener("keydown", e => e.key == "Escape" && shut());

$("#buy").onclick = async () => {
  const items = cart.map(({ id, qty }) => ({ id, qty })), n = cart.length;
  let msg = "Order placed! Demo only: nothing was charged and nothing will ship.";
  try {
    const r = await (await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) })).json();
    if (r.order) msg = `Order ${r.order} placed (${gbp(r.total)}). Demo only: nothing charged, nothing ships.`;
  } catch {}
  document.querySelectorAll(".item").forEach((e, i) => setTimeout(() => e.classList.add("gone"), i * 120));
  setTimeout(() => { cart = []; save(); renderCart(); shut(); confetti(); toast(msg); }, 700 + n * 120);
};

$("#cf").onsubmit = e => {
  e.preventDefault();
  const s = encodeURIComponent("Message from " + $("#cn").value + " via Jayesh Shop"), b = encodeURIComponent($("#cm").value + "\n\nReply to: " + $("#ce").value);
  location.href = `mailto:jayeshhiranandani2005@gmail.com?subject=${s}&body=${b}`;
  toast("Opening your email app...");
};

// Hero carousel
const S = [["Hoodie season is here", "Cosy fleece and zip-ups, now with up to 22% off", "Hoodies", "#232f3e", "#3a506b"], ["Fresh kicks, fair prices", "Trainers from £49.50 with free UK delivery", "Shoes", "#0f3d3e", "#1f7a8c"], ["Tees for every day", "Soft cotton crew necks from £12.99", "Shirts", "#5b2a1f", "#d1783a"]];
function go(n) { const s = document.querySelectorAll(".sl"); cur = (n + s.length) % s.length; s.forEach((e, i) => e.classList.toggle("on", i == cur)); }

(async () => {
  for (const u of ["/api/products", "/products.json"]) {   // Python API first, static backup copy second
    try { const d = await (await fetch(u)).json(); if (Array.isArray(d) && d.length) { P = d; break; } } catch {}
  }
  if (!P.length) { $("#grid").innerHTML = `<p class="err">Couldn't load products. Please refresh the page.</p>`; return; }
  const cats = [...new Set(P.map(p => p.cat))];
  $("#scat").innerHTML = ["All", ...cats].map(c => `<option>${c}</option>`).join("");
  $("#navcats").innerHTML = ["All", ...cats].map(c => `<button data-c="${c}">${c == "All" ? "☰ All" : c}</button>`).join("");
  $("#cats").innerHTML = cats.map(c => { const p = P.find(x => x.cat == c); return `<div class="cc"><h2>${c}</h2><div class="ph">${pic(p)}</div><a data-c="${c}">Shop ${c.toLowerCase()}</a></div>`; }).join("");
  $("#slides").innerHTML = S.map(([t, s, c, a, b], i) => `<div class="sl${i ? "" : " on"}" style="background:linear-gradient(110deg,${a},${b})"><div class="tx"><h2>${t}</h2><p>${s}</p><button class="yb" data-c="${c}">Shop ${c.toLowerCase()}</button></div><div class="im">${pic(P.find(x => x.cat == c))}</div></div>`).join("");
  $("#prev").onclick = () => go(cur - 1); $("#next").onclick = () => go(cur + 1);
  setInterval(() => go(cur + 1), 5500);
  setCat("All"); renderCart();
})();
