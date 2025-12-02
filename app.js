const PRODUCTS = [
  { id: 'p1', name: 'Nasi Goreng Spesial', price: 22000, image: 'https://source.unsplash.com/collection/190727/400x300?sig=1', desc: 'Nasi goreng komplit dengan telur dan ayam.' },
  { id: 'p2', name: 'Mie Ayam Bakso', price: 18000, image: 'https://source.unsplash.com/collection/190727/400x300?sig=2', desc: 'Mie kenyal dengan topping ayam dan bakso.' },
  { id: 'p3', name: 'Sate Ayam', price: 24000, image: 'https://source.unsplash.com/collection/190727/400x300?sig=3', desc: 'Sate lezat dengan bumbu kacang.' },
  { id: 'p4', name: 'Ayam Geprek', price: 26000, image: 'https://source.unsplash.com/collection/190727/400x300?sig=4', desc: 'Ayam goreng tepung, digeprek pedas.' },
  { id: 'p5', name: 'Es Teh Manis', price: 6000, image: 'https://source.unsplash.com/collection/190727/400x300?sig=5', desc: 'Minuman segar untuk menemani makan.' },
  { id: 'p6', name: 'Pisang Goreng', price: 12000, image: 'https://source.unsplash.com/collection/190727/400x300?sig=6', desc: 'Camilan manis dan renyah.' }
];

