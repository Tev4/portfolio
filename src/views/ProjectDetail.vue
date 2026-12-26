<script setup lang="ts">
import NavBar from "@/components/NavBar.vue";
import { useRoute, useRouter } from "vue-router";
import { projects } from "../projects";
import {
  ref,
  computed,
  watch,
  onMounted,
  onUnmounted,
  nextTick,
  useTemplateRef,
} from "vue";
import { BCarousel, BCarouselSlide } from "bootstrap-vue-next";
import { useLanguage } from "@/composables/useLanguage";

const route = useRoute();
const router = useRouter();
const project = projects.find((p) => p.id === route.params.id);

const { language } = useLanguage();
const goHome = () =>
  router.push({ name: "Home", params: { lang: language.value } });

const imageModules = import.meta.glob("/src/assets/project_images/*/*.webp", {
  eager: false, // Lazy load
  import: "default",
});

const images = ref<string[]>([]);
const loadedImagesCache = ref<{ [key: string]: string[] }>({}); // Cache to store loaded images
const myCarousel = useTemplateRef("project_carousel");
const activeSlide = ref(0);
const titleElement = ref<HTMLElement | null>(null);
const subtitleElement = ref<HTMLElement | null>(null);
const subtitleWrapped = ref(false);
let headerObserver: ResizeObserver | undefined;
const carouselBackground = ref("");
const backgroundCache = new Map<string, string>();

// Sample the dominant edge color of an image, darkened slightly so the
// carousel background blends with it while remaining subtly distinct.
const sampleBackground = (url: string): Promise<string> =>
  new Promise((resolve) => {
    const cached = backgroundCache.get(url);
    if (cached) return resolve(cached);

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve("");
        ctx.drawImage(image, 0, 0, 32, 32);
        const { data } = ctx.getImageData(0, 0, 32, 32);

        const buckets = new Map<
          string,
          { count: number; r: number; g: number; b: number }
        >();
        const add = (x: number, y: number) => {
          const idx = (y * 32 + x) * 4;
          const r = data[idx],
            g = data[idx + 1],
            b = data[idx + 2];
          const key = `${r >> 4},${g >> 4},${b >> 4}`;
          const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
          bucket.count++;
          bucket.r += r;
          bucket.g += g;
          bucket.b += b;
          buckets.set(key, bucket);
        };
        for (let i = 0; i < 32; i++) {
          add(i, 0);
          add(i, 31);
          add(0, i);
          add(31, i);
        }

        let best = { count: 0, r: 0, g: 0, b: 0 };
        for (const bucket of buckets.values()) {
          if (bucket.count > best.count) best = bucket;
        }
        if (!best.count) return resolve("");

        // Don't let very dark images produce a near-black frame: keep the
        // sampled color at least as light as the dark theme's surface.
        const floor = [43, 48, 53];
        const channel = (sum: number, min: number) =>
          Math.max(min, Math.round((sum / best.count) * 0.88));
        const color = `rgb(${channel(best.r, floor[0])}, ${channel(best.g, floor[1])}, ${channel(best.b, floor[2])})`;
        backgroundCache.set(url, color);
        resolve(color);
      } catch {
        resolve(""); // fall back to the theme background
      }
    };
    image.onerror = () => resolve("");
    image.src = url;
  });

watch([activeSlide, images], async ([index]) => {
  const src = images.value[index];
  if (!src) return;
  const color = await sampleBackground(src);
  if (activeSlide.value === index && color) carouselBackground.value = color;
});

// Short note for the currently displayed image (keyed by 1-based image number)
const currentNote = computed(() => {
  const note = project?.imageNotes?.[activeSlide.value + 1];
  if (!note) return "";
  const text =
    typeof note === "string"
      ? note
      : language.value === "fr"
        ? note.fr
        : note.en;
  // allow both real newlines and literal "\n" sequences in notes
  return text.replace(/\\n/g, "\n");
});

// Description with "\n" line breaks
const aboutDescription = computed(() => {
  const text = project
    ? language.value === "fr"
      ? project.description_fr
      : project.description_en
    : "";
  return text.replace(/\\n/g, "\n");
});

// Details for things that can't be conveyed by screenshots
const backendDetails = computed(() =>
  (project?.otherDetails ?? []).map((detail) => {
    const text =
      language.value === "fr" ? detail.fr : detail.en;
    return text.replace(/\\n/g, "\n");
  }),
);

