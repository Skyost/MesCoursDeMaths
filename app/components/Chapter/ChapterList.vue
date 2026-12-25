<script setup lang="ts">
import type { GradeWithLessons } from '~/types'
import { getLessonRoute } from '~/site/lessons'
import { filterLessons } from '~/site/search'

const props = defineProps<{ grade: GradeWithLessons }>()
const search = useTemplateRef('search')
const query = ref('')
const lessons = computed(() => filterLessons(props.grade, query.value))

const clearSearch = () => {
  query.value = ''
  search.value?.focus()
}
</script>

<template>
  <section class="wrapper chapters">
    <div class="tools">
      <h2 aria-live="polite">
        {{ lessons.length }} chapitre{{ lessons.length === 1 ? '' : 's' }}
      </h2>
      <label class="filter">
        <icon name="bi:search" />
        <input
          ref="search"
          v-model="query"
          type="search"
          placeholder="Rechercher un chapitre…"
          aria-label="Rechercher un chapitre par titre ou numéro"
        >
      </label>
      <chapter-resources
        v-if="grade.otherResources?.length"
        :resources="grade.otherResources"
      />
    </div>
    <ol v-if="lessons.length">
      <li
        v-for="lesson in lessons"
        :key="lesson.id"
        :value="lesson.number"
      >
        <nuxt-link :to="getLessonRoute(grade, lesson)">
          <img
            :src="`/images/${grade.id}/${lesson.id}-cours/image.svg`"
            alt=""
            width="96"
            height="96"
          >
          <div>
            <span>Chapitre {{ lesson.number }}</span>
            <h3>{{ lesson.name }}</h3>
          </div>
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            aria-hidden="true"
          >
            <path
              d="M3 14H24M15 5L24 14L15 23"
              stroke="currentColor"
              fill="none"
              stroke-width="3"
            />
          </svg>
        </nuxt-link>
      </li>
    </ol>
    <p
      v-else
      class="empty"
    >
      Aucun chapitre trouvé.
      <button
        type="button"
        class="action"
        @click="clearSearch"
      >
        Effacer la recherche
      </button>
    </p>
  </section>
</template>

<style lang="scss" scoped>
.chapters {
  padding-block: clamp(30px, 3.25vw, 48px) 36px;
}

.tools {
  display: flex;
  align-items: center;
  gap: 22px;
  margin-bottom: clamp(24px, 2.35vw, 34px);

  h2 {
    margin: 0 auto 0 0;
    font-size: clamp(26px, 2.8vw, 39px);
  }
}

.filter {
  display: flex;
  align-items: center;
  gap: 13px;
  padding-inline: 15px;
  font-size: 1rem;
  background: var(--paper);
  min-height: 48px;
  width: min(34%, 385px);
  border: 2.5px solid;
  box-shadow: 3px 3px;
  border-radius: 4px;

  &:focus-within {
    outline: 3px solid #5467f6;
    outline-offset: 3px;
  }

  input {
    width: 100%;
    min-width: 0;
    border: 0;
    color: inherit;
    background: none;
    outline: none;
    padding: 8px 0;
    font-weight: 580;
    color-scheme: light dark;

    &::placeholder {
      color: inherit;
      opacity: 0.75;
    }
  }

  .vue-icon {
    flex-shrink: 0;
    font-size: 1.2em;
  }
}

ol {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: clamp(38px, 4.5vw, 72px);
  padding: 0;
  margin: 0;
  list-style: none;

  li {
    border-top: 1.5px solid;

    &:nth-child(-n+2) {
      border-top-width: 3px;
    }
  }

  a {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: clamp(16px, 1.6vw, 24px);
    align-items: center;
    height: 100%;
    padding: 20px 8px 20px 0;
    text-decoration: none;

    &:is(:hover, :focus-visible) {
      h3 {
        text-decoration: underline 2px;
      }

      svg {
        transform: translateX(5px);
      }
    }
  }

  img {
    width: clamp(65px, 6.4vw, 92px);
    height: auto;
  }

  span {
    display: inline-block;
    font-size: 1rem;
    line-height: 1.15;
    font-weight: 720;
    background: linear-gradient(transparent 46%, var(--cover) 46%);
    padding-inline: 2px;
  }

  h3 {
    font-size: clamp(1.2rem, 1.62vw, 1.52rem);
    line-height: 1.16;
    margin: 7px 0 0;
    hyphens: manual;
    overflow-wrap: anywhere;
  }
}

[data-bs-theme='dark'] ol {
  span {
    color: var(--cover);
    background: none;
  }

  // Keep the black axes and outlines readable on a dark page.
  img {
    filter:
      drop-shadow(1.5px 0 0 currentcolor)
      drop-shadow(-1.5px 0 0 currentcolor)
      drop-shadow(0 1.5px 0 currentcolor)
      drop-shadow(0 -1.5px 0 currentcolor);
  }
}

.empty {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
  border-top: 3px solid;
  padding-block: 30px;
}

@media (width <= 900px) {
  ol {
    grid-template-columns: 1fr;

    li:nth-child(2) {
      border-top-width: 1.5px;
    }
  }
}

@media (width <= 820px) {
  .tools {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 21px 8px;

    h2 {
      font-size: clamp(1.15rem, 5.85vw, 1.75rem);
    }
  }

  .filter {
    grid-column: 1 / -1;
    grid-row: 2;
    width: 100%;
  }
}

@media (width <= 600px) {
  .chapters {
    padding-block: 25px 20px;
  }

  ol {
    a {
      gap: 14px;
      padding: 17px 3px 17px 0;
    }

    span {
      font-size: 0.9rem;
    }

    h3 {
      font-size: clamp(1.05rem, 4.7vw, 1.14rem);
      margin-top: 5px;
    }

    img {
      width: clamp(52px, 15vw, 70px);
    }

    svg {
      width: 21px;
    }
  }
}
</style>
