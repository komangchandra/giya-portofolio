const filterBar = document.querySelector(".filters");
const filterButtons = [...filterBar.querySelectorAll("button")];
const collections = [...document.querySelectorAll(".collection")];
const filterStatus = document.querySelector("#filter-status");

filterBar.hidden = false;
filterBar.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button || button.getAttribute("aria-pressed") === "true") return;

  const selected = button.dataset.filter;
  for (const filterButton of filterButtons) {
    filterButton.setAttribute("aria-pressed", String(filterButton === button));
  }

  let total = 0;
  for (const collection of collections) {
    collection.hidden = selected !== "all" && collection.dataset.category !== selected;
    if (!collection.hidden) total += collection.querySelectorAll(".photo").length;
  }
  filterStatus.textContent = `${button.textContent.trim()}. ${total} photos shown.`;
});

const viewer = document.querySelector(".lightbox");

if (typeof viewer.showModal === "function") {
  const imageArea = viewer.querySelector(".lightbox-image");
  const categoryLabel = viewer.querySelector(".lightbox-category");
  const countLabel = viewer.querySelector(".lightbox-count");
  const previousButton = viewer.querySelector(".previous-photo");
  const nextButton = viewer.querySelector(".next-photo");
  const closeButton = viewer.querySelector(".close-photo");
  const image = new Image();
  let photos = [];
  let current = 0;
  let opener;

  imageArea.append(image);

  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    image.alt = photo.querySelector("img").alt;
    image.src = photo.href;
    countLabel.textContent = `${current + 1} / ${photos.length}`;
  }

  document.querySelector("#work").addEventListener("click", (event) => {
    const photo = event.target.closest(".photo");
    if (!photo || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    opener = photo;
    const collection = photo.closest(".collection");
    photos = [...collection.querySelectorAll(".photo")];
    categoryLabel.textContent = collection.querySelector("h3").textContent;
    showPhoto(photos.indexOf(photo));
    viewer.showModal();
  });

  previousButton.addEventListener("click", () => showPhoto(current - 1));
  nextButton.addEventListener("click", () => showPhoto(current + 1));
  closeButton.addEventListener("click", () => viewer.close());

  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPhoto(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(current + 1);
    }
  });

  viewer.addEventListener("click", (event) => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      viewer.close();
    }
  });

  viewer.addEventListener("close", () => {
    image.removeAttribute("src");
    opener?.focus({ preventScroll: true });
  });
}
