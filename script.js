const navigation = document.querySelector(".side-nav");
const navLinks = [...navigation.querySelectorAll("a")];
const sections = navLinks.map(link => document.querySelector(link.hash));
const activeNumber = navigation.querySelector(".side-current");
const backTop = document.querySelector(".back-top");
const header = document.querySelector(".topbar");
let activeIndex = -1;
let scrollFrame = 0;

function updateNavigation() {
  scrollFrame = 0;
  const readingLine = header.offsetHeight + Math.min(180, window.innerHeight * .2);
  let currentIndex = sections.findLastIndex(section => section.getBoundingClientRect().top <= readingLine);
  currentIndex = Math.max(0, currentIndex);
  if (document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 2) {
    currentIndex = sections.length - 1;
  }
  if (currentIndex !== activeIndex) {
    navLinks[activeIndex]?.removeAttribute("aria-current");
    navLinks[currentIndex].setAttribute("aria-current", "location");
    activeNumber.textContent = String(currentIndex + 1).padStart(2, "0");
    activeIndex = currentIndex;
  }
  backTop.hidden = window.scrollY < 240;
}

function scheduleNavigation() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavigation);
}

window.addEventListener("scroll", scheduleNavigation, { passive: true });
window.addEventListener("resize", scheduleNavigation);
window.addEventListener("pageshow", scheduleNavigation);
updateNavigation();

for (const slot of document.querySelectorAll("[data-video-id]")) {
  const id = slot.dataset.videoId.trim();
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) continue;
  const video = document.createElement("iframe");
  video.title = slot.dataset.videoTitle || slot.parentElement.querySelector("figcaption span")?.textContent || "대표 영상";
  video.src = `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`;
  video.loading = "lazy";
  video.allow = "encrypted-media; picture-in-picture; fullscreen";
  video.allowFullscreen = true;
  video.referrerPolicy = "strict-origin-when-cross-origin";
  slot.replaceChildren(video);
}

for (const slot of document.querySelectorAll("[data-image-src]")) {
  if (!slot.dataset.imageSrc.trim()) continue;
  const image = document.createElement("img");
  image.alt = slot.matches("button") ? "" : slot.dataset.imageAlt;
  image.loading = "lazy";
  const placeholder = slot.querySelector("span");
  image.hidden = true;
  image.addEventListener("load", () => {
    placeholder.hidden = true;
    image.hidden = false;
  }, { once: true });
  image.src = slot.dataset.imageSrc;
  slot.append(image);
}

const lightbox = document.querySelector(".lightbox");
const lightboxTitle = document.querySelector("#lightbox-title");
const lightboxImage = lightbox.querySelector("img");
const lightboxPlaceholder = lightbox.querySelector(".lightbox-empty");
const lightboxNumber = lightboxPlaceholder.querySelector("span");

lightboxImage.addEventListener("error", () => {
  lightboxImage.hidden = true;
  lightboxPlaceholder.hidden = false;
});

for (const slot of document.querySelectorAll(".archive-slot")) {
  slot.addEventListener("click", () => {
    const title = slot.nextElementSibling.firstElementChild.textContent;
    const source = slot.dataset.imageSrc.trim();
    lightboxTitle.textContent = title;
    lightboxNumber.textContent = slot.querySelector("span").textContent;
    lightboxImage.hidden = !source;
    lightboxPlaceholder.hidden = Boolean(source);
    if (source) {
      lightboxImage.alt = slot.dataset.imageAlt || title;
      lightboxImage.src = source;
    }
    lightbox.showModal();
  });
}

lightbox.addEventListener("click", event => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener("close", () => {
  lightboxImage.removeAttribute("src");
});
