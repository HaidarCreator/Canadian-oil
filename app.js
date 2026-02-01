const state = { products: [], query: "", sortKey: "date", onlyActive: true };

function el(tag, attrs={}, kids=[]){
  const n = document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){
    if(k==="class") n.className = v;
    else if(k==="html") n.innerHTML = v;
    else if(k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  (Array.isArray(kids)?kids:[kids]).forEach(c=>{
    if(c==null) return;
    if(typeof c==="string") n.appendChild(document.createTextNode(c));
    else n.appendChild(c);
  });
  return n;
}

function formatPrice(v){ const n=Number(v||0); try{ return new Intl.NumberFormat("fr-FR").format(n) + " GNF"; }catch{ return (n||0)+" GNF"; } }

function whatsappLink(p){
  const phone="224620591781";
  const msg=`Bonjour, je souhaite commander: ${p.title||"Produit"}${p.stock!=null?` — Stock: ${p.stock}`:""}${p.price!=null?` — ${formatPrice(p.price)}`:""} chez Canadian Oil.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

function computeFiltered(){
  let list = state.products.slice();
  if(state.onlyActive) list = list.filter(p => p.active!==false);
  const q = state.query.trim().toLowerCase();
  if(q){
    list = list.filter(p =>
      (p.title||"").toLowerCase().includes(q) ||
      (p.desc||"").toLowerCase().includes(q) ||
      String(p.stock??"").includes(q) ||
      String(p.price||"").includes(q)
    );
  }
  list.sort((a,b)=>{
    if(state.sortKey==="price") return (a.price||0)-(b.price||0);
    if(state.sortKey==="priceDesc") return (b.price||0)-(a.price||0);
    if(state.sortKey==="title") return (a.title||"").localeCompare(b.title||"");
    return (b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0);
  });
  return list;
}

function ProductCard(p){
  const img = p.image ? el("img",{src:p.image, alt:p.title||"Produit", class:"card-img"}) : el("div",{class:"card-img"},"Aucune image");
  const header = el("div",{class:"row"},[
    el("span",{class:`pill ${p.active===false?'pill-inactive':'pill-active'}`}, p.active===false?"Inactif":"Actif"),
    (p.stock!=null) ? el("span",{class:"text-xs", style:"color:#6b7280;"}, "Stock "+p.stock) : null
  ]);
  const title = el("h3",{style:"font-weight:600;"}, p.title||"Sans titre");
  const desc  = p.desc ? el("p",{style:"color:#4b5563; font-size:14px;"}, p.desc) : null;
  const price = el("div",{class:"price"}, formatPrice(p.price));
  const order = (p.active!==false) ? el("a",{href:whatsappLink(p),target:"_blank",rel:"noopener noreferrer",class:"order-btn"},"Commander sur WhatsApp") : null;
  return el("div",{class:"card"},[ img, el("div",{class:"card-body"},[header,title,desc,price, el("div",{class:"row"},[order]) ]) ]);
}

function renderList(){
  const root = document.getElementById("list-root");
  root.innerHTML = "";
  const list = computeFiltered();
  if(list.length===0){
    root.appendChild(el("div",{class:"card", style:"padding:24px; text-align:center;"}, "Aucun produit."));
  } else {
    root.appendChild(el("div",{class:"grid"}, list.map(ProductCard)));
  }
}

async function loadProducts(){
  try{
    const r = await fetch("./products.json", {cache:"no-store"});
    const j = await r.json();
    state.products = Array.isArray(j) ? j : [];
  }catch(e){
    state.products = [];
    console.error("Erreur de chargement products.json", e);
  }
  renderList();
}

function init(){
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("search").addEventListener("input", e=>{ state.query=e.target.value; renderList(); });
  document.getElementById("sort").addEventListener("change", e=>{ state.sortKey=e.target.value; renderList(); });
  document.getElementById("only").addEventListener("change", e=>{ state.onlyActive=e.target.checked; renderList(); });
  loadProducts();
}
document.addEventListener("DOMContentLoaded", init);