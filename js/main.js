// Data structure for products
const products = [
    { id: 1, name: "Supreme Coffee ☕", price: 9.00, category: "trufados-supreme", badge: "Novidade!", description: "Feito especialmente para quem ama Café, o ouro do nosso Brasil! Recheado com ganache cremosa.", image: "assets/product-coffee.png" },
    { id: 2, name: "Pink Lemonade", price: 9.00, category: "especial-verao", badge: "Novidade!", description: "A refrescância do limão Haiti combinada com a geléia artesanal de morango.", image: "assets/product-pink-lemonade.png" },
    { id: 3, name: "Sonho de Valsa", price: 9.00, category: "trufados-recheados", badge: "Novidade!", description: "Releitura do bombom mais amado, em forma de geladinho! Totalmente cremoso.", image: "assets/product-sonho-de-valsa.png" },
    { id: 4, name: "Trufado de Abacaxi ao Vinho", price: 15.00, category: "trufados-tradicionais", badge: "+18 Novidade!", description: "Casquinha crocante de chocolate branco com a geleia artesanal de abacaxi ao vinho.", image: "assets/product-abacaxi-vinho.png" },
    { id: 5, name: "Maracujá Trufado", price: 13.00, category: "trufados-premium", badge: "Novidade!", description: "Com casquinha super crocante de chocolate meio amargo e base feita com fruta natura.", image: "assets/product-maracuja.png" },
    { id: 6, name: "Trufado de Ninho com Avelã", price: 15.00, category: "trufados-recheados", badge: "Novidade!", description: "Casquinha crocante de chocolate meio amargo, uma combinação que não tem erro.", image: "assets/product-ninho-avela.png" }
];

// Constants
const WHATSAPP_NUMBER = "5521995295723";
const DELIVERY_FEE = 4.00;

// State
let cart = JSON.parse(localStorage.getItem('doces_trufados_cart')) || [];
let currentProductModal = null;
let modalQty = 1;

// Elements
const modalOverlay = document.createElement('div');
modalOverlay.className = 'modal-overlay';
modalOverlay.innerHTML = `
    <div class="modal">
        <span class="modal-close">&times;</span>
        <div class="modal-header">
            <img src="" alt="" class="modal-product-img">
            <div class="modal-header-info">
                <h3 id="modal-product-name"></h3>
                <p id="modal-product-desc"></p>
            </div>
        </div>
        <div class="modal-body">
            <label>Existe alguma observação?</label>
            <textarea id="modal-observation" placeholder="Ex: Sem canela, caprichar no recheio..."></textarea>
        </div>
        <div class="modal-footer">
            <div class="modal-qty-control">
                <button class="qty-btn" id="modal-qty-minus">-</button>
                <span id="modal-qty">1</span>
                <button class="qty-btn" id="modal-qty-plus">+</button>
            </div>
            <button class="modal-add-btn" id="confirm-add">Adicionar - R$ 0,00</button>
        </div>
    </div>
`;
document.body.appendChild(modalOverlay);

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    updateGlobalUI();
    
    // Page specific renders
    const productGrid = document.querySelector('.product-grid');
    if (productGrid) renderProducts(products);

    const cartGrid = document.querySelector('.cart-page-grid');
    if (cartGrid) renderCartPage();

    const checkoutContainer = document.querySelector('.checkout-container');
    if (checkoutContainer) renderCheckout();

    // Event Listeners
    setupEventListeners();
});

function setupEventListeners() {
    // Modal Close
    modalOverlay.querySelector('.modal-close').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // Modal Qty
    document.getElementById('modal-qty-minus').addEventListener('click', () => updateModalQty(-1));
    document.getElementById('modal-qty-plus').addEventListener('click', () => updateModalQty(1));
    document.getElementById('confirm-add').addEventListener('click', addToCartFromModal);

    // Sidebar Cart
    document.querySelectorAll('.open-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            const drawer = document.getElementById('cart-drawer');
            if (drawer) drawer.classList.add('active');
            else window.location.href = 'carrinho.html';
        });
    });

    document.querySelector('.close-cart')?.addEventListener('click', () => {
        document.getElementById('cart-drawer').classList.remove('active');
    });

    // Header Scroll
    window.addEventListener('scroll', () => {
        const header = document.querySelector('header');
        if (window.scrollY > 50) header?.classList.add('scrolled');
        else header?.classList.remove('scrolled');
    });
}

