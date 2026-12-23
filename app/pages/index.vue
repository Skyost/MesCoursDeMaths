<script setup lang="ts">
definePageMeta({ fullWidth: true })

const { data: grades, error } = await useCatalogue()
usePageHead({ title: 'Accueil' })
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="wrapper">
        <div>
          <h1>Quel chapitre<br>cherches-tu&#8239;?</h1>
          <p>Cours, exercices corrigés et activités de la 6<sup>e</sup> à la 1<sup>re</sup> STMG.</p>
          <lesson-search
            v-if="grades"
            :grades="grades"
          />
        </div>
        <img
          src="/images/calculator.svg"
          width="570"
          height="414"
          alt=""
        >
      </div>
    </section>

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

.hero {
  background-color: #ffe76a;
  background-image: linear-gradient(90deg, #ad770c30 1px, transparent 1px), linear-gradient(#ad770c30 1px, transparent 1px);
  background-size: 35px 35px;
  border-bottom: 3px solid;
  color: var(--ink);

  .wrapper {
    display: grid;
    grid-template-columns: 1.18fr 1fr;
    align-items: center;
    gap: 2%;
    padding-block: 14px 18px;
  }

  h1 {
    font-size: clamp(42px, 5.65vw, 82px);
    letter-spacing: -0.065em;
    line-height: 0.98;
    margin: 0;
  }

  p {
    font-size: clamp(17px, 1.5vw, 20px);
    font-weight: 600;
    margin: 18px 0 24px;
    line-height: 1.3;
    text-wrap: balance;
  }

  img {
    width: 95%;
    height: auto;
    justify-self: center;
  }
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

@media (width <= 740px) {
  .hero {
    .wrapper {
      display: block;
      position: relative;
      padding-block: 34px 29px;
    }

    img {
      position: absolute;
      width: min(35%, 20vw + 51px);
      right: -2%;
      top: 16px;
    }

    h1 {
      font-size: 7.8vw;
    }

    p {
      margin: 25px 0 17px;
    }
  }
}
</style>
