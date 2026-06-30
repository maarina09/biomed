const menuToggle = document.querySelector(".menu-toggle");
const mobilePanel = document.querySelector(".mobile-panel");
const scrollButtons = document.querySelectorAll("[data-scroll-target]");
const navLinks = document.querySelectorAll(".nav-link, .mobile-link");
const sections = document.querySelectorAll("main section[id]");
const metricValues = document.querySelectorAll("[data-count]");
const modalOpeners = document.querySelectorAll("[data-modal-open]");
const modalBackdrops = document.querySelectorAll(".modal-backdrop");
const mobileViewport = window.matchMedia("(max-width: 768px)");

let lastFocusedElement = null;
let metricsAnimated = false;

function closeMobileMenu() {
  if (!menuToggle || !mobilePanel) return;

  menuToggle.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  mobilePanel.hidden = true;
}

function setActiveNav(id) {
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.scrollTarget === id);
  });
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;

  closeMobileMenu();
  setActiveNav(id);
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function animateCount(element, endValue) {
  const duration = 950;
  const startTime = performance.now();

  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = `${Math.round(endValue * eased)}%`;

    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

function startMetricsAnimation() {
  if (metricsAnimated) return;
  metricsAnimated = true;

  metricValues.forEach((element) => {
    animateCount(element, Number(element.dataset.count || 0));
  });
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;

  lastFocusedElement = document.activeElement;
  modal.hidden = false;
  document.body.classList.add("modal-open");

  const closeButton = modal.querySelector("[data-modal-close]");
  if (closeButton) closeButton.focus();
}

function closeModal(modal) {
  if (!modal) return;

  const iframe = modal.querySelector("iframe");
  if (iframe) {
    iframe.src = iframe.src;
  }

  modal.hidden = true;
  document.body.classList.remove("modal-open");

  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

if (menuToggle && mobilePanel) {
  menuToggle.addEventListener("click", () => {
    if (!mobileViewport.matches) {
      closeMobileMenu();
      return;
    }

    const willOpen = mobilePanel.hidden;
    mobilePanel.hidden = !willOpen;
    menuToggle.classList.toggle("open", willOpen);
    menuToggle.setAttribute("aria-expanded", String(willOpen));
    menuToggle.setAttribute("aria-label", willOpen ? "Fechar menu" : "Abrir menu");
  });

  mobileViewport.addEventListener("change", (event) => {
    if (!event.matches) {
      closeMobileMenu();
    }
  });
}

scrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    scrollToSection(button.dataset.scrollTarget);
  });
});

modalOpeners.forEach((button) => {
  button.addEventListener("click", () => {
    openModal(button.dataset.modalOpen);
  });
});

modalBackdrops.forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest("[data-modal-close]")) {
      closeModal(modal);
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const openModalElement = document.querySelector(".modal-backdrop:not([hidden])");
    if (openModalElement) {
      closeModal(openModalElement);
    } else {
      closeMobileMenu();
    }
  }
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visible) {
      setActiveNav(visible.target.id);
    }
  },
  {
    rootMargin: "-25% 0px -55% 0px",
    threshold: [0.1, 0.25, 0.5],
  },
);

sections.forEach((section) => {
  sectionObserver.observe(section);
});

const metricsObserver = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      startMetricsAnimation();
      metricsObserver.disconnect();
    }
  },
  { threshold: 0.25 },
);

const impactSection = document.getElementById("impacto");
if (impactSection) {
  metricsObserver.observe(impactSection);
} else {
  startMetricsAnimation();
}
