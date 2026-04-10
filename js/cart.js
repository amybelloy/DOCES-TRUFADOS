/**
 * ═══════════════════════════════════════════════════════════
 *  DOCES E BOLOS TRUFADOS — cart.js
 *  Sistema completo de carrinho + checkout + WhatsApp + EmailJS
 * ═══════════════════════════════════════════════════════════
 *
 *  ╔═══════════════════════════════════════════╗
 *  ║  CONFIGURAÇÕES FÁCEIS — EDITE AQUI        ║
 *  ╚═══════════════════════════════════════════╝
 */

// 📱 Número do WhatsApp da loja (somente dígitos, com DDD e país)
const STORE_WHATSAPP = '5521995295723';

// 💠 Chave PIX da loja
const PIX_KEY = '+55 21 99529-5723';

// 🚚 Taxa de entrega (Delivery)
const DELIVERY_FEE = 4.00;

// 💳 Percentual do acréscimo de crédito (0.06 = 6%)
const CREDIT_FEE_PERCENT = 0.06;

// 🔗 Link de pagamento PagSeguro
const PAGSEGURO_LINK = 'https://pag.ae/81Eo2Fquo';

// 🎫 Cupons de desconto
const COUPONS = {
    '075923': 0.05, // 5%
    '075921': 0.10, // 10%
    '99234': 0.15   // 15%
};

// ─────────────────────────────────────────────
//  EMAILJS — substitua pelos seus dados reais
//  Crie conta grátis em https://www.emailjs.com
// ─────────────────────────────────────────────
const EMAILJS_PUBLIC_KEY   = 'SEU_PUBLIC_KEY_AQUI';
const EMAILJS_SERVICE_ID   = 'SEU_SERVICE_ID_AQUI';
const EMAILJS_TEMPLATE_ID  = 'SEU_TEMPLATE_ID_AQUI';
const EMAIL_ENABLED        = false; // Mude para TRUE quando configurar o EmailJS

// ─────────────────────────────────────────────
//  Produtos de exemplo (estrutura de dados)
// ─────────────────────────────────────────────
const PRODUCTS = [
    { id: 1, name: 'Supreme Coffee ☕',        price: 9.00,  category: 'trufados-supreme',      badge: 'Novidade!',      description: 'Feito para quem ama Café! Recheado com ganache cremosa.',         image: 'assets/product-coffee.png' },
    { id: 2, name: 'Pink Lemonade',             price: 9.00,  category: 'especial-verao',         badge: 'Novidade!',      description: 'Limão Haiti com geléia artesanal de morango.',                   image: 'assets/product-pink-lemonade.png' },
    { id: 3, name: 'Sonho de Valsa',            price: 9.00,  category: 'trufados-recheados',     badge: 'Novidade!',      description: 'Releitura do bombom mais amado, totalmente cremoso.',            image: 'assets/product-sonho-de-valsa.png' },
    { id: 4, name: 'Trufado Abacaxi ao Vinho', price: 15.00, category: 'trufados-tradicionais',  badge: '+18 Novidade!',  description: 'Casquinha de chocolate branco com geleia de abacaxi ao vinho.', image: 'assets/product-abacaxi-vinho.png' },
    { id: 5, name: 'Maracujá Trufado',          price: 13.00, category: 'trufados-premium',       badge: 'Novidade!',      description: 'Casquinha crocante de chocolate meio amargo com fruta natural.',  image: 'assets/product-maracuja.png' },
    { id: 6, name: 'Trufado Ninho + Avelã',    price: 15.00, category: 'trufados-recheados',     badge: 'Novidade!',      description: 'Chocolate meio amargo com Ninho e avelã — combinação perfeita.',  image: 'assets/product-ninho-avela.png' },
];

// ═══════════════════════════════════════════════
//  ESTADO
// ═══════════════════════════════════════════════
const CART_KEY = 'doces_trufados_cart';
let cart = loadCart();
let currentDiscount = 0;
let appliedCoupon = '';
let currentOrderId = '';

// ═══════════════════════════════════════════════
//  INICIALIZAÇÃO
// ═══════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
    // Inicializa EmailJS se ativado
    if (EMAIL_ENABLED) {
        emailjs.init(EMAILJS_PUBLIC_KEY);
    }

    updateCartCount();
    setupDrawer();

    // Renderiza a página correta
    if (document.getElementById('cart-page-grid')) renderCartPage();
    if (document.getElementById('checkout-items-list')) initCheckout();
});

