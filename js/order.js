const cartListEl = document.getElementById('cart-list');
const emptyCartEl = document.getElementById('empty-cart');
const orderContentEl = document.getElementById('order-content');
const subtotalEl = document.getElementById('subtotal-text');
const discountEl = document.getElementById('discount-text');
const taxEl = document.getElementById('tax-text');
const totalEl = document.getElementById('total-text');
const tableGroupEl = document.getElementById('table-group');
const checkoutForm = document.getElementById('checkout-form');

const nameInput = document.getElementById('customer-name');
const tableInput = document.getElementById('table-number');
const phoneInput = document.getElementById('customer-phone');
const notesInput = document.getElementById('order-notes');

const nameError = document.getElementById('error-name');
const tableError = document.getElementById('error-table');
const phoneError = document.getElementById('error-phone');
const paymentError = document.getElementById('error-payment');

let orderType = 'Makan di Tempat';
let paymentMethod = 'QRIS';

function calculateSummary(cart) {
  let subtotal = 0;
  cart.forEach(function (item) {
    subtotal += item.price * item.qty;
  });

  let discount = 0;
  if (subtotal >= APP_CONFIG.discountThreshold) {
    discount = Math.round(subtotal * APP_CONFIG.discountRate);
  }

  const afterDiscount = subtotal - discount;
  const tax = Math.round(afterDiscount * APP_CONFIG.taxRate);
  const total = afterDiscount + tax;

  return {
    subtotal: subtotal,
    discount: discount,
    tax: tax,
    total: total
  };
}

function rollNumber(el, delta) {
  if (!el) {
    return;
  }
  el.classList.remove('num-roll-down', 'num-roll-up');
  void el.offsetWidth;
  el.classList.add(delta > 0 ? 'num-roll-down' : 'num-roll-up');
}

function updateSummaryUI(cart, delta) {
  const summary = calculateSummary(cart);
  subtotalEl.textContent = formatRupiah(summary.subtotal);
  discountEl.textContent = summary.discount > 0 ? '- ' + formatRupiah(summary.discount) : 'Rp 0';
  taxEl.textContent = formatRupiah(summary.tax);
  totalEl.textContent = formatRupiah(summary.total);

  if (delta) {
    rollNumber(subtotalEl, delta);
    rollNumber(discountEl, delta);
    rollNumber(taxEl, delta);
    rollNumber(totalEl, delta);
  }
}

function changeQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) {
    return;
  }

  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
    saveCart(cart);
    renderOrderPage(false);
    updateCartBadge();
    return;
  }

  saveCart(cart);

  const qtyEl = document.getElementById('qty-' + index);
  const itemTotalEl = document.getElementById('item-total-' + index);
  if (qtyEl) {
    qtyEl.textContent = cart[index].qty;
    rollNumber(qtyEl, delta);
  }
  if (itemTotalEl) {
    itemTotalEl.textContent = formatRupiah(cart[index].price * cart[index].qty);
    rollNumber(itemTotalEl, delta);
  }

  updateSummaryUI(cart, delta);
  updateCartBadge();
}

function removeItem(index) {
  const cart = getCart();
  const removed = cart[index];
  cart.splice(index, 1);
  saveCart(cart);
  renderOrderPage(false);
  updateCartBadge();
  if (removed) {
    showToast(removed.name + ' dihapus');
  }
}

function renderOrderPage(animateCards = true) {
  const cart = getCart();
  cartListEl.innerHTML = '';

  if (cart.length === 0) {
    emptyCartEl.classList.remove('hidden');
    orderContentEl.classList.add('hidden');
    return;
  }

  emptyCartEl.classList.add('hidden');
  orderContentEl.classList.remove('hidden');

  cart.forEach(function (item, index) {
    const row = document.createElement('article');
    row.className = 'menu-card rounded-3xl p-4 sm:p-5 flex items-center gap-4';
    if (animateCards) {
      row.classList.add('anim-up');
      row.style.animationDelay = (index * 0.06) + 's';
    }

    const imgWrap = document.createElement('div');
    imgWrap.className = 'w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center shrink-0 p-1';

    const img = document.createElement('img');
    img.src = item.image;
    img.className = 'w-full h-full object-contain';
    imgWrap.appendChild(img);

    const info = document.createElement('div');
    info.className = 'flex-1 min-w-0';

    const title = document.createElement('h2');
    title.className = 'display-title text-xl sm:text-2xl font-extrabold uppercase truncate';
    title.textContent = item.name;

    const unitPrice = document.createElement('p');
    unitPrice.className = 'text-xs text-white/75 mt-0.5';
    unitPrice.textContent = formatRupiah(item.price) + ' / item';

    const itemTotal = document.createElement('p');
    itemTotal.id = 'item-total-' + index;
    itemTotal.className = 'text-sm font-bold text-white mt-1';
    itemTotal.textContent = formatRupiah(item.price * item.qty);

    info.appendChild(title);
    info.appendChild(unitPrice);
    info.appendChild(itemTotal);

    const actions = document.createElement('div');
    actions.className = 'flex items-center gap-2 shrink-0';

    const qtyBox = document.createElement('div');
    qtyBox.className = 'flex items-center gap-1.5';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'w-7 h-7 rounded-full hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition';
    minusBtn.innerHTML = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
    minusBtn.addEventListener('click', function () {
      changeQty(index, -1);
    });

    const qtyText = document.createElement('span');
    qtyText.id = 'qty-' + index;
    qtyText.className = 'w-6 text-center text-xs sm:text-sm font-bold leading-none';
    qtyText.textContent = item.qty;

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'w-7 h-7 rounded-full hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition';
    plusBtn.innerHTML = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
    plusBtn.addEventListener('click', function () {
      changeQty(index, 1);
    });

    qtyBox.appendChild(minusBtn);
    qtyBox.appendChild(qtyText);
    qtyBox.appendChild(plusBtn);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'w-9 h-9 rounded-full bg-white/10 hover:bg-red-500/80 text-white flex items-center justify-center cursor-pointer transition';
    removeBtn.innerHTML = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
    removeBtn.addEventListener('click', function () {
      removeItem(index);
    });

    actions.appendChild(qtyBox);
    actions.appendChild(removeBtn);

    row.appendChild(imgWrap);
    row.appendChild(info);
    row.appendChild(actions);

    cartListEl.appendChild(row);
  });

  updateSummaryUI(cart, 0);
}

