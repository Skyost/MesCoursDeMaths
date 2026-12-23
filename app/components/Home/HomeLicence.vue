<script setup lang="ts">
import siteMeta from '~/site/meta'

const githubUrl = `https://github.com/${siteMeta.github.username}/${siteMeta.github.repository}`
const licenceUrl = 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr'
</script>

<template>
  <section
    id="licence"
    class="licence"
  >
    <div class="wrapper">
      <div class="heading">
        <h2>Licence</h2>
        <a
          :href="licenceUrl"
          aria-label="Creative Commons BY-NC-SA 4.0"
        >
          <img
            src="/images/index/cc-by-nc-sa.svg"
            width="165"
            height="38"
            alt=""
          >
        </a>
      </div>
      <p>
        Les contenus présents sur ce site sont disponibles sous licence
        <a :href="licenceUrl">CC BY-NC-SA 4.0</a>.
        Il a été créé à l’aide de GitHub Pages et de Nuxt. Il est
        <a :href="githubUrl">totalement open-source</a>.
      </p>
      <p>
        Quelques contenus de niveau collège sont tirés des manuels
        <a href="https://www.enseignants.hachette-education.com/collections/mission-indigo-mathematiques">Mission Indigo</a>,
        que je trouve de grande qualité. Des contenus de niveau lycée sont tirés des manuels
        <a href="https://manuel.sesamath.net/">Sésamath</a>, dont le statut libre est à souligner (et à soutenir).
        Les illustrations du site et des cours proviennent de
        <a href="https://www.freepik.com">FreePik</a> et de <a href="https://www.flaticon.com/">FlatIcon</a>.
      </p>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.licence {
  border-block: 3px solid;
  color: var(--ink);
  background: #c4f7e3;

  .wrapper {
    padding-block: clamp(32px, 3.1vw, 48px);
    display: grid;
    grid-template-columns: 0.6fr 1fr 1.6fr;
    column-gap: clamp(30px, 4vw, 64px);
    font-size: 1rem;
    text-wrap: pretty;
  }

  h2 {
    margin-bottom: 16px;
  }

  p:last-child {
    margin-bottom: 0;
  }

  a {
    font-weight: 700;
    white-space: nowrap;
  }
}

@media (width <= 1050px) {
  .licence .wrapper {
    grid-template-columns: 1fr 1.6fr;
    row-gap: 20px;

    .heading {
      grid-column: 1 / -1;
      display: flex;
      gap: 18px;
      align-items: center;
    }

    h2 {
      margin: 0;
    }
  }
}

@media (width <= 740px) {
  .licence .wrapper {
    display: block;

    .heading, p:not(:last-child) {
      margin-bottom: 16px;
    }

    img {
      width: 130px;
    }
  }
}
</style>