const loadProjectImages = async (project: string) => {
  // If images are already loaded for this project, use the cached version
  if (loadedImagesCache.value[project]) {
    images.value = loadedImagesCache.value[project];
    return; // Skip reloading images if they're already in cache
  }

  const prefix = `/src/assets/project_images/${project}/`;

  // Filter image paths matching the current project
  const filteredEntries = Object.entries(imageModules).filter(([path]) =>
    path.startsWith(prefix),
  );

  // Sort by filename number (assumes filename ends with something like '1.png')
  filteredEntries.sort(([pathA], [pathB]) => {
    const getNumber = (path: string) => {
      // Extract the number from the filename, e.g. '.../3.png' -> 3
      const match = path.match(/(\d+)\.webp$/);
      return match ? parseInt(match[1], 10) : 0;
    };
    return getNumber(pathA) - getNumber(pathB);
  });

  // Dynamically import each filtered image and collect their URLs
  const loadedImages = await Promise.all(
    filteredEntries.map(async ([, importer]) => {
      const module = await importer();
      return module as string;
    }),
  );

  images.value = loadedImages;
  loadedImagesCache.value[project] = loadedImages; // Cache the images for future use
};

// Hide the colon after the title when the subtitle wraps onto its own line.
const checkSubtitleLayout = () => {
  const title = titleElement.value;
  const subtitle = subtitleElement.value;
  if (!title || !subtitle) {
    subtitleWrapped.value = false;
    return;
  }
  subtitleWrapped.value =
    subtitle.getBoundingClientRect().top > title.getBoundingClientRect().bottom;
};

watch(language, () => nextTick(checkSubtitleLayout));

// Bind to the image itself so the clickable area is always the image's real
// size, whatever its aspect ratio or max-height constraint happens to be.
const openImageOnClick = (event: MouseEvent) => {
  const img = (event.target as HTMLElement | null)?.closest("img");
  if (img?.src) window.open(img.src, "_blank", "noopener,noreferrer");
};

onMounted(() => {
  if (project) {
    loadProjectImages(project.id);
  }
  const carouselEl = myCarousel.value?.$el;
  if (carouselEl) {
    carouselEl.addEventListener("click", openImageOnClick);
    carouselEl.addEventListener("dragstart", (event) => event.preventDefault());
  }
  nextTick(() => {
    checkSubtitleLayout();
    const headerContent = document.querySelector<HTMLElement>(".header-content");
    if (headerContent) {
      headerObserver = new ResizeObserver(checkSubtitleLayout);
      headerObserver.observe(headerContent);
    }
  });
});

onUnmounted(() => headerObserver?.disconnect());
</script>

