const $ = s => document.querySelector(s), gbp = n => "£" + n.toFixed(2);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const n0 = n => n.toLocaleString("en-GB");

// Drawn product art, only shown if a photo can't be loaded
const art = (t, c, a) => `<svg viewBox="0 0 200 200" aria-hidden="true">${{
  tee: `<path d="M70 30L40 45 18 80l27 15 13-15v90h84V80l13 15 27-15-22-35-30-15q-15 18-30 18T70 30z" fill="${c}"/><path d="M70 30q15 18 30 18t30-18" fill="none" stroke="#0005" stroke-width="5"/><circle cx="100" cy="108" r="22" fill="${a}"/>`,
  hoodie: `<path d="M65 40L30 60 12 150l26 6 14-56v75h96V100l14 56 26-6-18-90-35-20z" fill="${c}"/><path d="M68 42Q100 0 132 42Q116 66 100 66T68 42z" fill="#0004"/><path d="M72 135h56l8 25H64z" fill="#0003"/><path d="M92 66v30M108 66v30" stroke="${a}" stroke-width="3"/>`,
  jacket: `<path d="M70 28L34 46 14 130l24 8 12-34v80h100v-80l12 34 24-8-20-84-36-18-30 22z" fill="${c}"/><path d="M70 28l30 22 30-22" fill="none" stroke="#0005" stroke-width="5"/><path d="M100 50v132" stroke="${a}" stroke-width="4"/><rect x="62" y="120" width="26" height="30" rx="4" fill="#0003"/><rect x="112" y="120" width="26" height="30" rx="4" fill="#0003"/>`,
  pants: `<path d="M62 20H138L152 190H114L100 80 86 190H48z" fill="${c}"/><path d="M62 20H138V36H62z" fill="#0003"/><path d="M100 36v44" stroke="${a}" stroke-width="3"/>`,
  shoe: `<g transform="translate(0 -8)"><path d="M20 140V90q0-12 12-12h22q14 0 24 12t32 14l50 8q28 6 28 28z" fill="${c}"/><rect x="14" y="138" width="180" height="18" rx="9" fill="#e5e5e5"/><path d="M62 122q40-32 86-4" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/></g>`,
  cap: `<path d="M30 130Q30 55 102 55T174 130z" fill="${c}"/><path d="M120 130q60-14 78 4-30 14-78 0z" fill="${a}"/><circle cx="102" cy="55" r="6" fill="${a}"/>`,
  bag: `<rect x="55" y="40" width="90" height="130" rx="34" fill="${c}"/><path d="M85 40q15-26 30 0" stroke="${a}" stroke-width="6" fill="none"/><rect x="70" y="105" width="60" height="50" rx="14" fill="#0003"/>`,
  watch: `<rect x="82" y="10" width="36" height="180" rx="10" fill="${a}"/><circle cx="100" cy="100" r="48" fill="${c}" stroke="${a}" stroke-width="6"/><circle cx="100" cy="100" r="36" fill="#fff"/><path d="M100 100V74M100 100l18 10" stroke="#222" stroke-width="4" stroke-linecap="round"/>`,
  scarf: `<rect x="60" y="20" width="80" height="130" rx="10" fill="${c}"/><path d="M60 58h80M60 90h80M60 122h80" stroke="${a}" stroke-width="6"/><rect x="60" y="150" width="80" height="12" fill="${a}"/><path d="M66 162v24M80 162v24M94 162v24M108 162v24M122 162v24M136 162v24" stroke="${a}" stroke-width="4"/>`
}[t] || ""}</svg>`;

// Product photos. The photo link comes from the product list; w is the width we ask the photo site for.
const sized = (p, w) => {
  let u = p.img || "";
  if (!/^https?:/.test(u)) u = `https://images.unsplash.com/${u}?auto=format&fit=crop&w=800&q=75`;   // older list: bare Unsplash id
  return u.replace(/([?&])w=\d+/, `$1w=${w}`);
};
const pic = (p, w = 500, eager) => `<img src="${sized(p, w)}" alt="${esc(p.name)}" data-id="${p.id}"${eager ? "" : ' loading="lazy"'} onerror="fb(this)">`;
function fb(img) { const p = P.find(x => x.id == img.dataset.id); if (p) img.outerHTML = art(p.art, p.c, p.a); }

