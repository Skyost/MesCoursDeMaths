<script setup lang="ts">
import siteMeta from '~/site/meta'
import { usePageHead } from '~/composables/usePageHead'

const githubUrl = `https://github.com/${siteMeta.github.username}/${siteMeta.github.repository}`
const links = [
  {
    id: 'monclasseurdemaths',
    to: 'https://www.monclasseurdemaths.fr/',
    name: 'Mon classeur de maths',
    image: '/images/index/monclasseurdemaths.png',
    text: 'Ce petit site contient tout un tas de cours et de vidéos explicatives.'
  },
  {
    id: 'desmaths',
    to: 'https://www.desmaths.fr/cours/',
    name: 'Desmaths.fr',
    image: '/images/index/desmaths.svg',
    text: 'Contient également pas mal de cours intégralement consultables en ligne.'
  },
  {
    id: 'yvan-monka',
    to: 'https://www.youtube.com/c/YMONKA',
    name: 'Yvan Monka sur YouTube',
    image: '/images/index/yvan-monka.png',
    text: 'Bien que certaines de ses vidéos soient un peu vieilles, elles restent un bon moyen pour comprendre des notions.'
  },
  {
    id: 'el-jj',
    to: 'https://www.youtube.com/c/ElJj42',
    name: 'El Jj sur YouTube',
    image: '/images/index/el-jj.png',
    text: 'Une véritable mine d\'or de culture mathématique que je ne peux que recommander.'
  },
  {
    id: 'micmaths',
    to: 'https://www.youtube.com/c/Micmaths',
    name: 'Micmaths sur YouTube',
    image: '/images/index/micmaths.png',
    text: 'Une autre chaîne de vulgarisation mathématique, approuvée par McFly et Carlito !'
  },
  {
    id: 'voyage-au-pays-des-maths',
    to: 'https://www.youtube.com/playlist?list=PLCwXWOyIR22veT31gK5JwmqxuVc0Uoy8a',
    name: 'Voyage au pays des maths',
    image: '/images/index/voyage-au-pays-des-maths.png',
    text: 'Une série de vidéos YouTube très accessible produite par ARTE sur divers thèmes mathématiques.'
  }
]

const { data: grades, error } = await useCatalogue()
usePageHead({ title: 'Accueil' })
</script>

<template>
  <div>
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
    <section
      v-if="grades"
      class="levels"
    >
      <h2>Choisis ta classe</h2>
      <grade-books :grades="grades" />
    </section>
    <error-display
      v-else-if="error"
      :error="error"
    />
    <section class="welcome">
      <h2>Bienvenue !</h2>
      <p>
        Je suis <nuxt-link to="/a-propos/">Hugo Delaunay</nuxt-link>, professeur agrégé de mathématiques.
        Je partage ici mes cours, exercices corrigés, activités et devoirs.
        Chaque chapitre est consultable en ligne et téléchargeable en PDF.
      </p>
    </section>
    <section>
      <h2 class="centered">
        Liens utiles
      </h2>
      <div class="text-center">
        <p>
          Voici quelques sites et pages dont je recommande la visite.
        </p>
      </div>
      <b-row class="justify-content-center">
        <b-col
          v-for="link in links"
          :key="link.id"
          xs="12"
          md="6"
          lg="4"
          class="mt-3"
        >
          <image-card
            :to="link.to"
            :subtitle="link.name"
            :image="link.image"
          >
            <p
              class="mt-1 mb-0"
              v-text="link.text"
            />
          </image-card>
        </b-col>
      </b-row>
    </section>
    <hr>
    <h2
      id="licence"
      class="centered"
    >
      Licence
    </h2>
    <b-row>
      <b-col
        class="d-none d-md-flex align-items-center"
        xs="12"
        md="2"
      >
        <img
          class="column-image"
          src="/images/index/license.svg"
          alt="Licence"
        >
      </b-col>
      <b-col
        class="d-flex align-items-center"
        xs="12"
        md="10"
      >
        <div class="text-center text-md-start">
          <p>
            Les contenus présents sur ce site sont disponibles sous licence
            <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr">CC BY-NC-SA 4.0</a>.
            Il a été créé à l'aide de Github Pages et de Nuxt. Il est
            <a :href="githubUrl">totalement open-source</a>.
          </p>
          <p class="mb-0">
            Quelques contenus de niveau collège sont tirés des manuels
            <a href="https://www.enseignants.hachette-education.com/collections/mission-indigo-mathematiques">Mission Indigo</a>,
            que je trouve de grande qualité. Des contenus de niveau lycée sont tirés des manuels
            <a href="https://manuel.sesamath.net/">Sésamath</a>, dont le statut libre est à souligner (et à soutenir).
            Les illustrations du site et des cours proviennent de
            <a href="https://www.freepik.com">FreePik</a> et de <a href="https://www.flaticon.com/">FlatIcon</a>.
          </p>
        </div>
      </b-col>
    </b-row>
  </div>
</template>

<style lang="scss" scoped>
.hero {
  background-color: #ffe76a;
  background-image: linear-gradient(90deg, #ad770c30 1px, transparent 1px), linear-gradient(#ad770c30 1px, transparent 1px);
  background-size: 35px 35px;
  border-bottom: 3px solid;
  color: var(--ink);
  margin-top: clamp(-50px, -3.4vw, -24px);
  margin-inline: calc((100% - 100cqw) / 2);

  .wrapper {
    display: grid;
    grid-template-columns: 1.13fr 1fr;
    align-items: center;
    gap: 2%;
    padding-block: 20px 23px;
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
    text-wrap: pretty;
  }

  img {
    width: 100%;
    height: auto;
  }
}

.levels {
  padding-block: 38px 58px;
}

.welcome {
  padding-block: 32px;
  border-top: 2px solid;
}

.column-image {
  width: 100%;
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
      width: 35%;
      right: -2%;
      top: 16px;
    }

    h1 {
      font-size: 7vw;
    }

    p {
      margin: 32px 0 17px;
      text-wrap: balance;
    }
  }
}
</style>
