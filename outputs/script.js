const topbar = document.querySelector("[data-elevate]");
const menuToggle = document.querySelector(".menu-toggle");
const scenarioButtons = document.querySelectorAll(".scenario");
const actionTitle = document.querySelector("#actionTitle");
const actionMeta = document.querySelector("#actionMeta");
const devicePrompt = document.querySelector("#devicePrompt");
const form = document.querySelector(".contact-form");
const formNote = document.querySelector(".form-note");
const canvas = document.querySelector("#heroField");
const context = canvas.getContext("2d");
const revealItems = document.querySelectorAll(".reveal");
const tickerTrack = document.querySelector(".ticker-track");
const imageModal = document.querySelector("#imageModal");
const modalImage = imageModal.querySelector("img");
const modalClose = imageModal.querySelector(".modal-close");
const mobileSlider = document.querySelector(".mobile-slider");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let nodes = [];
let width = 0;
let height = 0;
let animationFrame;

function elevateTopbar() {
  topbar.classList.toggle("is-elevated", window.scrollY > 12);
}

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.offsetWidth;
  height = canvas.offsetHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const nodeCount = Math.max(42, Math.round(width / 22));
  nodes = Array.from({ length: nodeCount }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.34,
    vy: (Math.random() - 0.5) * 0.34,
    radius: index % 7 === 0 ? 2.4 : 1.35,
    phase: Math.random() * Math.PI * 2
  }));
}

function drawField(time = 0) {
  context.clearRect(0, 0, width, height);
  context.globalCompositeOperation = "lighter";

  nodes.forEach((node, index) => {
    if (!prefersReducedMotion) {
      node.x += node.vx;
      node.y += node.vy;

      if (node.x < -20) node.x = width + 20;
      if (node.x > width + 20) node.x = -20;
      if (node.y < -20) node.y = height + 20;
      if (node.y > height + 20) node.y = -20;
    }

    for (let nextIndex = index + 1; nextIndex < nodes.length; nextIndex += 1) {
      const next = nodes[nextIndex];
      const dx = node.x - next.x;
      const dy = node.y - next.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 150) {
        const alpha = (1 - distance / 150) * 0.19;
        context.strokeStyle = `rgba(45, 212, 191, ${alpha})`;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(node.x, node.y);
        context.lineTo(next.x, next.y);
        context.stroke();
      }
    }

    const glow = Math.sin(time / 900 + node.phase) * 0.35 + 0.65;
    context.fillStyle = index % 7 === 0
      ? `rgba(247, 185, 85, ${0.45 * glow})`
      : `rgba(45, 212, 191, ${0.48 * glow})`;
    context.beginPath();
    context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    context.fill();
  });

  context.globalCompositeOperation = "source-over";

  if (!prefersReducedMotion) {
    animationFrame = requestAnimationFrame(drawField);
  }
}

function updateScenario(button) {
  scenarioButtons.forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  actionTitle.textContent = button.dataset.title;
  actionMeta.textContent = button.dataset.meta;
  devicePrompt.textContent = button.dataset.prompt;
  if (window.innerWidth < 981) return;
  document.querySelector(".approval-console").animate(
    [
      { filter: "brightness(1.22)", transform: "perspective(1200px) rotateY(-5deg) rotateX(3deg) translateY(-3px)" },
      { filter: "brightness(1)", transform: "perspective(1200px) rotateY(-5deg) rotateX(3deg) translateY(0)" }
    ],
    { duration: 420, easing: "ease-out" }
  );
}

function initializeReveal() {
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  revealItems.forEach((item) => observer.observe(item));
}

function initializeTicker() {
  if (!tickerTrack) return;
  tickerTrack.innerHTML += tickerTrack.innerHTML;
}

function initializeConsoleTilt() {
  const consoleCard = document.querySelector(".approval-console");
  if (!consoleCard || prefersReducedMotion) return;

  consoleCard.addEventListener("pointermove", (event) => {
    if (window.innerWidth < 981) return;
    const rect = consoleCard.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    consoleCard.style.transform = `perspective(1200px) rotateY(${x * 7 - 5}deg) rotateX(${3 - y * 6}deg)`;
  });

  consoleCard.addEventListener("pointerleave", () => {
    consoleCard.style.transform = "perspective(1200px) rotateY(-5deg) rotateX(3deg)";
  });
}

function openImageModal(src, alt) {
  modalImage.src = src;
  modalImage.alt = alt || "Image preview";
  imageModal.classList.add("is-open");
  imageModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modalClose.focus();
}

function closeImageModal() {
  imageModal.classList.remove("is-open");
  imageModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  modalImage.src = "";
}

window.openImageModal = openImageModal;
window.closeImageModal = closeImageModal;

function initializeImageModal() {
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-modal-image]");
    if (!trigger) return;

    const img = trigger.querySelector("img");
    openImageModal(trigger.dataset.modalImage, img?.alt);
  });

  modalClose.addEventListener("click", closeImageModal);
  imageModal.addEventListener("click", (event) => {
    if (event.target === imageModal) closeImageModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && imageModal.classList.contains("is-open")) {
      closeImageModal();
    }
  });
}

function initializeMobileSlider() {
  if (!mobileSlider) return;

  const track = mobileSlider.querySelector(".mobile-slider-track");
  const slides = Array.from(mobileSlider.querySelectorAll(".mobile-slide"));
  const prev = mobileSlider.querySelector(".slider-prev");
  const next = mobileSlider.querySelector(".slider-next");
  const dots = mobileSlider.querySelector(".slider-dots");
  let index = 0;

  slides.forEach((_, slideIndex) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show mobile screen ${slideIndex + 1}`);
    dot.addEventListener("click", () => updateSlider(slideIndex));
    dots.appendChild(dot);
  });

  const dotButtons = Array.from(dots.querySelectorAll("button"));

  function visibleCount() {
    if (window.innerWidth < 621) return 1;
    if (window.innerWidth < 981) return 2;
    return 3;
  }

  function updateSlider(nextIndex) {
    const maxIndex = Math.max(0, slides.length - visibleCount());
    index = Math.min(Math.max(nextIndex, 0), maxIndex);
    const viewport = mobileSlider.querySelector(".mobile-slider-viewport");
    const slideWidth = slides[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
    const visibleWidth = visibleCount() * slideWidth + (visibleCount() - 1) * gap;
    const centerOffset = Math.max(0, (viewport.getBoundingClientRect().width - visibleWidth) / 2);
    track.style.transform = `translateX(${centerOffset - index * (slideWidth + gap)}px)`;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("active", slideIndex >= index && slideIndex < index + visibleCount());
    });

    dotButtons.forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === index);
    });

    prev.disabled = index === 0;
    next.disabled = index === maxIndex;
  }

  prev.addEventListener("click", () => updateSlider(index - 1));
  next.addEventListener("click", () => updateSlider(index + 1));
  window.addEventListener("resize", () => updateSlider(index));
  updateSlider(0);
}

function initializeInteractions() {
  elevateTopbar();
  initializeTicker();
  initializeReveal();
  initializeConsoleTilt();
  initializeImageModal();
  initializeMobileSlider();
  resizeCanvas();
  drawField();

  window.addEventListener("scroll", elevateTopbar, { passive: true });
  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    drawField();
  });

  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    topbar.classList.toggle("nav-open", !expanded);
  });

  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
      topbar.classList.remove("nav-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  scenarioButtons.forEach((button) => {
    button.addEventListener("click", () => updateScenario(button));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formNote.textContent = "Thanks. This static prototype captured the request locally.";
    form.reset();
  });
}

initializeInteractions();
