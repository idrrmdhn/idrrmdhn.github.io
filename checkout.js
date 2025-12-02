// Checkout page functionality
class CheckoutManager {
    constructor() {
        this.cart = this.loadCart();
        this.currentStep = 1;
        this.orderType = 'dineIn'; // 'dineIn' or 'takeAway'
        this.paymentMethod = 'cashier';
        this.products = [];
        
        this.init();
    }

    init() {
        this.setupEventListeners();

        // Load product data (from window.menuData, global PRODUCTS, or fetch JSON)
        this.loadProducts().then(() => {
            this.renderStep1();
            this.updateStepIndicator();
            this.updateStepText();

            // Check if cart is empty and show empty state if needed
            if (Object.keys(this.cart).length === 0) {
                this.showEmptyCart();
            }
        }).catch(() => {
            // still attempt to render with fallback products
            this.renderStep1();
            if (Object.keys(this.cart).length === 0) this.showEmptyCart();
        });

        // Ensure responsive behavior
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());
    }

    loadProducts() {
        // Try window.menuData first, then a global PRODUCTS variable, then fetch the JSON file
        return new Promise((resolve, reject) => {
            if (window.menuData && Array.isArray(window.menuData) && window.menuData.length) {
                this.products = window.menuData;
                return resolve(this.products);
            }

            try {
                if (typeof PRODUCTS !== 'undefined' && Array.isArray(PRODUCTS) && PRODUCTS.length) {
                    this.products = PRODUCTS;
                    return resolve(this.products);
                }
            } catch (e) {
                // ignore
            }

            // Fetch local JSON as a fallback
            fetch('src/menu-data.json').then(r => r.json()).then(data => {
                this.products = data.products || [];
                // expose globally for other scripts
                window.menuData = this.products;
                resolve(this.products);
            }).catch(err => {
                console.warn('Could not load menu-data.json for checkout page', err);
                // leave products empty but resolve so UI can still render fallbacks
                this.products = [];
                resolve(this.products);
            });
        });
    }

    loadCart() {
        try {
            return JSON.parse(localStorage.getItem('so_cart')) || {};
        } catch (e) {
            return {};
        }
    }

    getProductData() {
        // Prefer loaded products (from loadProducts), then window.menuData, then a small fallback
        if (this.products && Array.isArray(this.products) && this.products.length) {
            return this.products;
        }

        if (window.menuData && Array.isArray(window.menuData) && window.menuData.length) {
            return window.menuData;
        }

        // Basic fallback products (minimal)
        return [
            { id: 'p1', name: 'Salmon Nigiri', price: 25000, image: 'https://images.unsplash.com/photo-1547592166-7f3f9a0f0d3f?q=80&w=800', category: 'sushi' },
            { id: 'p2', name: 'Ebi Fry Nigiri', price: 22000, image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?q=80&w=800', category: 'sushi' },
            { id: 'p3', name: 'Tuna & Salmon Roll Set', price: 45000, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?q=80&w=800', category: 'sushi' }
        ];
    }

    formatCurrency(num) {
        return 'Rp' + Number(num).toLocaleString('id-ID');
    }

    setupEventListeners() {
        // Step navigation
        document.getElementById('proceedToStep2')?.addEventListener('click', () => this.goToStep2());
        document.getElementById('backToStep1')?.addEventListener('click', () => this.goToStep1());

        // Order type tabs
        document.getElementById('dineInTab')?.addEventListener('click', () => this.setOrderType('dineIn'));
        document.getElementById('takeAwayTab')?.addEventListener('click', () => this.setOrderType('takeAway'));

        // Payment method
        document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.paymentMethod = e.target.value;
            });
        });

        // Phone number validation
        document.getElementById('takeAwayPhone')?.addEventListener('input', (e) => {
            const value = e.target.value;
            const validChars = /^[0-9+\-\s()]*$/;
            
            if (!validChars.test(value)) {
                e.target.value = value.slice(0, -1);
            }
        });

        // Phone number validation for dine in
        document.getElementById('dineInPhone')?.addEventListener('input', (e) => {
            const value = e.target.value;
            const validChars = /^[0-9+\-\s()]*$/;
            
            if (!validChars.test(value)) {
                e.target.value = value.slice(0, -1);
            }
        });

        // Place order (update selector)
        document.getElementById('placeOrder')?.addEventListener('click', () => this.placeOrder());

        // Modal buttons
        document.getElementById('qrisComplete')?.addEventListener('click', () => this.completePayment());
        document.getElementById('qrisCancel')?.addEventListener('click', () => this.closeQRISModal());
        document.getElementById('closeReceipt')?.addEventListener('click', () => this.closeReceiptModal());
        document.getElementById('downloadReceipt')?.addEventListener('click', () => this.downloadReceipt());
        document.getElementById('newOrder')?.addEventListener('click', () => this.startNewOrder());
        document.getElementById('printReceipt')?.addEventListener('click', () => this.printReceipt());

        // Cart item quantity changes
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('qty-increase')) {
                const productId = e.target.dataset.id;
                this.updateQuantity(productId, 1);
            } else if (e.target.classList.contains('qty-decrease')) {
                const productId = e.target.dataset.id;
                this.updateQuantity(productId, -1);
            } else if (e.target.classList.contains('remove-item')) {
                const productId = e.target.dataset.id;
                this.removeItem(productId);
            }
        });
    }

    updateQuantity(productId, change) {
        if (this.cart[productId]) {
            this.cart[productId] += change;
            if (this.cart[productId] <= 0) {
                delete this.cart[productId];
            }
            this.saveCart();
            this.renderStep1();
            
            // Update navbar cart count
            if (window.SUSHISHUKANavbar) {
                window.SUSHISHUKANavbar.cart = this.cart;
                window.SUSHISHUKANavbar.updateCartCount();
            }
        }
    }

    removeItem(productId) {
        delete this.cart[productId];
        this.saveCart();
        this.renderStep1();
        
        // Update navbar cart count
        if (window.SUSHISHUKANavbar) {
            window.SUSHISHUKANavbar.cart = this.cart;
            window.SUSHISHUKANavbar.updateCartCount();
        }
    }

    saveCart() {
        localStorage.setItem('so_cart', JSON.stringify(this.cart));
    }

    showEmptyCart() {
        document.getElementById('checkoutCartItems').classList.add('hidden');
        document.getElementById('totalSection').classList.add('hidden');
        document.getElementById('emptyCartMessage').classList.remove('hidden');
    }

    renderStep1() {
        const cartItemsContainer = document.getElementById('checkoutCartItems');
        const totalSection = document.getElementById('totalSection');
        const emptyCartMessage = document.getElementById('emptyCartMessage');
        
        if (Object.keys(this.cart).length === 0) {
            this.showEmptyCart();
            return;
        }

        // Show cart content
        cartItemsContainer.classList.remove('hidden');
        totalSection.classList.remove('hidden');
        emptyCartMessage.classList.add('hidden');

        const products = this.getProductData();
        let total = 0;
        
        cartItemsContainer.innerHTML = '';

        Object.entries(this.cart).forEach(([productId, quantity]) => {
            const product = products.find(p => p.id === productId);
            if (product && quantity > 0) {
                const itemTotal = product.price * quantity;
                total += itemTotal;

                const cartItem = document.createElement('div');
                cartItem.className = 'flex items-center gap-4 p-4 border border-gray-200 rounded-lg bg-white';
                cartItem.innerHTML = `
                    <img src="${product.image}" alt="${product.name}" class="w-16 h-16 object-cover rounded-lg">
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-900">${product.name}</h4>
                        <p class="text-brand font-medium">${this.formatCurrency(product.price)}</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                            <button class="qty-decrease w-8 h-8 rounded-md bg-white border flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors" data-id="${productId}">-</button>
                            <span class="w-12 text-center font-medium">${quantity}</span>
                            <button class="qty-increase w-8 h-8 rounded-md bg-white border flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors" data-id="${productId}">+</button>
                        </div>
                        <div class="text-right">
                            <div class="font-semibold text-gray-900">${this.formatCurrency(itemTotal)}</div>
                            <button class="remove-item text-red-500 text-sm hover:text-red-700 transition-colors" data-id="${productId}">Hapus</button>
                        </div>
                    </div>
                `;
                cartItemsContainer.appendChild(cartItem);
            }
        });

        // Calculate tax (10%) and grand total
        const subtotal = total;
        const tax = Math.round(subtotal * 0.10);
        const grandTotal = subtotal + tax;

        // Update subtotal, tax, and total in the UI (review area)
        const subtotalEl = document.getElementById('subtotalPrice');
        const taxEl = document.getElementById('taxPrice');
        const totalEl = document.getElementById('totalPrice');
        if (subtotalEl) subtotalEl.textContent = this.formatCurrency(subtotal);
        if (taxEl) taxEl.textContent = this.formatCurrency(tax);
        if (totalEl) totalEl.textContent = this.formatCurrency(grandTotal);

        // Also sync values into the order summary / step-2 panel if present
        const orderSubtotalEl = document.getElementById('orderSubtotal');
        const orderTaxEl = document.getElementById('orderTax');
        const orderTotalEl = document.getElementById('orderTotal');
        if (orderSubtotalEl) orderSubtotalEl.textContent = this.formatCurrency(subtotal);
        if (orderTaxEl) orderTaxEl.textContent = this.formatCurrency(tax);
        if (orderTotalEl) orderTotalEl.textContent = this.formatCurrency(grandTotal);
    }

    updateStepIndicator() {
        const step1Indicator = document.getElementById('step1Indicator');
        const step2Indicator = document.getElementById('step2Indicator');
        const progressBar = document.getElementById('progressBar');

        if (this.currentStep === 1) {
            step1Indicator.className = 'flex items-center justify-center w-10 h-10 bg-brand text-white rounded-full font-semibold';
            step2Indicator.className = 'flex items-center justify-center w-10 h-10 bg-gray-300 text-gray-600 rounded-full font-semibold';
            progressBar.style.width = '0%';
        } else {
            step1Indicator.className = 'flex items-center justify-center w-10 h-10 bg-green-500 text-white rounded-full font-semibold';
            step2Indicator.className = 'flex items-center justify-center w-10 h-10 bg-brand text-white rounded-full font-semibold';
            progressBar.style.width = '100%';
        }
    }

    goToStep2() {
        if (Object.keys(this.cart).length === 0) {
            alert('Keranjang kosong! Silakan tambahkan menu terlebih dahulu.');
            return;
        }

        this.currentStep = 2;
        document.getElementById('step1').classList.add('hidden');
        document.getElementById('step2').classList.remove('hidden');
        this.updateStepIndicator();
        this.renderOrderSummary();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    goToStep1() {
        this.currentStep = 1;
        document.getElementById('step1').classList.remove('hidden');
        document.getElementById('step2').classList.add('hidden');
        this.updateStepIndicator();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    setOrderType(type) {
        this.orderType = type;
        
        const dineInTab = document.getElementById('dineInTab');
        const takeAwayTab = document.getElementById('takeAwayTab');
        const dineInForm = document.getElementById('dineInForm');
        const takeAwayForm = document.getElementById('takeAwayForm');
        const cashierPaymentOption = document.getElementById('cashierPaymentOption');
        const cashierPaymentText = document.getElementById('cashierPaymentText');
        const cashierPaymentDesc = document.getElementById('cashierPaymentDesc');

        if (type === 'dineIn') {
            dineInTab.className = 'flex-1 py-3 px-4 rounded-lg font-medium transition-colors bg-brand text-white';
            takeAwayTab.className = 'flex-1 py-3 px-4 rounded-lg font-medium transition-colors bg-gray-100 text-gray-600 hover:bg-gray-200';
            dineInForm.classList.remove('hidden');
            takeAwayForm.classList.add('hidden');
            
            // Update payment option text for dine in
            cashierPaymentText.textContent = 'Bayar di Kasir';
            cashierPaymentDesc.textContent = 'Bayar langsung ke kasir saat pesanan siap';
        } else {
            dineInTab.className = 'flex-1 py-3 px-4 rounded-lg font-medium transition-colors bg-gray-100 text-gray-600 hover:bg-gray-200';
            takeAwayTab.className = 'flex-1 py-3 px-4 rounded-lg font-medium transition-colors bg-brand text-white';
            dineInForm.classList.add('hidden');
            takeAwayForm.classList.remove('hidden');
            
            // Update payment option text for take away
            cashierPaymentText.textContent = 'Bayar saat Ambil';
            cashierPaymentDesc.textContent = 'Bayar saat mengambil pesanan';
        }
    }

    renderOrderSummary() {
        const orderSummaryItems = document.getElementById('orderSummaryItems');
        const finalTotal = document.getElementById('finalTotal');
        
        const products = this.getProductData();
        let total = 0;
        
        orderSummaryItems.innerHTML = '';

        Object.entries(this.cart).forEach(([productId, quantity]) => {
            const product = products.find(p => p.id === productId);
            if (product && quantity > 0) {
                const itemTotal = product.price * quantity;
                total += itemTotal;

                const summaryItem = document.createElement('div');
                summaryItem.className = 'flex justify-between items-center py-2 border-b border-gray-200';
                summaryItem.innerHTML = `
                    <div class="flex-1">
                        <div class="font-medium text-gray-900">${product.name}</div>
                        <div class="text-sm text-gray-600">${this.formatCurrency(product.price)} × ${quantity}</div>
                    </div>
                    <div class="font-semibold text-gray-900">${this.formatCurrency(itemTotal)}</div>
                `;
                orderSummaryItems.appendChild(summaryItem);
            }
        });

        // include tax
        const subtotal = total;
        const tax = Math.round(subtotal * 0.10);
        const grandTotal = subtotal + tax;
        if (finalTotal) finalTotal.textContent = this.formatCurrency(grandTotal);
    }

    validateForm() {
        if (this.orderType === 'dineIn') {
            const name = document.getElementById('dineInName').value.trim();
            const table = document.getElementById('tableNumber').value;
            const phone = document.getElementById('dineInPhone').value.trim();
            
            if (!name) {
                alert('Silakan masukkan nama pemesan');
                document.getElementById('dineInName').focus();
                return false;
            }
            
            if (!table) {
                alert('Silakan pilih nomor meja');
                document.getElementById('tableNumber').focus();
                return false;
            }

            // Validasi nomor telepon dine in jika diisi (opsional)
            if (phone) {
                const phoneRegex = /^[0-9+\-\s()]+$/;
                if (!phoneRegex.test(phone)) {
                    alert('Nomor telepon hanya boleh berisi angka, spasi, tanda +, -, atau kurung');
                    document.getElementById('dineInPhone').focus();
                    return false;
                }
                
                const cleanPhone = phone.replace(/[^\d]/g, '');
                if (cleanPhone.length < 10 || cleanPhone.length > 15) {
                    alert('Nomor telepon harus terdiri dari 10-15 digit');
                    document.getElementById('dineInPhone').focus();
                    return false;
                }
            }
        } else {
            const name = document.getElementById('takeAwayName').value.trim();
            const address = document.getElementById('takeAwayAddress').value.trim();
            const phone = document.getElementById('takeAwayPhone').value.trim();
            
            if (!name) {
                alert('Silakan masukkan nama pemesan');
                document.getElementById('takeAwayName').focus();
                return false;
            }
            
            if (!address) {
                alert('Silakan masukkan alamat');
                document.getElementById('takeAwayAddress').focus();
                return false;
            }
            
            if (!phone) {
                alert('Silakan masukkan nomor telepon');
                document.getElementById('takeAwayPhone').focus();
                return false;
            }
            
            // Validasi nomor telepon hanya berisi angka
            const phoneRegex = /^[0-9+\-\s()]+$/;
            if (!phoneRegex.test(phone)) {
                alert('Nomor telepon hanya boleh berisi angka, spasi, tanda +, -, atau kurung');
                document.getElementById('takeAwayPhone').focus();
                return false;
            }
            
            // Validasi panjang minimum nomor telepon
            const cleanPhone = phone.replace(/[^\d]/g, '');
            if (cleanPhone.length < 10 || cleanPhone.length > 15) {
                alert('Nomor telepon harus terdiri dari 10-15 digit');
                document.getElementById('takeAwayPhone').focus();
                return false;
            }
        }
        
        return true;
    }

    placeOrder() {
        if (!this.validateForm()) {
            return;
        }

        if (this.paymentMethod === 'qris') {
            this.showQRISModal();
        } else {
            this.completeOrder();
        }
    }

    showQRISModal() {
        const products = this.getProductData();
        let subtotal = 0;

        Object.entries(this.cart).forEach(([productId, quantity]) => {
            const product = products.find(p => p.id === productId);
            if (product && quantity > 0) {
                subtotal += product.price * quantity;
            }
        });

        const tax = Math.round(subtotal * 0.10);
        const grandTotal = subtotal + tax;

        document.getElementById('qrisTotal').textContent = this.formatCurrency(grandTotal);
        document.getElementById('qrisModal').classList.remove('hidden');
    }

    closeQRISModal() {
        document.getElementById('qrisModal').classList.add('hidden');
    }

    completePayment() {
        this.closeQRISModal();
        this.completeOrder();
    }

    completeOrder() {
        // Generate order data
        const orderData = this.generateOrderData();
        
        // Show receipt
        this.showReceipt(orderData);
        
        // Clear cart
        this.cart = {};
        this.saveCart();
        
        // Update navbar cart count
        if (window.SUSHISHUKANavbar) {
            window.SUSHISHUKANavbar.cart = this.cart;
            window.SUSHISHUKANavbar.updateCartCount();
        }
    }

    generateOrderData() {
        const products = this.getProductData();
        const orderNumber = 'SO' + Date.now().toString().slice(-6);
        const orderDate = new Date();
        
        let items = [];
        let total = 0;
        
        Object.entries(this.cart).forEach(([productId, quantity]) => {
            const product = products.find(p => p.id === productId);
            if (product && quantity > 0) {
                const itemTotal = product.price * quantity;
                total += itemTotal;
                items.push({
                    name: product.name,
                    price: product.price,
                    quantity: quantity,
                    total: itemTotal
                });
            }
        });

        let customerInfo = {};
        if (this.orderType === 'dineIn') {
            customerInfo = {
                name: document.getElementById('dineInName').value,
                table: document.getElementById('tableNumber').value,
                note: document.getElementById('dineInNote').value
            };
        } else {
            customerInfo = {
                name: document.getElementById('takeAwayName').value,
                address: document.getElementById('takeAwayAddress').value,
                phone: document.getElementById('takeAwayPhone').value,
                note: document.getElementById('takeAwayNote').value
            };
        }

        // include tax and grand total
        const subtotal = total;
        const tax = Math.round(subtotal * 0.10);
        const grandTotal = subtotal + tax;

        return {
            orderNumber,
            orderDate,
            orderType: this.orderType,
            paymentMethod: this.paymentMethod,
            customerInfo,
            items,
            subtotal,
            tax,
            total: grandTotal
        };
    }

    showReceipt(orderData) {
        const receiptContent = document.getElementById('receiptContent');
        
        receiptContent.innerHTML = `
            <div class="text-center mb-4">
                <h4 class="font-bold text-lg">SUSHISHUKA</h4>
                <p class="text-sm text-gray-600">Struk Pemesanan</p>
            </div>
            
            <div class="space-y-2 text-sm mb-4">
                <div class="flex justify-between">
                    <span>No. Pesanan:</span>
                    <span class="font-medium">${orderData.orderNumber}</span>
                </div>
                <div class="flex justify-between">
                    <span>Tanggal:</span>
                    <span>${orderData.orderDate.toLocaleDateString('id-ID')}</span>
                </div>
                <div class="flex justify-between">
                    <span>Waktu:</span>
                    <span>${orderData.orderDate.toLocaleTimeString('id-ID')}</span>
                </div>
                <div class="flex justify-between">
                    <span>Jenis:</span>
                    <span>${orderData.orderType === 'dineIn' ? 'Dine In' : 'Take Away'}</span>
                </div>
                ${orderData.orderType === 'dineIn' ? 
                    `<div class="flex justify-between"><span>Meja:</span><span>${orderData.customerInfo.table}</span></div>` :
                    ''
                }
                <div class="flex justify-between">
                    <span>Nama:</span>
                    <span>${orderData.customerInfo.name}</span>
                </div>
            </div>
            
            <div class="border-t border-b border-gray-200 py-3 mb-4">
                <div class="space-y-2">
                    ${orderData.items.map(item => `
                        <div class="flex justify-between text-sm">
                            <div class="flex-1">
                                <div>${item.name}</div>
                                <div class="text-gray-600">${this.formatCurrency(item.price)} × ${item.quantity}</div>
                            </div>
                            <div class="font-medium">${this.formatCurrency(item.total)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span>${this.formatCurrency(orderData.total)}</span>
            </div>
            
            <div class="mt-4 text-center text-sm text-gray-600">
                <p>Terima kasih atas pesanan Anda!</p>
                <p>Estimasi waktu: 15-20 menit</p>
            </div>
        `;
        
        document.getElementById('receiptModal').classList.remove('hidden');
    }

    startNewOrder() {
        document.getElementById('receiptModal').classList.add('hidden');
        window.location.href = 'menu.html';
    }

    printReceipt() {
        const receiptContent = document.getElementById('receiptContent').innerHTML;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Struk Pesanan - SUSHISHUKA</title>
                    <style>
                        body { font-family: Arial, sans-serif; max-width: 300px; margin: 0 auto; padding: 20px; }
                        .text-center { text-align: center; }
                        .flex { display: flex; }
                        .justify-between { justify-content: space-between; }
                        .font-bold { font-weight: bold; }
                        .text-sm { font-size: 12px; }
                        .border-t { border-top: 1px solid #ddd; }
                        .border-b { border-bottom: 1px solid #ddd; }
                        .py-3 { padding: 12px 0; }
                        .mb-4 { margin-bottom: 16px; }
                        .space-y-2 > * { margin-bottom: 8px; }
                        .text-gray-600 { color: #666; }
                    </style>
                </head>
                <body>
                    ${receiptContent}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    // New methods for improved UI/UX
    updateStepText() {
        const stepText = document.getElementById('stepText');
        if (stepText) {
            stepText.textContent = this.currentStep === 1 ? 'Review Pesanan' : 'Detail & Pembayaran';
        }
    }

    handleResize() {
        // Handle responsive behavior if needed
        const isMobile = window.innerWidth < 768;
        
        // Update UI elements based on screen size
        if (isMobile) {
            // Mobile-specific adjustments
        } else {
            // Desktop-specific adjustments
        }
    }

    closeReceiptModal() {
        document.getElementById('receiptModal')?.classList.add('hidden');
        // Clear cart after successful order
        this.cart = {};
        this.saveCart();
        // Redirect to menu or home
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 500);
    }

    downloadReceipt() {
        // Create a downloadable receipt
        const receiptContent = document.getElementById('receiptContent')?.innerHTML || '';
        const blob = new Blob([`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Struk Pesanan SUSHISHUKA</title>
                <style>
                    body { font-family: Arial, sans-serif; max-width: 400px; margin: 20px auto; padding: 20px; }
                    .text-center { text-align: center; }
                    .font-bold { font-weight: bold; }
                    .border-t { border-top: 1px solid #ddd; padding-top: 10px; }
                    .mb-4 { margin-bottom: 16px; }
                </style>
            </head>
            <body>
                ${receiptContent}
            </body>
            </html>
        `], { type: 'text/html' });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `struk-SUSHISHUKA-${new Date().getTime()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    goToStep1() {
        this.currentStep = 1;
        document.getElementById('step1')?.classList.remove('hidden');
        document.getElementById('step2')?.classList.add('hidden');
        this.updateStepIndicator();
        this.updateStepText();
    }
}

// Initialize checkout manager when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.checkoutManager = new CheckoutManager();
    console.log('Checkout Manager initialized');
});