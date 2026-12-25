<script setup lang="ts">
import type { LessonPage } from '~/types'

const props = defineProps<{ lesson: LessonPage }>()

const expanded = ref(false)
const groups = computed(() => Object.entries(Object.groupBy(
  props.lesson.linkedResources,
  resource => resource.group || 'Autres documents'
)))
</script>

<template>
  <aside>
    <button
      type="button"
      class="tag"
      aria-controls="chapter-links"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <icon name="bi:list-ul" /> Sommaire et ressources
    </button>
    <div
      id="chapter-links"
      :class="{ expanded }"
    >
      <nav
        v-if="lesson.sections.length"
        aria-label="Dans ce chapitre"
      >
        <h2>Dans ce chapitre</h2>
        <ol>
          <li
            v-for="section in lesson.sections"
            :key="section.id"
          >
            <a :href="`#${section.id}`">{{ section.title }}</a>
          </li>
        </ol>
      </nav>
      <template v-if="groups.length">
        <h2>Ressources</h2>
        <details
          v-for="[name, resources] in groups"
          :key="name"
        >
          <summary>{{ name }} ({{ resources?.length }})</summary>
          <ul>
            <li
              v-for="resource in resources"
              :key="resource.url"
            >
              <a :href="resource.url">{{ resource.title }}</a>
            </li>
          </ul>
        </details>
      </template>
    </div>
  </aside>
</template>

<style lang="scss" scoped>
aside {
  font-size: 0.96rem;
  overflow-wrap: anywhere;

  @media (width > 850px) {
    position: sticky;
    top: 24px;
    max-height: calc(100dvh - 48px);
    overflow: auto;
  }
}

button {
  display: none;
}

@media (width <= 850px) {
  button {
    display: inline-flex;
  }

  #chapter-links {
    margin-top: 20px;

    &:not(.expanded) {
      display: none;
    }
  }
}

h2 {
  font-size: 1.18rem;
  letter-spacing: -0.035em;
}

nav {
  border-bottom: 1px solid;
  margin-bottom: 20px;
}

ol {
  list-style-type: upper-roman;
  padding-left: 1.5rem;
}

li, summary {
  margin-bottom: 10px;
}

li::marker {
  font-weight: 750;
}

a {
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}
</style>