// ═══════════════════════════════════════════════
//  PERSISTÊNCIA
// ═══════════════════════════════════════════════
function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch { return []; }
}

function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// ═══════════════════════════════════════════════
//  CARRINHO — CRUD
// ═══════════════════════════════════════════════

/** Adiciona produto ao carrinho (usado por outras páginas) */
function addToCart(productId, qty = 1, observation = '') {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    const key = `${productId}__${observation}`;
    const existing = cart.find(i => i._key === key);
    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({ ...product, quantity: qty, observation, _key: key });
    }
    saveCart();
    updateCartCount();
}

/** Remove item por índice */
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartCount();
    if (document.getElementById('cart-page-grid')) renderCartPage();
}

/** Altera quantidade */
function changeQty(index, delta) {
    cart[index].quantity += delta;
    if (cart[index].quantity < 1) {
        cart.splice(index, 1);
    }
    saveCart();
    updateCartCount();
    if (document.getElementById('cart-page-grid')) renderCartPage();
    if (document.getElementById('checkout-items-list')) updateCheckoutTotals();
}

/** Limpa carrinho */
function clearCart() {
    cart = [];
    saveCart();
    updateCartCount();
}

// ═══════════════════════════════════════════════
//  UI — CONTADOR
// ═══════════════════════════════════════════════
function updateCartCount() {
    const total = cart.reduce((acc, i) => acc + i.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = total);
}

// ═══════════════════════════════════════════════
//  UI — DRAWER LATERAL
// ═══════════════════════════════════════════════
function setupDrawer() {
    const drawer  = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    const closeBtn = document.querySelector('.close-cart');
    const openBtns = document.querySelectorAll('.open-cart');

    if (!drawer) return;

    openBtns.forEach(btn => btn.addEventListener('click', () => openDrawer()));
    closeBtn?.addEventListener('click', () => closeDrawer());
    overlay?.addEventListener('click', () => closeDrawer());

    renderDrawer();
}

function openDrawer() {
    document.getElementById('cart-drawer')?.classList.add('active');
    document.getElementById('cart-overlay')?.classList.add('active');
}

function closeDrawer() {
    document.getElementById('cart-drawer')?.classList.remove('active');
    document.getElementById('cart-overlay')?.classList.remove('active');
}