let P = [], cat = "All", q = "", sort = "f", cart = [];
try { cart = JSON.parse(localStorage.getItem("js") || "[]"); } catch {}
const save = () => { try { localStorage.setItem("js", JSON.stringify(cart)); } catch {} };
const off = p => p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0;
const stars = r => `<span class="stars" style="--r:${r * 20}%" role="img" aria-label="${r} out of 5 stars">★★★★★</span>`;
const dlg = $("#pd");

const card = p => {
  const o = off(p), one = p.sizes.length < 2;
  return `<article class="card" data-id="${p.id}">
<button class="ph" data-open="${p.id}" aria-label="View ${esc(p.name)}">${p.badge ? `<em class="bd">${esc(p.badge)}</em>` : ""}${o ? `<em class="cut">-${o}%</em>` : ""}${pic(p)}</button>
<h3><button class="lnk" data-open="${p.id}">${esc(p.name)}</button></h3>
<div class="rate">${stars(p.rating)}<span>${p.rating} (${n0(p.reviews)})</span></div>
<div class="pr">${gbp(p.price)}${o ? ` <s>${gbp(p.was)}</s>` : ""}</div>
<div class="buy">${one ? `<span class="one">${esc(p.sizes[0])}</span>` : `<select aria-label="Size for ${esc(p.name)}">${p.sizes.map(s => `<option>${esc(s)}</option>`).join("")}</select>`}<button class="add">Add to basket</button></div></article>`;
};

function show() {
  const k = q.toLowerCase();
  const l = P.filter(p => (cat == "All" || p.cat == cat) && (p.name + " " + p.cat).toLowerCase().includes(k));
  if (sort == "a") l.sort((x, y) => x.price - y.price); else if (sort == "d") l.sort((x, y) => y.price - x.price); else if (sort == "r") l.sort((x, y) => y.rating - x.rating);
  $("#shopTitle").textContent = cat == "All" ? "All products" : cat;
  $("#res").textContent = l.length ? `${l.length} product${l.length == 1 ? "" : "s"}${q ? ` matching "${q}"` : ""}` : "";
  $("#grid").innerHTML = l.length ? l.map(card).join("") : `<p class="err">No products${q ? ` match "${esc(q)}"` : " here yet"}. <button class="lnk" data-c="All">Show all products</button></p>`;
}
function setCat(c) {
  cat = c; $("#scat").value = c;
  document.querySelectorAll("#navcats button").forEach(b => b.classList.toggle("on", b.dataset.c == c));
  show();
}

// Product window (opens when you click a product photo or name)
function openP(id) {
  const p = P.find(x => x.id == id); if (!p) return;
  shut();
  const o = off(p), more = P.filter(x => x.cat == p.cat && x.id != p.id).slice(0, 4);
  $("#pdImg").innerHTML = pic(p, 900, true);
  $("#pdInfo").innerHTML = `<h2 id="pdName">${esc(p.name)}</h2>
<div class="rate">${stars(p.rating)}<span>${p.rating} (${n0(p.reviews)} reviews)</span></div>
<div class="pr">${gbp(p.price)}${o ? ` <s>${gbp(p.was)}</s> <em class="save">Save ${o}%</em>` : ""}</div>
<p class="desc">${esc(p.desc || "")}</p>
<fieldset class="sizes"><legend>Size</legend>${p.sizes.map((s, k) => `<label><input type="radio" name="sz" value="${esc(s)}"${k ? "" : " checked"}><span>${esc(s)}</span></label>`).join("")}</fieldset>
<button class="btn pd-add" data-id="${p.id}">Add to basket</button>
<p class="note">Free UK delivery on orders over £25.</p>
${more.length ? `<div class="more"><h3>More ${esc(p.cat.toLowerCase())}</h3><div>${more.map(m => `<button data-open="${m.id}" aria-label="View ${esc(m.name)}">${pic(m, 200)}</button>`).join("")}</div></div>` : ""}`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}

function add(id, size) {
  const it = cart.find(i => i.id == id && i.size == size);
  it ? it.qty++ : cart.push({ id, size, qty: 1 });
  save(); renderCart(); toast("Added to basket");
}

