// Shared navbar component and cart system for all pages
class SUSHISHUKANavbar {
    constructor() {
        this.cart = this.loadCart();
        this.currentPage = this.getCurrentPage();
        this.init();
    }

    init() {
        this.updateCartCount();
        this.bindEvents();
        this.updateActiveNavigation();
        
        // Listen for cart updates from other components
        window.addEventListener('cartUpdated', () => {
            this.cart = this.loadCart();
            this.updateCartCount();
            this.showCartNotification();
        });
    }

    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('menu.html')) return 'menu';
        if (path.includes('stores.html')) return 'stores';
        if (path.includes('contact.html')) return 'contact';
        return 'home';
    }

    loadCart() {
        try {
            return JSON.parse(localStorage.getItem('so_cart')) || {};
        } catch (e) {
            return {};
        }
    }

    saveCart(cart) {
        localStorage.setItem('so_cart', JSON.stringify(cart));
        this.cart = cart;
        
        // Trigger custom event for other components
        const event = new CustomEvent('cartUpdated', { 
            detail: { cart, totalItems: this.getTotalItems() } 
        });
        window.dispatchEvent(event);
    }

    getTotalItems() {
        return Object.values(this.cart).reduce((sum, qty) => sum + qty, 0);
    }

    updateCartCount() {
        const cartButtons = document.querySelectorAll('#cartCount');
        const totalItems = this.getTotalItems();
        
        cartButtons.forEach(button => {
            button.textContent = totalItems;
            
            // Add pulsing animation for visual feedback
            if (totalItems > 0) {
                button.classList.add('bg-yellow-500', 'animate-pulse');
                button.classList.remove('bg-white', 'text-brand');
                button.classList.add('text-white');
                
                // Remove animation after 2 seconds
                setTimeout(() => {
                    button.classList.remove('animate-pulse');
                }, 2000);
            } else {
                button.classList.remove('bg-red-500', 'animate-pulse', 'text-white');
                button.classList.add('bg-white', 'text-brand');
            }
        });
    }

    showCartNotification(itemName = null) {
        // Remove existing notification
        const existingNotification = document.querySelector('.cart-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification
        const notification = document.createElement('div');
        notification.className = 'cart-notification fixed top-20 right-4 z-50 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-x-full';
        
        const totalItems = this.getTotalItems();
        const message = itemName 
            ? `"${itemName}" ditambahkan ke keranjang!`
            : `Keranjang diperbarui! (${totalItems} item)`;
            
        notification.innerHTML = `
            <div class="flex items-center gap-3">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                <span class="text-sm font-medium">${message}</span>
                <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">${totalItems} total</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.add('translate-x-full');
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }
        }, 3000);
    }

    addToCart(productId, productName = null) {
        if (!this.cart[productId]) {
            this.cart[productId] = 0;
        }
        this.cart[productId]++;
        this.saveCart(this.cart);
        this.updateCartCount();
        this.showCartNotification(productName);
    }

    removeFromCart(productId) {
        if (this.cart[productId] && this.cart[productId] > 0) {
            this.cart[productId]--;
            if (this.cart[productId] === 0) {
                delete this.cart[productId];
            }
            this.saveCart(this.cart);
            this.updateCartCount();
        }
    }

    updateActiveNavigation() {
        const navLinks = document.querySelectorAll('nav a[href*=".html"], nav a[href="index.html"]');
        
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            let isActive = false;

            if (this.currentPage === 'home' && (href === 'index.html' || href === './index.html')) {
                isActive = true;
            } else if (this.currentPage === 'menu' && href.includes('menu.html')) {
                isActive = true;
            } else if (this.currentPage === 'stores' && href.includes('stores.html')) {
                isActive = true;
            } else if (this.currentPage === 'contact' && href.includes('contact.html')) {
                isActive = true;
            }

            if (isActive) {
                link.classList.add('text-brand', 'border-b-2', 'border-brand');
                link.classList.remove('text-gray-600', 'hover:text-brand');
            } else {
                link.classList.remove('text-brand', 'border-b-2', 'border-brand');
                link.classList.add('text-gray-600', 'hover:text-brand');
            }
        });
    }

    bindEvents() {
        // Handle add to cart buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart') || e.target.closest('.add-to-cart')) {
                e.preventDefault();
                
                const button = e.target.classList.contains('add-to-cart') 
                    ? e.target 
                    : e.target.closest('.add-to-cart');
                    
                const productId = button.dataset.id;
                const productName = button.dataset.name || 'Item';
                
                if (productId) {
                    this.addToCart(productId, productName);
                    
                    // Visual feedback on button
                    const originalText = button.textContent;
                    button.textContent = '✓ Ditambah';
                    button.classList.add('bg-green-500');
                    button.classList.remove('bg-brand');
                    
                    setTimeout(() => {
                        button.textContent = originalText;
                        button.classList.remove('bg-green-500');
                        button.classList.add('bg-brand');
                    }, 1000);
                }
            }
        });

        // Handle cart button click
        document.addEventListener('click', (e) => {
            if (e.target.id === 'cartButton' || e.target.closest('#cartButton')) {
                e.preventDefault();
                // Navigate to checkout page
                window.location.href = 'checkout.html';
            }
        });

        // Handle mobile cart close
        document.addEventListener('click', (e) => {
            if (e.target.id === 'mobileCartClose' || e.target.id === 'mobileCartBackdrop') {
                this.closeCartSidebar();
            }
        });
    }

    toggleCartSidebar() {
        const mobileCart = document.getElementById('mobileCart');
        if (mobileCart) {
            if (mobileCart.classList.contains('hidden')) {
                this.openCartSidebar();
            } else {
                this.closeCartSidebar();
            }
        }
    }

    openCartSidebar() {
        const mobileCart = document.getElementById('mobileCart');
        if (mobileCart) {
            mobileCart.classList.remove('hidden');
            this.renderCartSidebar();
        }
    }

    closeCartSidebar() {
        const mobileCart = document.getElementById('mobileCart');
        if (mobileCart) {
            mobileCart.classList.add('hidden');
        }
    }

    renderCartSidebar() {
        const cartItems = document.getElementById('mobileCartItems');
        const cartSubtotal = document.getElementById('mobileCartSubtotal');
        
        if (!cartItems || !cartSubtotal) return;

        // Clear existing items
        cartItems.innerHTML = '';
        
        let subtotal = 0;
        const hasItems = Object.keys(this.cart).length > 0;

        if (!hasItems) {
            cartItems.innerHTML = '<div class="text-center text-gray-500 py-8">Keranjang masih kosong</div>';
            cartSubtotal.textContent = 'Rp0';
            return;
        }

        // Get product data (this should be available globally or imported)
        const products = this.getProductData();
        
        Object.entries(this.cart).forEach(([productId, quantity]) => {
            const product = products.find(p => p.id === productId);
            if (product && quantity > 0) {
                const itemTotal = product.price * quantity;
                subtotal += itemTotal;

                const cartItem = document.createElement('div');
                cartItem.className = 'flex items-center gap-3 p-3 border rounded-lg';
                cartItem.innerHTML = `
                    <img src="${product.image}" alt="${product.name}" class="w-12 h-12 object-cover rounded">
                    <div class="flex-1 min-w-0">
                        <h4 class="font-medium text-sm truncate">${product.name}</h4>
                        <p class="text-brand font-semibold text-sm">${this.formatCurrency(product.price)}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <button class="cart-decrease w-8 h-8 rounded-full border flex items-center justify-center text-gray-600 hover:bg-gray-100" data-id="${productId}">-</button>
                        <span class="w-8 text-center text-sm font-medium">${quantity}</span>
                        <button class="cart-increase w-8 h-8 rounded-full border flex items-center justify-center text-gray-600 hover:bg-gray-100" data-id="${productId}">+</button>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            }
        });

        cartSubtotal.textContent = this.formatCurrency(subtotal);

        // Bind cart item events
        cartItems.addEventListener('click', (e) => {
            const productId = e.target.dataset.id;
            if (!productId) return;

            if (e.target.classList.contains('cart-increase')) {
                const product = products.find(p => p.id === productId);
                this.addToCart(productId, product?.name);
                this.renderCartSidebar(); // Re-render to update quantities
            } else if (e.target.classList.contains('cart-decrease')) {
                this.removeFromCart(productId);
                this.renderCartSidebar(); // Re-render to update quantities
            }
        });
    }

    getProductData() {
        // Try to get from menu data first, fallback to basic products
        if (window.menuData && Array.isArray(window.menuData)) {
            return window.menuData;
        }
        
        // Basic fallback products for index page
        return [
            { id: 'p1', name: 'Salmon Nigiri', price: 25000, image: 'https://images.unsplash.com/photo-1547592166-7f3f9a0f0d3f?q=80&w=800' },
            { id: 'p2', name: 'Beef Katsu Curry', price: 35000, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?q=80&w=800' },
            { id: 'p3', name: 'Matcha Latte', price: 18000, image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?q=80&w=800' }
        ];
    }

    formatCurrency(num) {
        return 'Rp' + Number(num).toLocaleString('id-ID');
    }
}

// Initialize navbar on page load
document.addEventListener('DOMContentLoaded', () => {
    window.SUSHISHUKANavbar = new SUSHISHUKANavbar();
    console.log('SUSHISHUKA Navbar initialized');
});