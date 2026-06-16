/* ═══════════════════════════════════════════════════════
   SECTOR PECUARIO — script.js
   Interacciones: loader, navbar, tabs, lightbox, counters,
   scroll reveal, back-to-top, sección activa en navbar
   ═══════════════════════════════════════════════════════ */

'use strict';

/* ── 1. LOADER ─────────────────────────────────────────── */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (!loader) return;
  setTimeout(() => loader.classList.add('hide'), 600);
  setTimeout(() => loader.remove(), 1100);
});

/* ── 2. NAVBAR: scroll + hamburger ─────────────────────── */
const navbar     = document.getElementById('navbar');
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('nav-links');
const navAnchors = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  toggleBackTop();
  setActiveNavLink();
}, { passive: true });

hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', open);
  navLinks.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

// Cerrar menú al seleccionar enlace
navAnchors.forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Cerrar menú al click fuera
document.addEventListener('click', e => {
  if (!navbar.contains(e.target)) {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  }
});

/* ── 3. SECCIÓN ACTIVA EN NAVBAR ───────────────────────── */
const sections = document.querySelectorAll('section[id]');

function setActiveNavLink() {
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 90;
    if (window.scrollY >= top) current = sec.id;
  });
  navAnchors.forEach(a => {
    a.classList.toggle('active', a.dataset.section === current);
  });
}

/* ── 4. TABS ANIMALES ──────────────────────────────────── */
const tabBtns   = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;

    tabBtns.forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', b === btn);
    });

    tabPanels.forEach(panel => {
      const isTarget = panel.id === `tab-${target}`;
      panel.classList.toggle('active', isTarget);
      if (isTarget) {
        panel.removeAttribute('hidden');
        // re-trigger reveal en el panel
        panel.querySelectorAll('[data-reveal]').forEach(el => {
          el.classList.remove('visible');
          setTimeout(() => el.classList.add('visible'), 80);
        });
      } else {
        panel.setAttribute('hidden', '');
      }
    });
  });
});

/* ── 5. LIGHTBOX GALERÍA ────────────────────────────────── */
const lightbox   = document.getElementById('lightbox');
const lbImg      = document.getElementById('lb-img');
const lbCaption  = document.getElementById('lb-caption');
const lbClose    = document.getElementById('lb-close');
const lbPrev     = document.getElementById('lb-prev');
const lbNext     = document.getElementById('lb-next');
const galleryItems = document.querySelectorAll('.gallery-item[data-lightbox]');

let lbIndex = 0;

const galleryData = Array.from(galleryItems).map(item => ({
  src: item.querySelector('img').src,
  alt: item.querySelector('img').alt,
  caption: item.querySelector('.gallery-caption')?.textContent ?? ''
}));

function openLightbox(index) {
  lbIndex = index;
  updateLightbox();
  lightbox.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  lbClose.focus();
}

function closeLightbox() {
  lightbox.setAttribute('hidden', '');
  document.body.style.overflow = '';
  galleryItems[lbIndex]?.focus();
}

function updateLightbox() {
  const d = galleryData[lbIndex];
  lbImg.src = d.src;
  lbImg.alt = d.alt;
  lbCaption.textContent = d.caption;
}

function prevImage() {
  lbIndex = (lbIndex - 1 + galleryData.length) % galleryData.length;
  updateLightbox();
}

function nextImage() {
  lbIndex = (lbIndex + 1) % galleryData.length;
  updateLightbox();
}

galleryItems.forEach((item, i) => {
  item.addEventListener('click', () => openLightbox(i));
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');
  item.setAttribute('aria-label', `Ver imagen ${i + 1} ampliada`);
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
  });
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', prevImage);
lbNext.addEventListener('click', nextImage);

lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', e => {
  if (lightbox.hasAttribute('hidden')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  prevImage();
  if (e.key === 'ArrowRight') nextImage();
});

/* ── 6. SCROLL REVEAL ───────────────────────────────────── */
const revealEls = document.querySelectorAll('[data-reveal]');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;
    // pequeño delay escalonado por posición en el DOM
    const delay = Array.from(revealEls).indexOf(entry.target) % 4 * 100;
    setTimeout(() => entry.target.classList.add('visible'), delay);
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* ── 7. CONTADORES NUMÉRICOS ────────────────────────────── */
const counters = document.querySelectorAll('[data-count]');

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    const duration = 1600;
    const step = 16;
    const increment = target / (duration / step);
    let current = 0;

    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      el.textContent = Math.floor(current);
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      }
    }, step);

    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

counters.forEach(c => counterObserver.observe(c));

/* ── 8. BACK TO TOP ─────────────────────────────────────── */
const backTop = document.getElementById('back-top');

function toggleBackTop() {
  backTop.classList.toggle('show', window.scrollY > 500);
}

backTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ── 9. NAVEGACIÓN SIN SALTO (intercept anchor) ────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const offset = navbar.offsetHeight + 8;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
    history.pushState(null, '', href);
  });
});

/* ── 10. TOOLTIP/hover en cards de contacto ────────────── */
document.querySelectorAll('.contact-card').forEach(card => {
  card.addEventListener('mouseenter', () => card.style.setProperty('--hover', '1'));
  card.addEventListener('mouseleave', () => card.style.removeProperty('--hover'));
});

