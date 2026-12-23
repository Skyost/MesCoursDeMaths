<script setup lang="ts">
import siteMeta from '~/site/meta'
</script>

<template>
  <section class="welcome notepaper">
    <h2>Bienvenue&#8239;!</h2>
    <p>
      Je suis <nuxt-link to="/a-propos/">{{ siteMeta.author }}</nuxt-link>, professeur agrégé de mathématiques.
      Je partage ici mes cours, exercices corrigés, activités et devoirs.
      Chaque chapitre est consultable en ligne et téléchargeable en PDF.
    </p>
    <div class="friends">
      <img
        v-for="name in ['delta', 'memo', 'lou']"
        :key="name"
        :src="`/images/${name}.svg`"
        alt=""
        width="120"
        height="100"
      >
    </div>
  </section>
</template>

<style lang="scss" scoped>
.welcome {
  display: flex;
  flex-direction: column;

  h2 {
    font-size: clamp(1.95rem, 2.4vw, 2.25rem);
    margin-bottom: 15px;
  }

  p {
    font-weight: 500;
    text-wrap: pretty;
  }

  a {
    font-weight: 780;
    text-decoration-thickness: 1.5px;
    background: linear-gradient(transparent 55%, var(--lemon) 55%);
  }
}

.friends {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-top: auto;

  img {
    width: min(33%, 98px);
    height: auto;
  }
}

@media (width <= 1050px) {
  .welcome {
    display: grid;
    grid-template-columns: 1fr 30%;
    column-gap: 22px;

    .friends {
      grid-column: 2;
      grid-row: 1 / 3;
      margin-block: auto;
    }
  }
}

@media (width <= 740px) {
  .welcome {
    display: block;

    p {
      font-size: 1.04rem;
    }
  }

  .friends img {
    max-width: 82px;
  }
}
</style>
