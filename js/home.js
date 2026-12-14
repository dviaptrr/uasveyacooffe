let activeIndex = 0;
let isAnimating = false;

const heroHeading = document.getElementById('hero-heading');
const heroSub = document.getElementById('hero-sub');
const menuTitle = document.getElementById('menu-title');
const subSeries = document.getElementById('sub-series');
const descText = document.getElementById('desc-text');
const heroImage = document.getElementById('hero-image');
const variantList = document.getElementById('variant-list');

function replayTextAnim(el, delay) {
  el.classList.remove('anim-up', 'text-slide');
  el.style.animationDelay = delay;
  void el.offsetWidth;
  el.classList.add('text-slide');
}

function selectVariant(index) {
  if (index === activeIndex || isAnimating) {
    return;
  }

  isAnimating = true;
  const goingRight = index > activeIndex;
  activeIndex = index;
  const item = PRODUCTS[index];

  const cards = document.querySelectorAll('.variant-card');
  cards.forEach(function (card, pos) {
    if (pos === index) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });

  heroImage.classList.remove('anim-product', 'slide-in-right', 'slide-in-left', 'slide-out-left', 'slide-out-right');
  heroImage.style.animationDelay = '0s';
  void heroImage.offsetWidth;

  heroImage.classList.add(goingRight ? 'slide-out-left' : 'slide-out-right');

  setTimeout(function () {
    heroImage.src = item.image;
    heroImage.classList.remove('slide-out-left', 'slide-out-right');
    void heroImage.offsetWidth;

    heroImage.classList.add(goingRight ? 'slide-in-right' : 'slide-in-left');

    menuTitle.textContent = item.name;
    subSeries.textContent = item.subtitle;
    descText.textContent = item.description;

    replayTextAnim(heroHeading, '0s');
    replayTextAnim(heroSub, '0.07s');
    replayTextAnim(descText, '0.14s');

    isAnimating = false;
  }, 210);
}

function renderVariants() {
  variantList.innerHTML = '';
  PRODUCTS.forEach(function (item, index) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'variant-card anim-up rounded-xl sm:rounded-2xl p-1 sm:p-2 w-full h-14 sm:w-20 sm:h-24 flex items-center justify-center cursor-pointer';
    btn.style.animationDelay = (0.64 + index * 0.1) + 's';
    if (index === 0) {
      btn.classList.add('active');
    }

    const img = document.createElement('img');
    img.src = item.image;
    img.className = 'w-full h-full object-contain pointer-events-none';

    btn.appendChild(img);
    btn.addEventListener('click', function () {
      selectVariant(index);
    });

    variantList.appendChild(btn);
  });
}

renderVariants();