// Logic Functions
function renderProducts(productsToRender) {
    const grid = document.querySelector('.product-grid');
    if (!grid) return;
    
    grid.innerHTML = productsToRender.map(product => `
        <div class="product-card">
            <div class="product-image">
                <span class="product-badge">${product.badge}</span>
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-footer">
                    <span class="product-price">R$ ${product.price.toFixed(2).replace('.', ',')}</span>
                    <button class="add-btn" onclick="openProductModal(${product.id})">Adicionar</button>
                </div>
            </div>
        </div>
    `).join('');
}

function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    currentProductModal = product;
    modalQty = 1;
    
    document.getElementById('modal-product-name').textContent = product.name;
    document.getElementById('modal-product-desc').textContent = product.description;
    document.querySelector('.modal-product-img').src = product.image;
    document.getElementById('modal-observation').value = '';
    
    updateModalUI();
    modalOverlay.classList.add('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
    currentProductModal = null;
}

function updateModalQty(delta) {
    modalQty = Math.max(1, modalQty + delta);
    updateModalUI();
}

function updateModalUI() {
    document.getElementById('modal-qty').textContent = modalQty;
    const total = currentProductModal.price * modalQty;
    document.getElementById('confirm-add').textContent = `Adicionar - R$ ${total.toFixed(2).replace('.', ',')}`;
}

function addToCartFromModal() {
    if (!currentProductModal) return;

    const obs = document.getElementById('modal-observation').value;
    
    // Create unique item key for cart (product ID + observation)
    const itemKey = `${currentProductModal.id}-${obs}`;
    const existingItem = cart.find(item => `${item.id}-${item.observation}` === itemKey);

    if (existingItem) {
        existingItem.quantity += modalQty;
    } else {
        cart.push({
            ...currentProductModal,
            quantity: modalQty,
            observation: obs
        });
    }

    saveCart();
    updateGlobalUI();
    closeModal();
    
    // Feedback: Open cart drawer or redirect
    const drawer = document.getElementById('cart-drawer');
    if (drawer) drawer.classList.add('active');
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateGlobalUI();
    
    // Re-render pages if active
    if (document.querySelector('.cart-page-grid')) renderCartPage();
}

function updateItemQuantity(index, delta) {
    cart[index].quantity += delta;
    if (cart[index].quantity < 1) {
        cart.splice(index, 1);
    }
    saveCart();
    updateGlobalUI();
    
    if (document.querySelector('.cart-page-grid')) renderCartPage();
}

function saveCart() {
    localStorage.setItem('doces_trufados_cart', JSON.stringify(cart));
}

