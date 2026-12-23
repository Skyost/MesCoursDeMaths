<script setup lang="ts">
definePageMeta({ fullWidth: true })

const { data: grades, error } = await useCatalogue()
usePageHead({ title: 'Accueil' })
</script>

<template>
  <div class="home">
    <page-hero image="/images/calculator.svg">
      <h1>Quel chapitre<br>cherches-tu&#8239;?</h1>
      <p>Cours, exercices corrigés et activités de la 6<sup>e</sup> à la 1<sup>re</sup> STMG.</p>
      <lesson-search
        v-if="grades"
        :grades="grades"
      />
    </page-hero>

    <div class="wrapper">
      <div class="desk">
        <section
          v-if="grades"
          class="levels"
        >
          <h2>Choisis ta classe</h2>
          <grade-books
            :grades="grades"
            compact
          />
        </section>
        <error-display
          v-else-if="error"
          :error="error"
        />
        <home-welcome />
      </div>
      <home-resources />
    </div>

    <home-licence />
  </div>
</template>

<style lang="scss" scoped>
.home {
  --column-gap: clamp(36px, 4.5vw, 72px);
}

.desk {
  display: grid;
  grid-template-columns: minmax(0, 1.95fr) minmax(340px, 1fr);
  gap: var(--column-gap);
  padding-block: clamp(36px, 4vw, 60px);
}

.levels {
  display: flex;
  flex-direction: column;
}

@media (width <= 1050px) {
  .desk {
    grid-template-columns: 1fr;
    gap: 48px;
  }
}
</style>
