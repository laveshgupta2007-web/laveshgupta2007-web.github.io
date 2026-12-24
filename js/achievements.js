
document.addEventListener("DOMContentLoaded", () => {

  // Current year
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }


  // Mobile navigation
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("mobile-open");

      const isOpen = navLinks.classList.contains("mobile-open");

      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("mobile-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }


  // Smooth reveal animations
  const revealElements = document.querySelectorAll(
    ".section-heading, .featured-card, .event-card, .journey-item, .closing-section"
  );

  const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }

    });

  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {
    element.classList.add("reveal-ready");
    observer.observe(element);
  });

});