<template>
  <header>
    <NavBar></NavBar>
    <!-- outside the content fade so the mobile navbar back button appears immediately -->
    <BButton
      v-if="project"
      variant="link"
      type="button"
      class="back-button navbar-back-button"
      :aria-label="language == 'fr' ? 'Retour' : 'Back'"
      @click="goHome"
      @dragstart.prevent
    >
      <i class="bi bi-arrow-left"></i>
    </BButton>
  </header>

  <main>
    <transition name="fade" appear>
      <BContainer v-if="project" fluid class="detail-page">
        <div class="detail-header">
          <BButton
            variant="link"
            type="button"
            class="back-button"
            :aria-label="language == 'fr' ? 'Retour' : 'Back'"
            @click="goHome"
          >
            <i class="bi bi-arrow-left"></i>
          </BButton>
          <div class="header-content">
            <div class="d-flex align-items-baseline flex-wrap gap-2">
              <h2 ref="titleElement" class="mb-0">
                {{ project.title }}{{ subtitleWrapped ? "" : ":" }}
              </h2>
              <h4
                ref="subtitleElement"
                class="mb-0 project_subtitle"
                v-if="project.subtitle_fr"
              >
                {{
                  language == "fr" ? project.subtitle_fr : project.subtitle_en
                }}
              </h4>
            </div>
            <div class="d-flex flex-wrap gap-2 mt-2">
              <BBadge
                class="tech-badge"
                v-for="tech in project.techStack"
                :key="tech"
                pill
              >
                {{ tech }}
              </BBadge>
            </div>
          </div>
        </div>

        <BRow class="g-4 detail-body">
          <BCol lg="9" class="carousel-column">
            <div
              class="carousel-wrapper position-relative"
              :style="
                carouselBackground
                  ? { backgroundColor: carouselBackground }
                  : undefined
              "
            >
              <BCarousel
                v-model="activeSlide"
                ref="project_carousel"
                class="detail_carousel"
                controls
                no-animation
                no-touch
                background="transparent"
              >
          <BCarouselSlide
            v-for="(image, index) in images"
            :key="index"
            :img-src="image"
            :img-alt="
              language == 'fr'
                ? `Image ${index + 1} pour le projet: ${project.title}`
                : `Image ${index + 1} for project: ${project.title}`
            "
          />
              </BCarousel>
            </div>
            <p class="image-note" :class="{ 'has-note': !!currentNote }">
              <template v-if="currentNote">
                {{ currentNote }}
              </template>
            </p>
            <div class="carousel-dots" v-if="images.length > 1">
              <button
                v-for="(_, index) in images"
                :key="index"
                type="button"
                :class="{ active: activeSlide === index }"
                :aria-label="`Image ${index + 1}`"
                @click="activeSlide = index"
              />
            </div>
          </BCol>
          <BCol lg="3">
            <aside class="about-column">
              <h5 class="about-heading">
                {{
                  language == "fr" ? "À PROPOS DU PROJET" : "ABOUT THIS PROJECT"
                }}
              </h5>
              <p class="about-description">
                {{ aboutDescription }}
              </p>
              <div class="about-links">
                <a
                  v-if="project.githubLink"
                  :href="project.githubLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="icon-link-button"
                  :aria-label="
                    language == 'fr' ? 'Dépôt GitHub' : 'Github Repository'
                  "
                  draggable="false"
                  @dragstart.prevent
                >
                  <i class="bi bi-github"></i>
                </a>
                <a
                  v-if="project.itchioLink"
                  :href="project.itchioLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="icon-link-button"
                  :aria-label="
                    language == 'fr' ? 'Voir sur Itch.io' : 'See on Itch.io'
                  "
                  draggable="false"
                  @dragstart.prevent
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="18"
                    width="18"
                    fill="#212529"
                    viewBox="0 0 245.371 220.736"
                  >
              <path
                d="M31.99 1.365C21.287 7.72.2 31.945 0 38.298v10.516C0 62.144 12.46 73.86 23.773 73.86c13.584 0 24.902-11.258 24.903-24.62 0 13.362 10.93 24.62 24.515 24.62 13.586 0 24.165-11.258 24.165-24.62 0 13.362 11.622 24.62 25.207 24.62h.246c13.586 0 25.208-11.258 25.208-24.62 0 13.362 10.58 24.62 24.164 24.62 13.585 0 24.515-11.258 24.515-24.62 0 13.362 11.32 24.62 24.903 24.62 11.313 0 23.773-11.714 23.773-25.046V38.298c-.2-6.354-21.287-30.58-31.988-36.933C180.118.197 157.056-.005 122.685 0c-34.37.003-81.228.54-90.697 1.365zm65.194 66.217a28.025 28.025 0 0 1-4.78 6.155c-5.128 5.014-12.157 8.122-19.906 8.122a28.482 28.482 0 0 1-19.948-8.126c-1.858-1.82-3.27-3.766-4.563-6.032l-.006.004c-1.292 2.27-3.092 4.215-4.954 6.037a28.5 28.5 0 0 1-19.948 8.12c-.934 0-1.906-.258-2.692-.528-1.092 11.372-1.553 22.24-1.716 30.164l-.002.045c-.02 4.024-.04 7.333-.06 11.93.21 23.86-2.363 77.334 10.52 90.473 19.964 4.655 56.7 6.775 93.555 6.788h.006c36.854-.013 73.59-2.133 93.554-6.788 12.883-13.14 10.31-66.614 10.52-90.474-.022-4.596-.04-7.905-.06-11.93l-.003-.045c-.162-7.926-.623-18.793-1.715-30.165-.786.27-1.757.528-2.692.528a28.5 28.5 0 0 1-19.948-8.12c-1.862-1.822-3.662-3.766-4.955-6.037l-.006-.004c-1.294 2.266-2.705 4.213-4.563 6.032a28.48 28.48 0 0 1-19.947 8.125c-7.748 0-14.778-3.11-19.906-8.123a28.025 28.025 0 0 1-4.78-6.155 27.99 27.99 0 0 1-4.736 6.155 28.49 28.49 0 0 1-19.95 8.124c-.27 0-.54-.012-.81-.02h-.007c-.27.008-.54.02-.813.02a28.49 28.49 0 0 1-19.95-8.123 27.992 27.992 0 0 1-4.736-6.155zm-20.486 26.49l-.002.01h.015c8.113.017 15.32 0 24.25 9.746 7.028-.737 14.372-1.105 21.722-1.094h.006c7.35-.01 14.694.357 21.723 1.094 8.93-9.747 16.137-9.73 24.25-9.746h.014l-.002-.01c3.833 0 19.166 0 29.85 30.007L210 165.244c8.504 30.624-2.723 31.373-16.727 31.4-20.768-.773-32.267-15.855-32.267-30.935-11.496 1.884-24.907 2.826-38.318 2.827h-.006c-13.412 0-26.823-.943-38.318-2.827 0 15.08-11.5 30.162-32.267 30.935-14.004-.027-25.23-.775-16.726-31.4L46.85 124.08C57.534 94.073 72.867 94.073 76.7 94.073zm45.985 23.582v.006c-.02.02-21.863 20.08-25.79 27.215l14.304-.573v12.474c0 .584 5.74.346 11.486.08h.006c5.744.266 11.485.504 11.485-.08v-12.474l14.304.573c-3.928-7.135-25.79-27.215-25.79-27.215v-.006l-.003.002z"
              />
            </svg>
                </a>
                <a
                  v-if="project.directLink"
                  :href="project.directLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="icon-link-button"
                  :aria-label="language == 'fr' ? 'Lien direct' : 'Direct link'"
                  draggable="false"
                  @dragstart.prevent
                >
                  <i class="bi bi-box-arrow-up-right"></i>
                </a>
              </div>
              <div v-if="backendDetails.length" class="extra-details">
                <h5 class="about-heading">
                  {{
                    language == "fr" ? "TRAVAIL BACKEND" : "BACKEND WORK"
                  }}
                </h5>
                <ul class="details-list">
                  <li v-for="(detail, index) in backendDetails" :key="index">
                    {{ detail }}
                  </li>
                </ul>
              </div>
            </aside>
          </BCol>
        </BRow>
      </BContainer>

      <div v-else>
        <p>Project not found.</p>
      </div>
    </transition>
  </main>
