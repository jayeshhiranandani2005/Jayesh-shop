const $ = s => document.querySelector(s), gbp = n => "£" + n.toFixed(2);

// Original SVG product art (no external images, nothing to break or get taken down)
const art = (t, c, a) => `<svg viewBox="0 0 200 200">${{
  tee: `<path d="M70 30L40 45 18 80l27 15 13-15v90h84V80l13 15 27-15-22-35-30-15q-15 18-30 18T70 30z" fill="${c}"/><path d="M70 30q15 18 30 18t30-18" fill="none" stroke="#0005" stroke-width="5"/><circle cx="100" cy="108" r="22" fill="${a}"/><path d="M88 108h24M100 96v24" stroke="#0006" stroke-width="4"/>`,
  hoodie: `<path d="M65 40L30 60 12 150l26 6 14-56v75h96V100l14 56 26-6-18-90-35-20z" fill="${c}"/><path d="M68 42Q100 0 132 42Q116 66 100 66T68 42z" fill="#0004"/><path d="M72 135h56l8 25H64z" fill="#0003"/><path d="M92 66v30M108 66v30" stroke="${a}" stroke-width="3"/>`,
  shoe: `<g transform="translate(0 -8)"><path d="M20 140V90q0-12 12-12h22q14 0 24 12t32 14l50 8q28 6 28 28z" fill="${c}"/><rect x="14" y="138" width="180" height="18" rx="9" fill="#f5f5f5"/><path d="M62 122q40-32 86-4" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/><path d="M84 92l12-6M96 99l12-6M108 104l12-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  cap: `<path d="M30 130Q30 55 102 55T174 130z" fill="${c}"/><path d="M120 130q60-14 78 4-30 14-78 0z" fill="${a}"/><circle cx="102" cy="55" r="6" fill="${a}"/><path d="M102 55q-14 35-4 75" stroke="#0004" fill="none" stroke-width="3"/>`,
  bag: `<rect x="55" y="40" width="90" height="130" rx="34" fill="${c}"/><path d="M85 40q15-26 30 0" stroke="${a}" stroke-width="6" fill="none"/><rect x="70" y="105" width="60" height="50" rx="14" fill="#0003"/><path d="M70 118h60" stroke="${a}" stroke-width="4"/>`
}[t]}</svg>`;

let P = [], cat = "All", cart = [];
try { cart = JSON.parse(localStorage.getItem("vw") || "[]"); } catch {}
const save = () => { try { localStorage.setItem("vw", JSON.stringify(cart)); } catch {} };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });

function grid() {
  $("#filters").innerHTML = ["All", ...new Set(P.map(p => p.cat))].map(c => `<button class="${c == cat ? "on" : ""}">${c}</button>`).join("");
  $("#grid").innerHTML = P.filter(p => cat == "All" || p.cat == cat).map((p, i) => `<article class="card reveal" style="--i:${i % 6}" data-id="${p.id}"><div class="art">${art(p.art, p.c, p.a)}</div><h3>${p.name}</h3><p class="cat">${p.cat}</p><div class="row"><b>${gbp(p.price)}</b><select aria-label="Size">${p.sizes.map(s => `<option>${s}</option>`).join("")}</select></div><button class="cta add">Add to cart</button></article>`).join("");
  document.querySelectorAll(".reveal").forEach(e => io.observe(e));
}

function renderCart() {
  cart = cart.filter(i => P.some(p => p.id == i.id));
  $("#count").textContent = cart.reduce((n, i) => n + i.qty, 0);
  $("#items").innerHTML = cart.length ? cart.map((i, k) => { const p = P.find(p => p.id == i.id); return `<div class="item"><div>${art(p.art, p.c, p.a)}</div><div>${p.name}<small>${i.size} · ${gbp(p.price)}</small><span class="q"><button data-k="${k}" data-d="-1" aria-label="Less">−</button> ${i.qty} <button data-k="${k}" data-d="1" aria-label="More">+</button></span></div><b>${gbp(p.price * i.qty)}</b></div>`; }).join("") : `<p class="empty">Your cart is empty. Add something from the drop.</p>`;
  $("#total").textContent = gbp(cart.reduce((s, i) => s + P.find(p => p.id == i.id).price * i.qty, 0));
  $("#buy").disabled = !cart.length;
}

const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3500); };
const open = () => { $("#drawer").classList.add("open"); $("#veil").classList.add("open"); };
const shut = () => { $("#drawer").classList.remove("open"); $("#veil").classList.remove("open"); };

function fly(svg) {
  const r = svg.getBoundingClientRect(), t = $("#cartBtn").getBoundingClientRect(), f = svg.cloneNode(true);
  f.classList.add("fly");
  Object.assign(f.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px" });
  document.body.append(f); void f.offsetWidth;
  Object.assign(f.style, { left: t.left + "px", top: t.top + "px", width: "30px", opacity: .2, transform: "rotate(360deg)" });
  setTimeout(() => { f.remove(); const c = $("#count"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }, 800);
}

function confetti() {
  const c = $("#confetti"), x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const ps = Array.from({ length: 160 }, () => ({ x: innerWidth / 2, y: innerHeight * .6, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, s: Math.random() * 8 + 4, h: 90 + Math.random() * 80, r: Math.random() * 6 }));
  let f = 0;
  (function t() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .2; x.fillStyle = `hsl(${p.h},90%,60%)`; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); x.restore(); });
    if (++f < 150) requestAnimationFrame(t); else x.clearRect(0, 0, c.width, c.height);
  })();
}

$("#filters").onclick = e => { if (e.target.tagName == "BUTTON") { cat = e.target.textContent; grid(); } };
$("#grid").addEventListener("click", e => {
  const b = e.target.closest(".add"); if (!b) return;
  const card = b.closest(".card"), id = +card.dataset.id, size = card.querySelector("select").value, it = cart.find(i => i.id == id && i.size == size);
  it ? it.qty++ : cart.push({ id, size, qty: 1 });
  save(); renderCart(); fly(card.querySelector(".art svg")); toast("Added to cart");
});
$("#grid").addEventListener("mousemove", e => {
  const c = e.target.closest(".card"); if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  c.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
});
$("#grid").addEventListener("mouseout", e => { const c = e.target.closest(".card"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; });
$("#items").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  const i = cart[b.dataset.k]; i.qty += +b.dataset.d;
  if (i.qty < 1) cart.splice(b.dataset.k, 1);
  save(); renderCart();
};
$("#cartBtn").onclick = open; $("#close").onclick = shut; $("#veil").onclick = shut;
addEventListener("keydown", e => e.key == "Escape" && shut());
addEventListener("mousemove", e => { $("#glow").style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });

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

$(".marquee div").textContent = "FREE UK DELIVERY ✦ NEW DROPS WEEKLY ✦ BUILT WITH PYTHON ✦ ".repeat(12);
const W = ["FUTURE", "STREET", "VIBE", "DRIP"]; let w = 0;
setInterval(() => { const e = $("#word"); e.textContent = W[w = (w + 1) % W.length]; e.classList.remove("swap"); void e.offsetWidth; e.classList.add("swap"); }, 2200);

(async () => {
  try { P = await (await fetch("/api/products")).json(); }
  catch { $("#grid").innerHTML = `<p class="err">Couldn't load products. Check that the Python API is running.</p>`; return; }
  grid(); renderCart();
})();
