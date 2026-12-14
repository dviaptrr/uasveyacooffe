let selectedCategory = 'Semua';
let searchKeyword = '';

const menuGrid = document.getElementById('menu-grid');
const emptyState = document.getElementById('empty-state');

function flyToCart(sourceCard, onArrive) {
  const cartLink = document.querySelector('a[href="pesanan.html"]');
  if (!sourceCard || !cartLink) {
    onArrive();
    return;
  }

  const startRect = sourceCard.getBoundingClientRect();
  const endRect = cartLink.getBoundingClientRect();

  const clone = sourceCard.cloneNode(true);
  clone.classList.remove('anim-up');
  clone.style.position = 'fixed';
  clone.style.left = startRect.left + 'px';
  clone.style.top = startRect.top + 'px';
  clone.style.width = startRect.width + 'px';
  clone.style.height = startRect.height + 'px';
  clone.style.margin = '0';
  clone.style.zIndex = '9999';
  clone.style.pointerEvents = 'none';
  clone.style.transformOrigin = 'center center';
  clone.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease';

  document.body.appendChild(clone);
  void clone.offsetWidth;

  const dx = (endRect.left + endRect.width / 2) - (startRect.left + startRect.width / 2);
  const dy = (endRect.top + endRect.height / 2) - (startRect.top + startRect.height / 2);

  requestAnimationFrame(function () {
    clone.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) scale(0.08) rotate(8deg)';
    clone.style.opacity = '0.25';
  });

  setTimeout(function () {
    clone.remove();
    onArrive();
  }, 560);
}

function addToCart(item, sourceCard) {
  const cart = getCart();
  let exists = false;

  cart.forEach(function (product) {
    if (product.id === item.id) {
      product.qty += 1;
      exists = true;
    }
  });

  if (!exists) {
    cart.push({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      image: item.image,
      qty: 1
    });
  }

  saveCart(cart);
  showToast(item.name + ' ditambahkan ke pesanan');

  flyToCart(sourceCard, function () {
    updateCartBadge();
    wiggleCartBadge();
  });
}

function createCategoryIcon(category) {
  if (category === 'Minuman') {
    return '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>';
  }
  return '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg>';
}

function renderMenu() {
  menuGrid.innerHTML = '';

  const filtered = PRODUCTS.filter(function (item) {
    const matchCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
    const keyword = searchKeyword.trim().toLowerCase();
    const matchSearch =
      keyword === '' ||
      item.name.toLowerCase().includes(keyword) ||
      item.subtitle.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword);
    return matchCategory && matchSearch;
  });

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  filtered.forEach(function (item, index) {
    const card = document.createElement('article');
    card.className = 'menu-card anim-up rounded-3xl p-5 flex flex-col justify-between';
    card.style.animationDelay = (index * 0.08) + 's';

    const topSection = document.createElement('div');

    const badgeRow = document.createElement('div');
    badgeRow.className = 'flex items-center justify-between gap-2 mb-3';

    const badge = document.createElement('span');
    badge.className = 'w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center';
    badge.innerHTML = createCategoryIcon(item.category);

    const subtitle = document.createElement('span');
    subtitle.className = 'text-[10px] font-semibold tracking-wider uppercase text-white/80 text-right';
    subtitle.textContent = item.subtitle;

    badgeRow.appendChild(badge);
    badgeRow.appendChild(subtitle);

    const imgWrap = document.createElement('div');
    imgWrap.className = 'h-44 sm:h-48 flex items-center justify-center my-2';

    const img = document.createElement('img');
    img.src = item.image;
    img.className = 'h-full w-auto object-contain drop-shadow-xl';

    imgWrap.appendChild(img);

    const title = document.createElement('h2');
    title.className = 'display-title text-2xl sm:text-3xl font-extrabold uppercase tracking-wide mt-2';
    title.textContent = item.name;

    const desc = document.createElement('p');
    desc.className = 'text-xs sm:text-sm text-white/85 mt-1 leading-relaxed';
    desc.textContent = item.description;

    topSection.appendChild(badgeRow);
    topSection.appendChild(imgWrap);
    topSection.appendChild(title);
    topSection.appendChild(desc);

    const bottomSection = document.createElement('div');
    bottomSection.className = 'mt-5 pt-4 border-t border-white/15 flex items-center justify-between gap-3';

    const price = document.createElement('span');
    price.className = 'text-base sm:text-lg font-bold text-white';
    price.textContent = formatRupiah(item.price);

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'bg-white text-[#462b1a] w-10 h-10 rounded-full shadow hover:bg-[#f7efe8] active:scale-95 transition cursor-pointer flex items-center justify-center';
    addBtn.innerHTML = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';

    addBtn.addEventListener('click', function () {
      addToCart(item, card);
    });

    bottomSection.appendChild(price);
    bottomSection.appendChild(addBtn);

    card.appendChild(topSection);
    card.appendChild(bottomSection);

    menuGrid.appendChild(card);
  });
}

$('.filter-btn').on('click', function () {
  $('.filter-btn').removeClass('bg-white text-[#462b1a] shadow-sm').addClass('text-white/85 hover:text-white hover:bg-white/10');
  $(this).removeClass('text-white/85 hover:text-white hover:bg-white/10').addClass('bg-white text-[#462b1a] shadow-sm');
  selectedCategory = $(this).data('category');
  renderMenu();
});

$('#search-input').on('input', function () {
  searchKeyword = $(this).val();
  renderMenu();
});

renderMenu();
