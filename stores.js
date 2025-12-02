/* Renderer for stores.html — loads src/stores-data.json and renders cards. */
document.addEventListener('DOMContentLoaded', async function () {
  const grid = document.getElementById('storesGrid');
  const searchInput = document.getElementById('searchInput');

  async function loadData() {
    try {
      const res = await fetch('src/stores-data.json');
      if (!res.ok) throw new Error('Failed to load stores-data.json');
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(err);
      return [];
    }
  }

  function sanitizePhone(phone) {
    return phone.replace(/[^+\d]/g, '');
  }

  function mapUrl(store) {
    const q = encodeURIComponent(store.address + ', ' + store.city);
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  }

  function renderStores(list) {
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = '<div class="col-span-1 text-center text-gray-500 py-12">Tidak ada cabang yang cocok.</div>';
      return;
    }

    grid.innerHTML = list.map(store => {
      const servicesHtml = (store.services || []).map(s => `<span class="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full">${s}</span>`).join(' ');

      return `
        <div class="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden" data-id="${store.id}">
          <div class="relative overflow-hidden">
            <img src="${store.image}" alt="${store.name}" class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300">
            <div class="absolute top-4 left-4">
              <span class="bg-brand text-white px-3 py-1 rounded-full text-sm font-bold">${store.badge}</span>
            </div>
          </div>
          <div class="p-6">
            <div class="flex items-start justify-between mb-4">
              <div>
                <h3 class="text-xl font-bold text-gray-900 mb-2">${store.name}</h3>
                <div class="flex items-center text-gray-600 mb-2">
                  <svg class="h-5 w-5 mr-2 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p>${store.address}, ${store.city}</p>
                </div>
              </div>
              <div class="flex text-yellow-400">
                <span class="text-sm">⭐ ${store.rating}</span>
              </div>
            </div>

            <div class="space-y-3 mb-4">
              <div class="flex items-center text-gray-600">
                <svg class="h-5 w-5 mr-2 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span class="font-medium">Jam Buka:</span> <span class="ml-2">${store.hours}</span>
              </div>
              <div class="flex items-center text-gray-600">
                <svg class="h-5 w-5 mr-2 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span class="font-medium">Telepon:</span> <span class="ml-2"><a class="text-brand hover:underline" href="tel:${sanitizePhone(store.phone)}">${store.phone}</a></span>
              </div>
            </div>

            <div class="flex flex-wrap gap-2 mb-4">
              ${servicesHtml}
            </div>

            <div class="flex gap-3">
              <a class="flex-1 py-2 px-4 bg-brand text-white rounded-lg hover:bg-brand/90 transition-colors text-center" href="${mapUrl(store)}" target="_blank" rel="noopener noreferrer">Lihat Peta</a>
              <a class="flex-1 py-2 px-4 border border-brand text-brand rounded-lg hover:bg-brand hover:text-white transition-colors text-center" href="tel:${sanitizePhone(store.phone)}">Hubungi</a>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  const data = await loadData();
  renderStores(data);

  if (searchInput) {
    searchInput.addEventListener('input', function (e) {
      const q = (e.target.value || '').toLowerCase().trim();
      if (!q) return renderStores(data);
      const filtered = data.filter(s => {
        return (s.name || '').toLowerCase().includes(q) || (s.city || '').toLowerCase().includes(q) || (s.address || '').toLowerCase().includes(q);
      });
      renderStores(filtered);
    });
  }

});
