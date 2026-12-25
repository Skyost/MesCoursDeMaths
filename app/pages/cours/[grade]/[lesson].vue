<script setup lang="ts">
import type { Grade, LessonPage } from '~/types'
import { getGradeRoute } from '~/site/lessons'

const route = useRoute()
const base = `/_api/latex/${route.params.grade}/`
const [gradeQuery, lessonQuery] = await Promise.all([
  useFetch<Grade>(base),
  useFetch<LessonPage>(`${base}${route.params.lesson}/`)
])
const { data: grade, error: gradeError } = gradeQuery
const { data: lesson, error: lessonError } = lessonQuery

const title = computed(() => grade.value && lesson.value ? `${grade.value.name} › ${lesson.value.pageTitle}` : 'Affichage d’un cours')
usePageHead({ title })
</script>

<template>
  <div>
    <article
      v-if="grade && lesson"
      :data-grade="grade.id"
    >
      <nuxt-link
        :to="getGradeRoute(grade)"
        class="tag"
      >{{ grade.name }}</nuxt-link>
      <span class="ms-2">/ Chapitre {{ lesson.number }}</span>
      <header>
        <h1>
          <img
            src="/images/chapter.svg"
            width="74"
            height="66"
            alt=""
          >
          {{ lesson.name }}
        </h1>
        <lesson-pdf
          v-if="lesson.pdf"
          :pdf="lesson.pdf"
        />
      </header>
      <div class="chapter">
        <lesson-resources :lesson="lesson" />
        <math-document :body="lesson.body" />
      </div>
    </article>
    <error-display
      v-else-if="gradeError || lessonError"
      :change-title="true"
      :error="gradeError ?? lessonError"
    />
    <spinner v-else />
  </div>
</template>

<style lang="scss" scoped>
header {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  margin: 18px 0 42px;
}

h1 {
  display: flex;
  align-items: center;
  gap: 16px;
  overflow-wrap: anywhere;
  margin: 0;
  font-size: clamp(1.7rem, 3.9vw, 3.6rem);

  img {
    width: 1.5em;
    height: auto;
  }
}

.chapter {
  display: grid;
  grid-template-columns: minmax(0, 21%) minmax(0, 1fr);
  gap: 6%;
  align-items: start;
}

@media (width <= 850px) {
  header {
    margin-bottom: 24px;
  }

  .chapter {
    grid-template-columns: 100%;
    gap: 8px;
  }
}
</style>
