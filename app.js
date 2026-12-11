const products = window.PRODUCTS;
const cart = new Map();
let activeCategory = "Alle";
const grid = document.getElementById("productGrid");
const count = document.getElementById("cartCount");
const drawerCount = document.getElementById("drawerCount");
const drawer = document.getElementById("cartDrawer");
const scrim = document.getElementById("scrim");
const cartItems = document.getElementById("cartItems");
const subtotal = document.getElementById("subtotal");
const euro = n => n.toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const imageUrl = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=80`;

function renderProducts(){
  const term = document.getElementById("search").value.trim().toLocaleLowerCase("de");
  const shown = products.filter(p => (activeCategory==="Alle" || p.category===activeCategory) && (p.name.toLocaleLowerCase("de").includes(term) || p.detail.toLocaleLowerCase("de").includes(term) || p.category.toLocaleLowerCase("de").includes(term)));
  document.getElementById("resultCount").textContent = `${shown.length} Produkte`;
  grid.innerHTML = shown.map(p => `<article class="product-card">
    <div class="product-image"><img src="${imageUrl(p.image)}" alt="${p.name}" loading="lazy"><span class="product-category">${p.category}</span></div>
    <div class="product-info"><h3>${p.name}</h3><p>${p.detail}</p><div class="product-bottom"><span class="price">${euro(p.price)} <small>/ Packung</small></span><button class="add-button" data-add="${p.id}" aria-label="${p.name} in den Warenkorb legen">+</button></div></div>
  </article>`).join("") || `<p>Keine passenden Produkte gefunden.</p>`;
}
function totalQuantity(){return [...cart.values()].reduce((a,b)=>a+b,0)}
function updateCart(){
  const qty=totalQuantity();
  const sum=[...cart.entries()].reduce((total,[id,quantity])=>{
    const product=products.find(item=>item.id===id);
    return total + product.price*quantity;
  },0);
  const average=qty>0 ? sum/qty : 0;
  count.textContent=qty; drawerCount.textContent=`(${qty})`;
  document.getElementById("basketSize").textContent=qty;
  document.getElementById("totalSpending").textContent=euro(sum);
  document.getElementById("averagePrice").textContent=euro(average);
  subtotal.textContent=euro(sum);
  if(!qty){
    cartItems.innerHTML=`<div class="empty-cart"><span>🛒</span><b>Dein Warenkorb ist noch leer.</b><p>Füge Produkte hinzu und stelle deinen Einkauf zusammen.</p></div>`;
    return;
  }
  cartItems.innerHTML=[...cart.entries()].map(([id,quantity])=>{
    const p=products.find(x=>x.id===id); const line=p.price*quantity;
    return `<div class="cart-row"><img src="${imageUrl(p.image)}" alt=""><div><h4>${p.name}</h4><small>${euro(p.price)} pro Stück</small><div class="qty"><button data-change="${id}" data-delta="-1" aria-label="Menge verringern">−</button><span>${quantity}</span><button data-change="${id}" data-delta="1" aria-label="Menge erhöhen">+</button></div></div><div class="line-price">${euro(line)}</div></div>`;
  }).join("");
}
function add(id){cart.set(id,(cart.get(id)||0)+1);updateCart();showToast("Zum Warenkorb hinzugefügt");}
function change(id,delta){const next=(cart.get(id)||0)+delta;if(next<=0)cart.delete(id);else cart.set(id,next);updateCart()}
function openCart(){drawer.classList.add("open");scrim.classList.add("open");drawer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden"}
function closeCart(){drawer.classList.remove("open");scrim.classList.remove("open");drawer.setAttribute("aria-hidden","true");document.body.style.overflow=""}
let toastTimer;
function showToast(message){const el=document.getElementById("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1900)}
document.getElementById("categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("selected",x===b));renderProducts()});
grid.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)add(b.dataset.add)});
cartItems.addEventListener("click",e=>{const b=e.target.closest("[data-change]");if(b)change(b.dataset.change,Number(b.dataset.delta))});
document.getElementById("search").addEventListener("input",renderProducts);
document.getElementById("cartToggle").addEventListener("click",openCart);
document.getElementById("cartClose").addEventListener("click",closeCart);
document.getElementById("continueShopping").addEventListener("click",closeCart);
scrim.addEventListener("click",closeCart);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart()});
document.getElementById("checkout").addEventListener("click",()=>showToast("Demo-Shop: Der Checkout ist nicht aktiviert."));
renderProducts();updateCart();