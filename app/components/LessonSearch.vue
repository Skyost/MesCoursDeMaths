<script setup lang="ts">
import type { CatalogueGrade } from '~/types'
import { getLessonRoute } from '~/site/lessons'
import { findLessons } from '~/site/search'

const props = defineProps<{ grades: CatalogueGrade[] }>()
const query = ref('')
const results = computed(() => findLessons(props.grades, query.value))
const open = ref(false)
const input = useTemplateRef('input')
</script>

<template>
  <button
    type="button"
    class="action search"
    @click="open = true"
  >
    <icon name="bi:search" />
    Rechercher un chapitre…
    <span class="arrow"><icon name="bi:arrow-right" /></span>
  </button>
  <b-modal
    v-model="open"
    title="Rechercher un chapitre"
    no-footer
    header-close-label="Fermer"
    scrollable
    size="lg"
    @shown="input?.focus()"
  >
    <input
      ref="input"
      v-model="query"
      type="search"
      class="form-control mb-3"
      aria-label="Titre ou classe"
      placeholder="Pythagore, fractions, 4e…"
    >
    <p role="status">
      {{ results.length }} chapitre{{ results.length === 1 ? '' : 's' }}
    </p>
    <nuxt-link
      v-for="{ grade, lesson } in results"
      :key="getLessonRoute(grade, lesson)"
      :to="getLessonRoute(grade, lesson)"
      class="result"
      @click="open = false"
    >
      <span
        class="tag"
        :data-grade="grade.id"
      >{{ grade.short }}</span>
      {{ lesson.pageTitle }}
    </nuxt-link>
  </b-modal>
</template>

<style lang="scss" scoped>
.search {
  padding: 0 0 0 18px;
  width: min(100%, 535px);
  background: white;
  font-size: clamp(1rem, 1.4vw, 1.25rem);
  border-width: 3px;
  box-shadow: 5px 5px;

  .arrow {
    display: grid;
    place-items: center;
    background: var(--pink);
    margin-left: auto;
    border-left: 3px solid;
    width: 3em;
    min-height: 2.8em;
    font-size: 1.05em;
  }

  @media (width <= 440px) {
    gap: 8px;
    padding-left: 10px;
    font-size: 0.93rem;
  }
}

.result {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 4px;
  border-top: 1px solid;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}
</style>