</template>

<style scoped>
/* Shared with the global main margin: measured navbar height + 1.5rem gap */
main {
  --page-top-offset: calc(var(--navbar-height, 5.5rem) + 1.5rem);
}

.detail-page {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - var(--page-top-offset) - 2rem);
  --carousel-indent: clamp(3.5rem, 5vw, 6rem);
  --button-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  --button-shadow-hover: 0 4px 12px rgba(0, 0, 0, 0.3);
}

html.dark .detail-page {
  --button-shadow: none;
  --button-shadow-hover: none;
}

.detail-body {
  flex: 1 0 auto;
}

.carousel-column {
  display: flex;
  flex-direction: column;
  padding-bottom: 1.4rem; /* same as the gap between note and dots */
}

.detail-header {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 6.5rem; /* constant height whether title/subtitle fit on 1 or 2 lines */
  padding-left: var(--carousel-indent);
  margin-bottom: 1rem;
}

.back-button {
  position: absolute;
  left: calc(var(--carousel-indent) - 3.5rem);
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  text-decoration: none;
  -webkit-user-drag: none;
  user-select: none;
  transition: none;
}

.back-button,
.back-button:hover,
.back-button:focus,
.back-button:active {
  background-color: #6c757d !important;
  color: #fff !important;
  border-color: transparent !important;
  box-shadow: none;
}

.back-button:hover {
  background-color: #5a6268 !important;
  box-shadow: none;
}

.back-button:focus-visible {
  outline: 2px solid #adb5bd;
  outline-offset: 2px;
}

.back-button .bi-arrow-left {
  font-size: 1.1rem;
  line-height: 1;
  color: #fff !important;
}

.navbar-back-button {
  display: none;
}

.header-content h2 {
  font-weight: 500;
}

.header-content h4 {
  font-weight: 400;
}

.project_subtitle {
  opacity: 0.7;
}

.carousel-wrapper {
  height: calc(100vh - var(--page-top-offset) - 14rem);
  min-height: 20rem;
  margin-left: var(--carousel-indent);
  border-radius: 0.75rem;
  overflow: hidden;
  /* fixed theme-aware background around images of differing resolutions */
  background-color: #e9ecef;
}

html.dark .carousel-wrapper {
  background-color: #2b3035;
}

.carousel {
  height: 100%;
  max-width: none;
}

