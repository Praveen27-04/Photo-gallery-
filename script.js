
const images = [
  {
    title: "Mountain Dreams",
    category: "nature",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000"
  },
  {
    title: "Ocean Waves",
    category: "nature",
    url: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=1000"
  },
  {
    title: "Forest Escape",
    category: "nature",
    url: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000"
  },
  {
    title: "City Lights",
    category: "city",
    url: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1000"
  },
  {
    title: "Urban Architecture",
    category: "city",
    url: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1000"
  },
  {
    title: "Night Streets",
    category: "city",
    url: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1000"
  },
  {
    title: "Digital World",
    category: "technology",
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000"
  },
  {
    title: "Creative Workspace",
    category: "technology",
    url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1000"
  },
  {
    title: "Future Innovation",
    category: "technology",
    url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1000"
  }
];

const $ = id => document.getElementById(id);

const grid = $("galleryGrid");
const lightbox = $("lightbox");

let activeFilter = "all";
let searchText = "";
let sortMode = "default";
let currentIndex = 0;

let favorites = new Set(
  JSON.parse(localStorage.getItem("pixoraFavorites") || "[]")
);

function getVisibleImages() {
  let result = images.filter(image => {
    const matchesFilter =
      activeFilter === "all" ||
      image.category === activeFilter ||
      (activeFilter === "favorites" && favorites.has(image.title));

    const matchesSearch =
      image.title.toLowerCase().includes(searchText.toLowerCase()) ||
      image.category.toLowerCase().includes(searchText.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  if (sortMode === "az") {
    result.sort((a, b) => a.title.localeCompare(b.title));
  }

  if (sortMode === "za") {
    result.sort((a, b) => b.title.localeCompare(a.title));
  }

  return result;
}

function saveFavorites() {
  localStorage.setItem(
    "pixoraFavorites",
    JSON.stringify([...favorites])
  );
}

function updateStats() {
  $("totalCount").textContent = images.length;
  $("favoriteCount").textContent = favorites.size;
}

function renderGallery() {
  const visible = getVisibleImages();

  grid.innerHTML = "";

  $("emptyMessage").hidden = visible.length !== 0;

  visible.forEach((image, index) => {
    const card = document.createElement("article");
    card.className = "photo-card";

    const img = document.createElement("img");
    img.src = image.url;
    img.alt = image.title;
    img.loading = "lazy";

    const info = document.createElement("div");
    info.className = "photo-info";

    const details = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = image.title;

    const category = document.createElement("p");
    category.textContent = image.category;

    details.append(title, category);

    const favorite = document.createElement("button");
    favorite.className = "favorite";

    favorite.textContent = favorites.has(image.title) ? "♥" : "♡";
    favorite.classList.toggle(
      "selected",
      favorites.has(image.title)
    );

    favorite.setAttribute(
      "aria-label",
      "Toggle favorite for " + image.title
    );

    favorite.onclick = () => {
      if (favorites.has(image.title)) {
        favorites.delete(image.title);
      } else {
        favorites.add(image.title);
      }

      saveFavorites();
      updateStats();
      renderGallery();
    };

    img.onclick = () => openLightbox(index);

    info.append(details, favorite);
    card.append(img, info);
    grid.appendChild(card);
  });

  updateStats();
}

function openLightbox(index) {
  currentIndex = index;
  lightbox.classList.add("show");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  updateLightbox();
}

function closeLightbox() {
  lightbox.classList.remove("show");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function updateLightbox() {
  const visible = getVisibleImages();

  if (!visible.length) return;

  const image = visible[currentIndex];

  $("previewImage").src = image.url;
  $("previewImage").alt = image.title;
  $("previewTitle").textContent = image.title;
  $("previewCategory").textContent =
    image.category.toUpperCase();

  $("previewCounter").textContent =
    `${currentIndex + 1} / ${visible.length}`;
}

function changeImage(direction) {
  const visible = getVisibleImages();

  if (!visible.length) return;

  currentIndex =
    (currentIndex + direction + visible.length) %
    visible.length;

  updateLightbox();
}

// Category filters

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active")
      ?.classList.remove("active");

    button.classList.add("active");

    activeFilter = button.dataset.filter;

    renderGallery();
  });
});

// Search

$("searchInput").addEventListener("input", event => {
  searchText = event.target.value;
  renderGallery();
});

// Sorting

$("sortSelect").addEventListener("change", event => {
  sortMode = event.target.value;
  renderGallery();
});

// Lightbox controls

$("closeBtn").onclick = closeLightbox;
$("prevBtn").onclick = () => changeImage(-1);
$("nextBtn").onclick = () => changeImage(1);

lightbox.addEventListener("click", event => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

// Keyboard controls

document.addEventListener("keydown", event => {
  if (!lightbox.classList.contains("show")) return;

  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") changeImage(-1);
  if (event.key === "ArrowRight") changeImage(1);
});

// Theme switch

$("themeBtn").onclick = () => {
  document.body.classList.toggle("light");

  $("themeBtn").textContent =
    document.body.classList.contains("light") ? "☾" : "☀";
};

// Initial setup

renderGallery();
