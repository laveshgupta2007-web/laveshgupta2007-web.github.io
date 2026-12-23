
const grid = document.getElementById("certificate-grid");
const searchInput = document.getElementById("certificate-search");
const filtersContainer = document.getElementById("category-filters");

const totalCount = document.getElementById("total-count");
const categoryCount = document.getElementById("category-count");
const collectionCount = document.getElementById("collection-count");

let certificates = [];
let activeCategory = "All";

// Prevent certificate information from being interpreted as HTML.
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// Load certificate information from JSON.
async function loadCertificates() {
  try {
    const response = await fetch("../data/certificates.json");

    if (!response.ok) {
      throw new Error("Could not load certificates.json");
    }

    certificates = await response.json();

    if (!Array.isArray(certificates)) {
      throw new Error("Certificate data must be an array.");
    }

    totalCount.textContent = certificates.length;

    const categories = [
      ...new Set(certificates.map(cert => cert.category))
    ];

    categoryCount.textContent = categories.length;

    createFilters(categories);
    renderCertificates();

  } catch (error) {
    console.error(error);

    grid.innerHTML = `
      <div class="empty-state">
        <h3>Archive unavailable.</h3>
        <p>
          Could not load the certificate collection.
          Check your JSON file and Live Server.
        </p>
      </div>
    `;
  }
}

// Create category filter buttons.
function createFilters(categories) {
  filtersContainer.innerHTML = "";

  const allCategories = ["All", ...categories];

  allCategories.forEach(category => {
    const button = document.createElement("button");

    button.className =
      category === "All" ? "filter-btn active" : "filter-btn";

    button.dataset.category = category;
    button.textContent = category;

    button.addEventListener("click", () => {
      activeCategory = category;

      document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.toggle(
          "active",
          btn.dataset.category === category
        );
      });

      renderCertificates();
    });

    filtersContainer.appendChild(button);
  });
}

// Generate the certificate cards.
function renderCertificates() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  const filteredCertificates = certificates.filter(cert => {
    const matchesCategory =
      activeCategory === "All" ||
      cert.category === activeCategory;

    const searchableText = [
      cert.title,
      cert.issuer,
      cert.category,
      cert.description
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  collectionCount.textContent =
    `${String(filteredCertificates.length).padStart(2, "0")} RECORDS`;

  if (filteredCertificates.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>Nothing found.</h3>
        <p>
          No certificates match your search.
          Try another keyword or category.
        </p>
      </div>
    `;

    return;
  }

  grid.innerHTML = filteredCertificates.map((cert, index) => {

    const title = escapeHTML(cert.title);
    const issuer = escapeHTML(cert.issuer);
    const date = escapeHTML(cert.date);
    const category = escapeHTML(cert.category);
    const symbol = escapeHTML(cert.symbol || "✧");
    const file = escapeHTML(cert.file);
    const glow = escapeHTML(
      cert.glow || "rgba(193, 151, 91, 0.20)"
    );

    return `
      <a
        class="certificate-card"
        href="${file}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="View ${title} certificate"
        style="--card-glow: ${glow}; animation-delay: ${index * 0.08}s;"
      >

        <div class="card-top">
          <span class="card-number">
            NO. ${String(cert.id).padStart(3, "0")}
          </span>

          <span class="card-symbol">${symbol}</span>
        </div>

        <div class="card-middle">
          <span class="card-category">${category}</span>

          <h3 class="card-title">${title}</h3>

          <p class="card-issuer">${issuer}</p>
        </div>

        <div class="card-bottom">
          <span class="card-date">${date}</span>

          <span class="card-action">
            VIEW CERTIFICATE ↗
          </span>
        </div>

      </a>
    `;
  }).join("");
}

// Search certificates as the visitor types.
searchInput.addEventListener("input", renderCertificates);

// Start the gallery.
loadCertificates();