.image-note {
  text-align: center;
  margin: 0 0 0 var(--carousel-indent);
  max-height: 0;
  overflow: hidden;
  font-size: 0.9rem;
  opacity: 0;
  white-space: pre-line;
  transition:
    max-height 0.2s ease,
    margin-top 0.2s ease,
    opacity 0.2s ease;
}

.image-note.has-note {
  margin-top: 1rem;
  max-height: 6rem;
  opacity: 0.9;
}

.carousel-dots {
  display: flex;
  justify-content: center;
  gap: 0.4rem;
  margin: 1rem 0 0 var(--carousel-indent);
}

.carousel-dots button {
  width: 0.45rem;
  height: 0.45rem;
  padding: 0;
  border: none;
  border-radius: 999px;
  background-color: rgba(0, 0, 0, 0.25);
  cursor: pointer;
  transition:
    width 0.15s ease-out,
    background-color 0.15s ease;
}

html.dark .carousel-dots button {
  background-color: rgba(255, 255, 255, 0.3);
}

.carousel-dots button.active {
  width: 1.5rem;
  background-color: rgba(0, 0, 0, 0.85);
}

html.dark .carousel-dots button.active {
  background-color: rgba(255, 255, 255, 0.9);
}

.about-heading {
  font-size: 0.9rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.6;
  margin-bottom: 0.75rem;
  user-select: none;
}

.about-description {
  font-size: 0.9rem;
  line-height: 1.6;
  white-space: pre-line;
}

.about-links {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 1rem;
}

.icon-link-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  padding: 0;
  border: none;
  border-radius: 50%;
  background-color: #fff;
  color: #212529;
  text-decoration: none;
  -webkit-user-drag: none;
  user-select: none;
  box-shadow: var(--button-shadow);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
}

/* keep Bootstrap's .btn:active (transparent bg / blue color) from overriding
   the white button while it's pressed */
.icon-link-button,
.icon-link-button:hover,
.icon-link-button:focus,
.icon-link-button:active {
  background-color: #fff !important;
  color: #212529 !important;
  border-color: transparent !important;
}

.icon-link-button:hover {
  transform: translateY(-2px);
  box-shadow: var(--button-shadow-hover);
}

.icon-link-button:active {
  transform: scale(0.92);
  box-shadow: var(--button-shadow);
}

.icon-link-button:focus {
  box-shadow: var(--button-shadow);
}

.icon-link-button:focus-visible {
  outline: 2px solid #adb5bd;
  outline-offset: 2px;
}

.icon-link-button i,
.icon-link-button svg {
  font-size: 1.1rem;
  line-height: 1;
  color: #212529 !important;
}

.extra-details {
  margin-top: 2rem;
}

.details-list {
  margin: 0;
  padding-left: 1.1rem;
  font-size: 0.9rem;
  line-height: 1.4;
}

.details-list li {
  white-space: pre-line;
}

.details-list li + li {
  margin-top: 0.25rem;
}

.tech-badge {
  background-color: rgb(179, 33, 52) !important;
}

.tech-badge:hover {
  transform: scale(1.1);
  -webkit-transform: scale(1.1);
  -moz-transform: scale(1.1);
  -o-transform: scale(1.1);
  -ms-transform: scale(1.1);
}

/* When the side column stacks below the carousel, center the header and carousel */
@media (max-width: 991.98px) {
  .detail-page {
    padding-bottom: 2rem;
  }

  .detail-header {
    justify-content: center;
    padding-left: 0;
    padding-top: 0;
  }

  /* reserve the left gutter so centered text never overlaps the back button */
  .header-content {
    padding-inline: 3.5rem;
  }

  .header-content,
  .header-content .d-flex {
    text-align: center;
    justify-content: center;
  }

  .detail-header .back-button {
    left: 0;
  }

  .carousel-wrapper {
    width: 100%;
    margin-left: auto;
    margin-right: auto;
  }

  .image-note,
  .carousel-dots {
    margin-left: auto;
    margin-right: auto;
  }
}

/* When the navbar icons disappear, move the back button into the navbar */
@media (max-width: 767.98px) {
  .detail-header .back-button {
    display: none;
  }

  .navbar-back-button {
    display: inline-flex;
    position: fixed;
    left: 0.75rem;
    top: calc(var(--navbar-height, 5.5rem) / 2);
    transform: translateY(-50%);
    z-index: 1031;
  }
}
</style>