function clearErrors() {
  nameError.textContent = '';
  tableError.textContent = '';
  phoneError.textContent = '';
  paymentError.textContent = '';
}

function validateForm() {
  clearErrors();
  let valid = true;

  const nameVal = nameInput.value.trim();
  const tableVal = tableInput.value.trim();
  const phoneVal = phoneInput.value.trim();

  if (nameVal.length < 2) {
    nameError.textContent = 'Nama pemesan minimal 2 huruf.';
    valid = false;
  }

  if (orderType === 'Makan di Tempat') {
    if (tableVal === '' || isNaN(tableVal) || Number(tableVal) <= 0) {
      tableError.textContent = 'Masukkan nomor meja yang valid.';
      valid = false;
    }
  }

  if (!/^[0-9]{9,15}$/.test(phoneVal)) {
    phoneError.textContent = 'Nomor HP harus angka (9–15 digit).';
    valid = false;
  }

  if (!paymentMethod) {
    paymentError.textContent = 'Pilih metode pembayaran.';
    valid = false;
  }

  return valid;
}

$('.order-type-btn').on('click', function () {
  $('.order-type-btn').removeClass('bg-white text-[#462b1a] shadow-sm').addClass('text-white/85 hover:text-white hover:bg-white/10');
  $(this).removeClass('text-white/85 hover:text-white hover:bg-white/10').addClass('bg-white text-[#462b1a] shadow-sm');

  orderType = $(this).data('type');
  if (orderType === 'Makan di Tempat') {
    $(tableGroupEl).slideDown(180);
  } else {
    $(tableGroupEl).slideUp(180);
    tableError.textContent = '';
  }
});

$('.payment-btn').on('click', function () {
  $('.payment-btn').removeClass('bg-white text-[#462b1a] border-white shadow-sm').addClass('bg-white/10 text-white border-white/20 hover:bg-white/20');
  $(this).removeClass('bg-white/10 text-white border-white/20 hover:bg-white/20').addClass('bg-white text-[#462b1a] border-white shadow-sm');
  paymentMethod = $(this).data('method');
  paymentError.textContent = '';
});

checkoutForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const cart = getCart();
  if (cart.length === 0) {
    showToast('Keranjang masih kosong');
    return;
  }

  if (!validateForm()) {
    showToast('Periksa kembali data pesanan');
    return;
  }

  const summary = calculateSummary(cart);
  const now = new Date();
  const orderCode = 'KP-' + now.getFullYear().toString().slice(-2) +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0') + '-' +
    String(Math.floor(1000 + Math.random() * 9000));

  const newOrder = {
    id: Date.now().toString(),
    orderCode: orderCode,
    createdAt: now.toISOString(),
    customerName: nameInput.value.trim(),
    orderType: orderType,
    tableNumber: orderType === 'Makan di Tempat' ? tableInput.value.trim() : '-',
    phone: phoneInput.value.trim(),
    paymentMethod: paymentMethod,
    notes: notesInput.value.trim(),
    items: cart,
    subtotal: summary.subtotal,
    discount: summary.discount,
    tax: summary.tax,
    total: summary.total
  };

  const orders = getOrders();
  orders.unshift(newOrder);

  saveOrders(orders);
  localStorage.setItem(APP_CONFIG.storageKeys.lastOrder, newOrder.id);
  localStorage.removeItem(APP_CONFIG.storageKeys.cart);

  window.location.href = 'riwayat.html';
});

renderOrderPage();
