const APP_CONFIG = {
  discountThreshold: 60000,
  discountRate: 0.1,
  taxRate: 0.1,
  storageKeys: {
    cart: 'coffeeCart',
    orders: 'coffeeOrders',
    lastOrder: 'lastOrderId'
  }
};

const PRODUCTS = [
  {
    id: 'chocopie-latte',
    name: 'CHOCOPIA LATTE',
    subtitle: 'KOPI + SUSU',
    category: 'Minuman',
    price: 25000,
    description: 'Perpaduan kopi pilihan dan susu segar yang creamy, disajikan dingin untuk menemani harimu.',
    image: 'assets/images/products/CHOCOPIA LATTE.png'
  },
  {
    id: 'chocochip',
    name: 'CHOCOCHIP',
    subtitle: 'KOPI + GULA AREN + SUSU',
    category: 'Minuman',
    price: 27000,
    description: 'Racikan kopi nikmat dengan manis legit gula aren alami dan susu segar yang lembut.',
    image: 'assets/images/products/CHOCOCHIP.png'
  },
  {
    id: 'chocopie',
    name: 'CHOCOPIE',
    subtitle: 'KOPI + OREO',
    category: 'Minuman',
    price: 28000,
    description: 'Kombinasi kopi pekat dengan gurih manis biskuit Oreo dan susu creamy yang menyegarkan.',
    image: 'assets/images/products/CHOCOPIE.png'
  },
  {
    id: 'almon-croissant',
    name: 'ALMON CROISSANT',
    subtitle: 'PASTRY + ALMOND',
    category: 'Makanan',
    price: 24000,
    description: 'Croissant renyah berlapis mentega dengan taburan almond panggang dan isian manis lembut.',
    image: 'assets/images/products/ALMON CROISSANT.png'
  },
  {
    id: 'fruit-danish',
    name: 'FRUIT DANISH PASTRY',
    subtitle: 'PASTRY + BUAH',
    category: 'Makanan',
    price: 26000,
    description: 'Pastry panggang keemasan dengan krim vanila lembut dan potongan buah segar di atasnya.',
    image: 'assets/images/products/FRUIT DANISH PASTRY.png'
  },
  {
    id: 'pain-au-chocolate',
    name: 'PAIN AU CHOCOLATE',
    subtitle: 'PASTRY + COKELAT',
    category: 'Makanan',
    price: 25000,
    description: 'Pastry khas Prancis yang renyah di luar dengan isian batang cokelat hitam lumer di dalam.',
    image: 'assets/images/products/PAIN AU CHOCOLATE.png'
  }
];

function formatRupiah(amount) {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

function getCart() {
  const raw = localStorage.getItem(APP_CONFIG.storageKeys.cart);
  return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
  localStorage.setItem(APP_CONFIG.storageKeys.cart, JSON.stringify(cart));
}

function getOrders() {
  const raw = localStorage.getItem(APP_CONFIG.storageKeys.orders);
  return raw ? JSON.parse(raw) : [];
}

function saveOrders(orders) {
  localStorage.setItem(APP_CONFIG.storageKeys.orders, JSON.stringify(orders));
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) {
    return;
  }

  const cart = getCart();
  let totalItems = 0;
  cart.forEach(function (item) {
    totalItems += item.qty;
  });

  if (totalItems > 0) {
    badge.textContent = totalItems;
    badge.classList.remove('hidden');
    badge.classList.add('flex', 'badge-idle-wiggle');
  } else {
    badge.classList.add('hidden');
    badge.classList.remove('flex', 'badge-idle-wiggle', 'badge-wiggle');
  }
}

function wiggleCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) {
    return;
  }

  badge.classList.remove('badge-idle-wiggle', 'badge-wiggle');
  void badge.offsetWidth;
  badge.classList.add('badge-wiggle');
  setTimeout(function () {
    if (!badge.classList.contains('hidden')) {
      badge.classList.remove('badge-wiggle');
      badge.classList.add('badge-idle-wiggle');
    }
  }, 550);
}

function showToast(message) {
  const toastText = document.getElementById('toast-text');
  if (!toastText) {
    return;
  }
  toastText.textContent = message;
  $('#toast').stop(true, true).fadeIn(200).delay(1800).fadeOut(300);
}

updateCartBadge();
