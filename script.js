const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Плавное появление карточек при скролле (с лёгкой задержкой внутри ряда)
const cardObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      cardObserver.unobserve(entry.target);
    }
  }
}, { threshold: 0.12 });

document.querySelectorAll(".card").forEach((card, index) => {
  if (!reducedMotion) card.style.transitionDelay = `${(index % 3) * 90}ms`;
  cardObserver.observe(card);
});

// Анимированные счётчики в hero-блоке статистики
function animateCount(el) {
  const target = Number(el.dataset.count || 0);
  const suffix = el.dataset.suffix || "";
  if (reducedMotion || target <= 0) {
    el.textContent = target + suffix;
    return;
  }
  const duration = 1200;
  const start = performance.now();
  function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const statsObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll("[data-count]").forEach(animateCount);
      statsObserver.unobserve(entry.target);
    }
  }
}, { threshold: 0.3 });
const statsEl = document.querySelector(".stats");
if (statsEl) statsObserver.observe(statsEl);

// Свечение за курсором + лёгкий параллакс фоновых пятен
const glow = document.getElementById("cursorGlow");
const orbs = document.querySelector(".bg-orbs");
const finePointer = window.matchMedia("(pointer: fine)").matches;
if (!reducedMotion && finePointer && glow) {
  let mx = innerWidth / 2, my = innerHeight / 3, gx = mx, gy = my;
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  (function follow() {
    gx += (mx - gx) * 0.12;
    gy += (my - gy) * 0.12;
    glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  })();
}
if (!reducedMotion && orbs) {
  let ticking = false;
  addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        orbs.style.transform = `translateY(${scrollY * 0.12}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}
