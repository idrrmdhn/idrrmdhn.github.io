// Menu page logic: load JSON data, handle tabs, filtering, sorting, and rendering
(function() {
  let allProducts = [];
  let currentCategory = 'all';

  // initialize category from URL param if present (e.g., menu.html?category=promo)
  try {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat) currentCategory = cat;
  } catch (e) {}
  let currentSort = 'name';

  // DOM helpers
  const menuGrid = () => document.getElementById('menuGrid');
  const itemCount = () => document.getElementById('itemCount');
  const categoryTabs = () => document.querySelectorAll('.category-tab');
  const sortSelect = () => document.getElementById('sortSelect');
  const searchInput = () => document.getElementById('searchInput');

  // Load menu data from JSON
  async function loadMenuData() {
    try {
      const response = await fetch('src/menu-data.json');
      const data = await response.json();
      allProducts = data.products;
      window.menuData = allProducts; // Make available globally
      renderMenu();
    } catch (error) {
      console.error('Error loading menu data:', error);
      showError();
    }
  }

  function showError() {
    const grid = menuGrid();
    if (grid) {
      grid.innerHTML = `
        <div class="col-span-full text-center py-12">
          <p class="text-gray-500">⚠️ Gagal memuat menu. Silakan refresh halaman.</p>
        </div>
      `;
    }
  }

  // Filter products based on current category and search
  function getFilteredProducts() {
    let filtered = allProducts;

    // Filter by category
    if (currentCategory !== 'all') {
      if (currentCategory === 'promo') {
        filtered = filtered.filter(p => p.isPromo);
      } else if (currentCategory === 'topPicks') {
        filtered = filtered.filter(p => p.isTopPick);
      } else {
        filtered = filtered.filter(p => p.category === currentCategory);
      }
    }

    // Filter by search query
    const query = searchInput()?.value.trim().toLowerCase();
    if (query) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }

  // Sort products
  function sortProducts(products) {
    const sorted = [...products];
    switch (currentSort) {
      case 'price-low':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-high':
        return sorted.sort((a, b) => b.price - a.price);
      case 'name':
      default:
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  // Format currency
  function formatCurrency(num) {
    return 'Rp' + Number(num).toLocaleString('id-ID');
  }

  // Render single product card
  function createProductCard(product) {
    const badgesHTML = product.badges.map(badge => {
      const badgeColors = {
        'Bestseller': 'bg-red-500',
        'Popular': 'bg-green-500',
        'Promo': 'bg-orange-500',
        'Premium': 'bg-purple-500',
        'Fresh': 'bg-blue-500',
        'Healthy': 'bg-emerald-500',
        'Natural': 'bg-teal-500',
        'Snack': 'bg-amber-500'
      };
      const color = badgeColors[badge] || 'bg-gray-500';
      return `<span class="${color} text-white px-2 py-1 rounded-full text-xs font-bold">${badge}</span>`;
    }).join('');

    const priceHTML = product.isPromo 
      ? `<div class="flex items-center gap-2">
           <span class="text-2xl font-bold text-brand">${formatCurrency(product.price)}</span>
           <span class="text-sm text-gray-400 line-through">${formatCurrency(product.originalPrice)}</span>
         </div>`
      : `<span class="text-2xl font-bold text-brand">${formatCurrency(product.price)}</span>`;

    return `
      <div class="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 overflow-hidden">
        <div class="relative overflow-hidden">
          <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300">
          ${badgesHTML ? `<div class="absolute top-3 left-3 flex gap-1 flex-wrap">${badgesHTML}</div>` : ''}
        </div>
        <div class="p-6 text-center">
          <h3 class="font-bold text-lg text-gray-900 mb-2">${product.name}</h3>
          <p class="text-gray-600 text-sm mb-4">${product.description}</p>
          <div class="flex items-center justify-between mb-4">
            ${priceHTML}
            <div class="flex text-yellow-400">
              <span class="text-sm">⭐${product.rating}</span>
            </div>
          </div>
          <button class="add-to-cart w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-semibold rounded-xl hover:from-amber-500 hover:to-orange-600 transition-all duration-200 transform hover:scale-105 shadow-lg" data-id="${product.id}" data-name="${product.name}">
            Tambah ke Keranjang
          </button>
        </div>
      </div>
    `;
  }

  // Render menu grid
  function renderMenu() {
    const filtered = getFilteredProducts();
    const sorted = sortProducts(filtered);
    const grid = menuGrid();
    const countEl = itemCount();

    if (!grid) return;

    if (sorted.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full text-center py-12">
          <div class="text-6xl mb-4">🔍</div>
          <h3 class="text-xl font-semibold text-gray-700 mb-2">Tidak ada item ditemukan</h3>
          <p class="text-gray-500">Coba ubah kategori atau kata kunci pencarian</p>
        </div>
      `;
    } else {
      grid.innerHTML = sorted.map(createProductCard).join('');
    }

    if (countEl) {
      countEl.textContent = sorted.length;
    }
  }

  // Handle category tab switching
  function switchCategory(category) {
    currentCategory = category;
    
    // Update tab styling
    categoryTabs().forEach(tab => {
      if (tab.dataset.category === category) {
        tab.className = 'category-tab px-6 py-3 rounded-full font-medium transition-all duration-200 text-white bg-brand';
      } else {
        tab.className = 'category-tab px-6 py-3 rounded-full font-medium transition-all duration-200 text-gray-600 hover:text-brand hover:bg-gray-50';
      }
    });

    renderMenu();
  }

  // Setup event listeners
  function setupEventListeners() {
    // Category tabs
    categoryTabs().forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        switchCategory(tab.dataset.category);
      });
    });

    // Sort dropdown
    const sort = sortSelect();
    if (sort) {
      sort.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderMenu();
      });
    }

    // Search functionality
    const search = searchInput();
    if (search) {
      search.addEventListener('input', () => {
        renderMenu();
      });
    }


  }

  // Initialize
  function init() {
    setupEventListeners();
    loadMenuData();

    // ensure tab styling follows currentCategory (may re-render)
    // call after listeners and initial load to highlight the correct tab
    try { switchCategory(currentCategory); } catch (e) {}
  }

  // Make menu data available globally for navbar cart system
  window.menuData = allProducts;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();