function updateGlobalUI() {
    const totalItems = cart.reduce((acc, i) => acc + i.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = totalItems);
    
    const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const cartTotalElement = document.getElementById('cart-total-value');
    if (cartTotalElement) {
        cartTotalElement.textContent = `R$ ${totalPrice.toFixed(2).replace('.', ',')}`;
    }

    // Update Drawer if exists
    const drawerItems = document.querySelector('.cart-items');
    if (drawerItems) {
        if (cart.length === 0) {
            drawerItems.innerHTML = '<p style="text-align:center; padding: 2rem;">Seu carrinho está vazio</p>';
        } else {
            drawerItems.innerHTML = cart.map((item, idx) => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>R$ ${item.price.toFixed(2).replace('.', ',')}</p>
                        <div style="font-size: 0.75rem; color: var(--primary);">x${item.quantity} ${item.observation ? '(V)' : ''}</div>
                    </div>
                </div>
            `).join('');
        }
    }
}

// Page Specific Renders
function renderCartPage() {
    const grid = document.querySelector('.cart-page-grid');
    if (!grid) return;

    if (cart.length === 0) {
        grid.innerHTML = `
            <div class="empty-cart-state" style="grid-column: span 2;">
                <i class="fa-solid fa-basket-shopping"></i>
                <h2>Seu carrinho está vazio</h2>
                <p>Adicione produtos deliciosos ao seu carrinho!</p>
                <a href="produtos.html" class="btn btn-primary" style="margin: 0 auto;">Ver Produtos</a>
            </div>
        `;
        return;
    }

    const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    
    grid.innerHTML = `
        <div class="cart-left">
            ${cart.map((item, idx) => `
                <div class="cart-card">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-card-info">
                        <h3>${item.name}</h3>
                        <div class="price-unit">R$ ${item.price.toFixed(2).replace('.', ',')} cada</div>
                        <div class="modal-qty-control" style="justify-content: flex-start; margin-bottom: 0;">
                            <button class="qty-btn" style="width: 28px; height: 28px;" onclick="updateItemQuantity(${idx}, -1)">-</button>
                            <span style="font-size: 1rem;">${item.quantity}</span>
                            <button class="qty-btn" style="width: 28px; height: 28px;" onclick="updateItemQuantity(${idx}, 1)">+</button>
                        </div>
                        ${item.observation ? `<p class="observation">Obs: ${item.observation}</p>` : ''}
                    </div>
                    <div class="cart-card-total">
                        <span class="card-total-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                        <i class="fa-solid fa-trash-can remove-item" onclick="removeFromCart(${idx})"></i>
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="cart-right">
            <div class="sidebar-card">
                <h3 style="margin-bottom: 1.5rem;">Resumo do Pedido</h3>
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span>
                </div>
                <div class="summary-row">
                    <span>Frete</span>
                    <span>Calcular no checkout</span>
                </div>
                <div class="summary-row total">
                    <span>Total</span>
                    <span class="price">R$ ${subtotal.toFixed(2).replace('.', ',')}</span>
                </div>
                <button class="btn btn-primary" style="width: 100%; margin-top: 1.5rem;" onclick="window.location.href='checkout.html'">IR PARA PAGAMENTO</button>
                <a href="produtos.html" class="btn btn-secondary" style="width: 100%; margin-top: 1rem; color: var(--primary); border: none;">Continuar Comprando</a>
            </div>
        </div>
    `;
}

function renderCheckout() {
    const container = document.querySelector('.checkout-container');
    if (!container) return;

    const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    const initialTotal = subtotal + DELIVERY_FEE;

    container.innerHTML = `
        <div class="cart-page-grid">
            <div class="checkout-left">
                <div class="checkout-section">
                    <h3><i class="fa-solid fa-basket-shopping"></i> Carrinho <a href="carrinho.html" style="float: right; font-size: 0.7rem; color: var(--primary); text-transform: uppercase;">+ Adicionar Itens</a></h3>
                    <div style="margin-bottom: 1.5rem;">
                        ${cart.map(i => `<div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 0.5rem;"><span>${i.quantity}x ${i.name}</span> <span>R$ ${(i.price * i.quantity).toFixed(2).replace('.', ',')}</span></div>`).join('')}
                    </div>
                    <div class="coupon-input-group">
                        <input type="text" placeholder="Cupom de desconto">
                        <button class="apply-btn">Aplicar</button>
                    </div>
                    <div style="margin-top: 1.5rem; border-top: 1px solid #f3f4f6; padding-top: 1.5rem;">
                        <div class="summary-row"><span>Subtotal do pedido:</span> <span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span></div>
                        <div class="summary-row"><span id="fee-label">Taxa de entrega:</span> <span id="checkout-fee">R$ ${DELIVERY_FEE.toFixed(2).replace('.', ',')}</span></div>
                        <div class="summary-row" style="font-weight: 700; color: var(--primary);"><span>Total:</span> <span id="checkout-total">R$ ${initialTotal.toFixed(2).replace('.', ',')}</span></div>
                    </div>
                </div>

                <div class="checkout-section">
                    <h3><i class="fa-solid fa-truck"></i> Tipo de pedido</h3>
                    <div class="checkout-options">
                        <label class="option-item active"><input type="radio" name="order-type" value="delivery" checked onchange="updateCheckoutTotals()"><div class="option-content">🚚 Delivery</div></label>
                        <label class="option-item"><input type="radio" name="order-type" value="retirada" onchange="updateCheckoutTotals()"><div class="option-content">🏠 Retirada</div></label>
                    </div>
                </div>

                <div class="checkout-section">
                    <h3><i class="fa-solid fa-credit-card"></i> Forma de pagamento</h3>
                    <div class="checkout-options">
                        <label class="option-item"><input type="radio" name="payment" value="dinheiro" onchange="updateCheckoutTotals()"><div class="option-content">💵 Dinheiro</div></label>
                        <label class="option-item active"><input type="radio" name="payment" value="pix" checked onchange="updateCheckoutTotals()"><div class="option-content">💠 PIX</div></label>
                        <label class="option-item"><input type="radio" name="payment" value="debito" onchange="updateCheckoutTotals()"><div class="option-content">💳 Débito - Maquininha</div></label>
                        <label class="option-item"><input type="radio" name="payment" value="credito" onchange="updateCheckoutTotals()"><div class="option-content">💳 Crédito - Maquininha (+6%)</div></label>
                    </div>
                    
                    <div class="pix-box" id="pix-info-box">
                        <p style="font-size: 0.85rem; color: var(--text-muted);">A chave PIX será exibida após o envio do pedido</p>
                        <div class="pix-key-container">
                            <span class="pix-key">${WHATSAPP_NUMBER}</span>
                            <button class="copy-btn" onclick="copyPix()"><i class="fa-solid fa-copy"></i> Copiar</button>
                        </div>
                    </div>
                </div>
                
                <button class="btn btn-primary" style="width: 100%; padding: 1.5rem; font-size: 1.2rem;" onclick="finishOrder()">Finalizar por WhatsApp <i class="fa-brands fa-whatsapp"></i></button>
            </div>
        </div>
    `;
}

function updateCheckoutTotals() {
    const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    const orderType = document.querySelector('input[name="order-type"]:checked').value;
    const payment = document.querySelector('input[name="payment"]:checked').value;
    
    // Update Radio UI
    document.querySelectorAll('input[name="order-type"]').forEach(el => el.closest('.option-item').classList.toggle('active', el.checked));
    document.querySelectorAll('input[name="payment"]').forEach(el => el.closest('.option-item').classList.toggle('active', el.checked));

    let fee = orderType === 'delivery' ? DELIVERY_FEE : 0;
    let total = subtotal + fee;

    // Credit Card Fee (+6%)
    if (payment === 'credito') {
        const creditFee = total * 0.06;
        total += creditFee;
        // Optionally show this fee
    }

    // PIX Info Visibility
    const pixBox = document.getElementById('pix-info-box');
    if (pixBox) pixBox.style.display = payment === 'pix' ? 'block' : 'none';

    // Update Display
    const feeEl = document.getElementById('checkout-fee');
    if (feeEl) feeEl.textContent = fee > 0 ? `R$ ${fee.toFixed(2).replace('.', ',')}` : 'Grátis';
    
    const totalEl = document.getElementById('checkout-total');
    if (totalEl) totalEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

function copyPix() {
    navigator.clipboard.writeText(WHATSAPP_NUMBER);
    alert("Chave PIX copiada!");
}

function finishOrder() {
    const orderType = document.querySelector('input[name="order-type"]:checked').value;
    const payment = document.querySelector('input[name="payment"]:checked').value;
    
    let message = `🛒 *Novo Pedido - Doces e Bolos Trufados*\n\n`;
    cart.forEach(i => {
        message += `✅ ${i.quantity}x ${i.name} - R$ ${(i.price * i.quantity).toFixed(2)}\n`;
        if (i.observation) message += `   _Obs: ${i.observation}_\n`;
    });
    
    const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    const fee = orderType === 'delivery' ? DELIVERY_FEE : 0;
    let total = subtotal + fee;
    
    if (payment === 'credito') {
        total *= 1.06;
    }
    
    message += `\n-------------------\n`;
    message += `📍 *Tipo:* ${orderType === 'delivery' ? 'Entrega' : 'Retirada'}\n`;
    message += `💳 *Pagamento:* ${payment.toUpperCase()}\n`;
    message += `\n💰 *Subtotal:* R$ ${subtotal.toFixed(2)}\n`;
    if (fee > 0) message += `🚚 *Taxa Entrega:* R$ ${fee.toFixed(2)}\n`;
    message += `⭐ *TOTAL: R$ ${total.toFixed(2)}*\n`;
    
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
}