function renderCart() {
  cart = cart.filter(i => P.some(p => p.id == i.id));
  const n = cart.reduce((s, i) => s + i.qty, 0);
  $("#count").textContent = n;
  $("#sub").textContent = `Subtotal (${n} item${n == 1 ? "" : "s"})`;
  $("#items").innerHTML = cart.length ? cart.map((i, k) => { const p = P.find(p => p.id == i.id); return `<div class="item"><button class="th" data-open="${p.id}" aria-label="View ${esc(p.name)}">${pic(p, 160)}</button><div><button class="lnk" data-open="${p.id}">${esc(p.name)}</button><small>Size: ${esc(i.size)}</small><span class="q"><button data-k="${k}" data-d="-1" aria-label="One fewer">−</button><b>${i.qty}</b><button data-k="${k}" data-d="1" aria-label="One more">+</button></span></div><b>${gbp(p.price * i.qty)}</b></div>`; }).join("") : `<p class="empty">Your basket is empty. Add something from the shop.</p>`;
  $("#total").textContent = gbp(cart.reduce((s, i) => s + P.find(p => p.id == i.id).price * i.qty, 0));
  $("#buy").disabled = !cart.length;
}

const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 4000); };
const open = () => { $("#drawer").classList.add("open"); $("#veil").classList.add("open"); };
const shut = () => { $("#drawer").classList.remove("open"); $("#veil").classList.remove("open"); };

function fly(el) {
  if (!el) return;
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
  const o = e.target.closest("[data-open]");
  if (o) { openP(o.dataset.open); return; }
  const b = e.target.closest("[data-c]");
  if (b) { q = ""; $("#q").value = ""; setCat(b.dataset.c); $("#shop").scrollIntoView({ behavior: "smooth" }); }
});
$("#search").onsubmit = e => { e.preventDefault(); q = $("#q").value.trim(); setCat($("#scat").value); $("#shop").scrollIntoView({ behavior: "smooth" }); };
$("#q").oninput = e => { q = e.target.value.trim(); show(); };
$("#scat").onchange = e => setCat(e.target.value);
$("#sort").onchange = e => { sort = e.target.value; show(); };
$("#grid").addEventListener("click", e => {
  const b = e.target.closest(".add"); if (!b) return;
  const c = b.closest(".card"), p = P.find(x => x.id == c.dataset.id), s = c.querySelector("select");
  add(p.id, s ? s.value : p.sizes[0]); fly(c.querySelector(".ph img, .ph svg"));
});
dlg.addEventListener("click", e => {
  if (e.target === dlg || e.target.closest("#pdClose")) { dlg.close(); return; }
  const b = e.target.closest(".pd-add"); if (!b) return;
  const size = dlg.querySelector('input[name="sz"]:checked').value;
  fly(dlg.querySelector("#pdImg img, #pdImg svg")); dlg.close(); add(+b.dataset.id, size);
});
$("#items").onclick = e => {
  const b = e.target.closest("button[data-k]"); if (!b) return;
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

const HERO = [18, 20, 4];   // product ids shown in the three arches at the top

(async () => {
  for (const u of ["/api/products", "/products.json"]) {   // Python API first, static backup copy second
    try { const d = await (await fetch(u)).json(); if (Array.isArray(d) && d.length) { P = d; break; } } catch {}
  }
  if (!P.length) { $("#grid").innerHTML = `<p class="err">Couldn't load products. Please refresh the page.</p>`; return; }
  const cats = [...new Set(P.map(p => p.cat))];
  $("#scat").innerHTML = ["All", ...cats].map(c => `<option>${c}</option>`).join("");
  $("#navcats").innerHTML = ["All", ...cats].map(c => `<button data-c="${c}">${c}</button>`).join("");
  $("#fcats").innerHTML = ["All", ...cats].map(c => `<button class="lnk" data-c="${c}">${c == "All" ? "All products" : c}</button>`).join("");
  $("#cats").innerHTML = cats.map(c => { const l = P.filter(x => x.cat == c); return `<button class="tile" data-c="${c}"><span class="ph">${pic(l[0], 400)}</span><span><b>${c}</b><small>${l.length} items</small></span></button>`; }).join("");
  $("#arches").innerHTML = HERO.map(id => P.find(p => p.id == id)).filter(Boolean).map(p => `<figure class="arch"><button data-open="${p.id}" aria-label="View ${esc(p.name)}">${pic(p, 700, true)}</button><figcaption><span><b>${esc(p.name)}</b>${gbp(p.price)}</span></figcaption></figure>`).join("");
  setCat("All"); renderCart();
})();