function renderDrawer() {
    const itemsEl = document.querySelector('#cart-drawer .cart-items');
    const totalEl = document.getElementById('cart-total-value');
    if (!itemsEl) return;

    if (cart.length === 0) {
        itemsEl.innerHTML = '<p style="text-align:center;padding:2rem;color:#aaa;">Seu carrinho está vazio</p>';
    } else {
        const subtotal = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
        itemsEl.innerHTML = cart.map((item, idx) => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>R$ ${fmt(item.price)} <span style="color:var(--primary);">× ${item.quantity}</span></p>
                    ${item.observation ? `<p style="font-size:0.78rem;color:#bbb;">${item.observation}</p>` : ''}
                </div>
                <button onclick="changeQty(${idx},-1)" class="qty-btn" style="width:24px;height:24px;">−</button>
            </div>
        `).join('');
        if (totalEl) totalEl.textContent = `R$ ${fmt(subtotal)}`;
    }
}

// ═══════════════════════════════════════════════
//  PÁGINA CARRINHO — renderCartPage()
// ═══════════════════════════════════════════════
function renderCartPage() {
    const grid = document.getElementById('cart-page-grid');
    if (!grid) return;

    if (cart.length === 0) {
        grid.innerHTML = `
            <div class="empty-cart-state" style="grid-column:span 2;">
                <div class="empty-icon"><i class="fa-solid fa-basket-shopping"></i></div>
                <h2>Seu carrinho está vazio</h2>
                <p>Adicione produtos deliciosos ao seu carrinho!</p>
                <a href="produtos.html" class="btn btn-primary" style="margin:0 auto;">Ver Produtos</a>
            </div>`;
        return;
    }

    const subtotal = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);

    grid.innerHTML = `
        <div class="cart-left">
            ${cart.map((item, idx) => `
                <div class="cart-card">
                    <img src="${item.image}" alt="${item.name}" class="cart-card-img">
                    <div class="cart-card-info">
                        <h3>${item.name}</h3>
                        <div class="price-unit">R$ ${fmt(item.price)} cada</div>
                        ${item.observation ? `<p class="observation">Obs: ${item.observation}</p>` : ''}
                        <div class="qty-control">
                            <button class="qty-btn" onclick="changeQty(${idx},-1)">−</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="changeQty(${idx},1)">+</button>
                        </div>
                    </div>
                    <div class="cart-card-right">
                        <span class="card-total-price">R$ ${fmt(item.price * item.quantity)}</span>
                        <button class="remove-btn" onclick="removeFromCart(${idx})" title="Remover">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="cart-right">
            <div class="sidebar-card">
                <h3 style="margin-bottom:1.5rem;">Resumo do Pedido</h3>
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>R$ ${fmt(subtotal)}</span>
                </div>
                <div class="summary-row">
                    <span>Frete</span>
                    <span style="color:var(--primary);font-size:0.85rem;">Calcular no checkout</span>
                </div>
                <div class="summary-row total-row">
                    <span>Total</span>
                    <span class="price">R$ ${fmt(subtotal)}</span>
                </div>
                <a href="checkout.html" class="btn btn-primary" style="width:100%;margin-top:1.5rem;text-decoration:none;text-align:center;">
                    IR PARA PAGAMENTO
                </a>
                <a href="produtos.html" class="btn btn-secondary" style="width:100%;margin-top:1rem;text-decoration:none;text-align:center;color:var(--primary);border:none;">
                    Continuar Comprando
                </a>
            </div>
        </div>`;
}

// ═══════════════════════════════════════════════
//  PÁGINA CHECKOUT — initCheckout()
// ═══════════════════════════════════════════════
function initCheckout() {
    // Preenche chave PIX
    const pixDisplay = document.getElementById('pix-key-display');
    if (pixDisplay) pixDisplay.textContent = PIX_KEY;

    // Gera o número do pedido
    if (!currentOrderId) currentOrderId = generateOrderId();

    renderCheckoutItems();
    updateCheckoutTotals();
}

/** Gera um ID único para o pedido */
function generateOrderId() {
    const timestamp = Date.now().toString().slice(-4);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `TRUFA-${timestamp}-${random}`;
}

function renderCheckoutItems() {
    const listEl = document.getElementById('checkout-items-list');
    const sidebarEl = document.getElementById('sidebar-items');
    if (!listEl) return;

    if (cart.length === 0) {
        listEl.innerHTML = '<p style="color:#aaa;text-align:center;padding:1rem;">Nenhum item no carrinho.</p>';
        return;
    }

    const rows = cart.map(i => `
        <div class="co-item-row">
            <span>${i.quantity}× ${i.name}</span>
            <span>R$ ${fmt(i.price * i.quantity)}</span>
        </div>
        ${i.observation ? `<div style="font-size:0.78rem;color:#bbb;margin:-0.4rem 0 0.4rem 0.5rem;">↳ ${i.observation}</div>` : ''}
    `).join('');

    listEl.innerHTML = rows;
    if (sidebarEl) sidebarEl.innerHTML = rows;
}

function updateCheckoutTotals() {
    const subtotal    = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const orderType   = document.querySelector('input[name="order-type"]:checked')?.value || '';
    const payment     = document.querySelector('input[name="payment"]:checked')?.value || '';

    const fee         = orderType === 'delivery' ? DELIVERY_FEE : 0;
    
    // Calcula desconto do cupom
    const discountAmount = subtotal * currentDiscount;
    let total         = subtotal - discountAmount + fee;
    let creditFee     = 0;

    if (payment === 'credito') {
        creditFee = total * CREDIT_FEE_PERCENT;
        total += creditFee;
    }

    // Elementos da coluna principal
    const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setEl('co-subtotal', `R$ ${fmt(subtotal)}`);
    setEl('co-fee', fee > 0 ? `R$ ${fmt(fee)}` : 'Grátis');
    setEl('co-total', `R$ ${fmt(total)}`);
    setEl('co-credit-fee', `R$ ${fmt(creditFee)}`);

    // Feedback do cupom
    const couponFeedback = document.getElementById('coupon-feedback');
    if (couponFeedback) {
        if (currentDiscount > 0) {
            couponFeedback.textContent = `Cupom ${appliedCoupon} aplicado: -R$ ${fmt(discountAmount)} (${currentDiscount * 100}%)`;
            couponFeedback.style.color = '#27ae60';
        } else {
            couponFeedback.textContent = '';
        }
    }

    // Coluna lateral
    setEl('sb-subtotal', `R$ ${fmt(subtotal)}`);
    setEl('sb-fee', fee > 0 ? `R$ ${fmt(fee)}` : orderType === 'retirada' ? 'Grátis' : 'Calcular no checkout');
    setEl('sb-total', `R$ ${fmt(total)}`);

    // Mostrar/ocultar linha de crédito
    const creditRow = document.getElementById('credit-fee-row');
    if (creditRow) creditRow.style.display = payment === 'credito' ? 'flex' : 'none';
}

// ═══════════════════════════════════════════════
//  EVENTOS — Tipo de pedido e Pagamento
// ═══════════════════════════════════════════════
function onOrderTypeChange() {
    const orderType = document.querySelector('input[name="order-type"]:checked')?.value;

    // Mostrar/ocultar endereço
    const addrSection = document.getElementById('address-section');
    if (addrSection) addrSection.style.display = orderType === 'delivery' ? 'block' : 'none';

    // Highlight do card selecionado
    document.querySelectorAll('input[name="order-type"]').forEach(r => {
        r.closest('.option-card')?.classList.toggle('active', r.checked);
    });

    updateCheckoutTotals();
}

function onPaymentChange() {
    const pay = document.querySelector('input[name="payment"]:checked')?.value;

    // Mostrar bloco informativo correto
    const show = id => { const el = document.getElementById(id); if (el) el.style.display = 'block'; };
    const hide = id => { const el = document.getElementById(id); if (el) el.style.display = 'none'; };

    hide('pix-box'); hide('troco-box'); hide('maquininha-box'); hide('pagseguro-box');
    if (pay === 'pix')      show('pix-box');
    if (pay === 'dinheiro') show('troco-box');
    if (pay === 'debito' || pay === 'credito') show('maquininha-box');
    if (pay === 'pagseguro') show('pagseguro-box');

    // Highlight do card selecionado
    document.querySelectorAll('input[name="payment"]').forEach(r => {
        r.closest('.option-card')?.classList.toggle('active', r.checked);
    });

    updateCheckoutTotals();
}

// ═══════════════════════════════════════════════
//  CUPOM
// ═══════════════════════════════════════════════
function applyCoupon() {
    const input = document.getElementById('coupon-input');
    const code = input?.value.trim().toUpperCase();
    
    if (COUPONS[code]) {
        currentDiscount = COUPONS[code];
        appliedCoupon = code;
        updateCheckoutTotals();
        alert(`Cupom "${code}" aplicado com sucesso!`);
    } else {
        currentDiscount = 0;
        appliedCoupon = '';
        updateCheckoutTotals();
        alert('Cupom inválido ou expirado.');
    }
}

// ═══════════════════════════════════════════════
//  PIX — Copiar chave
// ═══════════════════════════════════════════════
function copyPix() {
    navigator.clipboard.writeText(PIX_KEY).then(() => {
        const btn = document.querySelector('.copy-btn');
        if (btn) { btn.textContent = '✓ Copiado!'; setTimeout(() => { btn.innerHTML = '<i class="fa-solid fa-copy"></i> Copiar'; }, 2000); }
    }).catch(() => {
        alert(`Chave PIX: ${PIX_KEY}`);
    });
}

// ═══════════════════════════════════════════════
//  MÁSCARAS
// ═══════════════════════════════════════════════
function maskPhone(input) {
    let v = input.value.replace(/\D/g, '').substring(0, 11);
    if (v.length <= 10) v = v.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    else                v = v.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    input.value = v;
}

function maskCPF(input) {
    let v = input.value.replace(/\D/g, '').substring(0, 11);
    v = v.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2})/, '$1.$2.$3-$4');
    input.value = v;
}

function maskCEP(input) {
    let v = input.value.replace(/\D/g, '').substring(0, 8);
    v = v.replace(/^(\d{5})(\d{0,3})/, '$1-$2');
    input.value = v;
}

// ═══════════════════════════════════════════════
//  VALIDAÇÃO
// ═══════════════════════════════════════════════
function validate() {
    const errors = [];
    const get = id => document.getElementById(id)?.value?.trim() || '';

    if (!get('f-name'))    errors.push('Nome completo é obrigatório.');
    if (!get('f-phone'))   errors.push('Telefone / WhatsApp é obrigatório.');
    if (!get('f-email'))   errors.push('E-mail é obrigatório.');

    const orderType = document.querySelector('input[name="order-type"]:checked')?.value;
    if (!orderType)        errors.push('Selecione o tipo de pedido (Delivery ou Retirada).');

    const payment = document.querySelector('input[name="payment"]:checked')?.value;
    if (!payment)          errors.push('Selecione a forma de pagamento.');

    if (orderType === 'delivery') {
        if (!get('f-cep'))    errors.push('CEP é obrigatório para delivery.');
        if (!get('f-rua'))    errors.push('Rua é obrigatória para delivery.');
        if (!get('f-numero')) errors.push('Número é obrigatório para delivery.');
        if (!get('f-bairro')) errors.push('Bairro é obrigatório para delivery.');
        if (!get('f-cidade')) errors.push('Cidade é obrigatória para delivery.');
    }

    if (cart.length === 0) errors.push('Seu carrinho está vazio.');

    return errors;
}

function showError(msg) {
    const banner = document.getElementById('error-banner');
    const msgEl  = document.getElementById('error-message');
    if (banner && msgEl) { msgEl.textContent = msg; banner.style.display = 'flex'; banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
}

function hideError() {
    const banner = document.getElementById('error-banner');
    if (banner) banner.style.display = 'none';
}

function showSuccess() {
    const banner = document.getElementById('success-banner');
    if (banner) { banner.style.display = 'flex'; banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
}

// ═══════════════════════════════════════════════
//  MONTAR MENSAGEM DO PEDIDO
// ═══════════════════════════════════════════════
function buildOrderData() {
    const get = id => document.getElementById(id)?.value?.trim() || '';
    const orderType = document.querySelector('input[name="order-type"]:checked')?.value || '';
    const payment   = document.querySelector('input[name="payment"]:checked')?.value || '';
    const subtotal  = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const fee       = orderType === 'delivery' ? DELIVERY_FEE : 0;
    const discountAmount = subtotal * currentDiscount;
    let total       = subtotal - discountAmount + fee;
    let creditFee   = 0;
    if (payment === 'credito') { creditFee = total * CREDIT_FEE_PERCENT; total += creditFee; }

    return {
        orderId:    currentOrderId,
        name:       get('f-name'),
        phone:      get('f-phone'),
        email:      get('f-email'),
        cpf:        get('f-cpf'),
        obs:        get('f-obs'),
        troco:      get('f-troco'),
        orderType,
        payment,
        address: {
            cep:         get('f-cep'),
            rua:         get('f-rua'),
            numero:      get('f-numero'),
            complemento: get('f-complemento'),
            bairro:      get('f-bairro'),
            cidade:      get('f-cidade'),
            referencia:  get('f-referencia'),
        },
        subtotal, fee, discountAmount, appliedCoupon, creditFee, total,
        items: cart,
    };
}

function buildWhatsAppMessage(d) {
    const payLabels = { 
        pix: 'PIX', 
        dinheiro: 'Dinheiro', 
        debito: 'Débito - Maquininha', 
        credito: 'Crédito - Maquininha (+6%)',
        pagseguro: 'PagSeguro - Cartão Online'
    };
    const typeLabel = d.orderType === 'delivery' ? '🚚 Delivery' : '🏠 Retirada';

    let msg = `🍬 *Pedido ${d.orderId} — Doces e Bolos Trufados*\n\n`;
    msg += `👤 *Nome:* ${d.name}\n`;
    msg += `📱 *Telefone:* ${d.phone}\n`;
    msg += `📧 *E-mail:* ${d.email}\n`;
    if (d.cpf) msg += `🪪 *CPF:* ${d.cpf}\n`;
    msg += `\n📦 *Tipo de pedido:* ${typeLabel}\n`;
    msg += `💳 *Forma de pagamento:* ${payLabels[d.payment] || d.payment}\n`;

    msg += `\n🛒 *Itens do pedido:*\n`;
    d.items.forEach(i => {
        msg += `  • ${i.quantity}× ${i.name} — R$ ${fmt(i.price * i.quantity)}\n`;
        if (i.observation) msg += `    _Obs: ${i.observation}_\n`;
    });

    msg += `\n─────────────────────\n`;
    msg += `💰 *Subtotal:* R$ ${fmt(d.subtotal)}\n`;
    if (d.discountAmount > 0) msg += `🎫 *Desconto (${d.appliedCoupon}):* -R$ ${fmt(d.discountAmount)}\n`;
    if (d.fee > 0)        msg += `🚚 *Taxa de entrega:* R$ ${fmt(d.fee)}\n`;
    if (d.creditFee > 0)  msg += `💳 *Acréscimo crédito (6%):* R$ ${fmt(d.creditFee)}\n`;
    msg += `⭐ *TOTAL: R$ ${fmt(d.total)}*\n`;

    if (d.payment === 'pix') {
        msg += `\n💠 *Pagamento via PIX*\nChave: ${PIX_KEY}\n`;
    }
    if (d.payment === 'pagseguro') {
        msg += `\n🔗 *Link de Pagamento PagSeguro:*\n${PAGSEGURO_LINK}\n`;
    }
    if (d.payment === 'dinheiro' && d.troco) {
        msg += `\n💵 Troco para: ${d.troco}\n`;
    }
    if (d.payment === 'debito' || d.payment === 'credito') {
        msg += `\n💳 Pagamento na entrega com maquininha.\n`;
    }

    if (d.orderType === 'delivery') {
        const a = d.address;
        msg += `\n📍 *Endereço de entrega:*\n`;
        msg += `${a.rua}, ${a.numero}`;
        if (a.complemento) msg += `, ${a.complemento}`;
        msg += `\n${a.bairro} — ${a.cidade}`;
        if (a.cep) msg += ` | CEP: ${a.cep}`;
        if (a.referencia) msg += `\nReferência: ${a.referencia}`;
        msg += `\n`;
    }

    if (d.obs) msg += `\n📝 *Observações:*\n${d.obs}\n`;

    return msg;
}

// ═══════════════════════════════════════════════
//  ENVIO POR E-MAIL (EmailJS)
// ═══════════════════════════════════════════════
async function sendEmail(d) {
    if (!EMAIL_ENABLED) return true; // Pula se não configurado

    const itemsList = d.items.map(i => `${i.quantity}x ${i.name} - R$ ${fmt(i.price * i.quantity)}`).join('\n');
    const address   = d.orderType === 'delivery'
        ? `${d.address.rua}, ${d.address.numero}, ${d.address.bairro}, ${d.address.cidade}, CEP: ${d.address.cep}`
        : 'Retirada';

    const templateParams = {
        to_name:      d.name,
        to_email:     d.email,
        order_type:   d.orderType === 'delivery' ? 'Delivery' : 'Retirada',
        payment:      d.payment,
        items_list:   itemsList,
        subtotal:     `R$ ${fmt(d.subtotal)}`,
        delivery_fee: `R$ ${fmt(d.fee)}`,
        total:        `R$ ${fmt(d.total)}`,
        address,
        phone:        d.phone,
        observations: d.obs || 'Nenhuma',
    };

    try {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
        return true;
    } catch (err) {
        console.error('Erro ao enviar e-mail:', err);
        return false; // Não bloqueia o fluxo
    }
}

// ═══════════════════════════════════════════════
//  FINALIZAR COMPRA
// ═══════════════════════════════════════════════
async function finishOrder() {
    hideError();

    const errors = validate();
    if (errors.length > 0) {
        showError(errors[0]);
        return;
    }

    // Desabilita botão temporariamente
    const btn = document.getElementById('btn-finish');
    if (btn) { btn.disabled = true; btn.textContent = 'Enviando...'; }

    const data = buildOrderData();

    // Envia e-mail (não bloqueia se falhar)
    await sendEmail(data);

    // Mostra banner de sucesso
    showSuccess();

    // Limpa o carrinho
    clearCart();

    // Abre WhatsApp após pequeno delay (UX)
    setTimeout(() => {
        const msg = buildWhatsAppMessage(data);
        const url = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank');

        // Redireciona para home/produtos após 3s
        setTimeout(() => { window.location.href = 'produtos.html'; }, 3000);
    }, 800);
}

// ═══════════════════════════════════════════════
//  HELPER — Formatar moeda (R$ X,XX)
// ═══════════════════════════════════════════════
function fmt(value) {
    return value.toFixed(2).replace('.', ',');
}
