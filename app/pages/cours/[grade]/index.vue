<script setup lang="ts">
import type { Grade, GradeWithLessons } from '~/types'

definePageMeta({ fullWidth: true })

const route = useRoute()
const [gradeQuery, gradesQuery] = await Promise.all([
  useFetch<GradeWithLessons>(`/_api/latex/${route.params.grade}/`),
  useFetch<Grade[]>('/_api/latex/')
])
const { data: grade, status, error } = gradeQuery
const { data: grades } = gradesQuery

const title = computed(() => grade.value ? `Cours de ${grade.value.name}` : 'Liste des cours')
usePageHead({ title })
</script>

<template>
  <div :data-grade="grade?.id">
    <spinner v-if="status === 'pending'" />
    <template v-else-if="grade">
      <chapter-banner
        :grade="grade"
        :grades="grades ?? []"
      />
      <chapter-list
        :key="grade.id"
        :grade="grade"
      />
    </template>
    <error-display
      v-else
      class="wrapper py-5"
      :change-title="true"
      :error="error ?? 404"
    />
  </div>
</template>
