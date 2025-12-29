document.addEventListener('DOMContentLoaded', () => {
  const search = document.querySelector('.section .filters input[type="search"]');
  const addButtons = document.querySelectorAll('.grid .card .btn');

  function normalizePrice(text){
    return parseFloat(text.replace(/[^0-9.]/g, '')) || 0;
  }

  // Search filter
  if(search){
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      document.querySelectorAll('.grid .card').forEach(card => {
        const name = card.querySelector('h4').textContent.toLowerCase();
        const desc = (card.querySelector('.meta')||{textContent:''}).textContent.toLowerCase();
        const matches = name.includes(q) || desc.includes(q);
        card.style.display = matches ? '' : 'none';
      });
    });
  }

  // Simple cart stored in localStorage
  const CART_KEY = 'sb_cart_v1';
  function getCart(){ return JSON.parse(localStorage.getItem(CART_KEY) || '{}'); }
  function setCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); }

  // Create cart UI elements
  const cartBtn = document.createElement('button');
  cartBtn.className = 'sb-cart-btn';
  cartBtn.innerHTML = 'Cart <span class="sb-cart-count">0</span>';
  document.body.appendChild(cartBtn);

  const cartPanel = document.createElement('div');
  cartPanel.className = 'sb-cart-panel';
  cartPanel.innerHTML = '<h4>Your Cart</h4><div id="sb-cart-items"></div><div id="sb-cart-total" style="margin-top:8px;font-weight:700"></div><div class="sb-cart-actions"><button id="sb-clear">Clear</button><button id="sb-checkout" class="btn">Checkout</button></div>';
  document.body.appendChild(cartPanel);

  function updateCartUI(){
    const cart = getCart();
    const itemsEl = document.getElementById('sb-cart-items');
    const totalEl = document.getElementById('sb-cart-total');
    itemsEl.innerHTML = '';
    let total = 0, count = 0;
    Object.keys(cart).forEach(key => {
      const it = cart[key];
      const line = document.createElement('div');
      line.className = 'sb-cart-item';
      const subtotal = it.price * it.qty;
      total += subtotal; count += it.qty;
      line.innerHTML = `<div>${it.name} <small style="color:#666">x${it.qty}</small></div><div>$${subtotal.toFixed(2)} <button data-key="${encodeURIComponent(key)}">Remove</button></div>`;
      itemsEl.appendChild(line);
      line.querySelector('button').addEventListener('click', () => {
        removeFromCart(key);
      });
    });
    totalEl.textContent = 'Total: $' + total.toFixed(2);
    cartBtn.querySelector('.sb-cart-count').textContent = count;
  }

  function addToCart(name, price){
    const cart = getCart();
    const key = name;
    if(!cart[key]) cart[key] = {name, price, qty:0};
    cart[key].qty += 1;
    setCart(cart);
    updateCartUI();
    cartPanel.style.display = 'block';
  }

  function removeFromCart(key){
    const cart = getCart();
    delete cart[key];
    setCart(cart);
    updateCartUI();
  }

  document.getElementById('sb-clear')?.addEventListener('click', () => {
    setCart({}); updateCartUI();
  });

  document.getElementById('sb-checkout')?.addEventListener('click', () => {
    alert('Checkout simulated — integrate with your payment flow.');
  });

  // Attach handlers to Add buttons
  addButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = btn.closest('.card');
      const name = card.querySelector('h4').textContent.trim();
      const priceText = card.querySelector('.price').textContent || '0';
      const price = normalizePrice(priceText);
      addToCart(name, price);
    });
  });

  // Toggle panel
  cartBtn.addEventListener('click', () => {
    cartPanel.style.display = cartPanel.style.display === 'block' ? 'none' : 'block';
  });

  // Initialize
  updateCartUI();

});