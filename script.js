document.addEventListener('DOMContentLoaded', () => {
  const imgEl = document.querySelector('.project-img');
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const nav = document.querySelector('.slider-nav');
  const arrows = nav ? Array.from(nav.querySelectorAll('.arrow')) : [];
  const prevBtn = arrows[0];
  const nextBtn = arrows[1];

  const cityEl = document.querySelector('.info div:nth-child(1) p');
  const areaEl = document.querySelector('.info div:nth-child(2) p');
  const timeEl = document.querySelector('.info div:nth-child(3) p');
  const costEl = document.querySelector('.info div:nth-child(4) p');

  if (!imgEl || !nav || tabs.length === 0 || !prevBtn || !nextBtn) {
    console.error('Не найдены элементы. Проверь .project-img, .slider-nav, .arrow, .tab');
    return;
  }

  const projects = [
    {
      city: 'Rostov-on-Don\nLCD admiral',
      area: '81 m²',
      time: '3.5 months',
      cost: 'Upon request',
      images: ['/img/img1.png', '/img/img2.png', '/img/img3.png'],
    },
    {
      city: 'Sochi\nThieves',
      area: '105 m²',
      time: '4 months',
      cost: 'Upon request',
      images: ['/img/sochi1.png', '/img/sochi2.png', '/img/sochi3.png'],
    },
    {
      city: 'Rostov-on-Don\nPatriotic',
      area: '93 m²',
      time: '3 months',
      cost: 'Upon request',
      images: ['/img/patriotic1.png', '/img/patriotic2.png', '/img/patriotic3.png'],
    },
  ];

  let currentProject = 0;
  let currentSlide = 0;

  // --- DOTS ---
  function createDots() {
    Array.from(nav.querySelectorAll('.dot')).forEach(d => d.remove());

    for (let i = 0; i < projects.length; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot';
      b.dataset.index = String(i);
      nextBtn.before(b);
    }
  }

  function setActiveDotProject() {
    Array.from(nav.querySelectorAll('.dot')).forEach((d, i) => {
      d.classList.toggle('active', i === currentProject);
    });
  }

  // --- RENDER ---
  function render() {
    const p = projects[currentProject];
    if (!p) return;

    // tabs active
    tabs.forEach((t, i) => t.classList.toggle('active', i === currentProject));

    // text
    if (cityEl) cityEl.innerHTML = p.city.replace('\n', '<br>');
    if (areaEl) areaEl.textContent = p.area;
    if (timeEl) timeEl.textContent = p.time;
    if (costEl) costEl.textContent = p.cost;

    const imgs = p.images || [];
    if (!imgs.length) {
      imgEl.removeAttribute('src');
      return;
    }

    if (currentSlide < 0) currentSlide = 0;
    if (currentSlide >= imgs.length) currentSlide = 0;

    imgEl.src = imgs[currentSlide];

    setActiveDotProject();
  }

  // --- SETTERS ---
  function setProject(index) {
    currentProject = index;
    currentSlide = 0; 
    render();
  }

  prevBtn.addEventListener('click', () => {
    const next = (currentProject - 1 + projects.length) % projects.length;
    setProject(next);
  });

  nextBtn.addEventListener('click', () => {
    const next = (currentProject + 1) % projects.length;
    setProject(next);
  });

  nav.addEventListener('click', (e) => {
    const dot = e.target.closest('.dot');
    if (!dot) return;
    const idx = Number(dot.dataset.index);
    if (!Number.isNaN(idx)) setProject(idx);
  });

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => setProject(i));
  });

  createDots();
  render();
});
