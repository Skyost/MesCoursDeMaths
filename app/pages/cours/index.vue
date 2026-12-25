<script setup lang="ts">
const { data: grades, error } = await useCatalogue()
usePageHead({ title: 'Liste des niveaux' })
</script>

<template>
  <div>
    <h1>Tous les cours</h1>
    <template v-if="grades">
      <lesson-search :grades="grades" />
      <h2 class="mt-5">
        Choisis ta classe
      </h2>
      <grade-books :grades="grades" />
    </template>
    <error-display
      v-else-if="error"
      :error="error"
    />
  </div>
</template>