// --- Cart persistence ---
function loadCart() {
  try {
    return JSON.parse(localStorage.getItem('so_cart')) || {};
  } catch (e) {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem('so_cart', JSON.stringify(cart));
}

// --- Rendering ---
function renderProducts(products = PRODUCTS) {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('article');
    card.className = 'bg-white rounded-lg shadow overflow-hidden';
    card.dataset.id = p.id;
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}" class="w-full h-40 object-cover">
      <div class="p-3">
        <h4 class="font-medium">${p.name}</h4>
        <p class="text-sm text-gray-500 mt-1">${p.desc}</p>
        <div class="mt-3 flex items-center justify-between">
          <div class="text-lg font-semibold">${formatCurrency(p.price)}</div>
          <button class="add-to-cart px-3 py-1 bg-brand text-white rounded" data-id="${p.id}">Tambah</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function formatCurrency(num) {
  return 'Rp' + Number(num).toLocaleString('id-ID');
}

function renderCart() {
  const cart = loadCart();
  const itemsContainer = document.getElementById('cartItems');
  const mobileItems = document.getElementById('mobileCartItems');
  itemsContainer.innerHTML = '';
  if (mobileItems) mobileItems.innerHTML = '';

  let subtotal = 0;
  Object.keys(cart).forEach(id => {
    const qty = cart[id];
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return;
    subtotal += product.price * qty;

    const node = document.createElement('div');
    node.className = 'flex items-center justify-between gap-3';
    node.innerHTML = `
      <div class="flex items-center gap-3">
        <img src="${product.image}" alt="${product.name}" class="w-14 h-14 object-cover rounded">
        <div>
          <div class="font-medium">${product.name}</div>
          <div class="text-sm text-gray-500">${formatCurrency(product.price)}</div>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button class="qty-decrease px-2 py-1 bg-gray-100 rounded" data-id="${id}">-</button>
        <div class="px-2">${qty}</div>
        <button class="qty-increase px-2 py-1 bg-gray-100 rounded" data-id="${id}">+</button>
        <button class="remove-item text-sm text-red-500 ml-3" data-id="${id}">Hapus</button>
      </div>
    `;
    itemsContainer.appendChild(node);

    if (mobileItems) {
      const mnode = node.cloneNode(true);
      mobileItems.appendChild(mnode);
    }
  });

  document.getElementById('cartSubtotal').textContent = formatCurrency(subtotal);
  const mobileSubtotal = document.getElementById('mobileCartSubtotal');
  if (mobileSubtotal) mobileSubtotal.textContent = formatCurrency(subtotal);
  updateCartCount();
}

function updateCartCount() {
  const cart = loadCart();
  const count = Object.values(cart).reduce((s, v) => s + v, 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = count;
}

// --- Cart operations ---
function addToCart(id, qty = 1) {
  const cart = loadCart();
  cart[id] = (cart[id] || 0) + qty;
  saveCart(cart);
  renderCart();
  // show mobile drawer on small screens
  if (window.innerWidth < 1024) openMobileCart();
}

function changeQty(id, delta) {
  const cart = loadCart();
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart(cart);
  renderCart();
}

function removeItem(id) {
  const cart = loadCart();
  if (cart[id]) delete cart[id];
  saveCart(cart);
  renderCart();
}

function checkout() {
  const cart = loadCart();
  if (Object.keys(cart).length === 0) {
    alert('Keranjang kosong. Tambahkan produk terlebih dahulu.');
    return;
  }
  // Simple demo checkout
  let message = 'Pesananmu:\n';
  let total = 0;
  Object.keys(cart).forEach(id => {
    const p = PRODUCTS.find(x => x.id === id);
    const q = cart[id];
    message += `${p.name} x${q} = ${formatCurrency(p.price * q)}\n`;
    total += p.price * q;
  });
  message += `\nTotal: ${formatCurrency(total)}\n\nTerima kasih! (Ini hanya demo)`;
  // clear cart
  localStorage.removeItem('so_cart');
  renderCart();
  alert(message);
}

// --- UI helpers ---
function openMobileCart() {
  document.getElementById('mobileCart').classList.remove('hidden');
}

function closeMobileCart() {
  document.getElementById('mobileCart').classList.add('hidden');
}

function setupListeners() {
  // Add-to-cart via delegation
  document.getElementById('productsGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart');
    if (!btn) return;
    const id = btn.dataset.id;
    addToCart(id, 1);
  });

  // Cart quantity and remove (delegation on desktop cart)
  document.getElementById('cartItems').addEventListener('click', (e) => {
    const dec = e.target.closest('.qty-decrease');
    const inc = e.target.closest('.qty-increase');
    const rem = e.target.closest('.remove-item');
    if (dec) changeQty(dec.dataset.id, -1);
    if (inc) changeQty(inc.dataset.id, +1);
    if (rem) removeItem(rem.dataset.id);
  });

  // mobile cart buttons
  const mobileItems = document.getElementById('mobileCartItems');
  if (mobileItems) {
    mobileItems.addEventListener('click', (e) => {
      const dec = e.target.closest('.qty-decrease');
      const inc = e.target.closest('.qty-increase');
      const rem = e.target.closest('.remove-item');
      if (dec) changeQty(dec.dataset.id, -1);
      if (inc) changeQty(inc.dataset.id, +1);
      if (rem) removeItem(rem.dataset.id);
    });
  }

  // Cart open/close
  document.getElementById('cartButton').addEventListener('click', () => {
    if (window.innerWidth >= 1024) {
      const side = document.getElementById('cartSidebar');
      side.classList.toggle('hidden');
    } else {
      openMobileCart();
    }
  });
  const mobileClose = document.getElementById('mobileCartClose');
  if (mobileClose) mobileClose.addEventListener('click', closeMobileCart);
  const backdrop = document.getElementById('mobileCartBackdrop');
  if (backdrop) backdrop.addEventListener('click', closeMobileCart);

  // Checkout
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) checkoutBtn.addEventListener('click', checkout);
  const mobileCheckoutBtn = document.getElementById('mobileCheckoutBtn');
  if (mobileCheckoutBtn) mobileCheckoutBtn.addEventListener('click', checkout);

  // Search
  const search = document.getElementById('searchInput');
  if (search) {
    search.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) renderProducts(PRODUCTS);
      else renderProducts(PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)));
    });
  }
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderCart();
  setupListeners();
});
