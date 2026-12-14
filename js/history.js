const emptyHistoryEl = document.getElementById('empty-history');
const historyContentEl = document.getElementById('history-content');
const receiptCardEl = document.getElementById('receipt-card');
const historyListEl = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

let selectedOrderId = localStorage.getItem(APP_CONFIG.storageKeys.lastOrder) || '';

function formatDateTime(isoString) {
  const date = new Date(isoString);
  const formatted = date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  return formatted.replace('.', ':') + ' WIB';
}

function renderReceipt(order) {
  if (!order) {
    return;
  }

  let itemsHtml = '';
  order.items.forEach(function (item) {
    itemsHtml +=
      '<div class="flex items-center justify-between gap-3 py-2 border-b border-white/10 text-xs sm:text-sm">' +
        '<div>' +
          '<p class="font-semibold text-white">' + item.name + '</p>' +
          '<p class="text-[11px] text-white/70">' + item.qty + ' x ' + formatRupiah(item.price) + '</p>' +
        '</div>' +
        '<span class="font-semibold text-white shrink-0">' + formatRupiah(item.price * item.qty) + '</span>' +
      '</div>';
  });

  const tableRow = order.orderType === 'Makan di Tempat'
    ? '<div class="flex justify-between"><span class="text-white/70">Nomor Meja</span><span class="font-semibold">' + order.tableNumber + '</span></div>'
    : '';

  const notesRow = order.notes
    ? '<div class="flex justify-between gap-4"><span class="text-white/70 shrink-0">Catatan</span><span class="font-medium text-right">' + order.notes + '</span></div>'
    : '';

  const discountText = order.discount > 0 ? '- ' + formatRupiah(order.discount) : 'Rp 0';

  receiptCardEl.innerHTML =
    '<div class="flex items-start justify-between gap-3 pb-4 border-b border-white/15">' +
      '<div>' +
        '<p class="text-[11px] uppercase tracking-wider text-white/75">Struk Digital</p>' +
        '<h2 class="display-title text-2xl sm:text-3xl font-extrabold uppercase mt-0.5">' + order.orderCode + '</h2>' +
        '<p class="text-xs text-white/75 mt-0.5">' + formatDateTime(order.createdAt) + '</p>' +
      '</div>' +
      '<span class="text-emerald-300 flex items-center justify-center">' +
        '<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>' +
          '<polyline points="22 4 12 14.01 9 11.01"></polyline>' +
        '</svg>' +
      '</span>' +
    '</div>' +
    '<div class="py-4 space-y-1.5 text-xs border-b border-white/15">' +
      '<div class="flex justify-between"><span class="text-white/70">Pemesan</span><span class="font-semibold">' + order.customerName + '</span></div>' +
      '<div class="flex justify-between"><span class="text-white/70">Tipe</span><span class="font-semibold">' + order.orderType + '</span></div>' +
      tableRow +
      '<div class="flex justify-between"><span class="text-white/70">No. HP</span><span class="font-semibold">' + order.phone + '</span></div>' +
      '<div class="flex justify-between"><span class="text-white/70">Pembayaran</span><span class="font-semibold">' + order.paymentMethod + '</span></div>' +
      notesRow +
    '</div>' +
    '<div class="py-3">' +
      itemsHtml +
    '</div>' +
    '<div class="pt-3 space-y-1.5 text-xs border-t border-white/15">' +
      '<div class="flex justify-between text-white/80"><span>Subtotal</span><span>' + formatRupiah(order.subtotal) + '</span></div>' +
      '<div class="flex justify-between text-white/80"><span>Diskon</span><span class="text-emerald-300">' + discountText + '</span></div>' +
      '<div class="flex justify-between text-white/80"><span>Pajak (10%)</span><span>' + formatRupiah(order.tax) + '</span></div>' +
      '<div class="flex justify-between text-base font-bold text-white pt-2 border-t border-white/15"><span>Total Bayar</span><span>' + formatRupiah(order.total) + '</span></div>' +
    '</div>' +
    '<div class="mt-5">' +
      '<a href="menu.html" class="block w-full text-center bg-white text-[#462b1a] font-bold text-xs tracking-wider uppercase py-3 rounded-full shadow hover:bg-[#f7efe8] transition">PESAN LAGI</a>' +
    '</div>';
}

function renderHistoryPage() {
  const orders = getOrders();
  historyListEl.innerHTML = '';

  if (orders.length === 0) {
    emptyHistoryEl.classList.remove('hidden');
    historyContentEl.classList.add('hidden');
    clearHistoryBtn.classList.add('hidden');
    clearHistoryBtn.classList.remove('flex');
    return;
  }

  emptyHistoryEl.classList.add('hidden');
  historyContentEl.classList.remove('hidden');
  clearHistoryBtn.classList.remove('hidden');
  clearHistoryBtn.classList.add('flex');

  let activeOrder = orders[0];
  orders.forEach(function (order) {
    if (order.id === selectedOrderId) {
      activeOrder = order;
    }
  });
  selectedOrderId = activeOrder.id;
  renderReceipt(activeOrder);

  orders.forEach(function (order, index) {
    const card = document.createElement('article');
    card.className = 'w-full static-card anim-up rounded-2xl p-4 flex items-center justify-between gap-4';
    card.style.animationDelay = (index * 0.06) + 's';

    let itemCount = 0;
    order.items.forEach(function (item) {
      itemCount += item.qty;
    });

    card.innerHTML =
      '<div class="min-w-0">' +
        '<div class="flex items-center gap-2">' +
          '<span class="display-title text-lg sm:text-xl font-extrabold uppercase tracking-wide">' + order.orderCode + '</span>' +
          '<span class="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold uppercase tracking-wider">' + order.paymentMethod + '</span>' +
        '</div>' +
        '<p class="text-xs sm:text-sm text-white/90 font-medium truncate mt-1">Atas nama ' + order.customerName + ' (' + itemCount + ' menu)</p>' +
        '<p class="text-[11px] text-white/65 mt-0.5">' + formatDateTime(order.createdAt) + '</p>' +
      '</div>' +
      '<div class="flex items-center gap-3 shrink-0">' +
        '<p class="text-sm sm:text-base font-bold text-white">' + formatRupiah(order.total) + '</p>' +
        '<span class="text-emerald-300 flex items-center justify-center">' +
          '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>' +
            '<polyline points="22 4 12 14.01 9 11.01"></polyline>' +
          '</svg>' +
        '</span>' +
      '</div>';

    historyListEl.appendChild(card);
  });
}

$('#clear-history-btn').on('click', function () {
  localStorage.removeItem(APP_CONFIG.storageKeys.orders);
  localStorage.removeItem(APP_CONFIG.storageKeys.lastOrder);
  selectedOrderId = '';
  renderHistoryPage();
  showToast('Riwayat transaksi dihapus');
});

renderHistoryPage();
