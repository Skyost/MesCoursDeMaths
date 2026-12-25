<script setup lang="ts">
import siteMeta from '~/site/meta'

definePageMeta({ fullWidth: true })
usePageHead({ title: 'À propos' })
</script>

<template>
  <div class="about">
    <page-hero image="/images/about/memo.svg">
      <h1>À propos</h1>
      <p>
        Je m’appelle <strong>{{ siteMeta.author }}</strong> et je suis professeur agrégé de mathématiques
        dans l’académie de Normandie.
      </p>
      <div class="links">
        <a
          class="action"
          href="#contact"
        >
          <icon name="bi:envelope" />
          Me contacter
        </a>
        <a href="https://www.linkedin.com/in/hugodelaunay/">
          <span class="profile-label">Mon profil </span>LinkedIn <icon name="bi:arrow-up-right" />
        </a>
      </div>
    </page-hero>

    <div class="wrapper">
      <section class="site">
        <div>
          <h2>En classe et en ligne</h2>
          <p>
            J’enseigne les mathématiques dans le secondaire. Ce site est mon principal outil de travail.
            Mes élèves y retrouvent les cours, les activités et les devoirs de leur classe, mais aussi
            des compléments comme les corrections d’exercices.
          </p>
          <p>
            Je mets régulièrement ces ressources à jour pour suivre les programmes officiels
            et répondre aux besoins de mes classes. Je les partage aussi avec mes collègues et tous les curieux de mathématiques.
          </p>
        </div>

        <figure
          id="quote"
          class="notepaper"
        >
          <blockquote>
            <p>
              «&#8239;Une éducation mathématique à la fois théorique et pratique […] peut exercer la plus heureuse influence sur
              la formation de l’esprit. Nous pouvons ainsi espérer former des hommes ayant foi dans la raison, et sachant
              qu’il ne faut pas chercher à biaiser en face d’un raisonnement juste&#8239;: on n’a qu’à s’incliner.&#8239;»
            </p>
          </blockquote>
          <figcaption>
            <a href="https://fr.wikipedia.org/wiki/%C3%89mile_Borel">Émile Borel</a>, conférence de 1904
          </figcaption>
        </figure>
      </section>
      <about-projects />
    </div>

    <about-contact />
  </div>
</template>

<style lang="scss" scoped>
.about {
  --mobile-title-size: 11.5vw;
  --section-spacing: clamp(36px, 4vw, 60px);
}

.links {
  container-type: inline-size;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px clamp(18px, 2.5vw, 36px);
  font-weight: 700;

  a {
    font-size: clamp(0.9rem, 4.25cqi, 1.1rem);
  }

  .action {
    background: white;
    padding: 0.65em 1.15em;
    border-width: 3px;
    box-shadow: 4px 4px;

    &:is(:hover, :active) {
      box-shadow: 2px 2px;
    }
  }

  .vue-icon {
    font-size: 1.1em;
  }

  @container (width < 345px) {
    .profile-label {
      display: none;
    }
  }
}

.site {
  display: grid;
  grid-template-columns: 1fr 1.06fr;
  align-items: center;
  gap: clamp(36px, 5vw, 80px);
  padding-block: var(--section-spacing);
  text-wrap: pretty;

  p:last-child {
    margin-bottom: 0;
  }
}

blockquote {
  font-weight: 500;
  margin: 0;
}

figcaption {
  margin-top: var(--line-height);
  line-height: var(--line-height);
  text-align: right;
  font-size: 1rem;

  a {
    font-weight: 780;
    background: linear-gradient(transparent 55%, var(--lemon) 55%);
  }
}

@media (width <= 900px) {
  .site {
    grid-template-columns: 1fr;
  }
}

@media (width <= 740px) {
  h1 {
    padding-block: 0.16em;
  }
}
</style>
