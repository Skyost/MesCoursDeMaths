<script setup lang="ts">
import siteMeta from '~/site/meta'
</script>

<template>
  <section class="welcome">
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
  --line-height: 29px;

  position: relative;
  color: var(--ink);
  background: repeating-linear-gradient(#fff 0 calc(var(--line-height) - 1px), #d6e5fa 0 var(--line-height));
  border: 2.5px solid;
  box-shadow: 5px 5px;
  padding: 32px 27px 19px 36px;
  margin: 4px 4px 1px;
  transform: rotate(1.3deg);
  display: flex;
  flex-direction: column;

  &::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 20px;
    border-left: 1.5px solid #ff9aab;
  }

  &::after {
    content: '';
    position: absolute;
    top: -15px;
    left: 50%;
    width: 110px;
    height: 29px;
    background: repeating-linear-gradient(-50deg, var(--pink) 0 7px, #ffbadd 7px 12px);
    border: 2px solid;
    transform: translateX(-50%) rotate(-6deg);
  }

  h2 {
    font-size: clamp(1.95rem, 2.4vw, 2.25rem);
    margin-bottom: 15px;
  }

  p {
    line-height: var(--line-height);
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
    transform: rotate(0.6deg);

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
    padding: 28px 19px 16px 32px;

    p {
      font-size: 1.04rem;
    }
  }

  .friends img {
    max-width: 82px;
  }
}
</style>
