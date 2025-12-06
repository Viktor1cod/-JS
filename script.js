document.addEventListener('DOMContentLoaded', () => {
  // DOM элементы
  const imgEl = document.querySelector('.project-img');
  const prevBtn = document.querySelectorAll('.slider-nav .arrow')[0]; // первая стрелка
  const nextBtn = document.querySelectorAll('.slider-nav .arrow')[1]; // вторая стрелка
  const dotsContainer = document.querySelector('.slider-nav');
  const tabs = Array.from(document.querySelectorAll('.tabs span'));

  // === Настройка: укажите реальные пути к изображениям для каждой вкладки ===
  // Для каждой вкладки (в том же порядке, что и .tabs в разметке) — массив картинок
  const imagesByTab = [
    [
      './img/img1.png',
      './img/img2.png',
      './img/img3.png'
    ],

    [
      './img/sochi1.png',
      './img/sochi2.png',
      './img/sochi3.png'
    ],

    [
      './img/patriotic1.png',
      './img/patriotic2.png',
      './img/patriotic3.png'
    ]
  ];
  // ======================================================================


  while (imagesByTab.length < tabs.length) imagesByTab.push([]);

  // состояние
  let currentTab = 0;     // индекс вкладки
  let currentIndex = 0;   // индекс слайда внутри вкладки

  // селектор точек — мы будем добавлять кнопки .dot между стрелками
  function clearDots() {
    const existing = Array.from(document.querySelectorAll('.slider-nav .dot'));
    existing.forEach(n => n.remove());
  }

  function createDots(count) {
    clearDots();
    // вставляем точки между стрелками; найдем позицию после первой стрелки
    const arrowElems = document.querySelectorAll('.slider-nav .arrow');
    const insertAfter = arrowElems[0] || null;

    for (let i = 0; i < count; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dot' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', `Перейти к слайду ${i + 1}`);
      btn.dataset.index = i;
      // вставляем в DOM после первой стрелки, но перед второй (чтобы dots были между стрелками)
      if (insertAfter && insertAfter.nextSibling) {
        insertAfter.parentNode.insertBefore(btn, insertAfter.nextSibling);
      } else {
        dotsContainer.appendChild(btn);
      }
    }
  }

  function updateDotsActive() {
    const dots = document.querySelectorAll('.slider-nav .dot');
    dots.forEach(d => d.classList.remove('active'));
    const d = dots[currentIndex];
    if (d) d.classList.add('active');
  }

  function loadCurrentImage() {
    const imgs = imagesByTab[currentTab] || [];
    if (imgs.length === 0) {
      // если нет картинок — очистим src или покажем плейсхолдер
      imgEl.src = '';
      imgEl.alt = 'No image';
      clearDots();
      return;
    }
    // корректируем currentIndex на случай перескока
    if (currentIndex < 0) currentIndex = imgs.length - 1;
    if (currentIndex >= imgs.length) currentIndex = 0;

    imgEl.src = imgs[currentIndex];
    imgEl.alt = `Slide ${currentIndex + 1}`;
    // если количество точек отличается — пересоздать
    const existingDots = document.querySelectorAll('.slider-nav .dot').length;
    if (existingDots !== imgs.length) {
      createDots(imgs.length);
      attachDotHandlers(); // новые точки — новый обработчик
    }
    updateDotsActive();
  }

  // Навигация
  function goTo(index) {
    const imgs = imagesByTab[currentTab] || [];
    if (imgs.length === 0) return;
    if (index < 0) index = imgs.length - 1;
    if (index >= imgs.length) index = 0;
    currentIndex = index;
    loadCurrentImage();
  }

  prevBtn && prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  nextBtn && nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

  // Точки: делегировать событие на контейнер .slider-nav
  function attachDotHandlers() {
    // Удаляем старый делегат, если есть (чтобы не дублировать слушатели)
    // Простая стратегия — сначала удалить все inline-обработчики (нет), поэтому удалим и добавим один:
    // Для надежности — деактивируем предыдущий слушатель, установим новый через именованную функцию.
    dotsContainer.removeEventListener('click', onDotsClick);
    dotsContainer.addEventListener('click', onDotsClick);
  }
  function onDotsClick(e) {
    const dot = e.target.closest('.dot');
    if (!dot) return;
    const idx = Number(dot.dataset.index);
    if (!Number.isNaN(idx)) goTo(idx);
  }

  // Вкладки
  function setActiveTab(tabIndex) {
    if (tabIndex < 0 || tabIndex >= tabs.length) return;
    tabs.forEach((t, i) => t.classList.toggle('active', i === tabIndex));
    currentTab = tabIndex;
    currentIndex = 0;
    loadCurrentImage();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => setActiveTab(i));
    tab.style.cursor = 'pointer';
  });

  // клавиатура: стрелки
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
    if (e.key === 'ArrowRight') goTo(currentIndex + 1);
  });

  // мобильные свайпы (touch) — простая реализация
  (function addTouchSupport() {
    let startX = null;
    let moved = false;
    imgEl.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length === 0) return;
      startX = e.touches[0].clientX;
      moved = false;
    }, { passive: true });

    imgEl.addEventListener('touchmove', (e) => {
      if (!startX || !e.touches || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - startX;
      if (Math.abs(dx) > 10) moved = true;
    }, { passive: true });

    imgEl.addEventListener('touchend', (e) => {
      if (!startX || !moved) { startX = null; moved = false; return; }
      // определяем последнее положение пальца
      const touch = (e.changedTouches && e.changedTouches[0]) || null;
      if (!touch) { startX = null; moved = false; return; }
      const dx = touch.clientX - startX;
      if (dx > 40) {
        goTo(currentIndex - 1);
      } else if (dx < -40) {
        goTo(currentIndex + 1);
      }
      startX = null;
      moved = false;
    }, { passive: true });
  })();

  // Инициализация: создаём точки и показываем первый слайд
  createDots(imagesByTab[currentTab].length || 0);
  attachDotHandlers();
  loadCurrentImage();
});