/* ── 11. HIGHLIGHT PRIMER card visible al cargar ─────── */
window.dispatchEvent(new Event('scroll'));

/* ── 12. SIMULADOR PECUARIO INTERACTIVO ─────────────────── */
const simCerdoBtn   = document.getElementById('sim-cerdo');
const simBorregoBtn = document.getElementById('sim-borrego');
const weightSlider  = document.getElementById('weight-slider');
const weightVal     = document.getElementById('weight-val');
const weightMin     = document.getElementById('weight-min');
const weightMax     = document.getElementById('weight-max');

const resFood       = document.getElementById('res-food');
const resFoodType   = document.getElementById('res-food-type');
const resWater      = document.getElementById('res-water');
const resWaterDesc  = document.getElementById('res-water-desc');
const resFreq       = document.getElementById('res-freq');
const resFreqDesc   = document.getElementById('res-freq-desc');

let selectedSpecie = 'cerdo';

function initSimulator() {
  if (!weightSlider) return;

  // Eventos de botones de especie
  simCerdoBtn.addEventListener('click', () => {
    if (selectedSpecie === 'cerdo') return;
    selectedSpecie = 'cerdo';
    simCerdoBtn.classList.add('active');
    simBorregoBtn.classList.remove('active');
    
    // Configurar límites cerdo
    weightSlider.min = 10;
    weightSlider.max = 150;
    weightSlider.value = 45;
    weightMin.textContent = '10 kg';
    weightMax.textContent = '150 kg';
    
    calculateRations();
  });

  simBorregoBtn.addEventListener('click', () => {
    if (selectedSpecie === 'borrego') return;
    selectedSpecie = 'borrego';
    simBorregoBtn.classList.add('active');
    simCerdoBtn.classList.remove('active');
    
    // Configurar límites borrego
    weightSlider.min = 10;
    weightSlider.max = 80;
    weightSlider.value = 30;
    weightMin.textContent = '10 kg';
    weightMax.textContent = '80 kg';
    
    calculateRations();
  });

  // Evento de cambio en slider
  weightSlider.addEventListener('input', calculateRations);
  
  // Calcular ración inicial
  calculateRations();
}

function calculateRations() {
  const weight = parseInt(weightSlider.value);
  weightVal.textContent = weight;
  
  if (selectedSpecie === 'cerdo') {
    let food = 0;
    let foodType = '';
    let frequency = '2 veces / día';
    let freqDesc = 'Limpiar el comedero y servir porciones frescas';
    
    if (weight < 15) {
      food = (weight * 0.05).toFixed(2);
      foodType = 'Iniciador - Fase 1 (Concentrado premium peletizado)';
      frequency = '3 veces / día';
      freqDesc = 'Cachorros en transición, porciones pequeñas frecuentes';
    } else if (weight >= 15 && weight < 30) {
      food = (weight * 0.045).toFixed(2);
      foodType = 'Iniciador - Fase 2 (Desarrollo intestinal)';
      frequency = '3 veces / día';
    } else if (weight >= 30 && weight < 70) {
      food = (weight * 0.04).toFixed(1);
      foodType = 'Desarrollo / Crecimiento (Excelente conversión cárnica)';
    } else {
      // Peso >= 70kg, finalizador
      food = Math.min((weight * 0.035), 4.5).toFixed(1);
      foodType = 'Finalizador (Optimización de grasa y calidad de carne)';
    }
    
    // Consumo de agua para cerdos: aprox 2.8 a 3 litros por kg de alimento seco consumido
    const water = (food * 2.8 + 1.0).toFixed(1);
    
    resFood.textContent = `${food} kg / día`;
    resFoodType.textContent = foodType;
    resWater.textContent = `${water} L / día`;
    resWaterDesc.textContent = 'Agua fresca y limpia a libre acceso (bebedero de chupón)';
    resFreq.textContent = frequency;
    resFreqDesc.textContent = freqDesc;
    
  } else {
    // Ovino
    // Consumen aprox 3.8% de su peso en materia seca (forraje + concentrado)
    const food = (weight * 0.038).toFixed(2);
    let foodType = 'Crecimiento / Engorda (Mezcla de forraje de alfalfa y grano)';
    let freqDesc = 'Ofrecer forraje verde por la mañana y concentrado por la tarde';
    
    if (weight < 20) {
      foodType = 'Iniciador Corderos (Cresta de crecimiento y lactancia)';
      freqDesc = 'Comedero especial (creep feeding) libre de adultos';
    }
    
    // Consumo de agua para borregos: unos 4 a 6 litros al día para un adulto
    const water = (weight * 0.08 + 1.5).toFixed(1);
    
    resFood.textContent = `${food} kg / día`;
    resFoodType.textContent = foodType;
    resWater.textContent = `${water} L / día`;
    resWaterDesc.textContent = 'Agua limpia en tina, cambiar diario para evitar parásitos';
    resFreq.textContent = 'A libre acceso';
    resFreqDesc.textContent = freqDesc;
  }
}

// Inicializar simulador
initSimulator();